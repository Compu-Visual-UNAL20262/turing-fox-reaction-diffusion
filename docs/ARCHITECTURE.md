# Architecture and data flow

> **Status: MILESTONE 0 — Project Foundation (completed).**
> The project base starts with placeholders. The final solver, texture, fox
> and shader arrive in the following milestones (see `PROJECT_PLAN.md`,
> section 7).

## 0. Real code structure (Milestone 0)

```text
turing-fox-reaction-diffusion/
├── index.html              # mounts #app (canvas) and #controls (UI)
├── package.json            # Vite + p5, dev/build/preview scripts
├── vite.config.js          # not required; Vite uses index.html by default
├── .gitignore
├── LICENSE                 # MIT (the 3D model keeps its own license)
├── src/
│   ├── main.js             # Angel - minimal entry point (creates p5)
│   ├── app.js              # Angel - coordinator (update/render/reset)
│   ├── config.js           # Angel - DEFAULT_CONFIG, presets, palettes, ranges
│   ├── styles.css          # Ariadna - styles (placeholder)
│   ├── core/
│   │   ├── State.js        # Angel - centralized global state
│   │   └── ReactionDiffusion.js  # Farid (placeholder)
│   ├── texture/
│   │   └── TextureGenerator.js   # Ariadna (placeholder)
│   ├── model/
│   │   ├── AnimalRenderer.js     # Nicolas (placeholder: sphere)
│   │   ├── phong.vert            # Nicolas (placeholder)
│   │   └── phong.frag            # Nicolas (placeholder)
│   └── ui/
│       └── ControlPanel.js       # Ariadna (placeholder)
├── assets/
│   ├── models/   # Fox.obj (placed by Nicolas; see ASSET_SOURCES.md)
│   ├── textures/ # optional test checkerboard
│   └── shaders/  # reserved; for now the shaders live in src/model/
└── tests/
    ├── smoke-test.md
    └── reaction-diffusion.test.md  # Farid turns this into an executable test
```

### Deviations from the proposed structure sketch

> **Historical note.** An earlier bootstrap prompt proposed a generic sketch
> (`App.js`, `State.js`, `Constants.js`, `scene/`, `simulation/`, a
> `FrogModel.js` file, no build tool). That sketch is superseded. The project
> uses the structure the team agreed in plan v1.0 and in `INTERFACES.md`; in
> particular, the animal-neutral `AnimalRenderer` replaces the sketch's
> animal-named model file, and the final model is `Fox.obj`.

The current structure is kept for these reasons:

- The public contracts (`ReactionDiffusion`, `TextureGenerator`,
  `AnimalRenderer`, `ControlPanel`) and the file-ownership table were already
  fixed; renaming them would break the parallel work of the other three.
- **Vite + p5** (ES modules) is used, not loose scripts, because the plan
  already defines `npm install` / `npm run dev` / `npm run build` as an
  acceptance criterion.
- Only addition over the previous plan: **`src/core/State.js`**, the
  centralized global state the prompt asked for explicitly. Before, the "shared
  state" was described but had no file of its own.
- `config.js` plays the "Constants" role from the sketch.
- The shaders are left in `src/model/` (next to the renderer that uses them);
  `assets/shaders/` stays reserved in case the team decides to move them.

## 1. Overview

```text
┌──────────────────────────┐
│ ControlPanel (Ariadna)   │
│ buttons + sliders        │
└────────────┬─────────────┘
             │ callbacks / actions
             ▼
┌──────────────────────────┐       ┌──────────────────────────┐
│ App / state (Angel)      │──────▶│ ReactionDiffusion (Farid)│
│ parameters and cycle     │       │ fields A and B           │
└────────────┬─────────────┘       └────────────┬─────────────┘
             │                                  │ getB(): Float32Array
             │                                  ▼
             │                       ┌──────────────────────────┐
             │                       │ TextureGenerator         │
             │                       │ B field → p5.Image       │
             │                       └────────────┬─────────────┘
             │                                    │ p5.Image
             ▼                                    ▼
┌──────────────────────────────────────────────────────────────┐
│ AnimalRenderer (Nicolas)                                      │
│ Fox.obj + UV + Phong shader + dynamic texture                │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
                     p5.js WEBGL scene
```

## 2. Per-frame cycle

1. Read the parameters and actions emitted by the interface.
2. If the simulation is not paused, run N steps of the Gray–Scott solver.
3. Read the current B field.
4. Convert B to RGBA using the selected palette and update the same `p5.Image`.
5. Pass that image to the shader as a texture.
6. Draw the fox with its transform/camera and Phong shader.
7. Keep the UI and visible values up to date; on pause the chemistry freezes,
   not the scene.

## 3. Responsibility boundaries

- **Core:** knows math and arrays; does not know p5, DOM, texture or geometry.
- **Texture:** knows the B field and the palette; does not modify A/B or draw
  the model.
- **Model:** knows the mesh, shader, camera and lights; does not compute
  chemistry or palettes.
- **UI:** emits events; does not write directly to arrays or call shader
  internals.
- **App:** connects modules and holds the shared state.

## 4. Performance decisions

- Start with a 256×256 grid and 5 steps per frame.
- Use `Float32Array` and two buffers per field to avoid repeated allocations.
- Create a single `p5.Image` and update its pixels; do not create a new image
  each frame.
- Set `pixelDensity(1)` so the texture size does not depend on screen density.
- Measure FPS for 30 seconds. If it drops below 24 FPS, reduce steps per frame
  first and then resolution; record the final setting.
- Do not run the solver on a GPU shader in this first version: an
  easy-to-explain and easy-to-grade implementation is prioritized.

## 5. Equations and discretization

The core implements Gray–Scott with the A and B fields:

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1-A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill+feed)*B
A_next = A + dt * dA/dt
B_next = B + dt * dB/dt
```

The Laplacian uses the 3×3 stencil given in `PROJECT_PLAN.md`. At each step, the
entire new matrix is computed from the previous fields; the buffers are then
swapped.

## 6. Suggested initialization

- A = 1 in all cells.
- B = 0 in all cells.
- Seed B=1 in a small central patch (and optionally a few random secondary
  patches).
- Use a periodic (`wrap`) boundary so the simulation edge does not become an
  artificial dead zone.
- Clamp/validate the numeric results to avoid `NaN` and infinities.

The periodic boundary is a team implementation decision and must be noted in
the code.

If an OBJ model with UV cannot be obtained, the permitted fallback is a fox made
of spheres/ellipsoids, boxes and cylinders. Each shape must show the texture and
the shader; custom meshes must provide UV coordinates.

## 7. Centralized global state (`src/core/State.js`)

All shared information lives in a single `State` instance, created by `App`.
There are no scattered global variables. Structure:

```js
state.simulation = { width, height, DA, DB, feed, kill, dt, stepsPerFrame, boundary, paused }
state.texture    = { palette }
state.scene      = { rotationX, rotationY, scale }
```

Rules:

- The UI never writes to `State` directly: it emits actions and `App`
  translates them via `State.setPreset / setPalette / setParameter / setSpeed /
  setPaused`. Those methods validate and clamp the values to the `config.js`
  ranges.
- `State.snapshot()` gives a flat view (`feed`, `kill`, `speed`, `palette`,
  `paused`) that `App` passes to the UI so it can show the real state.
- `App` is the only one that reads `State` to feed the solver, the texture and
  the renderer each frame.

## 8. Technical decisions made in Milestone 0

- Build tool: **Vite**; p5 as an npm dependency; p5 **instance mode** (not
  global functions) for ES-module compatibility.
- Global state in a single `State` module with validated methods.
- Frame flow fixed in `App.update()` + `App.render()`; `main.js` only creates
  the p5 instance and delegates.
- Provisional camera with `orbitControl()`; provisional object `sphere(150)`.
- Shaders in `src/model/`; `pixelDensity(1)` for the texture.
- Code license: MIT; external assets keep their own.

## 9. Decisions still open

- Test runner (Vitest, Node test, or other): Farid chooses; no test dependency
  is imposed in `package.json` yet.
- Final model: OBJ with UV vs. a fox composed of primitives (Nicolas decides
  based on availability and license; see `ASSET_SOURCES.md`).
- Final range and list of palettes and presets, after visual validation.
- Whether the shaders move to `assets/shaders/` or stay in `src/model/`.
- Final camera/controls strategy (may replace `orbitControl`).
- Whether an intermediate `develop` branch is adopted or integration goes
  directly to `main`.
