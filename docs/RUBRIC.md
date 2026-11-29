# Evaluation rubric — 100 points

The same rubric is used to review individual modules and the integrated
product. Each row has a primary owner, but the integration score is shared. The
results must be demonstrated in execution, code or test evidence, not merely
described.

| Criterion | Primary owner | Points | Evidence for full score |
|---|---|---:|---|
| Gray–Scott solver | Farid | 20 | Correct A/B equations (8); 3×3 Laplacian (4); separate buffers, boundaries and numeric stability (4); reset/seeds/presets and test (4). |
| Dynamic texture and palettes | Ariadna | 15 | B field converted to an updatable image (7); palettes do not alter chemistry (3); continuous update without recreating the image per frame (3); 2D visual test (2). |
| 3D fox and UV | Nicolas | 15 | Model visible and local (4); real and verified UV (6); adequate scale/orientation/normals (3); source and license recorded (2). |
| Phong lighting | Nicolas | 15 | Ambient, diffuse and specular implemented in the shader (8); correct normals and vectors (3); adjustable and visible highlight/`shininess` (2); texture still readable (2). |
| Customization controls | Ariadna | 10 | Presets, palettes, reset and randomize (4); `feed`, `kill`, speed sliders (4); UI reflects the real state (2). |
| Integration and execution | Angel | 15 | App starts following the README (4); the four modules are connected by contracts (5); load/state errors handled (2); performance and absence of critical errors verified (4). |
| Documentation and demo | Angel, with contributions from everyone | 10 | Installation and usage (3); architecture/contracts (2); asset sources/licenses (2); screenshots or video and test checklist (3). |
| **TOTAL** |  | **100** |  |

## Quality scale per criterion

- **Excellent (90–100% of the row's points):** complete, correct, tested and
  without major defects.
- **Good (75–89%):** works and meets the objective, with minor pending details.
- **Partial (50–74%):** there is a working version, but an important part is
  missing or the evidence is insufficient.
- **Insufficient (0–49%):** absent, does not work or does not match the
  requirement.

## Grade interpretation

- **90–100:** solid delivery; all essential requirements are visible and can be
  demonstrated.
- **75–89:** acceptable delivery; may have minor presentation or performance
  limitations.
- **60–74:** incomplete delivery; needs corrections before being presented.
- **0–59:** does not meet most of the requirements.

## Critical failures that cap the evaluation

Even if the numeric total is high, the delivery cannot be considered passing if
any of these occur:
1. The skin pattern is a static image and does not come from the solver.
2. The fox does not show the texture or the OBJ has no usable UV (if the OBJ
   path was chosen).
3. There is no identifiable specular lighting; a colored texture without Phong
   does not satisfy the requirement.
4. The controls are decorative and do not change the simulation or its
   appearance.
5. The project does not start with the README instructions.

## Balanced individual comparison

| Developer | Directly associated score | What to show in their review |
|---|---:|---|
| Angel | 25 | App starts, connects modules, handles state/errors and provides documentation/demo. |
| Farid | 20 | Correct, stable, parameterizable solver tested independently. |
| Nicolas | 30 | Correct fox UV and verifiable Phong shader; test with checkerboard first. |
| Ariadna | 25 | Texture derived from B, palettes and controls connected to the state. |

The individual score guides the review of each contribution; the final grade is
computed from the first table's criteria and does not replace the evaluation of
the integrated result.
