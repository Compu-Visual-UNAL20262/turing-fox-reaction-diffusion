# Arquitectura y flujo de datos

> **Estado: MILESTONE 0 — Project Foundation (completado).**
> La base del proyecto arranca con placeholders. El solver, la textura, la rana
> y el shader definitivos llegan en los hitos siguientes (ver `PROJECT_PLAN.md`,
> seccion 7).

## 0. Estructura real del codigo (Milestone 0)

```text
turing-frog-reaction-diffusion/
├── index.html              # monta #app (canvas) y #controls (UI)
├── package.json            # Vite + p5, scripts dev/build/preview
├── vite.config.js          # no requerido; Vite usa index.html por defecto
├── .gitignore
├── LICENSE                 # MIT (el modelo 3D conserva su propia licencia)
├── src/
│   ├── main.js             # Angel - punto de entrada minimo (crea p5)
│   ├── app.js              # Angel - coordinador (update/render/reset)
│   ├── config.js           # Angel - DEFAULT_CONFIG, presets, paletas, rangos
│   ├── styles.css          # Ariadna - estilos (placeholder)
│   ├── core/
│   │   ├── State.js        # Angel - estado global centralizado
│   │   └── ReactionDiffusion.js  # Farid (placeholder)
│   ├── texture/
│   │   └── TextureGenerator.js   # Ariadna (placeholder)
│   ├── model/
│   │   ├── AnimalRenderer.js     # Deivid (placeholder: esfera)
│   │   ├── phong.vert            # Deivid (placeholder)
│   │   └── phong.frag            # Deivid (placeholder)
│   └── ui/
│       └── ControlPanel.js       # Ariadna (placeholder)
├── assets/
│   ├── models/   # frog.obj (lo coloca Deivid; ver ASSET_SOURCES.md)
│   ├── textures/ # checkerboard de prueba opcional
│   └── shaders/  # reservada; por ahora los shaders viven en src/model/
└── tests/
    ├── smoke-test.md
    └── reaction-diffusion.test.md  # Farid lo convierte en test ejecutable
```

### Desviaciones respecto al boceto de estructura propuesto

El prompt de arranque proponia un boceto generico (`App.js`, `State.js`,
`Constants.js`, `scene/`, `simulation/`, `FrogModel.js`, sin herramienta de
build). Se mantiene en cambio la estructura ya acordada por el equipo en el
plan v1.0 y en `INTERFACES.md`, por estas razones:

- Los contratos publicos (`ReactionDiffusion`, `TextureGenerator`,
  `AnimalRenderer`, `ControlPanel`) y la tabla de propiedad de archivos ya
  estaban fijados; renombrarlos romperia el trabajo paralelo de los otros tres.
- Se usa **Vite + p5** (modulos ES), no scripts sueltos, porque el plan ya
  define `npm install` / `npm run dev` / `npm run build` como criterio de
  aceptacion.
- Unica adicion sobre el plan previo: **`src/core/State.js`**, el estado global
  centralizado que el prompt pedia explicitamente. Antes el "estado comun"
  estaba descrito pero no tenia archivo propio.
- `config.js` cumple el papel de "Constants" del boceto.
- Los shaders se dejan en `src/model/` (junto al renderer que los usa);
  `assets/shaders/` queda reservada por si el equipo decide moverlos.

## 1. Vista general

```text
┌──────────────────────────┐
│ ControlPanel (Ariadna)    │
│ botones + sliders        │
└────────────┬─────────────┘
             │ callbacks / acciones
             ▼
┌──────────────────────────┐       ┌──────────────────────────┐
│ App / estado (Angel)     │──────▶│ ReactionDiffusion (Farid)│
│ parámetros y ciclo       │       │ campos A y B             │
└────────────┬─────────────┘       └────────────┬─────────────┘
             │                                  │ getB(): Float32Array
             │                                  ▼
             │                       ┌──────────────────────────┐
             │                       │ TextureGenerator        │
             │                       │ campo B → p5.Image      │
             │                       └────────────┬─────────────┘
             │                                    │ p5.Image
             ▼                                    ▼
┌──────────────────────────────────────────────────────────────┐
│ AnimalRenderer (Deivid)                                      │
│ frog.obj + UV + shader Phong + textura dinámica              │
└──────────────────────────────┬───────────────────────────────┘
                               ▼
                     Escena p5.js WEBGL
```

## 2. Ciclo de cada frame

1. Leer los parámetros y acciones emitidos por la interfaz.
2. Si la simulación no está pausada, ejecutar N pasos del solver Gray–Scott.
3. Leer el campo B actual.
4. Convertir B a RGBA usando la paleta seleccionada y actualizar la misma `p5.Image`.
5. Pasar esa imagen al shader como textura.
6. Dibujar la rana con su transformación/cámara y shader Phong.
7. Mantener la UI y los valores visibles; en pausa se congela la química, no la escena.

## 3. Límites de responsabilidad

- **Core:** conoce matemática y arrays; no conoce p5, DOM, textura ni geometría.
- **Texture:** conoce el campo B y la paleta; no modifica A/B ni dibuja el modelo.
- **Model:** conoce la malla, shader, cámara y luces; no calcula química ni paletas.
- **UI:** emite eventos; no escribe directamente en arrays ni invoca funciones internas del shader.
- **App:** conecta módulos y conserva el estado compartido.

## 4. Decisiones de rendimiento

- Empezar con cuadrícula 256×256 y 5 pasos por frame.
- Usar `Float32Array` y dos buffers por campo para evitar asignaciones repetidas.
- Crear una sola `p5.Image` y actualizar sus píxeles; no crear una imagen nueva en cada frame.
- Fijar `pixelDensity(1)` para que el tamaño de la textura no dependa de la densidad de pantalla.
- Medir FPS durante 30 segundos. Si cae por debajo de 24 FPS, reducir primero pasos por frame y después resolución; registrar el ajuste final.
- No ejecutar el solver en un shader GPU en esta primera versión: se prioriza una implementación fácil de explicar y evaluar.

## 5. Ecuaciones y discretización

El núcleo implementa Gray–Scott con los campos A y B:

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1-A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill+feed)*B
A_next = A + dt * dA/dt
B_next = B + dt * dB/dt
```

El laplaciano usa el stencil 3×3 indicado en `PROJECT_PLAN.md`. En cada paso, toda la nueva matriz se calcula a partir de los campos anteriores; después se intercambian buffers.

## 6. Inicialización sugerida

- A = 1 en todas las celdas.
- B = 0 en todas las celdas.
- Sembrar B=1 en un pequeño parche central (y opcionalmente algunos parches secundarios aleatorios).
- Usar frontera periódica (`wrap`) para que el borde de la simulación no se convierta en una zona muerta artificial.
- Limitar/validar los resultados numéricos para evitar `NaN` e infinitos.

La frontera periódica es una decisión de implementación del equipo y debe anotarse en el código.

Si el modelo OBJ con UV no se consigue, el plan alternativo permitido es una rana hecha con esferas/elipsoides, cajas y cilindros. Cada forma debe mostrar la textura y el shader; para mallas personalizadas se deben proporcionar coordenadas UV.

## 7. Estado global centralizado (`src/core/State.js`)

Toda la informacion compartida vive en una sola instancia de `State`, creada
por `App`. No hay variables globales dispersas. Estructura:

```js
state.simulation = { width, height, DA, DB, feed, kill, dt, stepsPerFrame, boundary, paused }
state.texture    = { palette }
state.scene      = { rotationX, rotationY, scale }
```

Reglas:

- La UI nunca escribe en `State` directamente: emite acciones y `App` las
  traduce mediante `State.setPreset / setPalette / setParameter / setSpeed /
  setPaused`. Esos metodos validan y acotan los valores a los rangos de
  `config.js`.
- `State.snapshot()` da una vista plana (`feed`, `kill`, `speed`, `palette`,
  `paused`) que `App` pasa a la UI para que muestre el estado real.
- `App` es el unico que lee `State` para alimentar al solver, la textura y el
  renderer en cada frame.

## 8. Decisiones tecnicas tomadas en Milestone 0

- Herramienta de build: **Vite**; p5 como dependencia npm; **modo instancia**
  de p5 (no funciones globales) por compatibilidad con modulos ES.
- Estado global en un unico modulo `State` con metodos validados.
- Flujo del frame fijado en `App.update()` + `App.render()`; `main.js` solo
  crea la instancia de p5 y delega.
- Camara provisional con `orbitControl()`; objeto provisional `sphere(150)`.
- Shaders en `src/model/`; `pixelDensity(1)` para la textura.
- Licencia del codigo: MIT; los assets externos conservan la suya.

## 9. Decisiones todavia abiertas

- Runner de tests (Vitest, Node test, u otro): lo elige Farid; aun no se impone
  una dependencia de test en `package.json`.
- Modelo definitivo: OBJ con UV vs. rana compuesta por primitivas (decide
  Deivid segun disponibilidad y licencia; ver `ASSET_SOURCES.md`).
- Rango y lista final de paletas y presets, tras validacion visual.
- Si los shaders se mueven a `assets/shaders/` o se quedan en `src/model/`.
- Estrategia de camara/controles definitiva (puede sustituir a `orbitControl`).
- Si se adopta una rama `develop` intermedia o se integra directo a `main`.
