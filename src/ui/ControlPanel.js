/**
 * PLACEHOLDER of the control panel. Owner: Ariadna.
 *
 * Emits user actions to App through onAction. Does NOT directly modify the
 * solver, the texture or the renderer (see docs/INTERFACES.md section 5 and
 * the architecture agreements).
 *
 * This Milestone 0 version shows the current state as text and a single
 * pause/resume button, enough to test the action cycle. Ariadna builds the
 * final presets, palettes and sliders here WITHOUT changing the public
 * signature.
 *
 * Public contract:
 *   new ControlPanel({ parent, initialState, onAction })
 *   ui.update(state)              // state = flat snapshot of the state
 *
 * Supported actions (emitted via onAction):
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

    // Provisional pause button: demonstrates the action flow.
    this.pauseButton = document.createElement('button');
    this.pauseButton.textContent = 'Pause / Resume';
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

  /** Reflects the current state in the UI (readable text for now). */
  update(state) {
    this._lastState = state;
    this.info.textContent = [
      `MILESTONE 0 - placeholder UI`,
      `feed:    ${Number(state.feed).toFixed(4)}`,
      `kill:    ${Number(state.kill).toFixed(4)}`,
      `speed:   ${state.speed} steps/frame`,
      `palette: ${state.palette}`,
      `state:   ${state.paused ? 'PAUSED' : 'running'}`,
    ].join('\n');
  }
}
