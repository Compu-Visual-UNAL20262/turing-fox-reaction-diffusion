# Reaction-Diffusion Fox — team of 4

Academic project in **p5.js + WEBGL**: a 3D fox whose skin uses a texture
generated in real time by the Gray–Scott reaction-diffusion model and whose
surface is lit by a Phong shader.

> **Current status:** Solver (`ReactionDiffusion`), dynamic texture/UI
> (`TextureGenerator`, `ControlPanel`), and 3D fox + Phong shader
> (`AnimalRenderer`, `Fox.obj`, `phong.vert`/`phong.frag`) are integrated on
> `main`. Final UI tests and delivery evidence (Milestone 4) are in progress;
> see [`docs/ARIADNA_AUDIT.md`](docs/ARIADNA_AUDIT.md) and
> [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md).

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
  fox/shader modules implemented.
- **Milestone 2 & 3 — Integration & Customization (in review):** Gray–Scott B
  field drives dynamic palettes on the 3D fox with Phong lighting and controls.
- **Milestone 4 — Delivery (pending):** full UI tests, performance/FPS log,
  screenshots and demo video.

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
