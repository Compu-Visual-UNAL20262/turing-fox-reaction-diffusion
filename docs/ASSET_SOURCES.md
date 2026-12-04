# External Asset Attribution & Technical References

## 1. 3D Model

| Field | Value |
|---|---|
| **Model name** | Fox (Low Poly) |
| **Author** | Poly by Google |
| **Source URL** | https://poly.pizza/m/10u8FYPC5Br |
| **License** | Creative Commons Attribution (`CC-BY`) |
| **Local files** | `public/assets/models/Fox.obj`, `public/assets/models/Fox.mtl` |
| **Geometry stats** | `492` vertices (`v`), `664` UV coordinates (`vt`), `1988` normals (`vn`), `504` faces (`v/vt/vn`) |
| **Material note** | `Fox.mtl` omits any external `map_Kd` image and sets neutral `Kd`/`Ka` (`1.00`) because the skin texture is generated in real time by `TextureGenerator` from the Gray–Scott `B` field. |
| **Required attribution** | *"Fox" by Poly by Google, licensed under CC-BY* (via poly.pizza). |

## 2. Self-Hosted Typography

| Package | Typeface | License | Source |
|---|---|---|---|
| `@fontsource-variable/inter` | Inter Variable | SIL Open Font License 1.1 (`OFL-1.1`) | Bundled locally via npm / Vite |
| `@fontsource-variable/space-grotesk` | Space Grotesk Variable | SIL Open Font License 1.1 (`OFL-1.1`) | Bundled locally via npm / Vite |

Both font packages are bundled into `dist/assets/` at build time; no external font CDNs are requested at runtime.

## 3. Technical References

- Karl Sims — [*Reaction-Diffusion Tutorial*](https://www.karlsims.com/rd.html)
- Reference demonstration — [YouTube (`alH3yc6tX98`)](https://youtu.be/alH3yc6tX98)
- p5.js Reference — [`loadModel()`](https://p5js.org/reference/p5/loadModel/), [`loadShader()`](https://p5js.org/reference/p5/loadShader/), [`createImage()`](https://p5js.org/reference/p5/createImage/), [`textureMode()`](https://p5js.org/reference/p5/textureMode/), [`orbitControl()`](https://p5js.org/reference/p5/orbitControl/)
