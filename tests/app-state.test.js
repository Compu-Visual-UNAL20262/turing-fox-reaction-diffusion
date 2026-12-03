import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { installMockDocument, uninstallMockDocument, MockElement } from './helpers/mock-dom.js';
import { State } from '../src/core/State.js';
import { DEFAULT_CONFIG, PRESETS, PARAM_RANGES } from '../src/config.js';

let App;

/**
 * Mock p5 instance covering only what App/AnimalRenderer/TextureGenerator use.
 * loadModel/loadShader can be told to fail so the failureCallback path runs.
 */
function createMockP5(options = {}) {
  const { failModel = false, failShader = false } = options;
  const calls = [];
  const p = {
    calls,
    WEBGL: 'webgl',
    NORMAL: 'normal',
    windowWidth: 800,
    windowHeight: 600,
    key: '',
    createCanvas(w, h, mode) { calls.push(['createCanvas', w, h, mode]); },
    pixelDensity(v) { calls.push(['pixelDensity', v]); },
    resizeCanvas(w, h) { calls.push(['resizeCanvas', w, h]); },
    background(v) { calls.push(['background', v]); },
    clear() { calls.push(['clear']); },
    orbitControl() { calls.push(['orbitControl']); },
    createImage(w, h) {
      return {
        width: w,
        height: h,
        pixels: new Uint8ClampedArray(w * h * 4),
        loadPixels() {},
        updatePixels() {},
      };
    },
    loadModel(path, opts) {
      if (failModel) {
        opts.failureCallback(new Error('mock model load failure'));
        return null;
      }
      return { vertices: [{ x: 0, y: 1, z: 0 }] };
    },
    loadShader(_v, _f, _ok, fail) {
      if (failShader) {
        fail(new Error('mock shader load failure'));
        return null;
      }
      return { uniforms: {}, setUniform(n, val) { this.uniforms[n] = val; } };
    },
    // Renderer draw() primitives (fallback + shader paths).
    textureMode() {}, shader() {}, resetShader() {},
    push() {}, pop() {}, scale() {}, rotateX() {}, rotateY() {}, rotateZ() {},
    translate() {}, noStroke() {}, model() {}, ambientLight() {},
    directionalLight() {}, texture() {}, normalMaterial() {}, sphere() {},
  };
  return p;
}

function bootApp(p) {
  const app = new App(p);
  app.preload();
  app.setup();
  return app;
}

describe('State — Section D (global state)', () => {
  it('initializes from DEFAULT_CONFIG', () => {
    const s = new State();
    assert.equal(s.simulation.feed, DEFAULT_CONFIG.simulation.feed);
    assert.equal(s.simulation.kill, DEFAULT_CONFIG.simulation.kill);
    assert.equal(s.simulation.stepsPerFrame, DEFAULT_CONFIG.simulation.stepsPerFrame);
    assert.equal(s.texture.palette, DEFAULT_CONFIG.palette);
    assert.equal(s.simulation.paused, DEFAULT_CONFIG.paused);
    // scene transform state was intentionally removed.
    assert.equal(s.scene, undefined);
  });

  it('setPreset applies feed/kill and rejects unknown presets', () => {
    const s = new State();
    assert.equal(s.setPreset('mitosis'), true);
    assert.equal(s.simulation.feed, PRESETS.mitosis.feed);
    assert.equal(s.simulation.kill, PRESETS.mitosis.kill);
    assert.equal(s.setPreset('nope'), false);
  });

  it('setPalette changes only the palette', () => {
    const s = new State();
    s.setPalette('ocean');
    assert.equal(s.texture.palette, 'ocean');
  });

  it('setParameter clamps feed/kill to PARAM_RANGES', () => {
    const s = new State();
    s.setParameter('feed', 999);
    assert.equal(s.simulation.feed, PARAM_RANGES.feed.max);
    s.setParameter('feed', -1);
    assert.equal(s.simulation.feed, PARAM_RANGES.feed.min);
    s.setParameter('kill', 0.05);
    assert.equal(s.simulation.kill, 0.05);
    assert.equal(s.setParameter('unknownKey', 1), false);
  });

  it('setSpeed clamps and rounds stepsPerFrame, never touching dt', () => {
    const s = new State();
    const dt = s.simulation.dt;
    s.setSpeed(8.7);
    assert.equal(s.simulation.stepsPerFrame, 9);
    s.setSpeed(999);
    assert.equal(s.simulation.stepsPerFrame, PARAM_RANGES.speed.max);
    s.setSpeed(-5);
    assert.equal(s.simulation.stepsPerFrame, PARAM_RANGES.speed.min);
    assert.equal(s.simulation.dt, dt);
  });

  it('setPaused / togglePaused manage the paused flag', () => {
    const s = new State();
    s.setPaused(true);
    assert.equal(s.simulation.paused, true);
    assert.equal(s.togglePaused(), false);
    assert.equal(s.togglePaused(), true);
  });

  it('snapshot exposes a flat view for the UI', () => {
    const s = new State();
    s.setPreset('coral');
    s.setPalette('lava');
    s.setSpeed(7);
    s.setPaused(true);
    assert.deepEqual(s.snapshot(), {
      feed: PRESETS.coral.feed,
      kill: PRESETS.coral.kill,
      speed: 7,
      palette: 'lava',
      paused: true,
    });
  });
});

describe('App — Section D (integration, mocked p5 + DOM)', () => {
  let doc;
  beforeEach(async () => {
    doc = installMockDocument();
    const controls = new MockElement('aside');
    doc.registerId('controls', controls);
    doc.registerId('status', Object.assign(new MockElement('div'), { hidden: true }));
    ({ App } = await import('../src/app.js'));
  });
  afterEach(() => {
    uninstallMockDocument();
  });

  it('preload + setup wire all modules and mount the control panel', () => {
    const p = createMockP5();
    const app = bootApp(p);
    assert.ok(app.simulation, 'solver instantiated');
    assert.ok(app.texture, 'texture generator instantiated');
    assert.ok(app.renderer, 'renderer instantiated');
    assert.ok(app.ui, 'control panel mounted');
    assert.ok(p.calls.some(([n]) => n === 'createCanvas'));
  });

  it('runs the update/render frame cycle without errors and clears for CSS backdrop', () => {
    const p = createMockP5();
    const app = bootApp(p);
    assert.doesNotThrow(() => {
      app.update();
      app.render();
    });
    assert.ok(p.calls.some(([n]) => n === 'clear'));
    assert.ok(p.calls.some(([n]) => n === 'orbitControl'));
  });

  it('pre-warms the simulation in setup so initial frames already show evolved patterns', () => {
    const p = createMockP5();
    const app = bootApp(p);
    const b = app.simulation.getB();
    let intermediate = 0;
    for (let i = 0; i < b.length; i++) {
      if (b[i] > 0.05 && b[i] < 0.9) intermediate++;
    }
    assert.ok(intermediate > 500, `expected evolved wavefront cells, got ${intermediate}`);
  });

  it('handleAction updates state and keeps the UI in sync', () => {
    const p = createMockP5();
    const app = bootApp(p);

    app.handleAction({ type: 'preset', name: 'coral' });
    assert.equal(app.state.simulation.feed, PRESETS.coral.feed);
    assert.equal(app.simulation.params.feed, PRESETS.coral.feed);

    // Switching presets restarts the simulation with the new preset parameters.
    const afterCoral = Array.from(app.simulation.getB());
    app.handleAction({ type: 'preset', name: 'mitosis' });
    assert.equal(app.state.simulation.feed, PRESETS.mitosis.feed);
    assert.notDeepEqual(Array.from(app.simulation.getB()), afterCoral);

    app.handleAction({ type: 'palette', name: 'ocean' });
    assert.equal(app.state.texture.palette, 'ocean');

    app.handleAction({ type: 'parameter', key: 'kill', value: 0.05 });
    assert.equal(app.state.simulation.kill, 0.05);
    assert.equal(app.simulation.params.kill, 0.05);

    app.handleAction({ type: 'speed', value: 10 });
    assert.equal(app.state.simulation.stepsPerFrame, 10);
    assert.equal(app.ui.speedControl.output.textContent, '10');
  });

  it('pause stops stepping; resume lets the B field evolve again', () => {
    const p = createMockP5();
    const app = bootApp(p);
    app.update();
    app.handleAction({ type: 'simulation', action: 'pause' });
    const frozen = Array.from(app.simulation.getB());
    app.update();
    app.update();
    assert.deepEqual(Array.from(app.simulation.getB()), frozen);
    app.handleAction({ type: 'simulation', action: 'resume' });
    app.update();
    assert.notDeepEqual(Array.from(app.simulation.getB()), frozen);
  });

  it('reset and randomize act on the solver', () => {
    const p = createMockP5();
    const app = bootApp(p);
    for (let i = 0; i < 5; i++) app.update();
    app.handleAction({ type: 'simulation', action: 'reset' });
    // After reset the central seed exists but the field returns to A=1/B=0 base.
    const b = app.simulation.getB();
    assert.equal(b.length, app.state.simulation.width * app.state.simulation.height);
    assert.doesNotThrow(() => app.handleAction({ type: 'simulation', action: 'randomize' }));
  });

  it('onResize resizes the canvas to the window', () => {
    const p = createMockP5();
    const app = bootApp(p);
    p.windowWidth = 1024;
    p.windowHeight = 768;
    app.onResize();
    assert.deepEqual(p.calls.at(-1), ['resizeCanvas', 1024, 768]);
  });

  it('handleKey toggles UV diagnostic, Space pauses, H collapses panel, and respects input focus', () => {
    const p = createMockP5();
    const app = bootApp(p);
    assert.equal(app.uvDiagnostic, false);
    app.handleKey('c');
    assert.equal(app.uvDiagnostic, true);
    assert.doesNotThrow(() => app.update()); // builds + uses checker image
    app.handleKey('C');
    assert.equal(app.uvDiagnostic, false);

    assert.equal(app.state.simulation.paused, false);
    app.handleKey(' ');
    assert.equal(app.state.simulation.paused, true);
    app.handleKey(' ');
    assert.equal(app.state.simulation.paused, false);

    assert.equal(app.ui.collapsed, false);
    app.handleKey('h');
    assert.equal(app.ui.collapsed, true);

    doc.activeElement = new MockElement('input');
    app.handleKey(' ');
    assert.equal(app.state.simulation.paused, false, 'shortcuts must be ignored while focused on input');
  });

  it('recovers safely when loadModel fails (fallback + visible notice)', () => {
    const p = createMockP5({ failModel: true });
    const app = bootApp(p);
    assert.equal(app.modelFailed, true);
    assert.equal(app.foxModel, null);
    assert.doesNotThrow(() => {
      app.update();
      app.render();
    });
    const status = doc.querySelector('#status');
    assert.equal(status.hidden, false);
    assert.match(status.textContent, /model failed/i);
  });

  it('recovers safely when loadShader fails (fallback + visible notice)', () => {
    const p = createMockP5({ failShader: true });
    const app = bootApp(p);
    assert.equal(app.shaderFailed, true);
    assert.equal(app.phongShader, null);
    assert.doesNotThrow(() => {
      app.update();
      app.render();
    });
    const status = doc.querySelector('#status');
    assert.equal(status.hidden, false);
    assert.match(status.textContent, /shader failed/i);
  });

  it('runs headlessly without a #controls container', async () => {
    // Fresh document without #controls.
    uninstallMockDocument();
    const doc2 = installMockDocument();
    doc2.registerId('status', Object.assign(new MockElement('div'), { hidden: true }));
    ({ App } = await import('../src/app.js'));
    const p = createMockP5();
    const app = new App(p);
    app.preload();
    assert.doesNotThrow(() => app.setup());
    assert.equal(app.ui, null);
    assert.doesNotThrow(() => {
      app.update();
      app.render();
    });
  });

  it('starts paused when prefers-reduced-motion is active and clamps camera zoom safely', () => {
    const prevWindow = globalThis.window;
    globalThis.window = {
      matchMedia: (q) => ({ matches: q === '(prefers-reduced-motion: reduce)' }),
    };
    try {
      const p = createMockP5();
      let lastCamArgs = null;
      p._renderer = {
        _curCamera: {
          eyeX: 0,
          eyeY: 0,
          eyeZ: 100, // closer than minDist 360
          centerX: 0,
          centerY: 0,
          centerZ: 0,
          upX: 0,
          upY: 1,
          upZ: 0,
          camera(...args) {
            lastCamArgs = args;
          },
        },
      };
      const app = bootApp(p);
      assert.equal(app.state.simulation.paused, true);
      app.render();
      assert.ok(lastCamArgs, 'camera zoom clamp should adjust out-of-range camera distance');
      assert.equal(Math.round(lastCamArgs[2]), 360);
    } finally {
      if (prevWindow === undefined) delete globalThis.window;
      else globalThis.window = prevWindow;
    }
  });
});
