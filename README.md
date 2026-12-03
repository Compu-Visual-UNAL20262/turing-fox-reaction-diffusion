# Reaction-Diffusion Fox — team of 4

Academic project in **p5.js + WEBGL**: a 3D fox whose skin uses a texture
generated in real time by the Gray–Scott reaction-diffusion model and whose
surface is lit by a Phong shader.

> **Current status:** Solver (`ReactionDiffusion`), dynamic texture/UI
> (`TextureGenerator`, `ControlPanel`), and 3D fox + Phong shader
> (`AnimalRenderer`, `Fox.obj`, `phong.vert`/`phong.frag`) are integrated on
> `main`, with automated tests for all four modules plus end-to-end
> `State`/`App` tests (`npm test` → 45/45). The remaining delivery evidence is
> the in-browser WebGL validation (screenshots, 30 s FPS log); see
> [`tests/integration-test.md`](tests/integration-test.md) for the exact manual
> steps and [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md).

## Delivery objective

The scene must show a 3D fox with an organic texture that **evolves because the
Gray–Scott simulation is running**. The user must be able to change presets,
colors, parameters and speed from visible controls.

## Team and owners

| Member | Module | Main deliverable |
|---|---|---|
| **Angel** | Integration and architecture | Runnable application, module wiring, integration tests and final README |
| **Farid** | Reaction-Diffusion core | Gray–Scott solver, parameters, seeds, numeric presets and tests |
| **Nicolas** | 3D fox + UV + Phong | Validated fox OBJ, 3D renderer and explicit Phong shader |
| **Ariadna** | Texture + interface | Conversion of B into a dynamic image, palettes and customization controls |

The contracts between modules are defined in
[`docs/INTERFACES.md`](docs/INTERFACES.md). No one changes a shared interface
without notifying the team and updating that document.

## Project start

Requires Node.js (18+) and npm.

```bash
npm install
npm run dev
```

`npm run dev` opens the application with Vite (default http://localhost:5173).
To check the production build:

```bash
npm run build
npm run preview
```

Quick Milestone 0 check: see [`tests/smoke-test.md`](tests/smoke-test.md).

To run the automated test suite (Node's built-in runner, no extra deps):

```bash
npm test
```

## Usage and interface

When the app opens you see the 3D fox filling the canvas; its skin is the live
Gray–Scott pattern. The control panel sits at the top-left.

### Camera

- **Rotate / orbit:** drag with the left mouse button (or one finger on touch).
- **Zoom:** mouse wheel, or pinch on touch.
- The camera is driven by p5's `orbitControl()`. Interacting with the control
  panel does not rotate or zoom the scene.

### Controls

| Control | Effect |
|---|---|
| **Feed** (slider) | Gray–Scott `feed` rate. Changes the family of patterns; higher values favor denser growth. Range `0.010–0.100`, step `0.0001`. |
| **Kill** (slider) | Gray–Scott `kill` rate. Balances how fast `B` is removed. Range `0.045–0.070`, step `0.0001`. |
| **Speed** (slider) | Simulation steps per frame (`stepsPerFrame`, 1–12). It changes how fast the pattern evolves, **not** the integration `dt`. |
| **Palette** (selector) | Color mapping of the `B` field: `frog` (green, default), `ocean` (blue), `lava` (purple → magenta → orange), `mono` (grayscale). Palettes only change color, never the chemistry. |
| **Preset** (buttons) | `default`, `coral`, `mitosis` — load tuned `feed`/`kill` pairs that produce visually different patterns. The active preset is highlighted. |
| **Pause / Resume** (button) | Freezes the chemistry (the fox stays interactive); Resume continues from the current field. |
| **Reset** (button) | Restores the initial seeded condition (`A = 1`, `B = 0` plus the seed patches). |
| **Randomize** (button) | Scatters new random seed patches to start a different pattern. |

### Diagnostics

- Press **`C`** to toggle a code-generated **checkerboard** texture on the fox
  for live UV verification. It is a diagnostic overlay only and never replaces
  the dynamic skin texture.
- If the model or the shader fail to load, the app keeps running with a safe
  fallback and shows a short notice at the bottom-left.

## Current code structure

```text
turing-fox-reaction-diffusion/
├── index.html
├── package.json
├── LICENSE
├── .gitignore
├── docs/            # plan, architecture, interfaces, rubric, tests, assets, workflow
├── src/
│   ├── main.js      # Angel  - minimal entry point (creates the p5 instance)
│   ├── app.js       # Angel  - coordinator (update / render / reset)
│   ├── config.js    # Angel  - default config, presets, palettes, ranges
│   ├── styles.css   # Ariadna
│   ├── core/
│   │   ├── State.js             # Angel  - centralized global state
│   │   └── ReactionDiffusion.js # Farid  - Gray-Scott solver
│   ├── texture/
│   │   └── TextureGenerator.js  # Ariadna - dynamic p5.Image generator
│   ├── model/
│   │   └── AnimalRenderer.js    # Nicolas - fox mesh + Phong shader wrapper
│   └── ui/
│       └── ControlPanel.js      # Ariadna - controls panel
├── public/
│   └── assets/
│       ├── models/  # Fox.obj + Fox.mtl (served at assets/models/)
│       └── shaders/ # phong.vert + phong.frag (served at assets/shaders/)
├── assets/          # documentation notes and optional test assets
└── tests/
```

The deviations from the initial sketch (use of Vite, p5 instance mode, adding
`State.js`) are justified in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md),
section 0.

## Team documents

- [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md): scope, decisions and work split.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): architecture and data flow.
- [`docs/INTERFACES.md`](docs/INTERFACES.md): exact contracts between modules.
- [`docs/RUBRIC.md`](docs/RUBRIC.md): shared 100-point rubric.
- [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md): tests and acceptance criteria.
- [`docs/ASSET_SOURCES.md`](docs/ASSET_SOURCES.md): mandatory record of the model and its license.
- [`docs/ASSET_POLICY.md`](docs/ASSET_POLICY.md): which external assets are allowed and who is responsible.
- [`docs/INTEGRATION_CONTRACT.md`](docs/INTEGRATION_CONTRACT.md): how data passes between modules.
- [`docs/WORKFLOW.md`](docs/WORKFLOW.md): branches, commits, PRs and integration.

### Individual guides

Each member has a document with exact instructions on what to do and what not
to touch:

- [`docs/team/ANGEL.md`](docs/team/ANGEL.md) — architecture and integration.
- [`docs/team/FARID.md`](docs/team/FARID.md) — Gray-Scott solver.
- [`docs/team/NICOLAS.md`](docs/team/NICOLAS.md) — 3D model, UV and Phong.
- [`docs/team/ARIADNA.md`](docs/team/ARIADNA.md) — texture, palettes and UI.

Integration tests: [`tests/integration-test.md`](tests/integration-test.md).

## Workflow (Git)

- Main branch: `main`. Do not work directly on it.
- One branch per member; integration via Pull Request.
- Commit convention: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
  (with optional scope, e.g. `feat(core): ...`).

Working branches (see [`docs/WORKFLOW.md`](docs/WORKFLOW.md)):

```text
feature/angel-app-integration
feature/farid-gray-scott
feature/nicolas-fox-phong
feature/ariadna-texture-ui
```

Do not create empty files to fake finished deliverables. Each real module
replaces its placeholder when its owner has a first working version, without
changing the public signature without updating `docs/INTERFACES.md`.

## Milestones

- **Milestone 0 — Project Foundation (completed):** runnable base, global state,
  modules as placeholders with defined contracts.
- **Milestone 1 — Isolated modules (completed):** solver, texture/UI and
  fox/shader modules implemented and unit-tested.
- **Milestone 2 & 3 — Integration & Customization (completed):** the Gray–Scott
  `B` field drives dynamic palettes on the 3D fox with Phong lighting; presets,
  palettes, `feed`/`kill`/speed sliders, pause/resume, reset and randomize all
  update the real state. Covered by automated `State`/`App` tests
  (`tests/app-state.test.js`) and UI tests (`tests/control-panel.test.js`).
- **Milestone 4 — Delivery (automated checks done; visual evidence pending):**
  `npm test` (45/45), `npm run build` and `vite preview` (all assets HTTP 200)
  pass. Still pending in a WebGL browser: checkerboard UV check, Phong component
  isolation, a 30 s FPS measurement (`>= 24 FPS`), screenshots and the demo
  video. Exact steps are in [`tests/integration-test.md`](tests/integration-test.md).

## Asset Attribution

- 3D Model: **"Fox" (Low Poly)** by **Poly by Google**, licensed under
  **Creative Commons Attribution (CC-BY)** via
  https://poly.pizza/m/10u8FYPC5Br (details in [`docs/ASSET_SOURCES.md`](docs/ASSET_SOURCES.md)).

## Expected result

1. 3D fox visible, centered and with interactive rotation/orbit.
2. Reaction-diffusion pattern visible on the skin and changing over time.
3. Lighting with ambient, diffuse and specular components; highlights must
   respond to the 3D shape.
4. Controls for presets, palettes, `feed`, `kill`, speed, reset and randomize.
5. An installation guide and a list of sources/licenses of the external
   resources.

## Technical references

- Karl Sims, *Reaction-Diffusion Tutorial*: https://www.karlsims.com/rd.html
- Reference video provided by the team: https://www.youtube.com/watch?v=alH3yc6tX98
- p5.js `loadModel()`: https://p5js.org/reference/p5/loadModel/
- p5.js `texture()`: https://p5js.org/reference/p5/texture/
- p5.js `loadShader()`: https://p5js.org/reference/p5/loadShader/
