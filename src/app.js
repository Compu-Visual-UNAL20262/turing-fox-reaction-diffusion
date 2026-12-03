/**
 * App: application coordinator. Owner: Angel.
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
import { DEFAULT_LIGHTING, MODEL_PATH } from './config.js';

const PHONG_VERT_PATH = 'assets/shaders/phong.vert';
const PHONG_FRAG_PATH = 'assets/shaders/phong.frag';

export class App {
  /**
   * @param {object} p p5 instance (instance mode).
   */
  constructor(p) {
    this.p = p;
    this.state = new State();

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
    // never the shipped default texture (see docs/ASSET_POLICY.md).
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

    p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL);
    // The RD texture does not depend on screen density (performance decision).
    p.pixelDensity(1);

    const { width, height } = this.state.simulation;

    this.simulation = new ReactionDiffusion(width, height, {
      DA: this.state.simulation.DA,
      DB: this.state.simulation.DB,
      feed: this.state.simulation.feed,
      kill: this.state.simulation.kill,
      dt: this.state.simulation.dt,
    });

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
  }

  /** Translates UI actions into state changes. */
  handleAction(action) {
    const sim = this.simulation;
    switch (action.type) {
      case 'preset':
        this.state.setPreset(action.name);
        sim.setParameters({
          feed: this.state.simulation.feed,
          kill: this.state.simulation.kill,
        });
        break;
      case 'palette':
        this.state.setPalette(action.name);
        break;
      case 'parameter':
        this.state.setParameter(action.key, action.value);
        sim.setParameters({ [action.key]: this.state.simulation[action.key] });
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
  }

  handleSimulationAction(name) {
    switch (name) {
      case 'reset':
        this.simulation.reset({ seedMode: 'default' });
        break;
      case 'randomize':
        this.simulation.randomize();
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
    if (!this.state.simulation.paused) {
      this.simulation.step(this.state.simulation.stepsPerFrame);
    }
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
    p.background(18);
    p.orbitControl(); // interactive camera (rotate: drag, zoom: scroll/pinch)
    this.renderer.draw();
  }

  /** Full simulation reset (exposed for the UI / integration). */
  reset() {
    this.simulation.reset({ seedMode: 'default' });
  }

  /** Keeps the canvas fitted to the window size. */
  onResize() {
    this.p.resizeCanvas(this.p.windowWidth, this.p.windowHeight);
  }

  /**
   * Keyboard hook (wired from main.js). 'C' toggles the UV checkerboard
   * diagnostic without disturbing the running simulation.
   */
  handleKey(key) {
    if (key === 'c' || key === 'C') {
      this.uvDiagnostic = !this.uvDiagnostic;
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
   * Shows a non-intrusive notice in #status (if present) when the model or the
   * shader failed to load. The app keeps running via AnimalRenderer's fallback.
   */
  _showNotice() {
    if (typeof document === 'undefined') return;
    const el = document.querySelector('#status');
    if (!el) return;
    const messages = [];
    if (this.modelFailed) messages.push('3D model failed to load — using fallback shape.');
    if (this.shaderFailed) messages.push('Phong shader failed to load — using basic lighting.');
    if (messages.length === 0) {
      el.textContent = '';
      el.hidden = true;
      return;
    }
    el.textContent = messages.join(' ');
    el.hidden = false;
  }
}
