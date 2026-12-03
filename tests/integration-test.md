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

### Automated checks (verified in CI-like environment, no WebGL browser)

```text
Date:                    2026-12-03 (post-UX & visual polish pass on main)
Commit / PR:             main (Fases 1-4 + preset reset)
npm test:                49 / 49 passing (node --test), 0 skipped
  - ReactionDiffusion:   9 / 9
  - TextureGenerator:    6 / 6
  - AnimalRenderer:      4 / 4
  - ControlPanel (§B):   11 / 11
  - State + App (§D):    19 / 19
npm run build:           passes; dist/ has index.html, hashed JS/CSS,
                         bundled Inter/Space Grotesk WOFF2 fonts,
                         assets/models/Fox.{obj,mtl}, assets/shaders/phong.{vert,frag}
```

> **Not run here:** the in-browser WebGL checks below (rendering, console,
> interactive controls, FPS). This environment has no interactive WebGL browser
> or capture tooling, so those are left as manual steps and are **not** reported
> as passing.

### Manual WebGL evidence to capture (run on your machine)

Run `npm run dev` and open the printed URL in a WebGL-capable browser, then:

1. **Console:** open DevTools; confirm **0 errors** on load and during use.
2. **Model & transform:** the fox is centered, correctly oriented and scaled;
   drag to orbit and scroll to zoom. Confirm dragging a slider does **not**
   rotate the scene.
3. **Dynamic texture:** the skin pattern evolves over time with no interaction;
   it is not a static image.
4. **UV check:** press **`C`** to show the checkerboard; inspect head, ears,
   back, legs and tail for blank/stretched/inverted regions. If inverted, add
   `flipU: true` / `flipV: true` to `p.loadModel` options in `src/app.js`.
   Capture a screenshot. Press `C` again to return to the dynamic texture.
5. **Phong components:** temporarily edit `DEFAULT_LIGHTING` in `src/config.js`:
   `lightColor [0,0,0]` removes diffuse; `ambientColor [0,0,0]` deepens shadows;
   `shininess` 8 vs 64 changes highlight size; `specularStrength` changes
   highlight intensity. Confirm the texture stays readable with lighting on.
6. **Controls:** exercise `Growth (feed)`, `Decay (kill)`, `Speed`, `Palette`
   (all five: `fox`, `frog`, `ocean`, `lava`, `mono`), `Preset` (`default` /
   `coral` / `mitosis` — confirm each restarts and produces a distinct pattern),
   `Pause`/`Resume`, `Reset`, `Randomize`, panel `Hide`/`Show` (`H`), and `Space`
   / `R` shortcuts. Confirm each has an observable effect.
7. **FPS:** measure the frame rate for 30 s (DevTools performance / FPS meter);
   record it below. Target `>= 24 FPS`.
8. **Evidence:** save a screenshot per preset, a 2-palette comparison, and a
   30–60 s demo video (rotation + controls). Fill in the fields below.

```text
Date:
Commit / PR:
Browser / GPU:
Resolution used:         ___ × ___ (canvas), 256 × 256 (simulation grid)
stepsPerFrame:           ___
FPS measured (30 s):     ___
Console errors:          none / ...
UV checkerboard OK:      yes / no (flipU/flipV applied? ___)
Phong components OK:     ambient / diffuse / specular / shininess
Screenshots / video:     (links or file names)
Notes:
```
