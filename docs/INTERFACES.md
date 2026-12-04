# Module Contracts and Interfaces

This document defines the public API contracts between modules. All modules communicate exclusively through these interfaces and the shared defaults in [`src/config.js`](../src/config.js).

## 1. Shared Configuration (`src/config.js`)

```js
export const DEFAULT_CONFIG = {
  simulation: {
    width: 256,
    height: 256,
    DA: 1.0,
    DB: 0.5,
    feed: 0.055,
    kill: 0.062,
    dt: 1.0,
    stepsPerFrame: 5,
    prewarmSteps: 500,
    boundary: 'wrap',
  },
  palette: 'fox',
  paused: false,
};
```

- `PRESETS`: `default` (`0.055 / 0.062`), `coral` (`0.039 / 0.058`), `mitosis` (`0.0367 / 0.0649`).
- `PALETTES`: `'fox'`, `'frog'`, `'ocean'`, `'lava'`, `'mono'`. Palettes affect color mapping only, never solver chemistry.
- `PARAM_RANGES`: `feed` (`0.01–0.1`, step `0.0001`), `kill` (`0.045–0.07`, step `0.0001`), `speed` (`1–12`, step `1`).

## 2. Numerical Solver (`ReactionDiffusion`)

```js
const rd = new ReactionDiffusion(width, height, initialParams);
rd.step(iterations = 1);
rd.setParameters({ DA, DB, feed, kill, dt });
rd.reset({ seedMode: 'default' });
rd.randomize(seed); // optional numeric/string seed for reproducible patches
const fieldB = rd.getB();
const metrics = rd.getMetrics(); // { stepCount, minB, maxB, meanB, contrast, activeFraction, stepMeanDelta, stepMaxDelta, visualActivity, checkpointCount, hasStepped }
const collapsed = rd.isCollapsed();
```

**Contract invariants:**
- `getB()` returns a read-only `Float32Array` of length `width * height` in row-major order (`y * width + x`).
- `B` values remain finite and clamped to `[0, 1]`.
- `step(n)` advances using separate current/next buffers (`A`, `B`, `nextA`, `nextB`) and periodic (`wrap`) boundaries.
- `setParameters()` validates and clamps inputs while ignoring non-finite values.

## 3. Dynamic Texture Generator (`TextureGenerator`)

```js
const textureGen = new TextureGenerator(p, width, height, 'fox');
textureGen.setPalette('ocean');
textureGen.updateFromField(fieldB);
const image = textureGen.getImage(); // reusable p5.Image
```

**Contract invariants:**
- Expects `fieldB` of length `width * height` in `y * width + x` order.
- Updates the single `p5.Image` created in the constructor in place (never recreates it per frame).
- Unknown palette names safely fall back to `'fox'`.
- Never mutates `fieldB` or solver parameters.

## 4. 3D Renderer & Phong Shader (`AnimalRenderer`)

```js
const animal = new AnimalRenderer(p, foxModel, phongShader);
animal.setTexture(image);
animal.setLighting({
  lightDirection: [-0.35, 0.70, -0.60],
  ambientColor: [0.40, 0.40, 0.40],
  lightColor: [1.0, 0.98, 0.95],
  specularColor: [1.0, 0.98, 0.94],
  shininess: 32,
  specularStrength: 0.45,
});
animal.draw();
```

**Contract invariants:**
- Loads `Fox.obj` locally from `public/assets/models/Fox.obj` (served at `assets/models/Fox.obj`) with verified `vt` UVs and `vn` normals.
- Loads `public/assets/shaders/phong.vert` and `public/assets/shaders/phong.frag` (served at `assets/shaders/...`), using `uPhongAmbientColor` and `uPhongShininess` to avoid `p5.js` uniform collisions.
- Always calls `p.resetShader()` after drawing with the custom shader and falls back safely to built-in lighting/geometry if `model` or `shader` is `null`.

## 5. User Interface (`ControlPanel`)

```js
const ui = new ControlPanel({
  parent: document.querySelector('#controls'),
  initialState,
  onAction(action) { /* handled by App */ },
});
ui.update(state); // { feed, kill, speed, palette, paused }
ui.updateProgress(progressState); // { status, steps, coverage, visualActivity, reason }
ui.toggleCollapsed(force);
```

**Canonical action payloads:**

```js
{ type: 'preset', name: 'default' | 'coral' | 'mitosis' }
{ type: 'palette', name: 'fox' | 'frog' | 'ocean' | 'lava' | 'mono' }
{ type: 'parameter', key: 'feed' | 'kill', value: Number }
{ type: 'speed', value: Number } // maps to stepsPerFrame, never dt
{ type: 'simulation', action: 'reset' | 'randomize' | 'pause' | 'resume' }
```

**Contract invariants:**
- Stops pointer/wheel propagation on the panel root so UI interactions do not trigger `p5.orbitControl()`.
- `update(state)` safely handles `null` or partial snapshots without rendering `NaN`, and updates active preset/palette indicators (`is-active`, `aria-pressed`).

## 6. Application Coordinator (`App`)

**Frame pipeline:**

```js
if (!state.simulation.paused) {
  simulation.step(state.simulation.stepsPerFrame);
}
texture.setPalette(state.texture.palette);
texture.updateFromField(simulation.getB());
renderer.setTexture(uvDiagnostic ? checkerImage : texture.getImage());
renderer.draw();
```

**Diagnostics & resilience:**
- If `loadModel()` or `loadShader()` fails, `App` continues via `AnimalRenderer`'s fallback and displays a non-intrusive notice in `#status`.
- Missing `#controls` is tolerated cleanly (headless canvas/simulation mode).
- `App.handleKey('c')` toggles a code-generated checkerboard texture for live UV verification while keeping the simulation running in the background.
