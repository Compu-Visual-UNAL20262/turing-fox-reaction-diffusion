# Pruebas del solver Gray-Scott — Farid (pendiente)

Este archivo reserva el lugar del test del solver. Farid lo reemplaza por un
test ejecutable (por ejemplo con Vitest o Node) cuando tenga la primera version
de `src/core/ReactionDiffusion.js`.

Casos minimos a cubrir (de docs/TEST_PLAN.md, seccion A):

- A empieza en 1 y B en 0 salvo las semillas.
- `step(n)` produce cambios en el campo.
- `getB()` devuelve Float32Array de longitud width*height, orden y*width + x.
- Sin NaN ni Infinity; valores dentro del rango documentado.
- `reset()` restaura el estado inicial.
- `randomize(seed)` es reproducible con la misma semilla.
- Cambiar feed/kill altera el patron.
- Presets default/coral/mitosis fijan los parametros correctos.

Nota: no se incluye un runner de tests en package.json todavia para no imponer
una dependencia que Farid quiza prefiera elegir. Si se adopta Vitest, anadir
`"test": "vitest"` a los scripts y documentarlo en WORKFLOW.md.
