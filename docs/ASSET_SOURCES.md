# Record of external resources

## 3D fox model

Complete this record before integrating the model into the main branch.

| Field | Value |
|---|---|
| Model name | Fox (Low Poly) |
| Author | Poly by Google |
| Download page / original URL | https://poly.pizza/m/10u8FYPC5Br |
| License | Creative Commons Attribution (CC-BY) |
| Local file | `public/assets/models/Fox.obj` |
| Auxiliary files (`.mtl`, textures) | `Fox.mtl` — present in `public/assets/models/`. Its `map_Kd` reference to an external base-color image was removed and `Kd` set neutral, because the skin texture comes exclusively from `TextureGenerator`, not an external image. |
| UV coordinates (`vt`) | Yes — verified (664 `vt` entries, faces use `v/vt/vn`) |
| Normals (`vn`) | Yes — verified (1988 `vn` entries) |
| Attribution required | Yes — credit "Fox by Poly by Google" (CC-BY) |
| Original publication date | Oct 22, 2017 |
| Download format | OBJ/GLTF (OBJ used here) |

> **License verified.** The model is distributed by poly.pizza (which hosts the
> former Google Poly catalog) under Creative Commons Attribution. CC-BY permits
> this academic use as long as the author is credited. Required attribution:
> **"Fox" by Poly by Google, licensed under CC-BY**, via
> https://poly.pizza/m/10u8FYPC5Br.

## Conditions to accept the resource

1. The license allows the intended academic use and its attribution conditions
   are respected.
2. A local copy is downloaded into the repository; the app does not request the
   model from a website when it runs. (Local file: `public/assets/models/Fox.obj`.)
3. The OBJ has verifiable UV (`vt`) and the faces reference UV.
4. The auxiliary files the OBJ actually needs are kept.
5. Files of dubious provenance or models without a clear license are not
   uploaded.

## Typography (self-hosted fonts)

| Package | Typeface | License | Source |
|---|---|---|---|
| `@fontsource-variable/inter` | Inter Variable | SIL Open Font License 1.1 (`OFL-1.1`) | Bundled locally via npm / Vite |
| `@fontsource-variable/space-grotesk` | Space Grotesk Variable | SIL Open Font License 1.1 (`OFL-1.1`) | Bundled locally via npm / Vite |

Both font packages are bundled locally into `dist/assets/` at build time; no external font CDNs are requested at runtime.

## Technical sources

- Karl Sims, *Reaction-Diffusion Tutorial*: https://www.karlsims.com/rd.html
- Reference video from the brief: https://www.youtube.com/watch?v=alH3yc6tX98
- p5.js `loadModel()`: https://p5js.org/reference/p5/loadModel/
- p5.js `texture()`: https://p5js.org/reference/p5/texture/
- p5.js `textureMode()`: https://p5js.org/reference/p5/textureMode/
- p5.js `createImage()`: https://p5js.org/reference/p5/createImage/
- p5.js `loadShader()`: https://p5js.org/reference/p5/loadShader/
