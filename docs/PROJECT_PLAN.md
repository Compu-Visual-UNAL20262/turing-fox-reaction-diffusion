# Project plan and work split

## 1. Purpose

Build an interactive p5.js application that shows a **3D fox** whose skin is
covered by a texture produced in real time by the Gray–Scott reaction-diffusion
model. The surface must use UV mapping and the scene must include Phong
lighting.

## 2. Required scope

- Implement the Gray–Scott numeric simulation on a 2D grid.
- Convert the B concentration field into an image/texture that updates while
  the simulation runs.
- Apply that texture to a 3D fox mesh. Preference: local OBJ with verified UV
  coordinates.
- Implement Phong lighting with ambient, diffuse and specular components.
- Create visible controls to modify pattern, colors and speed; allow reset and
  randomize.
- Deliver modular code, run instructions, sources and test evidence.

## 3. Out of scope

- A physically exact chemical simulation or individual particles is not required.
- A complex interface, configuration storage or backend is not required.
- A downloaded static image is not accepted as a substitute for the simulation.
- A rig, skeletal animation or anatomical motion of the fox is not required.

## 4. Closed technical decisions

| Topic | Team decision |
|---|---|
| Language/library | JavaScript + p5.js |
| 3D render | `WEBGL` |
| Animal | Fox |
| Simulation | Gray–Scott, two fields A and B |
| Initial resolution | 256 × 256 cells; reduce if performance requires it |
| Initial values | DA = 1.0, DB = 0.5, feed = 0.055, kill = 0.062, Δt = 1.0 |
| Laplacian | 3×3: center −1; cardinals 0.20; diagonals 0.05 |
| Texture | `p5.Image` updated from B; palettes applied only to color |
| Mesh | Local OBJ with UV; permitted alternative: custom geometry with defined and documented UV |
| Lighting | Explicit Phong GLSL shader (ambient + diffuse + specular) |
| Conflict resolution | The `docs/INTERFACES.md` contract prevails; any change is agreed as a team |

The solver implements these equations, using the A and B values from the
previous generation to compute the next one:

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1-A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill+feed)*B

A_next = A + dt * dA/dt
B_next = B + dt * dB/dt
```

The values and the initial stencil match the Karl Sims examples. The same
reference gives example presets for mitosis (`feed=0.0367`, `kill=0.0649`) and
coral (`feed=0.0545`, `kill=0.062`). Those presets must not be presented as
patterns guaranteed at every resolution: they must be tested and tuned
visually. (In the integrated app, `coral` was tuned to `feed=0.039`, `kill=0.058`
for clear visual separation from `default`, and `'fox'` was added as the default
fifth palette.)

## 5. Responsibility split

### Angel — integration and architecture

**Responsibility:** make the modules work as a single application.

**Main files:** `src/main.js`, `src/app.js`, `src/config.js`, `README.md`,
`docs/` and integration tests.

**Tasks:**
- Create the base project and make sure `npm install` and `npm run dev` work.
- Keep the application's shared state and wire solver, texture, renderer and UI.
- Implement the update cycle: simulate → update texture → render fox.
- Define load errors, pause state and initial values.
- Review PRs, run integration tests and prepare the final demo.

**Verifiable deliverable:** runnable application with all modules connected;
installation README; approved integration checklist.

**Must not do:** rewrite Farid's solver, Nicolas's shader or Ariadna's generator
without coordinating.

### Farid — Reaction-Diffusion core

**Responsibility:** produce the A and B fields correctly.

**Main files:** `src/core/ReactionDiffusion.js`, `tests/reaction-diffusion.test.js`.

**Tasks:**
- Implement the Gray–Scott equations with separate current/next buffers.
- Implement the specified 3×3 Laplacian.
- Initialize A=1, B=0 and seed one or more regions of B.
- Expose parameters `DA`, `DB`, `feed`, `kill`, `dt` and steps per update.
- Create reset and reproducible randomization via an optional seed.
- Test that values stay finite and bounded; document the range used.

**Verifiable deliverable:** p5-independent class that returns the B field as a
`Float32Array`, with tests and a minimal 2D visualization demo.

**Can progress in parallel:** use test data or an artificial matrix while
Ariadna prepares the renderer.

### Nicolas — 3D fox, UV and Phong

**Responsibility:** show a fox mesh correctly textured and lit.

**Main files:** `src/model/AnimalRenderer.js`, `public/assets/shaders/phong.vert`,
`public/assets/shaders/phong.frag`, `public/assets/models/` and `docs/ASSET_SOURCES.md`.

**Tasks:**
- Obtain a fox OBJ model with a compatible license, or create/adjust a custom
  mesh.
- Verify that the OBJ contains UV coordinates (`vt`) and that the faces
  reference them.
- Include the local file and any auxiliary files required; do not depend on a
  remote URL at runtime.
- Load, normalize, orient and scale the mesh.
- Implement an explicit Phong shader that uses UV, normals and the received
  texture.
- Verify normals, texture orientation, UV seams and highlight response.

**Verifiable deliverable:** test fox that receives a static checkerboard
texture, then a dynamic texture, and shows ambient, diffuse and specular
lighting that are clearly distinguishable.

**Alternative:** if a usable OBJ with UV cannot be obtained, notify the team and
build a fox from spheres/ellipsoids, boxes and cylinders (an option allowed by
the brief). Each visible primitive must receive the texture; if a custom mesh
is built, its UVs must be defined and demonstrated.

### Ariadna — dynamic texture and interface

**Responsibility:** turn the mathematical output into a readable texture and
allow customizing it.

**Main files:** `src/texture/TextureGenerator.js`, `src/ui/ControlPanel.js`,
`src/styles.css`.

**Tasks:**
- Receive the B field and convert each cell into RGBA.
- Create and update a `p5.Image` without needlessly recreating it each frame.
- Implement swappable palettes (frog/green, ocean/blue, lava, monochrome).
- Create preset buttons (default, coral, mitosis), reset, randomize and
  pause/resume.
- Create sliders for `feed`, `kill` and speed (simulation steps per frame).
- Emit changes via callbacks; do not directly modify the solver or the renderer.
- Show the active values in the interface.

**Verifiable deliverable:** texture updated in a 2D test view and a working
panel connected to a simulated test state.

## 6. Parallel work and dependencies

| Work | Can start with | Depends on |
|---|---|---|
| Farid: solver | This document's contract | None |
| Nicolas: model + shader | Temporary checkerboard texture | Final texture path/shape for integration |
| Ariadna: texture + UI | Simulated B matrix and defined callbacks | Real solver for final test |
| Angel: app shell | This document's interfaces | All four modules for final integration |

**Unblocking rule:** each developer must create a small stub/mock so another
can integrate without waiting for the finished module.

## 7. Milestone sequence

1. **Milestone 0 — contract and repository:** agreed structure, branches
   created, base project starts.
2. **Milestone 1 — isolated modules:** solver, texture/UI and fox/shader work
   with test data.
3. **Milestone 2 — first integration:** the real B field updates the texture
   applied to the fox.
4. **Milestone 3 — customization:** the controls modify the real parameters and
   the appearance.
5. **Milestone 4 — validation and delivery:** tests, README, sources/licenses,
   screenshots and demo.

## 8. Completion criterion

The project is only considered finished when it meets all the acceptance
criteria of `docs/TEST_PLAN.md`, scores at least 75/100 in `docs/RUBRIC.md` and
has no critical defects (empty screen, static texture, mesh without UV or
shader without specular lighting).
