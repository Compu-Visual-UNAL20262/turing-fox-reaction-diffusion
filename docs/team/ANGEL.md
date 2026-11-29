# ANGEL — Arquitectura e integración

> Tu guía personal de trabajo. Si algo en este documento contradice
> `docs/INTERFACES.md` o `docs/INTEGRATION_CONTRACT.md`, esos dos mandan y hay
> que corregir este archivo.

## Tu responsabilidad

- Arquitectura general del proyecto.
- Estado global (`src/core/State.js`) y configuración (`src/config.js`).
- Ciclo de la aplicación (`src/app.js`, `src/main.js`).
- Integración de las ramas del equipo.
- Revisión de Pull Requests.
- Pruebas de integración.
- Resolución de conflictos entre módulos.
- Preparación de la entrega final (README, demo, capturas).

## Archivos que te pertenecen

```text
src/app.js
src/main.js
src/config.js
src/core/State.js
docs/ARCHITECTURE.md
docs/WORKFLOW.md
docs/INTEGRATION_CONTRACT.md
docs/team/ANGEL.md
tests/
.github/
README.md
```

No modificas directamente los módulos de los demás (`ReactionDiffusion.js`,
`TextureGenerator.js`, `AnimalRenderer.js`, `phong.*`, `ControlPanel.js`,
`styles.css`) salvo durante una integración o una corrección acordada con su
dueño, y siempre dejándolo claro en el PR.

## Rama de trabajo

```text
feature/angel-app-integration
```

## Flujo de integración del proyecto

```text
Farid
  ↓
Reaction-Diffusion (Float32Array B)
  ↓
Ariadna
  ↓
Texture (p5.Image desde B)
  ↓
Deivid
  ↓
3D + UV + Phong
  ↓
Angel
  ↓
Integración
  ↓
main
```

## Cómo revisas cada Pull Request

Revisa todo PR contra estos cuatro documentos, en este orden:

1. `docs/INTERFACES.md` — ¿respeta la firma pública del módulo?
2. `docs/INTEGRATION_CONTRACT.md` — ¿los datos entran y salen con el formato acordado?
3. `docs/TEST_PLAN.md` — ¿cumple las pruebas de su sección?
4. `docs/RUBRIC.md` — ¿aporta la evidencia que da puntaje?
5. `docs/WORKFLOW.md` — ¿sigue convención de ramas, commits y checklist de PR?

Rechaza (pide cambios) si:

- cambia una interfaz pública sin actualizar `INTERFACES.md` y `INTEGRATION_CONTRACT.md`;
- la UI toca directamente los arrays del solver;
- la textura se descarga en vez de generarse desde B;
- no hay iluminación especular identificable (cuando aplica a ese PR);
- `npm run build` falla o hay errores de consola.

## Orden de integración (merges a main)

1. **PR #1 — Farid:** solver Gray-Scott real.
2. **PR #2 — Ariadna:** B → textura (paletas).
3. **PR #3 — Deivid:** OBJ + UV + Phong.
4. **PR #4 — Ariadna:** UI final (presets, sliders, controles).
5. **PR #5 — Angel:** integración, pruebas, documentación y entrega.

No integres los cinco a la vez. Mergea en orden, ejecutando el checklist de
`tests/integration-test.md` después de cada merge.

## Tu trabajo técnico en Milestone 0.5 (esta iteración)

Ya está hecho: documentación del equipo, contrato de integración, políticas de
assets, plantilla de PR y checklist de integración. No implementas el solver,
el modelo ni la UI definitivos.

## Tu trabajo técnico siguiente (cuando lleguen los PR)

- Mantener `State.js` y `config.js` como única fuente de parámetros.
- Conectar en `app.js` las implementaciones reales a medida que entran.
- Sustituir placeholders por módulos reales sin cambiar el ciclo del frame.
- Medir FPS y registrar resolución / pasos por frame usados.

## Qué NO debes hacer

- No reescribir el solver de Farid, el shader de Deivid ni el generador de Ariadna sin coordinarlo.
- No introducir frameworks (React, Three.js), backend ni dependencias nuevas.
- No cambiar Vite por otra herramienta.
- No romper los nombres de archivos ni los contratos existentes.
