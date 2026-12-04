import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { installMockDocument, uninstallMockDocument } from './helpers/mock-dom.js';
import { PARAM_RANGES, PRESETS, PALETTES } from '../src/config.js';
import { State } from '../src/core/State.js';
import { ReactionDiffusion } from '../src/core/ReactionDiffusion.js';

// ControlPanel imports from ../config.js only; it needs a global `document`.
let ControlPanel;

function mountPanel({ initialState } = {}) {
  const doc = globalThis.document;
  const parent = doc.createElement('aside');
  const actions = [];
  const ui = new ControlPanel({
    parent,
    initialState,
    onAction: (a) => actions.push(a),
  });
  return { ui, parent, actions };
}

/** Finds the slider input inside the group labelled `labelText`. */
function findSlider(ui, which) {
  return ui[`${which}Control`].slider;
}

describe('ControlPanel — Section B (UI)', () => {
  beforeEach(async () => {
    installMockDocument();
    ({ ControlPanel } = await import('../src/ui/ControlPanel.js'));
  });
  afterEach(() => {
    uninstallMockDocument();
  });

  it('emits canonical parameter/speed actions when sliders change', () => {
    const { ui, actions } = mountPanel();

    const feed = findSlider(ui, 'feed');
    feed.value = '0.0545';
    feed.dispatch('input');
    assert.deepEqual(actions.at(-1), { type: 'parameter', key: 'feed', value: 0.0545 });

    const kill = findSlider(ui, 'kill');
    kill.value = '0.0649';
    kill.dispatch('input');
    assert.deepEqual(actions.at(-1), { type: 'parameter', key: 'kill', value: 0.0649 });

    const speed = findSlider(ui, 'speed');
    speed.value = '8';
    speed.dispatch('input');
    assert.deepEqual(actions.at(-1), { type: 'speed', value: 8 });
  });

  it('emits a canonical palette action from the palette swatch chips', () => {
    const { ui, actions } = mountPanel();
    assert.deepEqual(Array.from(ui.paletteButtons.keys()), PALETTES);

    ui.paletteButtons.get('ocean').dispatch('click');
    assert.deepEqual(actions.at(-1), { type: 'palette', name: 'ocean' });
  });

  it('emits canonical preset actions for every preset', () => {
    const { ui, actions } = mountPanel();
    for (const name of Object.keys(PRESETS)) {
      ui.presetButtons.get(name).dispatch('click');
      assert.deepEqual(actions.at(-1), { type: 'preset', name });
    }
  });

  it('emits canonical simulation actions (reset, randomize, pause/resume)', () => {
    const { ui, parent, actions } = mountPanel({ initialState: { paused: false } });

    // The action row holds Pause, Reset, Randomize in order.
    const buttons = parent.querySelectorAll('button').filter(
      (b) => ['Pause', 'Resume', 'Reset', 'Randomize'].includes(b.textContent),
    );
    const reset = buttons.find((b) => b.textContent === 'Reset');
    const randomize = buttons.find((b) => b.textContent === 'Randomize');

    reset.dispatch('click');
    assert.deepEqual(actions.at(-1), { type: 'simulation', action: 'reset' });

    randomize.dispatch('click');
    assert.deepEqual(actions.at(-1), { type: 'simulation', action: 'randomize' });

    // Pause toggles based on the last known state.
    ui.pauseButton.dispatch('click');
    assert.deepEqual(actions.at(-1), { type: 'simulation', action: 'pause' });

    ui.update({ paused: true });
    ui.pauseButton.dispatch('click');
    assert.deepEqual(actions.at(-1), { type: 'simulation', action: 'resume' });
  });

  it('sliders respect min/max/step from PARAM_RANGES', () => {
    const { ui } = mountPanel();
    for (const which of ['feed', 'kill', 'speed']) {
      const slider = findSlider(ui, which);
      const range = PARAM_RANGES[which];
      assert.equal(slider.type, 'range');
      assert.equal(slider.min, String(range.min));
      assert.equal(slider.max, String(range.max));
      assert.equal(slider.step, String(range.step));
    }
  });

  it('ui.update(state) reflects values, palette and Pause/Resume label', () => {
    const { ui } = mountPanel();
    ui.update({ feed: 0.0545, kill: 0.0649, speed: 8, palette: 'lava', paused: false });

    assert.equal(ui.feedControl.output.textContent, '0.0545');
    assert.equal(ui.killControl.output.textContent, '0.0649');
    assert.equal(ui.speedControl.output.textContent, '8');
    assert.equal(ui.paletteButtons.get('lava').getAttribute('aria-pressed'), 'true');
    assert.equal(ui.paletteButtons.get('ocean').getAttribute('aria-pressed'), 'false');
    assert.equal(ui.pauseButton.textContent, 'Pause');
    assert.equal(ui.pauseButton.getAttribute('aria-pressed'), null);

    ui.update({ feed: 0.0545, kill: 0.0649, speed: 8, palette: 'lava', paused: true });
    assert.equal(ui.pauseButton.textContent, 'Resume');
    assert.equal(ui.pauseButton.getAttribute('aria-label'), 'Resume simulation (Space)');
    assert.equal(ui.root.getAttribute('data-palette'), 'lava');
  });

  it('highlights the active preset via is-active and aria-pressed and shows Custom when unmatched', () => {
    const { ui } = mountPanel();
    ui.update({ feed: PRESETS.mitosis.feed, kill: PRESETS.mitosis.kill, speed: 5, palette: 'frog', paused: false });
    assert.ok(ui.presetButtons.get('mitosis').classList.contains('is-active'));
    assert.equal(ui.presetButtons.get('mitosis').getAttribute('aria-pressed'), 'true');
    assert.equal(ui.presetButtons.get('coral').getAttribute('aria-pressed'), 'false');
    assert.equal(ui.customBadge.hidden, true);

    ui.update({ feed: 0.0512, kill: 0.0615, speed: 5, palette: 'frog', paused: false });
    assert.equal(ui.presetButtons.get('mitosis').getAttribute('aria-pressed'), 'false');
    assert.equal(ui.customBadge.hidden, false);
  });

  it('toggles collapsed state cleanly', () => {
    const { ui } = mountPanel();
    assert.equal(ui.collapsed, false);
    assert.equal(ui.collapseButton.getAttribute('aria-expanded'), 'true');

    ui.toggleCollapsed();
    assert.equal(ui.collapsed, true);
    assert.equal(ui.body.hidden, true);
    assert.equal(ui.collapseButton.getAttribute('aria-expanded'), 'false');
    assert.ok(ui.root.classList.contains('is-collapsed'));
  });

  it('update(state) is defensive against null and partial snapshots', () => {
    const { ui } = mountPanel({ initialState: { feed: 0.05, kill: 0.06, speed: 5, palette: 'frog', paused: false } });
    const before = ui.feedControl.output.textContent;

    assert.doesNotThrow(() => ui.update(null));
    assert.doesNotThrow(() => ui.update(undefined));
    assert.doesNotThrow(() => ui.update({}));
    // A partial snapshot updates only what it carries; no "NaN" is written.
    ui.update({ palette: 'ocean' });
    assert.equal(ui.paletteButtons.get('ocean').getAttribute('aria-pressed'), 'true');
    assert.equal(ui.feedControl.output.textContent, before);
    assert.ok(!ui.feedControl.output.textContent.includes('NaN'));
  });

  it('Speed control maps to stepsPerFrame (not dt) through State', () => {
    const state = new State();
    const dtBefore = state.simulation.dt;
    // Simulate what App does on a 'speed' action.
    state.setSpeed(9);
    assert.equal(state.simulation.stepsPerFrame, 9);
    assert.equal(state.simulation.dt, dtBefore);
  });

  it('Pause freezes the B field and Resume continues from the current state', () => {
    const state = new State();
    const rd = new ReactionDiffusion(32, 32, {
      feed: state.simulation.feed,
      kill: state.simulation.kill,
      dt: state.simulation.dt,
    });

    // App.update semantics: step only when not paused.
    const stepIfRunning = () => {
      if (!state.simulation.paused) rd.step(state.simulation.stepsPerFrame);
    };

    stepIfRunning();
    const pausedSnapshot = Array.from(rd.getB());

    state.setPaused(true);
    stepIfRunning();
    stepIfRunning();
    assert.deepEqual(Array.from(rd.getB()), pausedSnapshot, 'B must not change while paused');

    state.setPaused(false);
    stepIfRunning();
    assert.notDeepEqual(Array.from(rd.getB()), pausedSnapshot, 'B must evolve after resume');
  });

  it('updateProgress renders running, paused, complete, and extinct states with Replay/Re-seed action', () => {
    const { ui, actions } = mountPanel({
      initialState: { feed: 0.055, kill: 0.062, speed: 5, palette: 'fox', paused: false },
    });

    ui.updateProgress({ status: 'running', reason: '' });
    assert.equal(ui.progressSection.getAttribute('data-status'), 'running');
    assert.equal(ui.progressStatusText.textContent, 'Evolving');
    assert.equal(ui.headerStatusText.textContent, 'Evolving');
    assert.equal(ui.progressNote.hidden, true);
    assert.equal(ui.pauseButton.textContent, 'Pause');

    ui.updateProgress({ status: 'complete', reason: 'settled' });
    assert.equal(ui.progressSection.getAttribute('data-status'), 'complete');
    assert.equal(ui.progressStatusText.textContent, 'Settled');
    assert.equal(ui.headerStatusText.textContent, 'Done');
    assert.equal(ui.progressNote.hidden, true);
    assert.equal(ui.pauseButton.textContent, 'Replay');

    ui.pauseButton.dispatch('click');
    assert.deepEqual(actions.at(-1), { type: 'simulation', action: 'reset' });

    ui.updateProgress({ status: 'extinct', reason: 'faded' });
    assert.equal(ui.progressSection.getAttribute('data-status'), 'extinct');
    assert.equal(ui.progressStatusText.textContent, 'Pattern faded');
    assert.equal(ui.headerStatusText.textContent, 'Faded');
    assert.equal(ui.pauseButton.textContent, 'Re-seed');
    assert.equal(ui.progressNote.hidden, false);

    ui.pauseButton.dispatch('click');
    assert.deepEqual(actions.at(-1), { type: 'simulation', action: 'reset' });

    assert.doesNotThrow(() => ui.updateProgress(null));
    assert.doesNotThrow(() => ui.updateProgress({}));
  });
});
