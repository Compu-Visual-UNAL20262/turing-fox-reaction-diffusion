# Architecture and Data Flow

This document describes the modular architecture, data flow, numerical model, and rendering pipeline of **Turing Fox**.

## 1. Directory Structure

```text
turing-fox-reaction-diffusion/
├── index.html                        # Mounts #app (WEBGL canvas), #controls (UI), #status
├── package.json                      # Vite, p5.js, self-hosted fonts, scripts
├── vite.config.js                    # Relative base ('./') for local & GitHub Pages hosting
├── LICENSE                           # MIT (external 3D model retains CC-BY)
├── src/
│   ├── main.js                       # p5 instance-mode entry point (delegates to App)
│   ├── app.js                        # Lifecycle coordinator (preload/setup/update/render/reset)
│   ├── config.js                     # Shared defaults, presets, palettes, ranges, lighting, transform
│   ├── styles.css                    # Design tokens, responsive panel & mobile bottom sheet
│   ├── core/
│   │   ├── State.js                  # Centralized validated application state
│   │   └── ReactionDiffusion.js      # Pure Gray-Scott numerical solver (no p5/DOM)
│   ├── texture/
│   │   └── TextureGenerator.js       # Gray-Scott B field -> reusable p5.Image via palette LUTs
│   ├── model/
│   │   └── AnimalRenderer.js         # 3D mesh renderer + Phong shader uniform binding
│   └── ui/
│       └── ControlPanel.js           # Collapsible DOM controls & palette swatches
├── public/
│   └── assets/
│       ├── models/                   # Fox.obj + Fox.mtl (served at assets/models/)
│       └── shaders/                  # phong.vert + phong.frag (served at assets/shaders/)
├── assets/
│   └── docs/                         # Documentation screenshots & demo media (not bundled in dist/)
├── docs/                             # Technical architecture, contracts & asset attribution
└── tests/                            # Executable unit & integration suites (node --test)
```

- Runtime assets live in `public/assets/` so Vite serves them at `assets/...` in development (`npm run dev`) and copies them into `dist/assets/` during `npm run build`.
- `src/main.js` uses **p5 instance mode** (`new p5(sketch, container)`) for clean ES-module compatibility with Vite and zero global-scope pollution.

## 2. System Data Flow

```text
┌──────────────────────────┐
│ ControlPanel             │
│ sliders, swatches, btns  │
└────────────┬─────────────┘
             │ canonical actions (onAction)
             ▼
┌──────────────────────────┐       ┌──────────────────────────┐
│ App + State              │──────▶│ ReactionDiffusion        │
│ validated config & loop  │       │ fields A and B (256×256) │
└────────────┬─────────────┘       └────────────┬─────────────┘
             │                                  │ getB(): Float32Array
             │                                  ▼
             │                       ┌──────────────────────────┐
             │                       │ TextureGenerator         │
             │                       │ LUT mapping → p5.Image   │
             │                       └────────────┬─────────────┘
             │                                    │ p5.Image (reused)
             ▼                                    ▼
┌──────────────────────────────────────────────────────────────┐
│ AnimalRenderer                                               │
│ Fox.obj + UV + custom GLSL Phong shader + contact shadow     │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
                       p5.js WEBGL canvas
```

## 3. Per-Frame Execution Cycle

1. Read user interactions from `ControlPanel` via `App.handleAction(action)` and update `State`.
2. In `App.update()`:
   - If not paused and the lifecycle status is `'running'`, advance `ReactionDiffusion.step(stepsPerFrame)` and update `State.updateProgress(metrics, stepsPerFrame)`.
   - Sync the inline status indicator in `ControlPanel` (`Evolving` / `Paused` / `Settled` / `Pattern faded`). Once settled or collapsed, solver stepping stops while palette changes and camera orbit remain live; adjusting `feed`/`kill` after collapse automatically re-seeds the field.
   - Sync the active palette in `TextureGenerator` and update the single reused `p5.Image` from `simulation.getB()` (or show the code-generated UV checkerboard when the `C` diagnostic mode is active).
   - Pass the resulting texture to `AnimalRenderer.setTexture(...)`.
3. In `App.render()`:
   - Clear the WebGL framebuffer transparently so the CSS radial studio backdrop shows through.
   - Apply `p.orbitControl()` and clamp camera zoom distance (`360–1600`).
   - Draw the fox mesh with `AnimalRenderer.draw()`.

## 4. Responsibility Boundaries

- **Core (`ReactionDiffusion`, `State`):** Pure numerical math and validated state; zero dependencies on `p5`, DOM, colors, or geometry.
- **Texture (`TextureGenerator`):** Maps the `B` concentration field to RGBA pixels using precomputed 256-entry sRGB palette lookup tables; never mutates solver arrays or parameters.
- **Model (`AnimalRenderer`, shaders):** Manages geometry transforms, Phong shader uniforms, fallback rendering, and contact shadow; has no knowledge of chemistry or palettes.
- **UI (`ControlPanel`):** Emits canonical action objects and renders flat state snapshots; never touches solver buffers or WebGL state directly.
- **Coordinator (`App`):** Owns the p5 lifecycle, bridges all modules through the contracts in [`docs/INTERFACES.md`](./INTERFACES.md), handles preload failures gracefully, and manages keyboard shortcuts.

## 5. Gray–Scott Equations & Discretization

`ReactionDiffusion` solves the two-chemical Gray–Scott system via explicit Euler integration on a `256 × 256` grid:

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1 - A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill + feed)*B

A_next = clamp(A + dt * dA/dt, 0, 1)
B_next = clamp(B + dt * dB/dt, 0, 1)
```

- **Laplacian stencil (Karl Sims 3×3):** center `-1.0`, orthogonal neighbors `0.20`, diagonal neighbors `0.05`.
- **Boundary condition:** Periodic (`wrap`) topology so pattern waves wrap seamlessly without dead border artifacts.
- **Initialization:** `A = 1.0` everywhere, `B = 0.0` everywhere except a central seed patch (`B = 1.0`) and asymmetric secondary patches on grids `>= 64×64`.
- **Pre-warming & visual checkpoints:** On startup and reset, `App` steps the solver synchronously (`prewarmSteps = 500`, scaled `3×` for slow-dividing `mitosis`) so the 3D surface displays a crisp pattern from the first frame. Every `150` steps, `ReactionDiffusion` compares an 8-bit quantized snapshot (aligned to `B_DISPLAY_MAX = 0.45`) to measure speed-independent `visualActivity` and detect when the pattern has visibly settled (`Settled`) or collapsed (`Pattern faded` / `Uniform coat`).

## 6. Centralized State (`src/core/State.js`)

All mutable runtime state lives in a single `State` instance owned by `App`:

```js
state.simulation = { width, height, DA, DB, feed, kill, dt, stepsPerFrame, boundary, paused }
state.texture    = { palette }
```

- The interactive camera is managed by `p5.orbitControl()` at render time, and the model's base scale/centering/orientation live in `DEFAULT_TRANSFORM` ([`src/config.js`](../src/config.js)).
- `State` clamps incoming parameters to `PARAM_RANGES` and exposes a flat `snapshot()` (`{ feed, kill, speed, palette, paused }`) to keep `ControlPanel` synchronized.

## 7. Performance & Rendering Decisions

- **Double buffering:** Four preallocated `Float32Array` buffers (`A`, `B`, `nextA`, `nextB`) are swapped in place per iteration with zero heap allocations.
- **Zero-allocation texture updates:** `TextureGenerator` allocates one `p5.Image` in its constructor and precomputes flat `Uint8Array` LUTs per palette at module load, updating `img.pixels` in place.
- **Independent texture density:** `p.pixelDensity(1)` decouples simulation/texture work from HiDPI display scaling.
- **Linear-space Phong shading:** `phong.frag` converts sampled sRGB texture values to linear space (`pow(rgb, 2.2)`), evaluates hemispherical ambient + Lambertian diffuse + view-space Phong specular (`diff > 0.0`) + Fresnel rim separation, applies soft highlight compression, and re-encodes to sRGB.
- **Custom uniform naming:** `uPhongAmbientColor` and `uPhongShininess` avoid collisions with `p5@1.11.0`'s internal lighting shader uniforms when `aNormal` is declared.
