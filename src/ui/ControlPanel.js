import { PALETTES, PARAM_RANGES, PRESETS } from '../config.js';

export class ControlPanel {
  constructor({ parent, initialState, onAction }) {
    this.parent = parent;
    this.onAction = onAction || (() => {});

    this.root = document.createElement('div');
    this.root.className = 'control-panel';

    const title = document.createElement('h2');
    title.className = 'control-panel__title';
    title.textContent = 'Reaction-Diffusion';
    this.root.appendChild(title);

    this.feedControl = this._createSlider(
      'Feed',
      'feed',
      PARAM_RANGES.feed
    );
    this.killControl = this._createSlider(
      'Kill',
      'kill',
      PARAM_RANGES.kill
    );
    this.speedControl = this._createSlider(
      'Speed',
      'speed',
      PARAM_RANGES.speed
    );

    this.paletteControl = this._createSelect(
      'Palette',
      'palette',
      PALETTES
    );

    this.presets = this._createPresetButtons();
    this.actions = this._createActionButtons();

    if (parent) parent.appendChild(this.root);

    this._lastState = null;
    if (initialState) this.update(initialState);
  }

  update(state) {
    this._lastState = state;
    this.feedControl.slider.value = state.feed;
    this.feedControl.output.textContent = Number(state.feed).toFixed(4);
    this.killControl.slider.value = state.kill;
    this.killControl.output.textContent = Number(state.kill).toFixed(4);
    this.speedControl.slider.value = state.speed;
    this.speedControl.output.textContent = String(state.speed);
    this.paletteControl.select.value = state.palette;
    this.pauseButton.textContent = state.paused ? 'Resume' : 'Pause';
  }

  _createSlider(labelText, key, range) {
    const group = document.createElement('label');
    group.className = 'control-panel__control';

    const header = document.createElement('span');
    header.className = 'control-panel__label';
    header.textContent = labelText;

    const output = document.createElement('output');
    output.className = 'control-panel__value';
    header.appendChild(output);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = String(range.min);
    slider.max = String(range.max);
    slider.step = String(range.step);

    slider.addEventListener('input', () => {
      const value = key === 'speed'
        ? Number.parseInt(slider.value, 10)
        : Number(slider.value);
      this.onAction(
        key === 'speed'
          ? { type: 'speed', value }
          : { type: 'parameter', key, value }
      );
    });

    group.appendChild(header);
    group.appendChild(slider);
    this.root.appendChild(group);
    return { slider, output };
  }

  _createSelect(labelText, key, options) {
    const group = document.createElement('label');
    group.className = 'control-panel__control';

    const header = document.createElement('span');
    header.className = 'control-panel__label';
    header.textContent = labelText;

    const select = document.createElement('select');
    for (const name of options) {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name[0].toUpperCase() + name.slice(1);
      select.appendChild(option);
    }
    select.addEventListener('change', () => {
      this.onAction({ type: key, name: select.value });
    });

    group.appendChild(header);
    group.appendChild(select);
    this.root.appendChild(group);
    return { select };
  }

  _createPresetButtons() {
    const group = document.createElement('div');
    group.className = 'control-panel__presets';
    const label = document.createElement('span');
    label.className = 'control-panel__label';
    label.textContent = 'Preset';
    group.appendChild(label);

    const buttons = document.createElement('div');
    buttons.className = 'control-panel__button-row';
    for (const name of Object.keys(PRESETS)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name[0].toUpperCase() + name.slice(1);
      button.addEventListener('click', () => {
        this.onAction({ type: 'preset', name });
      });
      buttons.appendChild(button);
    }
    group.appendChild(buttons);
    this.root.appendChild(group);
  }

  _createActionButtons() {
    const row = document.createElement('div');
    row.className = 'control-panel__button-row control-panel__actions';

    this.pauseButton = document.createElement('button');
    this.pauseButton.type = 'button';
    this.pauseButton.textContent = 'Pause';
    this.pauseButton.addEventListener('click', () => {
      const paused = Boolean(this._lastState && this._lastState.paused);
      this.onAction({
        type: 'simulation',
        action: paused ? 'resume' : 'pause',
      });
    });

    const resetButton = document.createElement('button');
    resetButton.type = 'button';
    resetButton.textContent = 'Reset';
    resetButton.addEventListener('click', () => {
      this.onAction({ type: 'simulation', action: 'reset' });
    });

    const randomizeButton = document.createElement('button');
    randomizeButton.type = 'button';
    randomizeButton.textContent = 'Randomize';
    randomizeButton.addEventListener('click', () => {
      this.onAction({ type: 'simulation', action: 'randomize' });
    });

    row.append(this.pauseButton, resetButton, randomizeButton);
    this.root.appendChild(row);
  }
}
