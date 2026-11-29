# ARIADNA — Textura dinámica e interfaz

> Fuente de verdad del contrato: `docs/INTERFACES.md` (secciones 3 y 5) y
> `docs/INTEGRATION_CONTRACT.md`. Si cambias una interfaz pública, actualiza
> esos documentos y avísalo en el PR.

## Tu responsabilidad

- Convertir el campo B del solver en una textura dinámica legible.
- Paletas de color.
- Interfaz de usuario y controles.

Tienes dos módulos independientes: textura (`TextureGenerator`) y UI
(`ControlPanel`). Puedes trabajarlos por separado.

## Archivos que te pertenecen

```text
src/texture/TextureGenerator.js
src/ui/ControlPanel.js
src/styles.css
```

No tocas el solver, el modelo ni el estado global. No implementas
reacción-difusión dentro de la textura: la simulación vive solo en
`ReactionDiffusion.js`.

## Rama de trabajo

```text
feature/ariadna-texture-ui
```

---

## Parte 1 — TextureGenerator

### Interfaz pública que DEBES mantener

```js
const tex = new TextureGenerator(p, width, height, 'frog');
tex.setPalette('ocean');
tex.updateFromField(fieldB);   // Float32Array, orden y*width + x
const image = tex.getImage();  // p5.Image
```

### Conversión (cada celda)

```text
B value → valor normalizado [0,1] → paleta → RGBA
```

Reglas:

- Entrada de longitud `width * height`, mismo orden `y * width + x`.
- Crea UNA sola `p5.Image` y actualiza sus píxeles; no la recrees por frame.
- La textura representa el campo B, no una imagen fija.
- La paleta solo cambia el color; nunca altera B ni los parámetros del solver.

### Paletas

El contrato en `INTERFACES.md` las nombra `frog`, `ocean`, `lava`, `mono`. El
prompt de esta iteración pide, en términos de color: **verde, azul, púrpura** y
una cuarta. Mapeo acordado (mantenemos los nombres del contrato para no romper
código):

```text
frog  → verde      (paleta por defecto)
ocean → azul
lava  → púrpura / magenta-naranja
mono  → monocromo  (la cuarta)
```

Si el equipo prefiere renombrar a `green/blue/purple/mono`, cámbialo en
`config.js` (`PALETTES`), en `INTERFACES.md` y en la UI a la vez, y anótalo en
el PR. No cambies solo uno.

### Pruebas mínimas (sección B de docs/TEST_PLAN.md)

- Un campo B artificial (mitad 0, mitad 1) produce una imagen distinguible.
- `updateFromField()` cambia los píxeles de la MISMA imagen.
- Las cuatro paletas colorean distinto el mismo B.
- Cambiar paleta no altera el solver.

---

## Parte 2 — ControlPanel

### Interfaz pública que DEBES mantener

```js
const ui = new ControlPanel({
  parent: document.querySelector('#controls'),
  initialState,
  onAction(action) { /* la App interpreta y actualiza el estado */ },
});
ui.update(state);   // state = snapshot plano del estado
```

### Controles a implementar

```text
Feed      (slider)
Kill      (slider)
Speed     (slider → stepsPerFrame, NO dt)
Palette   (selector)
Preset    (botones)
Pause     (botón)
Reset     (botón)
Randomize (botón)
```

### Acciones que emites por onAction

El contrato actual usa objetos con `type`. Nombres equivalentes (el prompt los
escribe como constantes tipo `SET_FEED`; se mapean así):

```text
SET_FEED      → { type: 'parameter', key: 'feed', value }
SET_KILL      → { type: 'parameter', key: 'kill', value }
SET_SPEED     → { type: 'speed', value }
SET_PALETTE   → { type: 'palette', name }
SET_PRESET    → { type: 'preset', name }           // default | coral | mitosis
RESET         → { type: 'simulation', action: 'reset' }
RANDOMIZE     → { type: 'simulation', action: 'randomize' }
TOGGLE_PAUSE  → { type: 'simulation', action: 'pause' | 'resume' }
```

Mantén los objetos `{ type, ... }` definidos en `INTERFACES.md`: es lo que
`app.js` ya sabe interpretar. No cambies ese formato sin actualizar el contrato.

### Rangos de los sliders (de config.js)

```text
feed  : 0.010 .. 0.100  (default 0.055)
kill  : 0.045 .. 0.070  (default 0.062)
speed : 1 .. 12         (default 5)
```

### Presets (feed/kill)

```text
default : 0.055  / 0.062
coral   : 0.0545 / 0.062
mitosis : 0.0367 / 0.0649
```

Deben producir patrones visualmente diferentes; valida visualmente.

### Reglas de la UI

- La UI emite acciones; NO modifica `gridA`, `gridB`, `nextA`, `nextB` ni llama al solver/shader directamente.
- Los sliders muestran su valor actual.
- Speed cambia `stepsPerFrame`, no `dt`.
- Elegir un preset actualiza a la vez el solver (vía App) y los valores visibles.
- `ui.update(state)` refleja siempre el estado real.

### Pruebas mínimas (sección B de docs/TEST_PLAN.md)

- Los botones emiten acciones con los nombres/forma de `INTERFACES.md`.
- Los sliders respetan límites y muestran valores.
- Speed cambia pasos por frame, no `dt`.
- Pausa congela la química; reanudar continúa desde el estado actual.

## Cómo avanzas sin bloquearte

Usa un campo B artificial (por ejemplo una matriz mitad 0 / mitad 1, o un
gradiente) para probar textura y UI antes de que el solver real esté listo.
Solo necesitas respetar el formato `Float32Array` con orden `y*width + x`.

## Qué NO debes hacer

- No implementar reacción-difusión dentro de la textura.
- No buscar ni descargar texturas externas para reemplazar la generada por B.
- No tocar el solver, el modelo ni el estado global.
