/**
 * App: application coordinator.
 *
 * It contains no internal implementation of any module. Its job is to:
 *  - keep the global state (State),
 *  - instantiate solver, texture, renderer and UI,
 *  - run the frame cycle (update/render),
 *  - translate UI actions into state changes.
 *
 * The frame order follows docs/INTERFACES.md (section 6):
 *   simulate -> read B -> update texture -> apply to renderer -> draw.
 */

import { State } from './core/State.js';
import { ReactionDiffusion } from './core/ReactionDiffusion.js';
import { TextureGenerator } from './texture/TextureGenerator.js';
import { AnimalRenderer } from './model/AnimalRenderer.js';
import { ControlPanel } from './ui/ControlPanel.js';
import {
  DEFAULT_CONFIG,
  DEFAULT_LIGHTING,
  MODEL_PATH,
  PRESETS,
  SIMULATION_METRICS,
} from './config.js';

const PHONG_VERT_PATH = 'assets/shaders/phong.vert';
const PHONG_FRAG_PATH = 'assets/shaders/phong.frag';

export class App {
  /**
   * @param {object} p p5 instance (instance mode).
   * @param {object} [options] Optional runtime overrides (e.g. prewarmSteps).
   */
  constructor(p, options = {}) {
    this.p = p;
    this.state = new State();
    this.prewarmSteps = Number.isFinite(options.prewarmSteps)
      ? Math.max(0, Math.floor(options.prewarmSteps))
      : DEFAULT_CONFIG.simulation.prewarmSteps;

    this.simulation = null;
    this.texture = null;
    this.renderer = null;
    this.ui = null;
    this.foxModel = null;
    this.phongShader = null;

    // Load-failure flags surfaced to the user via a non-intrusive notice.
    this.modelFailed = false;
    this.shaderFailed = false;

    // Optional UV diagnostic: when true, a code-generated checkerboard is shown
    // on the fox instead of the dynamic texture (toggled with the 'C' key). This
    // is a temporary diagnostic view; the Gray-Scott simulation keeps running
    // and the default dynamic skin texture is restored when toggled off. It is
    // never the shipped default texture (generated solely for live UV inspection).
    this.uvDiagnostic = false;
    this.checkerImage = null;
  }

  preload() {
    const p = this.p;

    this.foxModel = p.loadModel(MODEL_PATH, {
      normalize: false,
      failureCallback: (err) => {
        console.error(`Failed to load model "${MODEL_PATH}":`, err);
        this.foxModel = null;
        this.modelFailed = true;
        this._showNotice();
      },
    });

    this.phongShader = p.loadShader(
      PHONG_VERT_PATH,
      PHONG_FRAG_PATH,
      undefined,
      (err) => {
        console.error('Failed to load Phong shader:', err);
        this.phongShader = null;
        this.shaderFailed = true;
        this._showNotice();
      },
    );
  }

  /** Creates the WEBGL canvas and mounts the modules. Called from p.setup(). */
  setup() {
    const p = this.p;

    const canvas = p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL);
    if (canvas && canvas.elt && typeof canvas.elt.setAttribute === 'function') {
      canvas.elt.setAttribute('role', 'img');
      canvas.elt.setAttribute(
        'aria-label',
        'Interactive 3D low-poly fox with a live Gray-Scott reaction-diffusion texture',
      );
    }
    // The RD texture does not depend on screen density (performance decision).
    p.pixelDensity(1);

    // Respect OS-level reduced motion preference: pre-warm so the fox shows a
    // crisp pattern on load, then start paused until the user presses Resume.
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      this.state.setPaused(true);
    }

    const { width, height } = this.state.simulation;

    this.simulation = new ReactionDiffusion(width, height, {
      DA: this.state.simulation.DA,
      DB: this.state.simulation.DB,
      feed: this.state.simulation.feed,
      kill: this.state.simulation.kill,
      dt: this.state.simulation.dt,
    });
    this._prewarmSimulation(this._getPrewarmSteps());
    this.state.resetProgress(this.simulation.getMetrics());

    this.texture = new TextureGenerator(p, width, height, this.state.texture.palette);

    this.renderer = new AnimalRenderer(p, this.foxModel, this.phongShader);
    this.renderer.setLighting(DEFAULT_LIGHTING);

    // The UI mounts in #controls. If the container is missing, keep running
    // headlessly (canvas + simulation) instead of throwing during setup.
    const controlsParent =
      typeof document !== 'undefined' ? document.querySelector('#controls') : null;
    if (controlsParent) {
      this.ui = new ControlPanel({
        parent: controlsParent,
        initialState: this.state.snapshot(),
        onAction: (action) => this.handleAction(action),
      });
    } else {
      console.warn('#controls container not found; running without the control panel.');
    }

    // Surface any preload failure that happened before setup ran.
    this._showNotice();
    this._setupDomHelpers();
    this._syncProgressUI();
  }

  /** Translates UI actions into state changes. */
  handleAction(action) {
    const sim = this.simulation;
    switch (action.type) {
      case 'preset':
        if (this.state.setPreset(action.name)) {
          sim.setParameters({
            feed: this.state.simulation.feed,
            kill: this.state.simulation.kill,
          });
          this.reset();
        }
        break;
      case 'palette':
        this.state.setPalette(action.name);
        break;
      case 'parameter':
        this.state.setParameter(action.key, action.value);
        sim.setParameters({ [action.key]: this.state.simulation[action.key] });
        if (
          sim.isCollapsed(
            SIMULATION_METRICS.reseedMaxB,
            SIMULATION_METRICS.flatContrast,
          )
        ) {
          this._reseedFromCollapse();
        } else {
          this.state.onParametersChanged(sim.getMetrics(), { reseeded: false });
        }
        break;
      case 'speed':
        this.state.setSpeed(action.value);
        break;
      case 'simulation':
        this.handleSimulationAction(action.action);
        break;
      default:
        // Unknown action: safely ignored.
        break;
    }
    if (this.ui) this.ui.update(this.state.snapshot());
    this._syncProgressUI();
  }

  handleSimulationAction(name) {
    switch (name) {
      case 'reset':
        this.reset();
        break;
      case 'randomize':
        this.simulation.randomize();
        this._prewarmSimulation(Math.round(this.prewarmSteps * 0.7));
        this.state.resetProgress(this.simulation.getMetrics());
        break;
      case 'pause':
        this.state.setPaused(true);
        break;
      case 'resume':
        this.state.setPaused(false);
        break;
      default:
        break;
    }
  }

  /** Advances the simulation and updates the texture. Called from p.draw(). */
  update() {
    const progressInfo = this.state.progressSnapshot();
    if (!this.state.simulation.paused && progressInfo.status === 'running') {
      const steps = this.state.simulation.stepsPerFrame;
      this.simulation.step(steps);
      this.state.updateProgress(this.simulation.getMetrics(), steps);
    }
    this._syncProgressUI();

    this.texture.setPalette(this.state.texture.palette);
    this.texture.updateFromField(this.simulation.getB());

    if (this.uvDiagnostic) {
      this.renderer.setTexture(this._getCheckerImage());
    } else {
      this.renderer.setTexture(this.texture.getImage());
    }
  }

  /** Draws the WEBGL scene. Called from p.draw(). */
  render() {
    const p = this.p;
    if (typeof p.clear === 'function') {
      // Transparent canvas lets the CSS radial studio backdrop show through.
      p.clear();
    } else {
      p.background(14, 18, 24);
    }
    p.orbitControl(1, 1, 0.8); // interactive camera (rotate: drag, zoom: scroll/pinch)
    this._clampCameraZoom();
    this.renderer.draw();
  }

  /** Prevents zooming inside the fox or losing it in the far plane. */
  _clampCameraZoom() {
    const cam = this.p && this.p._renderer && this.p._renderer._curCamera;
    if (!cam || typeof cam.camera !== 'function') return;
    const dx = cam.eyeX - cam.centerX;
    const dy = cam.eyeY - cam.centerY;
    const dz = cam.eyeZ - cam.centerZ;
    const dist = Math.hypot(dx, dy, dz);
    const minDist = 360;
    const maxDist = 1600;
    if (dist > 0 && (dist < minDist || dist > maxDist)) {
      const clamped = Math.min(maxDist, Math.max(minDist, dist));
      const ratio = clamped / dist;
      cam.camera(
        cam.centerX + dx * ratio,
        cam.centerY + dy * ratio,
        cam.centerZ + dz * ratio,
        cam.centerX,
        cam.centerY,
        cam.centerZ,
        cam.upX,
        cam.upY,
        cam.upZ,
      );
    }
  }

  /** Full simulation reset (exposed for the UI / integration). */
  reset() {
    this.simulation.reset({ seedMode: 'default' });
    this._prewarmSimulation(this._getPrewarmSteps());
    this.state.resetProgress(this.simulation.getMetrics());
    this._syncProgressUI();
  }

  /** Uses deeper pre-warming for slow-dividing regimes like mitosis so patterns show immediately. */
  _getPrewarmSteps() {
    if (this.prewarmSteps <= 0) return 0;
    const { feed, kill } = this.state.simulation;
    const isMitosis =
      Math.abs(feed - PRESETS.mitosis.feed) < 0.002 &&
      Math.abs(kill - PRESETS.mitosis.kill) < 0.002;
    return isMitosis ? Math.round(this.prewarmSteps * 3) : this.prewarmSteps;
  }

  /** Re-seeds a collapsed/extinct field so parameter changes revive visible patterns. */
  _reseedFromCollapse() {
    this.simulation.reset({ seedMode: 'default' });
    const quickPrewarm = Math.min(SIMULATION_METRICS.reseedPrewarmSteps, this.prewarmSteps);
    this._prewarmSimulation(quickPrewarm);
    this.state.onParametersChanged(this.simulation.getMetrics(), { reseeded: true });
  }

  /** Advances the solver synchronously so initial/reset frames show live patterns. */
  _prewarmSimulation(steps) {
    if (this.simulation && steps > 0) {
      this.simulation.step(steps);
    }
  }

  /** Keeps the canvas fitted to the window size. */
  onResize() {
    this.p.resizeCanvas(this.p.windowWidth, this.p.windowHeight);
  }

  /**
   * Keyboard hook (wired from main.js). Ignores shortcuts while typing or
   * adjusting form controls.
   */
  handleKey(key, event) {
    const active = typeof document !== 'undefined' ? document.activeElement : null;
    const tag = active && active.tagName ? active.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (key === ' ' && tag === 'BUTTON') return;

    if (key === 'c' || key === 'C') {
      this.uvDiagnostic = !this.uvDiagnostic;
    } else if (key === ' ') {
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
      const status = this.state.progressSnapshot().status;
      if (!this.state.simulation.paused && (status === 'complete' || status === 'extinct')) {
        this.handleAction({ type: 'simulation', action: 'reset' });
      } else {
        this.handleAction({
          type: 'simulation',
          action: this.state.simulation.paused ? 'resume' : 'pause',
        });
      }
    } else if (key === 'r' || key === 'R') {
      this.handleAction({ type: 'simulation', action: 'reset' });
    } else if (key === 'h' || key === 'H') {
      if (this.ui && typeof this.ui.toggleCollapsed === 'function') {
        this.ui.toggleCollapsed();
      }
    }
  }

  /** Lazily builds a code-generated checkerboard p5.Image for UV verification. */
  _getCheckerImage() {
    if (this.checkerImage) return this.checkerImage;
    const p = this.p;
    const size = 256;
    const cells = 8;
    const cell = size / cells;
    const img = p.createImage(size, size);
    img.loadPixels();
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const on = ((Math.floor(x / cell) + Math.floor(y / cell)) & 1) === 0;
        const v = on ? 235 : 30;
        const i = (y * size + x) * 4;
        img.pixels[i] = on ? v : 40;
        img.pixels[i + 1] = v;
        img.pixels[i + 2] = on ? 40 : v;
        img.pixels[i + 3] = 255;
      }
    }
    img.updatePixels();
    this.checkerImage = img;
    return img;
  }

  /**
   * Wires status dismiss button and ephemeral interaction hint dismissal.
   */
  _setupDomHelpers() {
    if (typeof document === 'undefined') return;

    const statusEl = document.querySelector('#status');
    const closeBtn = document.querySelector('#status-close');
    if (statusEl && closeBtn && typeof closeBtn.addEventListener === 'function') {
      closeBtn.addEventListener('click', () => {
        statusEl.hidden = true;
      });
    }

    const hintEl = document.querySelector('#interaction-hint');
    if (!hintEl) return;
    const hideHint = () => {
      hintEl.classList.add('is-hidden');
    };
    const appEl = document.querySelector('#app');
    if (appEl && typeof appEl.addEventListener === 'function') {
      for (const evt of ['pointerdown', 'wheel', 'touchstart']) {
        appEl.addEventListener(evt, hideHint, { passive: true });
      }
    }
    if (typeof setTimeout === 'function') {
      setTimeout(hideHint, 9000);
    }
  }

  /** Syncs panel activity indicator and button state. */
  _syncProgressUI() {
    if (this.ui && typeof this.ui.updateProgress === 'function') {
      this.ui.updateProgress(this.state.progressSnapshot());
    }
  }

  /**
   * Shows a non-intrusive notice in #status (if present) when the model or the
   * shader failed to load. The app keeps running via AnimalRenderer's fallback.
   */
  _showNotice() {
    if (typeof document === 'undefined') return;
    const el = document.querySelector('#status');
    if (!el) return;
    const msgEl = (typeof el.querySelector === 'function' && el.querySelector('#status-message')) || el;
    const messages = [];
    if (this.modelFailed) messages.push('3D model failed to load — using fallback shape.');
    if (this.shaderFailed) messages.push('Phong shader failed to load — using basic lighting.');
    if (messages.length === 0) {
      msgEl.textContent = '';
      el.hidden = true;
      return;
    }
    msgEl.textContent = messages.join(' ');
    el.hidden = false;
  }
}
