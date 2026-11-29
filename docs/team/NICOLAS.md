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
src/model/phong.vert
src/model/phong.frag
assets/models/Fox.obj        (and auxiliary .mtl if the OBJ requires it)
docs/ASSET_SOURCES.md         (model record)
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
  lightDirection: [0.4, -0.7, -0.5],
  ambientColor:   [0.18, 0.18, 0.18],
  lightColor:     [1.0, 1.0, 1.0],
  specularColor:  [1.0, 1.0, 1.0],
  shininess: 32,
  specularStrength: 0.45,
});
animal.draw();
```

The current placeholder draws `sphere(150)`. You replace it with the fox
without changing this signature.

## 3D model

The project model is `assets/models/Fox.obj`. It must have:

- valid geometry,
- UV coordinates (`vt`) and faces that reference those UVs,
- valid or computable normals (`vn`),
- a reasonable size, low/medium polygon count,
- a license compatible with academic use.

`Fox.obj` already provides UV (664 `vt`), normals (1988 `vn`) and faces in
`v/vt/vn` form, so it meets the UV requirement. Two items are still open and
block integration:

1. **`Fox.mtl` is missing.** `Fox.obj` declares `mtllib Fox.mtl` (material
   `Fox_Mat`), but that file is not in `assets/models/`. Either add the licensed
   `Fox.mtl` or verify at runtime that p5 `loadModel()` works without it (the
   skin color comes from the Gray-Scott texture, so the material may be
   cosmetically unnecessary). Do not fabricate the file.
2. **Source/license not recorded.** `docs/ASSET_SOURCES.md` is still blank. Fill
   it with the real provenance and license before integration.

**Do not use a model without UV mapping.** If you cannot obtain one with a clear
license and verifiable UVs, the permitted alternative is to build the fox from
primitives (spheres/ellipsoids, boxes, cylinders) defining UV per shape; notify
the team if you take this path.

The model is loaded from a **local** path (`assets/models/Fox.obj`), never from
a remote URL at runtime.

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

Initial skeleton in `src/model/phong.vert` and `src/model/phong.frag`; complete
and verify it.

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
