# ARIADNA — Dynamic texture and interface

> Source of truth for the contract: `docs/INTERFACES.md` (sections 3 and 5) and
> `docs/INTEGRATION_CONTRACT.md`. If you change a public interface, update those
> documents and note it in the PR.

## Your responsibility

- Convert the solver's B field into a readable dynamic texture.
- Color palettes.
- User interface and controls.

You have two independent modules: texture (`TextureGenerator`) and UI
(`ControlPanel`). You can work on them separately.

## Files that belong to you

```text
src/texture/TextureGenerator.js
src/ui/ControlPanel.js
src/styles.css
```

You do not touch the solver, the model or the global state. You do not implement
reaction-diffusion inside the texture: the simulation lives only in
`ReactionDiffusion.js`.

## Working branch

```text
feature/ariadna-texture-ui
```

---

## Part 1 — TextureGenerator

### Public interface you MUST keep

```js
const tex = new TextureGenerator(p, width, height, 'frog');
tex.setPalette('ocean');
tex.updateFromField(fieldB);   // Float32Array, order y*width + x
const image = tex.getImage();  // p5.Image
```

### Conversion (each cell)

```text
B value → normalized value [0,1] → palette → RGBA
```

Rules:

- Input of length `width * height`, same order `y * width + x`.
- Create a SINGLE `p5.Image` and update its pixels; do not recreate it per frame.
- The texture represents the B field, not a fixed image.
- The palette only changes the color; it never alters B or the solver parameters.

### Palettes

The contract in `INTERFACES.md` names them `frog`, `ocean`, `lava`, `mono`. In
color terms this iteration asks for: **green, blue, purple** and a fourth.
Agreed mapping (we keep the contract names so as not to break code):

```text
frog  → green      (default palette)
ocean → blue
lava  → purple / magenta-orange
mono  → monochrome (the fourth)
```

The palette name `frog` is a color identifier, not a reference to the 3D model
(which is the fox, `Fox.obj`). If the team prefers to rename to
`green/blue/purple/mono`, change it in `config.js` (`PALETTES`), in
`INTERFACES.md` and in the UI at the same time, and note it in the PR. Do not
change only one.

### Minimal tests (section B of docs/TEST_PLAN.md)

- An artificial B field (half 0, half 1) produces a distinguishable image.
- `updateFromField()` changes the pixels of the SAME image.
- The four palettes color the same B differently.
- Changing the palette does not alter the solver.

---

## Part 2 — ControlPanel

### Public interface you MUST keep

```js
const ui = new ControlPanel({
  parent: document.querySelector('#controls'),
  initialState,
  onAction(action) { /* App interprets and updates the state */ },
});
ui.update(state);   // state = flat snapshot of the state
```

### Controls to implement

```text
Feed      (slider)
Kill      (slider)
Speed     (slider → stepsPerFrame, NOT dt)
Palette   (selector)
Preset    (buttons)
Pause     (button)
Reset     (button)
Randomize (button)
```

### Actions you emit via onAction

The current contract uses objects with `type`. Equivalent names (the brief
writes them as constants like `SET_FEED`; they map as follows):

```text
SET_FEED      → { type: 'parameter', key: 'feed', value }
SET_KILL      → { type: 'parameter', key: 'kill', value }
SET_SPEED     → { type: 'speed', value }
SET_PALETTE   → { type: 'palette', name }
SET_PRESET    → { type: 'preset', name }           // default | coral | mitosis
RESET         → { type: 'simulation', action: 'reset' }
RANDOMIZE     → { type: 'simulation', action: 'randomize' }
TOGGLE_PAUSE  → { type: 'simulation', action: 'pause' | 'resume' }
```

Keep the `{ type, ... }` objects defined in `INTERFACES.md`: that is what
`app.js` already knows how to interpret. Do not change that format without
updating the contract.

### Slider ranges (from config.js)

```text
feed  : 0.010 .. 0.100  (default 0.055)
kill  : 0.045 .. 0.070  (default 0.062)
speed : 1 .. 12         (default 5)
```

### Presets (feed/kill)

```text
default : 0.055  / 0.062
coral   : 0.0545 / 0.062
mitosis : 0.0367 / 0.0649
```

They must produce visually different patterns; validate visually.

### UI rules

- The UI emits actions; it does NOT modify `gridA`, `gridB`, `nextA`, `nextB` or call the solver/shader directly.
- The sliders show their current value.
- Speed changes `stepsPerFrame`, not `dt`.
- Choosing a preset updates both the solver (via App) and the visible values.
- `ui.update(state)` always reflects the real state.

### Minimal tests (section B of docs/TEST_PLAN.md)

- The buttons emit actions with the names/shape of `INTERFACES.md`.
- The sliders respect limits and show values.
- Speed changes steps per frame, not `dt`.
- Pause freezes the chemistry; resume continues from the current state.

## How you progress without blocking

Use an artificial B field (for example a half-0 / half-1 matrix, or a gradient)
to test the texture and UI before the real solver is ready. You only need to
honor the `Float32Array` format with order `y*width + x`.

## What you must NOT do

- Do not implement reaction-diffusion inside the texture.
- Do not look for or download external textures to replace the one generated from B.
- Do not touch the solver, the model or the global state.
