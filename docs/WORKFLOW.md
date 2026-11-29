# Flujo de trabajo del equipo

## Ramas

- `main`: versión estable e integrada.
- `develop`: integración de módulos (opcional, si el equipo prefiere trabajar con dos ramas protegidas).
- `feature/angel-app-integration`
- `feature/farid-gray-scott`
- `feature/deivid-frog-phong`
- `feature/ariadna-texture-ui`

> Nota de reconciliación (Milestone 0): el prompt inicial de Angel proponía
> nombres más cortos (`feature/angel-foundation`, `feature/farid-reaction-diffusion`,
> `feature/deivid-model-phong`, `feature/ariadna-texture-ui`). Se mantienen los
> nombres de esta tabla por coherencia con el plan v1.0 ya acordado. Si el
> equipo prefiere los nombres cortos, basta renombrar aquí y avisar; el mapeo es
> uno a uno.

Cada integrante trabaja en su rama y abre un Pull Request hacia `develop` o `main`, según acuerde el equipo. No se trabaja directamente sobre `main`.

## Propiedad inicial de archivos

| Integrante | Archivos que puede modificar directamente |
|---|---|
| Angel | `src/main.js`, `src/app.js`, `src/config.js`, `src/core/State.js`, README y documentación de integración |
| Farid | `src/core/ReactionDiffusion.js`, pruebas del solver |
| Deivid | `src/model/*`, `assets/models/*`, ficha de licencia del modelo |
| Ariadna | `src/texture/*`, `src/ui/*`, `src/styles.css` |

Los archivos compartidos (`INTERFACES.md`, `package.json`, `index.html`) se cambian coordinadamente. No se debe sobrescribir trabajo ajeno con commits amplios.

## Commits

Usar mensajes breves y descriptivos:

```text
feat(core): implement Gray-Scott solver
feat(model): add frog OBJ and UV mapping
feat(shader): implement Phong illumination
feat(texture): update image from B field
feat(ui): add presets and parameter controls
fix(integration): synchronize preset state
 docs: describe asset license and setup
```

## Pull Request: checklist obligatorio

- [ ] El módulo respeta `docs/INTERFACES.md`.
- [ ] El código tiene nombres claros y comentarios donde la matemática/GLSL lo requiera.
- [ ] Se probó de forma aislada con datos reales o un mock identificado.
- [ ] No se incluyen archivos temporales ni dependencias innecesarias.
- [ ] Se adjunta captura/video cuando el cambio es visual.
- [ ] Se enumeran limitaciones conocidas.

## Acuerdos

1. No integrar un OBJ sin licencia registrada.
2. No cambiar la forma del array B ni el orden de índices sin actualizar contratos.
3. No hacer que la UI importe módulos internos del solver o renderer.
4. No aceptar botones decorativos ni textura estática como finalización.
5. Resolver conflictos hablando primero con el dueño del módulo.
6. Al integrar, ejecutar el checklist de `docs/TEST_PLAN.md` y `tests/integration-test.md`.

## Pull Requests

Todo PR usa la plantilla `.github/pull_request_template.md` (GitHub la carga
automáticamente). Angel revisa cada PR contra `docs/INTERFACES.md`,
`docs/INTEGRATION_CONTRACT.md`, `docs/TEST_PLAN.md` y `docs/RUBRIC.md`.

## Orden de integración recomendado

No integrar todo a la vez. Mergear en este orden, ejecutando
`tests/integration-test.md` tras cada merge:

1. PR #1 — Farid: solver Gray-Scott.
2. PR #2 — Ariadna: B → textura (paletas).
3. PR #3 — Deivid: OBJ + UV + Phong.
4. PR #4 — Ariadna: UI final.
5. PR #5 — Angel: integración, pruebas y documentación.

## Protección de `main`

Configurar en GitHub cuando el repo esté listo:

- prohibir push directo a `main`;
- requerir Pull Request y revisión antes del merge;
- `main` como rama estable; Angel realiza los merges.

## Guías individuales

- `docs/team/ANGEL.md`, `docs/team/FARID.md`, `docs/team/DEIVID.md`, `docs/team/ARIADNA.md`.
