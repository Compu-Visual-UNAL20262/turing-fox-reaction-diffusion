/**
 * Control panel.
 *
 * Renders collapsible controls: sliders (feed/kill/speed), visual palette
 * swatches, preset buttons with active/custom status, and simulation actions.
 * Emits canonical actions through onAction (see docs/INTERFACES.md section 5);
 * it never touches the solver, the texture, or the shader directly.
 *
 * Public contract:
 *   new ControlPanel({ parent, initialState, onAction })
 *   ui.update(state) // flat snapshot: { feed, kill, speed, palette, paused }
 *   ui.toggleCollapsed(force?)
 */

import {
  DEFAULT_CONFIG,
  PALETTES,
  PALETTE_STOPS,
  PARAM_RANGES,
  PRESETS,
  PRESET_DESCRIPTIONS,
} from '../config.js';

/** Pointer/scroll events that would otherwise reach window and start p5 orbitControl(). */
const CAMERA_BLOCKING_EVENTS = ['mousedown', 'pointerdown', 'touchstart', 'wheel'];

const SLIDER_META = {
  feed: {
    label: 'Growth',
    sub: 'feed',
    ariaLabel: 'Growth (feed rate)',
    tooltip: 'Feed rate (F): adds chemical A. Higher values favor denser growth.',
  },
  kill: {
    label: 'Decay',
    sub: 'kill',
    ariaLabel: 'Decay (kill rate)',
    tooltip: 'Kill rate (k): removes chemical B. Balances stripe width vs. breakup.',
  },
  speed: {
    label: 'Speed',
    sub: '',
    ariaLabel: 'Simulation speed',
    tooltip: 'Simulation steps per frame (does not alter integration dt).',
  },
};

function paletteGradient(name) {
  const stops = PALETTE_STOPS[name];
  if (!stops || stops.length === 0) return '';
  const step = 100 / Math.max(1, stops.length - 1);
  const parts = stops.map(([r, g, b], idx) => `rgb(${r}, ${g}, ${b}) ${Math.round(idx * step)}%`);
  return `linear-gradient(135deg, ${parts.join(', ')})`;
}

export class ControlPanel {
  constructor({ parent, initialState, onAction }) {
    this.parent = parent;
    this.onAction = onAction || (() => {});
    this.collapsed = false;

    this.root = document.createElement('div');
    this.root.className = 'control-panel';
    this.root.setAttribute('role', 'group');
    this.root.setAttribute('aria-label', 'Reaction-Diffusion controls');
    this.root.setAttribute('data-palette', DEFAULT_CONFIG.palette);

    // Keep pointer/scroll interactions on the panel from propagating to window,
    // where p5 would interpret them as orbitControl() camera drags/zooms.
    for (const type of CAMERA_BLOCKING_EVENTS) {
      this.root.addEventListener(type, (event) => event.stopPropagation());
    }

    this._createHeader();

    this.body = document.createElement('div');
    this.body.className = 'control-panel__body';
    this.body.setAttribute('id', 'control-panel-body');
    this.root.appendChild(this.body);

    this.feedControl = this._createSlider('feed', PARAM_RANGES.feed);
    this.killControl = this._createSlider('kill', PARAM_RANGES.kill);
    this.speedControl = this._createSlider('speed', PARAM_RANGES.speed);

    this.paletteButtons = this._createPaletteSwatches(PALETTES);
    this.presetButtons = this._createPresetButtons();
    this._createProgressSection();
    this._createActionButtons();

    if (parent) parent.appendChild(this.root);

    this._lastState = null;
    this._lastProgress = {
      status: 'running',
      reason: '',
    };
    this._lastProgressKey = '';
    if (initialState) this.update(initialState);
  }

  /** Collapses or expands the panel body while keeping the header accessible. */
  toggleCollapsed(force) {
    this.collapsed = force === undefined ? !this.collapsed : Boolean(force);
    this.root.classList.toggle('is-collapsed', this.collapsed);
    this.body.hidden = this.collapsed;
    this.collapseButton.setAttribute('aria-expanded', String(!this.collapsed));
    this.collapseButton.textContent = this.collapsed ? 'Show' : 'Hide';
    return this.collapsed;
  }

  /**
   * Reflects a flat state snapshot in the controls. Defensive against null or
   * partial snapshots: missing fields are simply left untouched.
   */
  update(state) {
    if (!state || typeof state !== 'object') return;
    this._lastState = state;

    if (Number.isFinite(Number(state.feed))) {
      this.feedControl.slider.value = state.feed;
      this.feedControl.output.textContent = Number(state.feed).toFixed(4);
    }
    if (Number.isFinite(Number(state.kill))) {
      this.killControl.slider.value = state.kill;
      this.killControl.output.textContent = Number(state.kill).toFixed(4);
    }
    if (Number.isFinite(Number(state.speed))) {
      this.speedControl.slider.value = state.speed;
      this.speedControl.output.textContent = String(state.speed);
    }
    if (typeof state.palette === 'string' && state.palette) {
      this.root.setAttribute('data-palette', state.palette);
      this._highlightActivePalette(state.palette);
    }
    this._syncActionButton();
    this._highlightActivePreset(state);
  }

  /**
   * Updates the simulation activity bar, status label, collapsed header badge,
   * and primary action button. Defensive against null or partial inputs.
   */
  updateProgress(info) {
    if (!info || typeof info !== 'object') return;

    const status = info.status || this._lastProgress.status || 'running';
    const reason = typeof info.reason === 'string' ? info.reason : this._lastProgress.reason;

    this._lastProgress = { status, reason };

    const key = `${status}|${reason}`;
    if (key === this._lastProgressKey) return;
    this._lastProgressKey = key;

    this.root.setAttribute('data-sim-status', status);
    this.progressSection.setAttribute('data-status', status);

    let statusLabel = 'Evolving';
    let headerLabel = 'Evolving';
    let noteText = '';

    if (status === 'paused') {
      statusLabel = 'Paused';
      headerLabel = 'Paused';
    } else if (status === 'complete') {
      statusLabel = 'Settled';
      headerLabel = 'Done';
    } else if (status === 'extinct') {
      statusLabel = reason === 'uniform' ? 'Uniform coat' : 'Pattern faded';
      headerLabel = 'Faded';
      noteText = 'Adjust Growth/Decay or Reset to regrow.';
    }

    this.progressStatusText.textContent = statusLabel;
    this.headerStatusText.textContent = headerLabel;

    if (noteText) {
      this.progressNote.textContent = noteText;
      this.progressNote.hidden = false;
    } else {
      this.progressNote.textContent = '';
      this.progressNote.hidden = true;
    }

    this._syncActionButton();
  }

  _syncActionButton() {
    const paused = Boolean(this._lastState && this._lastState.paused);
    const status = this._lastProgress ? this._lastProgress.status : 'running';

    if (paused) {
      this.pauseButton.textContent = 'Resume';
      this.pauseButton.setAttribute('aria-label', 'Resume simulation (Space)');
      this.pauseButton.setAttribute('title', 'Pause or resume simulation (Space)');
    } else if (status === 'complete') {
      this.pauseButton.textContent = 'Replay';
      this.pauseButton.setAttribute('aria-label', 'Replay simulation from seeds (R)');
      this.pauseButton.setAttribute('title', 'Replay pattern from initial seeds (R)');
    } else if (status === 'extinct') {
      this.pauseButton.textContent = 'Re-seed';
      this.pauseButton.setAttribute('aria-label', 'Re-seed simulation (R)');
      this.pauseButton.setAttribute('title', 'Re-seed pattern from initial seeds (R)');
    } else {
      this.pauseButton.textContent = 'Pause';
      this.pauseButton.setAttribute('aria-label', 'Pause simulation (Space)');
      this.pauseButton.setAttribute('title', 'Pause or resume simulation (Space)');
    }
  }

  _highlightActivePalette(activeName) {
    for (const [name, button] of this.paletteButtons) {
      const active = name === activeName;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }

  /**
   * Marks the preset button whose feed/kill match the current state (within the
   * slider step tolerance) as active, or shows the Custom indicator otherwise.
   */
  _highlightActivePreset(state) {
    const feed = Number(state.feed);
    const kill = Number(state.kill);
    const feedTol = (PARAM_RANGES.feed.step || 0.0001) / 2;
    const killTol = (PARAM_RANGES.kill.step || 0.0001) / 2;
    let matchedName = null;

    for (const [name, button] of this.presetButtons) {
      const preset = PRESETS[name];
      const active =
        preset &&
        Math.abs(feed - preset.feed) <= feedTol &&
        Math.abs(kill - preset.kill) <= killTol;
      if (active) matchedName = name;
      button.classList.toggle('is-active', Boolean(active));
      button.setAttribute('aria-pressed', String(Boolean(active)));
    }

    const hasParams = Number.isFinite(feed) && Number.isFinite(kill);
    if (matchedName) {
      this.customBadge.hidden = true;
      this.presetNote.textContent = PRESET_DESCRIPTIONS[matchedName] || '';
    } else if (hasParams) {
      this.customBadge.hidden = false;
      this.presetNote.textContent = 'Manual feed & kill parameters';
    }
  }

  _createHeader() {
    const header = document.createElement('div');
    header.className = 'control-panel__header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'control-panel__title-wrap';

    const title = document.createElement('h2');
    title.className = 'control-panel__title';
    title.textContent = 'Reaction-Diffusion';

    this.headerStatus = document.createElement('span');
    this.headerStatus.className = 'control-panel__header-status';
    this.headerStatus.setAttribute('aria-hidden', 'true');

    const headerDot = document.createElement('span');
    headerDot.className = 'control-panel__status-dot';

    this.headerStatusText = document.createElement('span');
    this.headerStatusText.className = 'control-panel__header-status-text';
    this.headerStatusText.textContent = 'Evolving';

    this.headerStatus.append(headerDot, this.headerStatusText);
    titleWrap.append(title, this.headerStatus);

    this.collapseButton = document.createElement('button');
    this.collapseButton.type = 'button';
    this.collapseButton.className = 'control-panel__toggle';
    this.collapseButton.textContent = 'Hide';
    this.collapseButton.setAttribute('aria-expanded', 'true');
    this.collapseButton.setAttribute('aria-controls', 'control-panel-body');
    this.collapseButton.setAttribute('title', 'Collapse or expand panel (H)');
    this.collapseButton.addEventListener('click', () => {
      this.toggleCollapsed();
    });

    header.append(titleWrap, this.collapseButton);
    this.root.appendChild(header);
  }

  _createSlider(key, range) {
    const meta = SLIDER_META[key];
    const group = document.createElement('label');
    group.className = 'control-panel__control';
    group.setAttribute('title', meta.tooltip);

    const header = document.createElement('span');
    header.className = 'control-panel__label';

    const titleWrap = document.createElement('span');
    titleWrap.className = 'control-panel__label-text';
    titleWrap.textContent = meta.label;
    if (meta.sub) {
      const sub = document.createElement('span');
      sub.className = 'control-panel__sub';
      sub.textContent = ` (${meta.sub})`;
      titleWrap.appendChild(sub);
    }

    const output = document.createElement('output');
    output.className = 'control-panel__value';
    header.append(titleWrap, output);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = String(range.min);
    slider.max = String(range.max);
    slider.step = String(range.step);
    slider.setAttribute('aria-label', meta.ariaLabel);

    slider.addEventListener('input', () => {
      const value =
        key === 'speed' ? Number.parseInt(slider.value, 10) : Number(slider.value);
      this.onAction(
        key === 'speed'
          ? { type: 'speed', value }
          : { type: 'parameter', key, value },
      );
    });

    group.append(header, slider);
    this.body.appendChild(group);
    return { slider, output };
  }

  _createPaletteSwatches(options) {
    const group = document.createElement('div');
    group.className = 'control-panel__palettes';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Color palette');

    const label = document.createElement('span');
    label.className = 'control-panel__label';
    label.textContent = 'Palette';
    group.appendChild(label);

    const grid = document.createElement('div');
    grid.className = 'control-panel__swatch-grid';
    const map = new Map();

    for (const name of options) {
      const displayName = name[0].toUpperCase() + name.slice(1);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'control-panel__swatch';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('title', `${displayName} palette (visual color only)`);

      const chip = document.createElement('span');
      chip.className = 'control-panel__swatch-chip';
      chip.setAttribute('aria-hidden', 'true');
      if (chip.style) {
        chip.style.background = paletteGradient(name);
      }

      const text = document.createElement('span');
      text.className = 'control-panel__swatch-name';
      text.textContent = displayName;

      button.append(chip, text);
      button.addEventListener('click', () => {
        this.onAction({ type: 'palette', name });
      });

      grid.appendChild(button);
      map.set(name, button);
    }

    group.appendChild(grid);
    this.body.appendChild(group);
    return map;
  }

  _createPresetButtons() {
    const group = document.createElement('div');
    group.className = 'control-panel__presets';

    const header = document.createElement('div');
    header.className = 'control-panel__label';

    const label = document.createElement('span');
    label.textContent = 'Preset';

    this.customBadge = document.createElement('span');
    this.customBadge.className = 'control-panel__badge';
    this.customBadge.textContent = 'Custom';
    this.customBadge.hidden = true;

    header.append(label, this.customBadge);
    group.appendChild(header);

    const buttons = document.createElement('div');
    buttons.className = 'control-panel__button-row';
    const map = new Map();
    for (const name of Object.keys(PRESETS)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name[0].toUpperCase() + name.slice(1);
      button.setAttribute('aria-pressed', 'false');
      if (PRESET_DESCRIPTIONS[name]) {
        button.setAttribute('title', PRESET_DESCRIPTIONS[name]);
      }
      button.addEventListener('click', () => {
        this.onAction({ type: 'preset', name });
      });
      buttons.appendChild(button);
      map.set(name, button);
    }
    group.appendChild(buttons);

    this.presetNote = document.createElement('p');
    this.presetNote.className = 'control-panel__preset-note';
    this.presetNote.textContent = PRESET_DESCRIPTIONS.default || '';
    group.appendChild(this.presetNote);

    this.body.appendChild(group);
    return map;
  }

  _createProgressSection() {
    this.progressSection = document.createElement('div');
    this.progressSection.className = 'control-panel__progress';
    this.progressSection.setAttribute('data-status', 'running');

    const header = document.createElement('div');
    header.className = 'control-panel__label';

    const statusWrap = document.createElement('span');
    statusWrap.className = 'control-panel__status';
    statusWrap.setAttribute('role', 'status');
    statusWrap.setAttribute('aria-live', 'polite');

    const dot = document.createElement('span');
    dot.className = 'control-panel__status-dot';
    dot.setAttribute('aria-hidden', 'true');

    this.progressStatusText = document.createElement('span');
    this.progressStatusText.className = 'control-panel__status-text';
    this.progressStatusText.textContent = 'Evolving';

    statusWrap.append(dot, this.progressStatusText);
    header.append(statusWrap);

    this.progressNote = document.createElement('p');
    this.progressNote.className = 'control-panel__progress-note';
    this.progressNote.hidden = true;

    this.progressSection.append(header, this.progressNote);
    this.body.appendChild(this.progressSection);
  }

  _createActionButtons() {
    const row = document.createElement('div');
    row.className = 'control-panel__button-row control-panel__actions';

    this.pauseButton = document.createElement('button');
    this.pauseButton.type = 'button';
    this.pauseButton.className = 'control-panel__btn--primary';
    this.pauseButton.textContent = 'Pause';
    this.pauseButton.setAttribute('aria-label', 'Pause simulation (Space)');
    this.pauseButton.setAttribute('title', 'Pause or resume simulation (Space)');
    this.pauseButton.addEventListener('click', () => {
      const paused = Boolean(this._lastState && this._lastState.paused);
      const status = this._lastProgress && this._lastProgress.status;
      if (!paused && (status === 'complete' || status === 'extinct')) {
        this.onAction({ type: 'simulation', action: 'reset' });
        return;
      }
      this.onAction({
        type: 'simulation',
        action: paused ? 'resume' : 'pause',
      });
    });

    const resetButton = document.createElement('button');
    resetButton.type = 'button';
    resetButton.className = 'control-panel__btn--secondary';
    resetButton.textContent = 'Reset';
    resetButton.setAttribute('title', 'Restore initial seeds (R)');
    resetButton.addEventListener('click', () => {
      this.onAction({ type: 'simulation', action: 'reset' });
    });

    const randomizeButton = document.createElement('button');
    randomizeButton.type = 'button';
    randomizeButton.className = 'control-panel__btn--secondary';
    randomizeButton.textContent = 'Randomize';
    randomizeButton.setAttribute('title', 'Scatter random seed patches');
    randomizeButton.addEventListener('click', () => {
      this.onAction({ type: 'simulation', action: 'randomize' });
    });

    row.append(this.pauseButton, resetButton, randomizeButton);
    this.body.appendChild(row);
  }
}
