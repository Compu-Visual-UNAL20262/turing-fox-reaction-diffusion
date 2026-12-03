# Audit Report — Ariadna (and Farid Baseline)

> **Audit date:** 2026-12-03 (updated after the final integration pass)
> **Audited commit on `main`:** `aa6b992` (after merging PR #1 and PR #2);
> **resolution tracked against** `feature/angel-app-integration` (PR #5).
> **Reference documents:** [`docs/INTERFACES.md`](INTERFACES.md), [`docs/INTEGRATION_CONTRACT.md`](INTEGRATION_CONTRACT.md), [`docs/TEST_PLAN.md`](TEST_PLAN.md), [`docs/RUBRIC.md`](RUBRIC.md), [`docs/PROJECT_PLAN.md`](PROJECT_PLAN.md), [`docs/WORKFLOW.md`](WORKFLOW.md), [`docs/team/ARIADNA.md`](team/ARIADNA.md), [`docs/team/FARID.md`](team/FARID.md)

---

## 0. Resolution status (final integration pass, PR #5)

| Item | Status |
|---|---|
| 1. `ControlPanel` automated tests (§B) | **Resolved** — `tests/control-panel.test.js` (10 tests). |
| 2. Visual validation in browser | **Pending (manual, WebGL only)** — steps in `tests/integration-test.md`. |
| 3. Per-pixel allocations in `TextureGenerator` | **Resolved** — module-level palette LUTs; `updateFromField()` does zero per-pixel/per-frame heap allocations. |
| 4. Slider `step` vs 4-decimal presets | **Resolved** — `PARAM_RANGES.feed/kill.step = 0.0001` in `src/config.js`; `docs/INTERFACES.md` updated. |
| 5. UI interactions triggering `orbitControl()` | **Resolved** — `ControlPanel` stops `mousedown`/`pointerdown`/`touchstart`/`wheel` from reaching `window`. |
| 6. Robustness/UX polish | **Resolved** — palette names validated against the module palette map, defensive `update(state)`, active-preset highlight (`is-active` + `aria-pressed`), aria labels and focus styles. |

The per-pixel allocation fix (item 3), slider-step change (item 4), the
`orbitControl()` fix (item 5) and the robustness polish (item 6) were applied by
Angel during integration (PR #5) in coordination with Ariadna's ownership of
`src/texture/*`, `src/ui/*` and `src/styles.css`, and are noted in the PR.

---

## 1. Executive Summary

| Owner | Scope | Code & Contract Status | Automated Tests | Key Pending Items |
|---|---|---|---|---|
| **Farid** | `src/core/ReactionDiffusion.js`, `tests/reaction-diffusion.test.js` | Complete and compliant | **9 / 9 passing** (`node --test`) | Minor cleanup only (`tests/reaction-diffusion.test.md` still says `(pending)`; no PR #1 screenshots attached) |
| **Ariadna** | `src/texture/TextureGenerator.js`, `src/ui/ControlPanel.js`, `src/styles.css`, `tests/texture-generator.test.js` | Functional and compliant with public signatures | **5 / 5 passing** for `TextureGenerator`; **0 automated tests** for `ControlPanel` | Add `ControlPanel` tests (`docs/TEST_PLAN.md` §B), capture visual evidence, optimize per-pixel allocations, and coordinate slider step / `orbitControl()` UX fixes |

Current repository checks on `main` (`aa6b992`):

- `npm test` (`node --test`): **14 / 14 passing** (`ReactionDiffusion`: 9/9, `TextureGenerator`: 5/5).
- `npm run build` (`vite build`): **passes cleanly** (15 modules transformed).

---

## 2. Farid Baseline Summary (Completed)

Farid's PR #1 (`506ef53`) fulfills the requirements in [`docs/team/FARID.md`](team/FARID.md), [`docs/INTERFACES.md`](INTERFACES.md) (§2), and [`docs/TEST_PLAN.md`](TEST_PLAN.md) (§A):

- **Contract & architecture isolation:** `src/core/ReactionDiffusion.js` has no `p5`, DOM, color, or geometry dependencies and keeps all public signatures (`constructor`, `step`, `setParameters`, `reset`, `randomize`, `getB`).
- **Math & stability:** Implements explicit Euler Gray–Scott equations, the 3×3 Karl Sims Laplacian stencil (`-1`, `0.2`, `0.05`), periodic `wrap` boundaries (documented in code), four separate `Float32Array` buffers (`A`, `B`, `nextA`, `nextB`) swapped without per-step allocation, deterministic seeded/unseeded `randomize(seed)`, parameter clamping (`PARAM_BOUNDS`), and parameter-preserving `reset()`.
- **Tests:** `tests/reaction-diffusion.test.js` covers all 9 Section A criteria (including exact reference comparison, `default`/`coral`/`mitosis` presets, and a 500-step stability run).
- **Minor non-blocking observations:**
  - `tests/reaction-diffusion.test.md` still exists with the Milestone 0 `(pending)` placeholder heading even though `tests/reaction-diffusion.test.js` fulfills it.
  - PR #1 had no attached screenshots (only text notes of visual check in `npm run dev`).

---

## 3. Ariadna Audit — Dynamic Texture & UI

### 3.1 What Is Already Implemented and Verified

- **File ownership respected:** PR #2 (`75ded8e`) only modified `src/texture/TextureGenerator.js`, `src/ui/ControlPanel.js`, `src/styles.css`, and added `tests/texture-generator.test.js`. Solver, global state, and 3D model files were untouched.
- **`TextureGenerator` (`src/texture/TextureGenerator.js`):**
  - Preserves the public contract: `new TextureGenerator(p, width, height, palette)`, `setPalette(name)`, `updateFromField(fieldB)`, `getImage()`.
  - Creates a single `p5.Image` in the constructor and updates pixels in place via `loadPixels()` / `updatePixels()`.
  - Validates `fieldB` length (`width * height`), guards against non-finite values, clamps to `[0, 1]`, and never mutates `fieldB` or solver parameters.
  - Implements all four required palettes (`frog` green, `ocean` blue, `lava` purple/magenta-orange, `mono` monochrome) with `'frog'` fallback.
- **`ControlPanel` (`src/ui/ControlPanel.js`) & `src/styles.css`:**
  - Preserves the public contract: `new ControlPanel({ parent, initialState, onAction })` and `ui.update(state)`.
  - Renders `Feed`, `Kill`, and `Speed` sliders with live `<output>` readouts, `Palette` selector (`PALETTES`), `Preset` buttons (`default`, `coral`, `mitosis`), and `Pause`/`Resume`, `Reset`, `Randomize` buttons.
  - Emits canonical action payloads matching [`docs/INTERFACES.md`](INTERFACES.md) (§5):
    - `{ type: 'parameter', key: 'feed' | 'kill', value }`
    - `{ type: 'speed', value }` (updates `stepsPerFrame` in `State.js`, not `dt`)
    - `{ type: 'palette', name }`
    - `{ type: 'preset', name }`
    - `{ type: 'simulation', action: 'pause' | 'resume' | 'reset' | 'randomize' }`
  - `ui.update(state)` reflects sliders, formatted values, selected palette, and `Pause`/`Resume` button label.
- **Automated texture tests (`tests/texture-generator.test.js`):**
  - Covers the 4 `TextureGenerator` items in Section B of [`docs/TEST_PLAN.md`](TEST_PLAN.md): distinguishable image from half-0 / half-1 `B`, same `p5.Image` instance updated in place, distinct coloring across all 4 palettes, non-mutation of `ReactionDiffusion`, and input-length/palette fallback validation.

---

### 3.2 Action Items for Ariadna to Review and Apply

Items **1** and **2** are required to satisfy [`docs/TEST_PLAN.md`](TEST_PLAN.md) (§B, §E), [`docs/team/ARIADNA.md`](team/ARIADNA.md), and [`docs/RUBRIC.md`](docs/RUBRIC.md). Items **3–6** address performance, integration UX, and robustness before final delivery (PR #4 in [`docs/WORKFLOW.md`](WORKFLOW.md)).

#### 1. [Required] Add automated tests for `ControlPanel` (`docs/TEST_PLAN.md` §B)

- **Gap found:** `tests/texture-generator.test.js` only tests `TextureGenerator`. None of the four UI requirements in Section B of [`docs/TEST_PLAN.md`](TEST_PLAN.md) and [`docs/team/ARIADNA.md`](team/ARIADNA.md) have automated test coverage yet:
  1. Buttons, selector, and sliders emit actions matching [`docs/INTERFACES.md`](INTERFACES.md) (§5).
  2. Sliders respect min/max/step limits from `PARAM_RANGES` and display updated values via `ui.update(state)`.
  3. Changing the `Speed` control updates `stepsPerFrame` (not `dt`) when wired through `State`/`App`.
  4. `Pause` freezes the `B` field across updates and `Resume` continues from the paused state.
- **What to do:**
  - Add `tests/control-panel.test.js` (using `node:test` and `node:assert/strict` with a lightweight mock DOM `document`, keeping `package.json` free of new dependencies).
  - Verify all emitted action payloads (`parameter`, `speed`, `palette`, `preset`, `simulation` `pause`/`resume`/`reset`/`randomize`), slider DOM bounds (`min`, `max`, `step`), `ui.update(state)` synchronization (outputs, selector, and `Pause`/`Resume` button text), and an end-to-end `State` + `ReactionDiffusion` check verifying `speed` changes `stepsPerFrame` (leaving `dt` untouched) and `pause`/`resume` freezes and resumes `getB()`.

#### 2. [Required] Perform and record visual validation in browser (`npm run dev`)

- **Gap found:** [`docs/team/ARIADNA.md`](team/ARIADNA.md) requires validating visually that `default`, `coral`, and `mitosis` produce distinct patterns, and [`docs/RUBRIC.md`](docs/RUBRIC.md) / [`docs/TEST_PLAN.md`](TEST_PLAN.md) (§E) expect visual test evidence (2D/3D pattern & palette comparison screenshots, no browser console errors). PR #2 did not attach visual evidence.
- **What to do:**
  - Run `npm run dev`, test all presets (`default`, `coral`, `mitosis`), all palettes (`frog`, `ocean`, `lava`, `mono`), sliders, `Pause`/`Resume`, `Reset`, and `Randomize` in the browser, and verify zero console errors.
  - Attach comparison screenshots (at least two palettes and the three presets) in your follow-up PR (`Screenshots / video` section).

#### 3. [Recommended — Performance] Eliminate per-pixel allocations in `TextureGenerator`

- **Finding:** In `src/texture/TextureGenerator.js`:
  - `_getPaletteStops(name)` (lines 46–74) reallocates the full `palettes` object and 16 RGB stop arrays on every call to `updateFromField()`.
  - `_samplePalette(stops, value)` (lines 76–87) calls `low.map(...)`, allocating a new 3-element array **for every pixel on every frame** (`256 × 256 = 65,536` short-lived arrays per frame).
- **What to do:**
  - Move palette stop definitions to module scope (constant data, allocated once).
  - Write interpolated `r`, `g`, `b` channels directly into `img.pixels` inside `updateFromField()` (or precompute a flat `Uint8Array` 256-entry RGB lookup table per palette) so `updateFromField()` does **zero heap allocations per frame**. This helps maintain the `>= 24 FPS` performance target in [`docs/TEST_PLAN.md`](TEST_PLAN.md) (§D).

#### 4. [Coordination with Angel] Slider `step` precision vs 4-decimal presets

- **Finding:** `ControlPanel._createSlider()` sets `slider.step = String(range.step)` from `PARAM_RANGES` in `src/config.js`, where both `feed` and `kill` currently have `step: 0.001`. Meanwhile, `PRESETS` defines 4-decimal values:
  - `coral`: `feed = 0.0545`, `kill = 0.062`
  - `mitosis`: `feed = 0.0367`, `kill = 0.0649`
  When `coral` or `mitosis` is clicked, `<output>` displays `0.0545`, `0.0367`, and `0.0649`, but the browser snaps the `<input type="range">` thumb/value to the nearest `0.001` (`0.055`, `0.037`, `0.065`), and users cannot fine-tune back to 4-decimal preset values with the slider.
- **What to do:**
  - Do **not** edit `src/config.js` unilaterally (it belongs to Angel per [`docs/WORKFLOW.md`](WORKFLOW.md)). Coordinate with Angel to update `PARAM_RANGES.feed.step` and `PARAM_RANGES.kill.step` from `0.001` to `0.0001` in `src/config.js` (or confirm if `0.001` stepping is intentionally desired).

#### 5. [Recommended — Integration UX] Prevent UI interactions from triggering `p5.orbitControl()`

- **Finding:** `src/app.js` (`render()`) calls `p.orbitControl()`. In `p5@1.11.0`, `p5` attaches `mousedown`, `mousemove`, `mouseup`, `touchstart`, `touchmove`, and `wheel` listeners on `window` and checks whether pointer coordinates fall inside the full-viewport canvas (`0..width × 0..height`). Because `#controls` is fixed over the canvas (`src/styles.css`), dragging a slider or scrolling inside `.control-panel` propagates events to `window` and rotates/zooms the 3D scene while adjusting controls.
- **What to do:**
  - On `this.root` in `ControlPanel` (`src/ui/ControlPanel.js`), stop event propagation to `window` for pointer/mouse/touch/wheel interaction events (for example `mousedown`, `pointerdown`, `touchstart`, `wheel` — noting that `mousemove` on `window` during a drag started outside is still fine, while stopping `mousedown`/`pointerdown`/`touchstart`/`wheel` on `this.root` keeps slider/button clicks from starting a `p5` camera drag; test in browser with `orbitControl()` to verify dragging sliders does not rotate the model).

#### 6. [Optional — Robustness & UX Polish]

- **Single source of palette names:** `TextureGenerator._validPaletteName()` (`src/texture/TextureGenerator.js` lines 42–44) currently hardcodes `['frog', 'ocean', 'lava', 'mono']`. Consider importing `PALETTES` from `../config.js` (or deriving keys from the module-level palette map while validating against `PALETTES`) so adding/renaming a palette later stays synchronized.
- **Defensive `ControlPanel.update(state)`:** Guard optional/missing fields in `update(state)` (`if (!state || typeof state !== 'object') return;`) and avoid writing `"NaN"` if a partial snapshot is ever passed.
- **Active preset indicator:** Consider highlighting the active preset button (or matching `feed`/`kill` values to `PRESETS` via an `is-active` class and `aria-pressed`) so the user can see which preset is active.
- **Accessible control attributes:** Add `id` / `aria-label` or explicit label associations where helpful, and ensure keyboard focus styles are clear on buttons/sliders/select.

---

## 4. Suggested Workflow & Acceptance Checklist for Ariadna

Work on `feature/ariadna-texture-ui` (sync with `origin/main` first so you start from `aa6b992`), apply the updates to your owned files (`src/texture/TextureGenerator.js`, `src/ui/ControlPanel.js`, `src/styles.css`, and `tests/control-panel.test.js` / `tests/texture-generator.test.js`), and open your follow-up Pull Request toward `main` (PR #4 in [`docs/WORKFLOW.md`](WORKFLOW.md)) once the checklist passes:

- [x] `npm test` passes (`tests/reaction-diffusion.test.js`, `tests/texture-generator.test.js`, and new `tests/control-panel.test.js`). — **45/45 total.**
- [x] `npm run build` passes cleanly.
- [x] Zero heap allocations per pixel/frame in `TextureGenerator.updateFromField()`. — **module-level palette LUTs.**
- [ ] Dragging `Feed`/`Kill`/`Speed` sliders in `npm run dev` does not rotate the 3D scene (`orbitControl()`), and no browser console errors appear. — **code fix applied (event propagation stopped); needs a manual WebGL confirmation.**
- [x] Slider `step` coordination with `src/config.js` resolved with Angel. — **`step: 0.0001` for feed/kill.**
- [ ] Screenshots of presets (`default`, `coral`, `mitosis`) and palettes (`frog`, `ocean`, `lava`, `mono`) attached to the PR. — **pending manual capture.**
