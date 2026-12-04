# Turing Fox — 3D Reaction-Diffusion in p5.js & WebGL

<div align="center">
  <!-- Replace with captured preview GIF/screenshot in assets/docs/ -->
  <img src="assets/docs/turing_fox_preview.gif" alt="Turing Fox 3D Reaction-Diffusion & Phong Shader Preview" width="620" />
  <p><sub><em>Interactive 3D low-poly fox textured in real time by a 256×256 Gray–Scott reaction-diffusion solver and shaded with custom GLSL Phong illumination in p5.js WebGL.</em></sub></p>
</div>

An interactive **p5.js + WebGL** computer graphics showcase implementing **Alan Turing's reaction–diffusion model** (Gray–Scott system) as a live dynamic surface texture mapped onto a local UV-unwrapped **3D Fox** (`Fox.obj`) with an explicit **GLSL Phong** lighting pipeline and real-time customization controls.

> **Academic Context:** Developed for *Visual Computing (Computación Visual — UNAL 2026-2)* following [Karl Sims' Reaction-Diffusion Tutorial](https://www.karlsims.com/rd.html) and [the reference demonstration](https://youtu.be/alH3yc6tX98).

---

## Overview & Key Features

- **Real-Time Gray–Scott Solver (`ReactionDiffusion`):** Double-buffered `256 × 256` explicit Euler simulation (`Float32Array`) using Karl Sims' 3×3 Laplacian stencil, periodic (`wrap`) boundaries, synchronous pre-warming (`500` steps), and reproducible seeded randomization.
- **Zero-Allocation Palette Texture (`TextureGenerator`):** Maps the chemical concentration field `B` (normalized to `0.45`) into a single reusable `p5.Image` via precomputed 256-entry RGB lookup tables across five color palettes (`fox`, `frog`, `ocean`, `lava`, `mono`) without altering the underlying chemistry.
- **UV-Mapped 3D Fox (`Fox.obj` + `AnimalRenderer`):** Local low-poly fox mesh (`492` vertices, `664` `vt` UVs, `1988` `vn` normals, `504` `v/vt/vn` faces) rendered in `p5.WEBGL` with `textureMode(NORMAL)`, safe fallback geometry/lighting on load error, and a soft elliptical contact shadow.
- **Custom GLSL Phong Illumination (`phong.vert`, `phong.frag`):** Evaluates ambient (hemispherical sky/ground fill), Lambertian diffuse, and view-space Phong specular (`shininess = 32`, `specularStrength = 0.45`) in linear color space with Fresnel rim separation and sRGB gamma encoding.
- **Interactive Customization UI (`ControlPanel`):** Responsive collapsible panel (desktop card / mobile bottom sheet) with `feed`, `kill`, and `speed` sliders, palette swatches synced to the UI accent, three chemistry presets (`Default`, `Coral`, `Mitosis` + `Custom` badge), `Pause`/`Resume`, `Reset`, `Randomize`, and keyboard shortcuts (`Space`, `R`, `H`, `C`).

---

## Visual Previews & Functionality Evidence

> Place captured browser screenshots/GIFs in `assets/docs/` using the filenames below to populate the showcase gallery.

| Default (`feed: 0.0550`, `kill: 0.0620`) | Coral (`feed: 0.0390`, `kill: 0.0580`) | Mitosis (`feed: 0.0367`, `kill: 0.0649`) |
| :---: | :---: | :---: |
| ![Default Preset](assets/docs/preset_default.png)<br><sub>*Organic spots & rings in the default `fox` palette*</sub> | ![Coral Preset](assets/docs/preset_coral.png)<br><sub>*Dense branching coral maze pattern*</sub> | ![Mitosis Preset](assets/docs/preset_mitosis.png)<br><sub>*Dividing cell-like spot clusters*</sub> |

| Palette Comparison (`ocean` / `lava`) | UV Checkerboard Check (`C` key) | Phong Specular & Surface Lighting |
| :---: | :---: | :---: |
| ![Palette Comparison](assets/docs/palette_comparison.png)<br><sub>*Color LUT mapping changes appearance without altering `A`/`B` chemistry*</sub> | ![UV Checkerboard](assets/docs/uv_checkerboard.png)<br><sub>*Code-generated checkerboard verifying `vt` UV continuity across head, ears, back & tail*</sub> | ![Phong Specular](assets/docs/phong_lighting.png)<br><sub>*Visible ambient, diffuse, specular highlight (`shininess: 32`) & Fresnel rim*</sub> |

---

## Mathematical & Shader Pipeline

### 1. Gray–Scott Reaction–Diffusion Model

`ReactionDiffusion` integrates two coupled reaction–diffusion fields $A(x,y,t)$ and $B(x,y,t)$ on a periodic $256 \times 256$ grid:

$$\frac{\partial A}{\partial t} = D_A \nabla^2 A - A B^2 + F(1 - A)$$

$$\frac{\partial B}{\partial t} = D_B \nabla^2 B + A B^2 - (k + F)B$$

with diffusion rates $D_A = 1.0$, $D_B = 0.5$, time step $\Delta t = 1.0$, and Karl Sims' 3×3 discrete Laplacian convolution kernel:

$$L = \begin{bmatrix} 0.05 & 0.20 & 0.05 \\ 0.20 & -1.00 & 0.20 \\ 0.05 & 0.20 & 0.05 \end{bmatrix}$$

At each step, values are integrated via explicit Euler into separate `nextA` / `nextB` `Float32Array` buffers, clamped to $[0, 1]$, and swapped without allocations.

### 2. Custom GLSL Phong Lighting (`phong.vert` / `phong.frag`)

1. **Vertex Stage:** Transforms vertex positions to view space (`vViewPosition`), transforms normals with `normalize(uNormalMatrix * aNormal)`, and forwards `aTexCoord` to `vTexCoord`.
2. **Fragment Stage:** Samples `uTexture` at `vTexCoord`, converts sRGB to linear space ($\text{rgb}^{2.2}$), and computes:
   - **Ambient:** Hemispherical sky/ground fill modulated by `uPhongAmbientColor` and surface `baseColor`.
   - **Diffuse:** Lambertian term `uLightColor * baseColor * max(dot(N, L), 0.0)`.
   - **Specular:** Phong reflection `R = reflect(-L, N)` gated on lit surfaces (`diff > 0.0`): `uSpecularColor * pow(max(dot(R, V), 0.0), uPhongShininess) * uSpecularStrength`.
   - **Rim & Tone Mapping:** Subtle Fresnel rim light, soft highlight compression, and sRGB gamma re-encoding ($\text{color}^{1/2.2}$).

---

## Controls & Usage

### Camera

- **Orbit:** Left-click and drag (or one-finger drag on touch devices).
- **Zoom:** Mouse wheel or pinch gesture (clamped between `360` and `1600` to keep the fox framed).
- Pointer and wheel events inside the control panel are isolated from `p5.orbitControl()`.

### Control Panel

| Control | Range / Options | Function |
|---|---|---|
| **Growth (`feed`)** | `0.0100 – 0.1000` (step `0.0001`) | Adjusts feed rate $F$; higher values favor denser growth. |
| **Decay (`kill`)** | `0.0450 – 0.0700` (step `0.0001`) | Adjusts kill rate $k$; balances stripe thickness vs. breakup. |
| **Speed** | `1 – 12` (step `1`) | Sets simulation steps per frame (`stepsPerFrame`) without altering $\Delta t$. |
| **Palette** | `Fox`, `Frog`, `Ocean`, `Lava`, `Mono` | Swaps the visual color LUT without modifying solver state. |
| **Preset** | `Default`, `Coral`, `Mitosis` | Applies tuned $(F, k)$ pairs and resets/pre-warms the pattern; manual edits display a `Custom` badge. |
| **Status indicator** | `Evolving` / `Paused` / `Settled` / `Pattern faded` | Inline status indicator (and compact header pill when collapsed) driven by visual-change checkpoints. |
| **Pause / Resume / Replay** | Button / `Space` | Freezes or resumes stepping; switches to `Replay` when settled or `Re-seed` if extreme parameters fade the pattern. |
| **Reset** | Button / `R` | Restores `A = 1`, `B = 0` with default seeds and pre-warms (`500` steps, `1500` for `Mitosis`). |
| **Randomize** | Button | Scatters reproducible/random `B = 1` seed patches across the UV grid. |
| **Hide / Show** | Button / `H` | Collapses or expands the panel for unobstructed 3D inspection. |

### Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Pause or resume simulation |
| `R` | Reset pattern to initial seeds |
| `H` | Collapse or expand the control panel |
| `C` | Toggle code-generated checkerboard texture for live UV inspection |

> Shortcuts are ignored while typing or adjusting focused form inputs.

---

## Getting Started, Build & Verification

Requires **Node.js 18+** and **npm**.

```bash
npm install
npm run dev      # Start Vite dev server (typically http://localhost:5173)
```

### Build & Test Commands

```bash
npm test         # Run automated unit & integration suites via node --test
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
```

### Automated Verification Status

- **`npm test` (`node --test`):** **55 / 55 passing** (0 failed, 0 skipped):
  - `ReactionDiffusion` (11): initialization, exact Gray–Scott equations & 3×3 Laplacian, `step(n)` equivalence, parameter clamping, `reset()`, reproducible `randomize(seed)`, preset evolution, 500-step `[0, 1]` stability, extinction/uniform collapse detection (`isCollapsed()`), and speed-independent visual checkpoints (`visualActivity`).
  - `TextureGenerator` (6): `B`-field pixel mapping, in-place reuse of the same `p5.Image`, 5-palette differentiation, `B_DISPLAY_MAX` highlight mapping, solver non-mutation, and input validation.
  - `AnimalRenderer` (5): local `Fox.obj` (`vt`/`vn`/`v/vt/vn`) validation, explicit Phong shader terms, uniform/texture/transform binding, `resetShader()` + null fallbacks, and contact shadow alignment.
  - `ControlPanel` (12): canonical action emissions, `PARAM_RANGES` slider bounds, `ui.update()` synchronization, active preset & `Custom` badge, collapse toggle, `speed` → `stepsPerFrame`, `pause`/`resume`, and inline status / `Replay` / `Re-seed` transitions via `updateProgress()`.
  - `State` & `App` integration (21): state invariants, visual-checkpoint settle/collapse lifecycle, full `preload`/`setup`/`update`/`render` loop, pre-warming, action handling, automatic re-seeding after extreme-parameter collapse, keyboard shortcuts, `loadModel`/`loadShader` error recovery, headless `#controls` tolerance, `prefers-reduced-motion`, and camera zoom clamping.
- **`npm run build` (`vite build`):** Clean production build outputting `dist/index.html`, hashed JS/CSS bundles, self-hosted WOFF2 fonts, `dist/assets/models/Fox.{obj,mtl}`, and `dist/assets/shaders/phong.{vert,frag}`.

### Manual WebGL Browser Checklist

Run `npm run dev` in a WebGL-capable browser to verify visual rendering and capture evidence for `assets/docs/`:

- [ ] **Zero Console Errors:** Browser DevTools shows no shader compilation, asset 404, or runtime errors.
- [ ] **UV Checkerboard (`C` key):** Pressing `C` maps a crisp, uninverted checkerboard across head, ears, back, legs, and tail.
- [ ] **Dynamic Evolution:** Without user interaction, the skin pattern evolves smoothly from the pre-warmed initial state.
- [ ] **Phong Illumination:** Ambient, diffuse, and specular highlights are clearly distinguishable while keeping the pattern readable across all five palettes.
- [ ] **Interactive Controls:** `feed`, `kill`, `speed`, `palette`, `preset`, `Pause`/`Resume`, `Reset`, and `Randomize` produce immediate visual changes without triggering `orbitControl()` during slider drags.
- [ ] **Performance:** Frame rate stays `>= 24 FPS` over a 30-second run at `256 × 256` grid resolution and default `5` steps/frame.

---

## Project Architecture

```text
turing-fox-reaction-diffusion/
├── index.html                        # Viewport mount, loader, accessible landmarks
├── package.json                      # Vite, p5.js, self-hosted variable fonts
├── vite.config.js                    # Relative base ('./') for GitHub Pages / subpath deploy
├── public/assets/
│   ├── models/                       # Fox.obj + Fox.mtl (local CC-BY mesh)
│   └── shaders/                      # phong.vert + phong.frag (GLSL Phong shaders)
├── assets/docs/                      # Screenshots & preview media for README
├── src/
│   ├── main.js                       # p5 instance entry point & font imports
│   ├── app.js                        # Application lifecycle & module orchestration
│   ├── config.js                     # Shared defaults, presets, palettes, lighting, transform
│   ├── styles.css                    # Design tokens, responsive panel & mobile sheet
│   ├── core/
│   │   ├── State.js                  # Centralized validated application state
│   │   └── ReactionDiffusion.js      # Pure Gray-Scott numerical solver
│   ├── texture/
│   │   └── TextureGenerator.js       # Field-to-image palette LUT mapper
│   ├── model/
│   │   └── AnimalRenderer.js         # WebGL mesh renderer + Phong uniform binding
│   └── ui/
│       └── ControlPanel.js           # Accessible DOM controls & palette swatches
├── docs/
│   ├── ARCHITECTURE.md               # System architecture, equations & rendering pipeline
│   ├── INTERFACES.md                 # Public module contracts & action payloads
│   └── ASSET_SOURCES.md              # 3D model attribution, fonts & technical sources
└── tests/                            # Automated unit & integration tests (node --test)
```

For detailed module contracts, data flow diagrams, and design decisions, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/INTERFACES.md`](docs/INTERFACES.md).

---

## Licenses, Attribution & Technical References

- **Source Code:** [MIT License](LICENSE).
- **3D Model:** *"Fox" (Low Poly)* by **Poly by Google**, licensed under **Creative Commons Attribution (CC-BY)** via [poly.pizza](https://poly.pizza/m/10u8FYPC5Br) (full record in [`docs/ASSET_SOURCES.md`](docs/ASSET_SOURCES.md)).
- **Typography:** Self-hosted **Inter Variable** and **Space Grotesk Variable** (`@fontsource-variable/*`) under **SIL Open Font License 1.1 (OFL-1.1)**.
- **References:**
  - Karl Sims — [*Reaction-Diffusion Tutorial*](https://www.karlsims.com/rd.html)
  - Reference demonstration — [YouTube (`alH3yc6tX98`)](https://youtu.be/alH3yc6tX98)
  - p5.js Reference — [`loadModel()`](https://p5js.org/reference/p5/loadModel/), [`loadShader()`](https://p5js.org/reference/p5/loadShader/), [`createImage()`](https://p5js.org/reference/p5/createImage/)
