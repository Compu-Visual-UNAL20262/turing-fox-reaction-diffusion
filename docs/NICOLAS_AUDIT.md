# Audit Report — Nicolas (3D Fox, UV & Phong Lighting)

> **Audit date:** 2026-12-03  
> **Audited commit on `main`:** `1ebb536` (after merging PR #3 `feature/nicolas-fox-phong`)  
> **Reference documents:** [`docs/INTERFACES.md`](INTERFACES.md), [`docs/INTEGRATION_CONTRACT.md`](INTEGRATION_CONTRACT.md), [`docs/ASSET_POLICY.md`](ASSET_POLICY.md), [`docs/ASSET_SOURCES.md`](ASSET_SOURCES.md), [`docs/TEST_PLAN.md`](TEST_PLAN.md), [`docs/RUBRIC.md`](RUBRIC.md), [`docs/PROJECT_PLAN.md`](PROJECT_PLAN.md), [`docs/WORKFLOW.md`](WORKFLOW.md), [`docs/team/NICOLAS.md`](team/NICOLAS.md)

---

## 1. Executive Summary

| Scope | Code & Contract Status | Automated Checks | Key Pending Items |
|---|---|---|---|
| `src/model/AnimalRenderer.js`, `public/assets/models/Fox.obj`, `public/assets/models/Fox.mtl`, `public/assets/shaders/phong.{vert,frag}`, `docs/ASSET_SOURCES.md`, `tests/animal-renderer.test.js` | Complete and aligned on `main` (`1ebb536`) after PR #3 hardening (`5c9ea6c`) | **4 / 4 passing** in `tests/animal-renderer.test.js` (**18 / 18 total** via `npm test`); `vite build` & `vite preview` HTTP `200` verified | Live WebGL browser validation (`npm run dev`): checkerboard UV test (`flipU`/`flipV`), visual Phong lighting verification (`ambient`/`diffuse`/`specular`/`shininess`), transform/normals check, and screenshots (`docs/TEST_PLAN.md` §C & §E) |

Current repository checks on `main` (`1ebb536`):

- `npm test` (`node --test`): **18 / 18 passing** (`AnimalRenderer`: 4/4, `ReactionDiffusion`: 9/9, `TextureGenerator`: 5/5).
- `npm run build` (`vite build`): **passes cleanly**; `dist/assets/models/Fox.{obj,mtl}` and `dist/assets/shaders/phong.{vert,frag}` are emitted and verified served with HTTP `200` in `vite preview`.

---

## 1b. Update after the final integration pass (PR #5)

Repository checks on `feature/angel-app-integration` (PR #5):

- `npm test`: **45 / 45 passing** (adds `tests/control-panel.test.js` §B and
  `tests/app-state.test.js` §D on top of the module tests).
- `npm run build` + `vite preview`: pass; all runtime assets return HTTP `200`.

Resolved from this audit during PR #5 (code-level, non-visual):

- **`Fox.mtl` cleanup (Observation in §3):** removed the dangling
  `map_Kd Fox_BaseColor.png` (the base-color PNG is intentionally not shipped;
  the skin comes from `TextureGenerator`), and changed `Kd 0 0 0` → `Kd 1 1 1`
  so p5's fallback path no longer receives all-black vertex colors. The explicit
  Phong shader still ignores `aVertexColor`, so the main render path is
  unchanged. Verified that `parseMtl` in `p5@1.11.0` only stores `texturePath`
  and does **not** fetch the image, so this never caused a runtime 404; the
  change removes the confusing dangling reference and hardens the fallback.
- **Checkerboard UV diagnostic:** a code-generated checkerboard is now wired in
  `App` and toggled with the `C` key (`App.handleKey`), so the UV check in §C
  can be done live without committing an external image. While active it is
  shown instead of the dynamic texture; the Gray–Scott simulation keeps running
  and the default dynamic texture is restored when toggled off. The **visual
  confirmation itself remains a manual WebGL step** (see
  `tests/integration-test.md`).

Still pending (WebGL browser only): the visual UV confirmation, Phong component
isolation, orientation/normals check, FPS measurement and screenshots in §3
items 1–2 below.

---

## 2. What Is Already Implemented and Verified

### 2.1 Delivered Directly by Nicolas (`26e0dbb`, `31c928d`, `e7f3fde`)

- **Local 3D asset & verified geometry (`public/assets/models/Fox.obj`, `Fox.mtl`):**
  - Stored locally so the app has zero runtime network dependencies on external URLs.
  - Verified mesh data in `Fox.obj`: `492` vertices (`v`), `664` UV coordinates (`vt`), `1988` normals (`vn`), and `504/504` faces referencing both UVs and normals (`v/vt/vn`).
- **Provenance & license record ([`docs/ASSET_SOURCES.md`](ASSET_SOURCES.md)):**
  - Recorded `"Fox (Low Poly)"` by `Poly by Google` (`https://poly.pizza/m/10u8FYPC5Br`) under **Creative Commons Attribution (`CC-BY`)** with required attribution text.
- **Explicit Phong shaders (`public/assets/shaders/phong.vert`, `public/assets/shaders/phong.frag`):**
  - Transforms vertex normals via `normalize(uNormalMatrix * aNormal)` and forwards `vTexCoord` and `vViewPosition`.
  - Computes explicit `ambient + diffuse + specular` terms using `uTexture` as base color.
  - Renames uniforms to `uPhongAmbientColor` and `uPhongShininess` so `p5@1.11.0` does not overwrite them with its internal `fillShader` uniforms when `aNormal` is declared (`isLightShader()`).
- **Renderer, preload & transform (`src/model/AnimalRenderer.js`, `src/main.js`, `src/app.js`, `src/config.js`):**
  - Preserves the public contract (`new AnimalRenderer(p, foxModel, phongShader)`, `setTexture(image)`, `setLighting(cfg)`, `draw()`) with no chemistry or palette logic inside the renderer.
  - Adds `p.preload()` / `App.preload()` to load `Fox.obj` and the Phong shaders before `setup()`, configures `DEFAULT_TRANSFORM` (`scale: 50`, `centerY: 1.92`, `rotX: Math.PI`, `rotY: 4π/5`) matching `Fox.obj` bounds (`y ∈ [0, 3.84]`), and sets `DEFAULT_LIGHTING.ambientColor = [0.3, 0.3, 0.3]`.
  - Uses `public/assets/` so Vite bundles the runtime model and shaders into `dist/assets/` on `npm run build`.

### 2.2 Completed / Hardened During PR #3 Integration (`5c9ea6c`)

- Fixed extensionless ESM import (`'../config.js'`) in `src/model/AnimalRenderer.js` so `node --test` runs cleanly.
- Restored `null` / load-failure safety in `AnimalRenderer.draw()` and `_applyShaderUniforms()` (falls back safely when `model`, `shader`, or `lighting` are missing and always calls `p.resetShader()` when the custom shader is bound).
- Fixed `p.loadModel(MODEL_PATH, { normalize: false, failureCallback })` options callback and added `failureCallback` to `p.loadShader(...)` in `src/app.js`.
- Gated Phong specular reflection in `public/assets/shaders/phong.frag` on lit surfaces (`diff > 0.0`) and documented view-space / uniform-prefix assumptions.
- Reverted accidental `package-lock.json` churn, moved `README.txt` files out of `public/`, removed unused 982 KB `Fox_BaseColor.png`, aligned all docs (`INTERFACES.md`, `ARCHITECTURE.md`, `ASSET_POLICY.md`, `ASSET_SOURCES.md`, `WORKFLOW.md`, `PROJECT_PLAN.md`, `NICOLAS.md`, `README.md`), and added `tests/animal-renderer.test.js`.

---

## 3. What Is Still Pending / Action Items for Nicolas

Items **1** and **2** are required by [`docs/TEST_PLAN.md`](TEST_PLAN.md) (§C, §E), [`docs/team/NICOLAS.md`](team/NICOLAS.md), and [`docs/RUBRIC.md`](RUBRIC.md) (where **3D fox & UV** = 15 pts and **Phong lighting** = 15 pts) because automated Node tests cannot evaluate WebGL rendering on screen.

#### 1. [Required] Visual UV verification with a checkerboard (`docs/TEST_PLAN.md` §C)

- **Gap found:** There is no recorded checkerboard UV test or visual evidence confirming how `Fox.obj` UVs map onto the surface at runtime. Because `p5@1.11.0` `parseObj` automatically applies `1 - v` to `vt` coordinates, visual inspection is required to confirm there are no blank regions, severe stretching, or vertical UV inversion.
- **What to do:**
  - Temporarily feed a code-generated checkerboard `p5.Image` (per [`docs/ASSET_POLICY.md`](ASSET_POLICY.md), do not commit an external image as final skin) into `animal.setTexture(...)` and run `npm run dev`.
  - Inspect all sides of the fox (head, ears, back, legs, tail) using `orbitControl()`; if UVs are inverted, add `flipU: true` or `flipV: true` in `p.loadModel` options in `src/app.js`.
  - Capture a screenshot of the checkerboard test for verification evidence.

#### 2. [Required] Visual Phong lighting & dynamic texture verification (`docs/TEST_PLAN.md` §C & §E)

- **Gap found:** Shader math and uniform delivery are verified in code and mocks (`tests/animal-renderer.test.js`), but visual lighting behavior has not yet been demonstrated or documented with screenshots on `main`.
- **What to do:**
  - Run `npm run dev` with the real Gray–Scott dynamic texture (`TextureGenerator`) on the fox and verify:
    1. **Transform & normals:** `DEFAULT_TRANSFORM` (`scale: 50`, `centerY: 1.92`, `rotX: Math.PI`, `rotY: 4π/5`) centers and orients the fox cleanly with smooth/consistent surface shading.
    2. **Component isolation:** setting `lightColor` to `[0, 0, 0]` removes diffuse lighting; setting `ambientColor` to `[0, 0, 0]` deepens shadows; keeping `ambientColor` at `[0.3, 0.3, 0.3]` still preserves clear contrast between lit and shadowed faces (reduce toward `[0.18, 0.18, 0.18]` if shadows look too flat).
    3. **Specular highlight:** varying `shininess` (e.g., `8` vs `64`) visibly changes highlight size, and varying `specularStrength` changes highlight intensity.
    4. **Texture readability:** the evolving reaction-diffusion pattern remains clearly readable across all four palettes (`frog`, `ocean`, `lava`, `mono`) with lighting enabled.
    5. **No console errors & FPS:** confirm clean browser console (note `Fox.mtl` is present alongside `Fox.obj` so no missing-MTL warning should occur) and check frame rate (`>= 24 FPS` over 30 s per [`tests/integration-test.md`](../tests/integration-test.md)).
  - Save screenshots for the final Milestone 4 delivery evidence.

#### 3. [Recommended — Technical Observations to Verify Visually]

- **View-space light direction (`public/assets/shaders/phong.frag`):** `L = normalize(-uLightDirection)` currently evaluates `uLightDirection` in **view space**, meaning the light moves with the camera as the user orbits via `orbitControl()`. Confirm during visual testing whether this camera-relative key light looks best or if you prefer transforming `lightDirection` by the view matrix so the light stays fixed in world space.
- **`Fox.mtl` `Kd 0.00 0.00 0.00` in fallback mode:** `Fox.mtl` sets diffuse color `Kd 0 0 0`, which causes `p5.loadModel` to populate black `model.vertexColors`. While `phong.frag` ignores `aVertexColor` (so normal rendering is unaffected), `p5`'s built-in fallback shader in `!this.shader` mode would use `vertexColors` if `phong.frag` ever failed to load. Only relevant in the fallback path; verify or ignore `vertexColors` if you touch fallback rendering later.
- **Model-specific transform constants:** `DEFAULT_TRANSFORM.centerY = 1.92` and `scale = 50` in `src/config.js` are tuned specifically for the current `Fox.obj` bounds. Fine for this project; if the model is ever replaced, update `DEFAULT_TRANSFORM` (or use `normalize: true` + bounding-box centering).

---

## 4. Acceptance Checklist for Nicolas (Section C — `docs/TEST_PLAN.md`)

- [x] `Fox.obj` loads from a local path (`public/assets/models/Fox.obj` → `assets/models/Fox.obj`) with no runtime internet dependency.
- [x] `Fox.obj` contains `vt` (`664`) and `vn` (`1988`), and all `504` faces reference `v/vt/vn`.
- [x] Source and `CC-BY` license recorded in `docs/ASSET_SOURCES.md` and `README.md`.
- [x] Explicit ambient, diffuse, and specular terms implemented in `public/assets/shaders/phong.frag` with `uNormalMatrix` in `phong.vert`.
- [x] `npm test` (`45/45`) and `npm run build` / `vite preview` pass with all runtime assets in `dist/assets/`.
- [ ] Code-generated checkerboard verifies UV mapping (no blank faces, stretching, or inverted `flipU`/`flipV`). — **helper wired (press `C`); visual confirmation pending in a WebGL browser.**
- [ ] Fox orientation, scale, and normals verified visually in `npm run dev`.
- [ ] Ambient/diffuse/specular response (`shininess`, `specularStrength`) and texture readability verified visually with screenshots and zero console errors.
