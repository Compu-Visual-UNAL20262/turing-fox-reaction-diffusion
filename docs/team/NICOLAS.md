# NICOLAS — 3D model, UV and Phong lighting

> Source of truth for the contract: `docs/INTERFACES.md` (section 4) and
> `docs/INTEGRATION_CONTRACT.md`. Mandatory model record:
> `docs/ASSET_SOURCES.md`. Asset policy: `docs/ASSET_POLICY.md`.

## Your responsibility

- 3D fox model (OBJ with UV) or, as an alternative, custom geometry.
- UV mapping.
- Vertex and fragment shaders.
- Explicit Phong lighting (ambient + diffuse + specular).

## Files that belong to you

```text
src/model/AnimalRenderer.js
public/assets/shaders/phong.vert
public/assets/shaders/phong.frag
public/assets/models/Fox.obj   (and auxiliary .mtl if the OBJ requires it)
docs/ASSET_SOURCES.md          (model record)
```

You are the only team member who finds and validates an external asset.

## Working branch

```text
feature/nicolas-fox-phong
```

## Public interface you MUST keep

```js
const animal = new AnimalRenderer(p, foxModel, phongShader);
animal.setTexture(image);        // p5.Image that comes from Ariadna
animal.setLighting({
  lightDirection: [-0.35, 0.70, -0.60],
  ambientColor:   [0.40, 0.40, 0.40],
  lightColor:     [1.0, 0.98, 0.95],
  specularColor:  [1.0, 0.98, 0.94],
  shininess: 32,
  specularStrength: 0.45,
});
animal.draw();
```

`AnimalRenderer` draws the fox mesh with the Phong shader and falls back safely
when `foxModel` or `phongShader` is `null`.

## 3D model

The project model is `public/assets/models/Fox.obj` (served by Vite at runtime
as `assets/models/Fox.obj`). It must have:

- valid geometry,
- UV coordinates (`vt`) and faces that reference those UVs,
- valid or computable normals (`vn`),
- a reasonable size, low/medium polygon count,
- a license compatible with academic use.

`Fox.obj` provides UV (664 `vt`), normals (1988 `vn`) and faces in `v/vt/vn`
form, and both `public/assets/models/Fox.mtl` and the `CC-BY` provenance record
in `docs/ASSET_SOURCES.md` are now included.

**Do not use a model without UV mapping.** If you cannot obtain one with a clear
license and verifiable UVs, the permitted alternative is to build the fox from
primitives (spheres/ellipsoids, boxes, cylinders) defining UV per shape; notify
the team if you take this path.

The model is loaded from the **local** path (`assets/models/Fox.obj`, backed by
`public/assets/models/Fox.obj`), never from a remote URL at runtime.

## Mandatory record in docs/ASSET_SOURCES.md

Before integrating, complete:

```text
Name:
Author:
Original URL:
License:
Download date:
Format:
Has UV?:
Has normals?:
Restrictions / attribution:
```

Angel reviews the license before merge. An asset without a verified license is
not integrated.

## OBJ validation (in this order)

1. Load the OBJ.
2. Check that it appears on screen.
3. Apply a **checkerboard** (code-generated, see `ASSET_POLICY.md`).
4. Verify the texture follows the surface (fix `flipU`/`flipV` if needed).
5. Check orientation.
6. Check scale.
7. Check normals.

Do all this validation with a checkerboard **before** connecting the
reaction-diffusion texture.

## Phong (explicit shader)

Implement ambient + diffuse + specular:

```text
I = ka*Ia
  + kd*Il*max(dot(N, L), 0)
  + ks*Il*pow(max(dot(R, V), 0), shininess)
```

The shader must receive at least:

```text
model matrix / modelView matrix
projection matrix
normal matrix (or transformed normals)
texture (sampler2D)
light information (direction, colors, shininess, specularStrength)
camera / view information (view position)
```

Requirements:

- The B texture is the base color; the lighting modulates it, it does not cover it.
- `shininess` and `specularStrength` must have a visible effect.
- Texture and lighting are **independent** systems: never use a static texture
  to fake the specular.

Shaders live in `public/assets/shaders/phong.vert` and
`public/assets/shaders/phong.frag` (served at `assets/shaders/...`) and use
`uPhongAmbientColor` / `uPhongShininess` so `p5.js` does not overwrite them with
its internal `fillShader` uniforms.

## Minimal tests (section C of docs/TEST_PLAN.md)

- The OBJ loads locally and does not depend on the internet at runtime.
- The OBJ has `vt` and the faces reference UV.
- A checkerboard demonstrates that UV mapping works.
- The image does not come out blank, stretched or inverted.
- Correct orientation, scale and normals.
- Turning diffuse / ambient off or varying `shininess` produces visible changes.
- Ambient, diffuse and specular are computed explicitly in the shader.
- The texture remains visible with lighting enabled.

## How you progress without blocking

Use a code-generated checkerboard as a temporary texture until Ariadna's dynamic
texture is ready. You only need to honor that `setTexture()` receives a
`p5.Image`.

## What you must NOT do

- Do not integrate a model without a recorded license.
- Do not compute reaction-diffusion or palettes here.
- Do not depend on a remote URL for the model.
- Do not replace the lighting with a pre-shaded texture.
