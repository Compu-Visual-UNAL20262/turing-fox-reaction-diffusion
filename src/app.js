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
  }

  preload() {
    const p = this.p;

    this.foxModel = p.loadModel(MODEL_PATH, {
      normalize: false,
      failureCallback: (err) => {
        console.error(`Failed to load model "${MODEL_PATH}":`, err);
        this.foxModel = null;
      },
    });

    this.phongShader = p.loadShader(
      PHONG_VERT_PATH,
      PHONG_FRAG_PATH,
      undefined,
      (err) => {
        console.error('Failed to load Phong shader:', err);
        this.phongShader = null;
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

    this.ui = new ControlPanel({
      parent: document.querySelector('#controls'),
      initialState: this.state.snapshot(),
      onAction: (action) => this.handleAction(action),
    });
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
    this.ui.update(this.state.snapshot());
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
    this.renderer.setTexture(this.texture.getImage());
  }

  /** Draws the WEBGL scene. Called from p.draw(). */
  render() {
    const p = this.p;
    p.background(18);
    p.orbitControl(); // provisional interactive camera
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
}
