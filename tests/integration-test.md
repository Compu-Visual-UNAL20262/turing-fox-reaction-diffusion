# Integration tests

Checklist that Angel runs after each merge and before delivery. It complements
`docs/TEST_PLAN.md` (which has the per-module tests).

## Test 1 — Application

```bash
npm install
npm run dev
```

- [ ] The application starts without errors.
- [ ] The WEBGL canvas appears full screen.
- [ ] The browser console shows no errors.

## Test 2 — Reaction-Diffusion

- [ ] The B field changes over time without user interaction.
- [ ] No `NaN` or `Infinity` appear (stable pattern, does not "burn out" or disappear).

## Test 3 — Texture

- [ ] The B values produce visible changes in the texture.
- [ ] Changing the palette changes the colors, not the chemistry.

## Test 4 — UV

- [ ] The texture correctly follows the fox surface.
- [ ] A test checkerboard demonstrates the mapping (no stretching or unexpected inversion).

## Test 5 — Phong

- [ ] Ambient lighting is distinguishable.
- [ ] Diffuse lighting is distinguishable.
- [ ] Specular reflection is distinguishable.
- [ ] Varying `shininess` changes the highlight size.
- [ ] The texture remains readable with lighting enabled.

## Test 6 — UI

Each control produces an observable effect:

- [ ] Feed
- [ ] Kill
- [ ] Speed (changes steps per frame, not `dt`)
- [ ] Palette
- [ ] Preset (default / coral / mitosis give different patterns)
- [ ] Pause / Resume
- [ ] Reset
- [ ] Randomize

## Test 7 — Full Pipeline

```text
Simulation → Texture → UV → Shader → Render
```

- [ ] The full pipeline runs without errors.
- [ ] The camera (`orbitControl`) allows inspecting the model.
- [ ] Performance ≥ 24 FPS for 30 s on the test machine (record resolution and steps/frame).

## Test 8 — Build

```bash
npm run build
```

- [ ] `npm run build` finishes without errors.
- [ ] No broken asset references.

## Run log

```text
Date:
Commit / PR:
Resolution used:         ___ × ___
stepsPerFrame:           ___
FPS measured (30 s):     ___
Console errors:          none / ...
Notes:
```
