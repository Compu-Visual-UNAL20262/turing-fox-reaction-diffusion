/**
 * App: coordinador de la aplicacion. Responsable: Angel.
 *
 * No contiene la implementacion interna de ningun modulo. Su trabajo es:
 *  - mantener el estado global (State),
 *  - instanciar solver, textura, renderer y UI,
 *  - ejecutar el ciclo del frame (update/render),
 *  - traducir las acciones de la UI en cambios de estado.
 *
 * El orden del frame sigue docs/INTERFACES.md (seccion 6):
 *   simular -> leer B -> actualizar textura -> aplicar al renderer -> dibujar.
 */

import { State } from './core/State.js';
import { ReactionDiffusion } from './core/ReactionDiffusion.js';
import { TextureGenerator } from './texture/TextureGenerator.js';
import { AnimalRenderer } from './model/AnimalRenderer.js';
import { ControlPanel } from './ui/ControlPanel.js';
import { DEFAULT_LIGHTING } from './config.js';

export class App {
  /**
   * @param {object} p Instancia de p5 (modo instancia).
   */
  constructor(p) {
    this.p = p;
    this.state = new State();

    this.simulation = null;
    this.texture = null;
    this.renderer = null;
    this.ui = null;
  }

  /** Crea el canvas WEBGL y monta los modulos. Se llama desde p.setup(). */
  setup() {
    const p = this.p;

    p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL);
    // La textura RD no depende de la densidad de pantalla (decision de perf).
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

    // En Milestone 0 el renderer no recibe aun OBJ ni shader (placeholders).
    this.renderer = new AnimalRenderer(p, null, null);
    this.renderer.setLighting(DEFAULT_LIGHTING);

    this.ui = new ControlPanel({
      parent: document.querySelector('#controls'),
      initialState: this.state.snapshot(),
      onAction: (action) => this.handleAction(action),
    });
  }

  /** Traduce acciones de la UI en cambios de estado. */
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
        // Accion desconocida: se ignora de forma segura.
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

  /** Avanza la simulacion y actualiza la textura. Se llama desde p.draw(). */
  update() {
    if (!this.state.simulation.paused) {
      this.simulation.step(this.state.simulation.stepsPerFrame);
    }
    this.texture.setPalette(this.state.texture.palette);
    this.texture.updateFromField(this.simulation.getB());
    this.renderer.setTexture(this.texture.getImage());
  }

  /** Dibuja la escena WEBGL. Se llama desde p.draw(). */
  render() {
    const p = this.p;
    p.background(18);
    p.orbitControl(); // camara interactiva provisional
    this.renderer.draw();
  }

  /** Reinicio completo de la simulacion (expuesto para la UI / integracion). */
  reset() {
    this.simulation.reset({ seedMode: 'default' });
  }

  /** Mantiene el canvas ajustado al tamano de la ventana. */
  onResize() {
    this.p.resizeCanvas(this.p.windowWidth, this.p.windowHeight);
  }
}
