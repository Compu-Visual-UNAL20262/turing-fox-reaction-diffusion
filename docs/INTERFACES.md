# Contracts between modules

This document prevents the four modules from integrating with different names,
formats or assumptions. The following names are the base contract; if they must
change, this file is updated before modifying any dependent module.

## 1. Shared configuration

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
    boundary: 'wrap'
  },
  palette: 'frog',
  paused: false
};
```

The `coral` and `mitosis` presets may change `feed` and `kill`. Palettes only
change the colors, not the chemistry.

> Note: `'frog'` is the name of the default (green) color palette, a code
> identifier shared across config, UI and texture. It does not refer to the 3D
> model, which is the fox (`Fox.obj`). The team may optionally rename the
> palette to `'green'` as a coordinated refactor across `config.js`, this file
> and the UI.

## 2. Farid's contract: `ReactionDiffusion`

Equations to implement (explicit Euler):

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1-A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill+feed)*B
A_next = A + dt * dA/dt
B_next = B + dt * dB/dt
```


```js
const rd = new ReactionDiffusion(width, height, initialParams);
rd.step(iterations = 1);
rd.setParameters({ DA, DB, feed, kill, dt });
rd.reset({ seedMode: 'default' });
rd.randomize(seed); // seed is optional
const fieldB = rd.getB();
```

**Mandatory conditions:**
- `getB()` returns a `Float32Array` of length `width * height`.
- Data order: row by row, index `y * width + x`.
- B values are finite and stay within the range documented by the solver
  (expected: 0 to 1).
- The consumer does not modify the returned array.
- `step(n)` updates the full state n times using previous/next buffers; it does
  not update cells in place.
- `setParameters()` validates and clamps the parameters to the allowed ranges.

## 3. Ariadna's contract: `TextureGenerator`

```js
const textureGen = new TextureGenerator(p, width, height, 'frog');
textureGen.setPalette('ocean');
textureGen.updateFromField(fieldB);
const image = textureGen.getImage(); // p5.Image
```

**Mandatory conditions:**
- The input has length `width * height` and uses the same `y * width + x` order.
- `updateFromField()` updates the already-created image.
- Initial available palettes: `frog`, `ocean`, `lava`, `mono`.
- The texture represents the B field, not a fixed image.
- The palette does not alter the field value or the Gray–Scott parameters.

## 4. Nicolas's contract: `AnimalRenderer`

```js
const animal = new AnimalRenderer(p, foxModel, phongShader);
animal.setTexture(image);
animal.setLighting({
  lightDirection: [0.4, -0.7, -0.5],
  ambientColor: [0.3, 0.3, 0.3],
  lightColor: [1.0, 1.0, 1.0],
  specularColor: [1.0, 1.0, 1.0],
  shininess: 32,
  specularStrength: 0.45
});
animal.draw();
```

**Mandatory conditions:**
- The model is stored locally at `public/assets/models/Fox.obj` (served by Vite
  at `'assets/models/Fox.obj'`, or the local path defined in `src/config.js`
  alongside `DEFAULT_TRANSFORM`).
- The shaders live in `public/assets/shaders/phong.vert` and
  `public/assets/shaders/phong.frag` (served at `'assets/shaders/...'`) and
  use `uPhongAmbientColor` / `uPhongShininess` to avoid uniform collisions with
  `p5.js` built-in shader uniforms.
- The OBJ must have verifiable UV; check `vt` and UV references in the faces.
- The shader samples the texture through the UV coordinates and uses correctly
  transformed normals.
- The lighting explicitly implements:

```text
Phong = ambient + diffuse + specular
I = ka*Ia + kd*Il*max(dot(N,L), 0)
    + ks*Il*pow(max(dot(R,V), 0), shininess)
```

- `shininess` and `specularStrength` must have a visible effect.
- The shader must let the texture remain visible; the lighting must not fully
  cover the pattern.

## 5. Ariadna's contract: `ControlPanel`

```js
const ui = new ControlPanel({
  parent: document.querySelector('#controls'),
  initialState,
  onAction(action) { /* App interprets and updates the state */ }
});
ui.update(state);
```

Supported actions:

```js
{ type: 'preset', name: 'default' | 'coral' | 'mitosis' }
{ type: 'palette', name: 'frog' | 'ocean' | 'lava' | 'mono' }
{ type: 'parameter', key: 'feed' | 'kill', value: Number }
{ type: 'speed', value: Number }
{ type: 'simulation', action: 'reset' | 'randomize' | 'pause' | 'resume' }
```

**Mandatory conditions:**
- The UI reports actions through `onAction`; it does not import or directly
  modify `ReactionDiffusion`.
- Sliders for `feed`, `kill` and speed show their current values.
- Speed changes `stepsPerFrame`, not `dt`.
- Choosing a preset updates both the solver and the visible values.
- Slider `min`/`max`/`step` come from `PARAM_RANGES` in `src/config.js`. The
  `feed` and `kill` sliders use `step: 0.0001` so the 4-decimal presets
  (`coral feed 0.0545`, `mitosis feed 0.0367` / `kill 0.0649`) are exactly
  representable and the thumb does not snap away from a preset value; `speed`
  uses `step: 1` (integer steps per frame).
- `update(state)` is defensive: a `null`/partial snapshot leaves the untouched
  controls unchanged and never renders `NaN`. The active preset (when `feed`/
  `kill` match a preset) is highlighted via an `is-active` class and
  `aria-pressed="true"`.

## 6. Integration contract: `App`

Angel keeps the orchestration. The expected frame order is:

```js
if (!state.paused) rd.step(state.stepsPerFrame);
textureGen.setPalette(state.palette);
textureGen.updateFromField(rd.getB());
animal.setTexture(textureGen.getImage());
animal.draw();
```

The example is conceptual; the implementation must respect the p5 cycle
(`preload`, `setup`, `draw`) and that the model/shader are loaded before
drawing.

**Robustness and diagnostics:**
- If `loadModel` or `loadShader` fails, `App` keeps running through
  `AnimalRenderer`'s safe fallback and shows a non-intrusive message in the
  optional `#status` element (`index.html`). `setup()` also tolerates a missing
  `#controls` container and runs without the panel.
- `App.handleKey('c')` toggles a code-generated checkerboard texture for live UV
  verification. While active it is shown instead of the dynamic texture, but the
  Gray–Scott simulation keeps running and the default dynamic skin texture is
  restored when toggled off; the checkerboard is never the shipped default
  texture (per `docs/ASSET_POLICY.md`).
