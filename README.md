# Turing Fox — 3D Reaction-Diffusion in p5.js & WebGL

Interactive **p5.js + WebGL** visualization of a low-poly 3D fox whose surface texture is generated in real time by a **Gray–Scott reaction-diffusion** solver and shaded with a custom **GLSL Phong** lighting pipeline.

## Key Features

- **Real-Time Gray–Scott Simulation:** Double-buffered 256×256 solver (`ReactionDiffusion`) using explicit Euler integration, Karl Sims' 3×3 Laplacian stencil, and periodic (`wrap`) boundaries.
- **Dynamic Palette Texture:** Zero-allocation lookup-table mapping (`TextureGenerator`) converts the chemical `B` concentration field into a reusable `p5.Image` across five color palettes (`fox`, `frog`, `ocean`, `lava`, `mono`) without altering the underlying chemistry.
- **Custom WebGL Phong Shader:** Explicit ambient, diffuse, and specular illumination (`phong.vert`, `phong.frag`) evaluated in linear color space with hemispherical sky/ground fill, Fresnel rim separation, sRGB gamma encoding, and a soft ground contact shadow.
- **Responsive & Accessible Interface:** Collapsible control panel (desktop top-left card, mobile bottom sheet) with self-hosted `Space Grotesk` and `Inter` variable typography, visual palette swatches synced to the UI accent, `prefers-reduced-motion` support, and keyboard shortcuts.

## Getting Started

Requires **Node.js 18+** and **npm**.

```bash
npm install
npm run dev
```

Vite starts a local development server (typically `http://localhost:5173`).

### Build & Test Commands

```bash
npm test      # Run automated unit & integration tests (49/49 via node --test)
npm run build # Build production bundle into dist/
npm run preview # Preview the production build locally
```

## Controls & Usage

### Camera

- **Orbit:** Left-click and drag (or one-finger drag on touch devices).
- **Zoom:** Mouse wheel or pinch gesture (clamped to keep the model framed).
- Pointer and wheel interactions inside the control panel are isolated from `orbitControl()`.

### Control Panel

| Control | Function |
|---|---|
| **Growth (`feed`)** | Adjusts the Gray–Scott feed rate `F` (`0.0100–0.1000`, step `0.0001`). Higher values promote denser pattern growth. |
| **Decay (`kill`)** | Adjusts the Gray–Scott kill rate `k` (`0.0450–0.0700`, step `0.0001`). Balances pattern thickness against breakup. |
| **Speed** | Controls simulation steps per frame (`stepsPerFrame`, `1–12`) without changing integration `dt`. |
| **Palette** | Swatch selector (`Fox`, `Frog`, `Ocean`, `Lava`, `Mono`). Changes visual color mapping only; `Fox` is the default. |
| **Preset** | `Default` (`0.0550 / 0.0620`), `Coral` (`0.0390 / 0.0580`), `Mitosis` (`0.0367 / 0.0649`). Selecting a preset updates parameters and restarts the pattern from initial seeds. Manual slider edits show a `Custom` badge. |
| **Pause / Resume** | Freezes or resumes the reaction-diffusion chemistry while keeping 3D orbit controls active. |
| **Reset** | Restores the default seeded state (`A = 1`, `B = 0` with seed patches) and pre-warms initial evolution. |
| **Randomize** | Scatters new random seed patches across the UV grid. |
| **Hide / Show** | Collapses or expands the control panel to inspect the 3D scene unobstructed. |

### Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Pause or resume simulation |
| `R` | Reset pattern to initial seeds |
| `H` | Collapse or expand the control panel |
| `C` | Toggle a code-generated checkerboard texture for live UV inspection |

> Shortcuts are ignored while typing or adjusting focused form inputs.

## Architecture

```text
turing-fox-reaction-diffusion/
├── index.html                        # Viewport mount, loader, accessible landmarks
├── package.json                      # Vite, p5.js, self-hosted variable fonts
├── public/assets/
│   ├── models/                       # Fox.obj + Fox.mtl (local CC-BY mesh)
│   └── shaders/                      # phong.vert + phong.frag (GLSL shaders)
├── src/
│   ├── main.js                       # p5 instance entry point & font imports
│   ├── app.js                        # Application lifecycle & module orchestration
│   ├── config.js                     # Shared defaults, presets, palettes, lighting
│   ├── styles.css                    # Design tokens, responsive panel & mobile sheet
│   ├── core/
│   │   ├── State.js                  # Centralized validated application state
│   │   └── ReactionDiffusion.js      # Pure Gray-Scott numerical solver
│   ├── texture/
│   │   └── TextureGenerator.js       # Field-to-image LUT mapper
│   ├── model/
│   │   └── AnimalRenderer.js         # WebGL mesh renderer + Phong uniform binding
│   └── ui/
│       └── ControlPanel.js           # Accessible DOM controls & palette swatches
├── docs/                             # Architecture, contracts, rubric & test plans
└── tests/                            # Automated unit/integration suites & checklists
```

### Data Flow

1. `ControlPanel` emits canonical UI actions to `App`.
2. `App` validates updates through `State` and configures `ReactionDiffusion`.
3. Every frame, `App` advances `ReactionDiffusion` (`step`), maps `getB()` via `TextureGenerator`, binds the resulting `p5.Image` in `AnimalRenderer`, and renders `Fox.obj` with `phong.vert`/`phong.frag`.

## Verification

- **Automated suite (`npm test`):** **49 / 49 passing** across `AnimalRenderer` (4), `State` & `App` integration (19), `ControlPanel` (11), `ReactionDiffusion` (9), and `TextureGenerator` (6).
- **Production build (`npm run build`):** Verified clean Vite build emitting `dist/` with bundled assets, shaders, and Latin WOFF2 font subsets.
- **WebGL manual checklist:** See [`tests/integration-test.md`](tests/integration-test.md) and [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) for live browser validation steps (UV checkerboard inspection, Phong component isolation, 30 s FPS check).

## Team

| Member | Ownership |
|---|---|
| **Angel** | Architecture, global state (`State.js`), app orchestration (`App`), integration tests & documentation |
| **Farid** | Gray–Scott numerical solver (`ReactionDiffusion.js`) & solver tests |
| **Nicolas** | 3D fox asset & UV validation (`Fox.obj`), `AnimalRenderer.js` & GLSL Phong shaders |
| **Ariadna** | Dynamic texture LUT (`TextureGenerator.js`), palettes, UI controls (`ControlPanel.js`) & styling |

## Licenses & Attribution

- **Source code:** [MIT License](LICENSE).
- **3D Model:** *"Fox" (Low Poly)* by **Poly by Google**, licensed under **Creative Commons Attribution (CC-BY)** via [poly.pizza](https://poly.pizza/m/10u8FYPC5Br) (details in [`docs/ASSET_SOURCES.md`](docs/ASSET_SOURCES.md)).
- **Typography:** Self-hosted **Inter Variable** and **Space Grotesk Variable** via `@fontsource-variable/*`, licensed under **SIL Open Font License 1.1 (OFL-1.1)**.

## Technical References

- Karl Sims — [*Reaction-Diffusion Tutorial*](https://www.karlsims.com/rd.html)
- Reference demonstration — [YouTube](https://youtu.be/alH3yc6tX98)
- p5.js Reference — [`loadModel()`](https://p5js.org/reference/p5/loadModel/), [`loadShader()`](https://p5js.org/reference/p5/loadShader/), [`createImage()`](https://p5js.org/reference/p5/createImage/)
