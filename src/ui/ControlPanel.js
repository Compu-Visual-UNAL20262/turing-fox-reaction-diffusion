/**
 * PLACEHOLDER del panel de controles. Responsable: Ariadna.
 *
 * Emite acciones de usuario hacia la App mediante onAction. NO modifica
 * directamente el solver, la textura ni el renderer (ver docs/INTERFACES.md
 * seccion 5 y los acuerdos de arquitectura).
 *
 * Esta version de Milestone 0 muestra el estado actual como texto y un unico
 * boton de pausa/reanudar, suficiente para probar el ciclo de acciones.
 * Ariadna construye aqui presets, paletas y sliders definitivos SIN cambiar la
 * firma publica.
 *
 * Contrato publico:
 *   new ControlPanel({ parent, initialState, onAction })
 *   ui.update(state)              // state = snapshot plano del estado
 *
 * Acciones admitidas (se emiten por onAction):
 *   { type: 'preset', name }
 *   { type: 'palette', name }
 *   { type: 'parameter', key, value }
 *   { type: 'speed', value }
 *   { type: 'simulation', action: 'reset'|'randomize'|'pause'|'resume' }
 */
export class ControlPanel {
  constructor({ parent, initialState, onAction }) {
    this.parent = parent;
    this.onAction = onAction || (() => {});

    this.root = document.createElement('div');
    this.root.className = 'control-panel';

    this.info = document.createElement('pre');
    this.info.className = 'control-panel__info';
    this.root.appendChild(this.info);

    // Boton de pausa provisional: demuestra el flujo de acciones.
    this.pauseButton = document.createElement('button');
    this.pauseButton.textContent = 'Pausar / Reanudar';
    this.pauseButton.addEventListener('click', () => {
      const paused = this._lastState && this._lastState.paused;
      this.onAction({
        type: 'simulation',
        action: paused ? 'resume' : 'pause',
      });
    });
    this.root.appendChild(this.pauseButton);

    if (parent) parent.appendChild(this.root);

    this._lastState = null;
    if (initialState) this.update(initialState);
  }

  /** Refleja el estado actual en la interfaz (texto legible por ahora). */
  update(state) {
    this._lastState = state;
    this.info.textContent = [
      `MILESTONE 0 - placeholder UI`,
      `feed:    ${Number(state.feed).toFixed(4)}`,
      `kill:    ${Number(state.kill).toFixed(4)}`,
      `speed:   ${state.speed} pasos/frame`,
      `palette: ${state.palette}`,
      `estado:  ${state.paused ? 'PAUSA' : 'corriendo'}`,
    ].join('\n');
  }
}
