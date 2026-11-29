# Record of external resources

## 3D fox model

Complete this record before integrating the model into the main branch.

| Field | Value |
|---|---|
| Model name | Pending |
| Author | Pending |
| Download page / original URL | Pending |
| License | Pending — do not integrate until verified |
| Local file | `assets/models/Fox.obj` |
| Auxiliary files (`.mtl`, textures) | `Fox.mtl` — **declared by the OBJ but not present** (see below) |
| UV coordinates (`vt`) | Yes — verified (664 `vt` entries, faces use `v/vt/vn`) |
| Normals (`vn`) | Yes — verified (1988 `vn` entries) |
| Attribution required | Pending |

> **SOURCE/LICENSE INFORMATION NOT VERIFIED.** The source, author, URL and
> license of `Fox.obj` are unknown and must be filled in from the real
> provenance before integration. Do not invent or infer a license from a
> filename or website.

> **ASSET DEPENDENCY REQUIRES RESOLUTION.** `Fox.obj` declares
> `mtllib Fox.mtl` and `usemtl Fox_Mat`, but `assets/models/Fox.mtl` is not in
> the repository. Resolve this before integration by either adding the licensed
> `Fox.mtl`, or verifying at runtime that p5 `loadModel()` works without it (the
> skin color comes from the Gray-Scott texture, so the material may be
> cosmetically unnecessary). Do not fabricate the file.

## Conditions to accept the resource

1. The license allows the intended academic use and its attribution conditions
   are respected.
2. A local copy is downloaded into the repository; the app does not request the
   model from a website when it runs.
3. The OBJ has verifiable UV (`vt`) and the faces reference UV.
4. The auxiliary files the OBJ actually needs are kept.
5. Files of dubious provenance or models without a clear license are not
   uploaded.

## Technical sources

- Karl Sims, *Reaction-Diffusion Tutorial*: https://www.karlsims.com/rd.html
- Reference video from the brief: https://www.youtube.com/watch?v=alH3yc6tX98
- p5.js `loadModel()`: https://p5js.org/reference/p5/loadModel/
- p5.js `texture()`: https://p5js.org/reference/p5/texture/
- p5.js `textureMode()`: https://p5js.org/reference/p5/textureMode/
- p5.js `createImage()`: https://p5js.org/reference/p5/createImage/
- p5.js `loadShader()`: https://p5js.org/reference/p5/loadShader/
