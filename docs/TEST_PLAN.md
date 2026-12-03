# Test plan and acceptance criteria

## A. Solver tests — Farid (automated: 9/9 in `tests/reaction-diffusion.test.js`)

- [x] With the base initialization, A starts at 1 and B at 0 except the seeds.
- [x] The solver produces changes when several steps are run.
- [x] `getB()` returns a `Float32Array` of length `width * height` and order `y * width + x`.
- [x] No `NaN`, `Infinity` or values outside the documented range appear.
- [x] `reset()` restores the initial condition.
- [x] `randomize(seed)` produces repeatable results with the same seed.
- [x] Changing `feed` and `kill` modifies the pattern.
- [x] The default, coral and mitosis presets update the correct parameters.

## B. Texture and UI tests — Ariadna (automated: 6/6 texture + 11/11 UI)

- [x] An artificial B field (half 0, half 1) produces a distinguishable image.
- [x] `updateFromField()` changes the pixels of the same image.
- [x] The five palettes (`fox`, `frog`, `ocean`, `lava`, `mono`) produce different colorings for the same B.
- [x] Changing the palette does not modify the solver values.
- [x] The buttons emit actions with the names defined in `INTERFACES.md`.
- [x] The sliders respect their limits and show their values.
- [x] The speed control changes steps per frame and not `dt`.
- [x] Pause freezes the chemistry; resume continues from the current state.

## C. Model and Phong tests — Nicolas (automated: 4/4; WebGL checks pending)

- [x] The OBJ loads from a local path and does not depend on the internet at runtime.
- [x] The OBJ file contains UV data (`vt`) and the faces reference UV indices.
- [ ] A checkerboard applied to the fox demonstrates that UV mapping works (press `C`).
- [ ] The image does not appear blank, unexpectedly stretched or fully inverted; fix `flipU`/`flipV` if required.
- [ ] The fox has adequate orientation, scale and normals.
- [ ] With diffuse light off the surface loses diffuse lighting; with ambient off the shadows deepen; varying `shininess` changes the highlight size.
- [x] The ambient, diffuse and specular terms are computed explicitly in the shader.
- [ ] The texture remains visible with lighting enabled.

## D. Integrated tests — Angel + team

- [ ] `npm install` finishes correctly.
- [ ] `npm run dev` opens the scene without console errors.
- [ ] The fox model loads and is visible.
- [ ] The skin pattern changes over time without interaction.
- [ ] Changing presets modifies the pattern; changing palette modifies colors, not the chemistry.
- [ ] `feed` and `kill` affect the pattern evolution.
- [ ] Reset restarts the state; randomize changes the seeds.
- [ ] The camera allows inspecting the model (for example, via `orbitControl()`).
- [ ] Phong lighting and specular reflection are visible on the mesh.
- [ ] The application keeps at least 24 FPS on the test machine during a 30-second measurement; resolution and steps/frame used are recorded.
- [ ] There are no load errors, broken asset references or buttons without action.

## E. Delivered evidence

- Screenshot of the fox with each main preset.
- Comparison screenshot of at least two palettes.
- Short video (30–60 s) showing the evolving pattern, fox rotation and control usage.
- Console without errors and the result of `npm run build`.
- URL/source/license of the model and auxiliary files.
