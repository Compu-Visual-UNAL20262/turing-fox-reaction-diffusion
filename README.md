# Reaction-Diffusion Frog — equipo de 4

Proyecto académico en **p5.js + WEBGL**: una rana 3D cuya piel usa una textura generada en tiempo real por el modelo Gray–Scott de reacción-difusión y cuya superficie se ilumina mediante un shader Phong.

> **Estado actual: MILESTONE 0 — Project Foundation (completado).**
> El proyecto arranca con un canvas WEBGL, una escena 3D básica (esfera
> provisional texturizada), estado global centralizado y todos los módulos como
> placeholders que respetan los contratos de [`docs/INTERFACES.md`](docs/INTERFACES.md).
> Todavía no hay rana, solver Gray–Scott real ni shader Phong definitivo: eso
> corresponde a los hitos siguientes.

## Objetivo de la entrega

La escena debe mostrar una rana 3D con una textura orgánica que **evoluciona porque la simulación Gray–Scott está ejecutándose**. El usuario debe poder cambiar presets, colores, parámetros y velocidad desde controles visibles.

## Equipo y responsables

| Integrante | Módulo | Entregable principal |
|---|---|---|
| **Angel** | Integración y arquitectura | Aplicación ejecutable, conexión de módulos, pruebas de integración y README final |
| **Farid** | Núcleo Reaction-Diffusion | Solver Gray–Scott, parámetros, semillas, presets numéricos y pruebas |
| **Deivid** | Rana 3D + UV + Phong | OBJ de rana validado, renderer 3D y shader Phong explícito |
| **Ariadna** | Textura + interfaz | Conversión de B a imagen dinámica, paletas y controles de personalización |

Los contratos entre módulos están definidos en [`docs/INTERFACES.md`](docs/INTERFACES.md). Nadie debe cambiar una interfaz compartida sin avisar y actualizar ese documento.

## Inicio del proyecto

Requiere Node.js (18+) y npm.

```bash
npm install
npm run dev
```

`npm run dev` abre la aplicación con Vite (por defecto http://localhost:5173).
Para comprobar la compilación de producción:

```bash
npm run build
npm run preview
```

Comprobación rápida del Milestone 0: ver [`tests/smoke-test.md`](tests/smoke-test.md).

## Estructura actual del código

```text
turing-frog-reaction-diffusion/
├── index.html
├── package.json
├── LICENSE
├── .gitignore
├── docs/            # plan, arquitectura, interfaces, rúbrica, pruebas, assets, workflow
├── src/
│   ├── main.js      # Angel  - entrada mínima (crea la instancia de p5)
│   ├── app.js       # Angel  - coordinador (update / render / reset)
│   ├── config.js    # Angel  - config por defecto, presets, paletas, rangos
│   ├── styles.css   # Ariadna
│   ├── core/
│   │   ├── State.js            # Angel  - estado global centralizado
│   │   └── ReactionDiffusion.js # Farid  (placeholder)
│   ├── texture/
│   │   └── TextureGenerator.js  # Ariadna (placeholder)
│   ├── model/
│   │   ├── AnimalRenderer.js    # Deivid (placeholder: esfera)
│   │   ├── phong.vert           # Deivid (placeholder)
│   │   └── phong.frag           # Deivid (placeholder)
│   └── ui/
│       └── ControlPanel.js      # Ariadna (placeholder)
├── assets/
│   ├── models/      # frog.obj (lo coloca Deivid)
│   ├── textures/
│   └── shaders/
└── tests/
```

Las desviaciones respecto al boceto inicial (uso de Vite, modo instancia de p5,
adición de `State.js`) están justificadas en
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), sección 0.

## Documentos del equipo

- [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md): alcance, decisiones y reparto del trabajo.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): arquitectura y flujo de datos.
- [`docs/INTERFACES.md`](docs/INTERFACES.md): contratos exactos entre módulos.
- [`docs/RUBRIC.md`](docs/RUBRIC.md): rúbrica común de 100 puntos.
- [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md): pruebas y criterios de aceptación.
- [`docs/ASSET_SOURCES.md`](docs/ASSET_SOURCES.md): registro obligatorio del modelo y su licencia.
- [`docs/ASSET_POLICY.md`](docs/ASSET_POLICY.md): qué assets externos se permiten y quién responde.
- [`docs/INTEGRATION_CONTRACT.md`](docs/INTEGRATION_CONTRACT.md): cómo pasan los datos entre módulos.
- [`docs/WORKFLOW.md`](docs/WORKFLOW.md): ramas, commits, PR e integración.

### Guías individuales

Cada integrante tiene un documento con instrucciones exactas de qué hacer y qué
no tocar:

- [`docs/team/ANGEL.md`](docs/team/ANGEL.md) — arquitectura e integración.
- [`docs/team/FARID.md`](docs/team/FARID.md) — solver Gray-Scott.
- [`docs/team/DEIVID.md`](docs/team/DEIVID.md) — modelo 3D, UV y Phong.
- [`docs/team/ARIADNA.md`](docs/team/ARIADNA.md) — textura, paletas y UI.

Pruebas de integración: [`tests/integration-test.md`](tests/integration-test.md).

## Flujo de trabajo (Git)

- Rama principal: `main`. No se trabaja directamente sobre ella.
- Una rama por integrante; integración mediante Pull Request.
- Convención de commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
  (con alcance opcional, p. ej. `feat(core): ...`).

Ramas de trabajo (ver [`docs/WORKFLOW.md`](docs/WORKFLOW.md)):

```text
feature/angel-app-integration
feature/farid-gray-scott
feature/deivid-frog-phong
feature/ariadna-texture-ui
```

No se deben crear archivos vacíos para simular entregables terminados. Cada
módulo real reemplaza su placeholder cuando su responsable tenga una primera
versión funcional, sin cambiar la firma pública sin actualizar
`docs/INTERFACES.md`.

## Hitos

- **Milestone 0 — Project Foundation (actual, completado):** base ejecutable,
  estado global, módulos como placeholders con contratos definidos.
- **Milestone 1 — Módulos aislados:** solver, textura/UI y rana/shader
  funcionando por separado con datos de prueba.
- **Milestone 2 — Primera integración:** el campo B real actualiza la textura
  sobre la rana.
- **Milestone 3 — Personalización:** presets, paletas, sliders, reset y
  randomize afectan la app.
- **Milestone 4 — Entrega:** pruebas, README, licencia del OBJ, capturas y demo.

## Resultado que se espera ver

1. Rana 3D visible, centrada y con rotación/orbita interactiva.
2. Patrón de reacción-difusión visible sobre la piel y cambiante con el tiempo.
3. Iluminación con componentes ambiente, difusa y especular; los brillos deben responder a la forma 3D.
4. Controles para presets, paletas, `feed`, `kill`, velocidad, reinicio y aleatorización.
5. Una guía de instalación y una lista de fuentes/licencias de los recursos externos.

## Referencias técnicas

- Karl Sims, *Reaction-Diffusion Tutorial*: https://www.karlsims.com/rd.html
- Video de referencia entregado por el equipo: https://www.youtube.com/watch?v=alH3yc6tX98
- p5.js `loadModel()`: https://p5js.org/reference/p5/loadModel/
- p5.js `texture()`: https://p5js.org/reference/p5/texture/
- p5.js `loadShader()`: https://p5js.org/reference/p5/loadShader/
