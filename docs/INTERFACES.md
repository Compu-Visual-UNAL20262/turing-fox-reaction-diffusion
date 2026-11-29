# Contratos entre módulos

Este documento evita que los cuatro módulos se integren con nombres, formatos o supuestos distintos. Los nombres siguientes son el contrato base; si hay que cambiarlos, se actualiza este archivo antes de modificar módulos dependientes.

## 1. Configuración común

```js
export const DEFAULT_CONFIG = {
  simulation: {
    width: 256,
    height: 256,
    DA: 1.0,
    DB: 0.5,
    feed: 0.055,
    kill: 0.062,
    dt: 1.0,
    stepsPerFrame: 5,
    boundary: 'wrap'
  },
  palette: 'frog',
  paused: false
};
```

Los presets `coral` y `mitosis` pueden cambiar `feed` y `kill`. Las paletas solo cambian los colores, no la química.

## 2. Contrato de Farid: `ReactionDiffusion`

Ecuaciones a implementar (Euler explícito):

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1-A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill+feed)*B
A_next = A + dt * dA/dt
B_next = B + dt * dB/dt
```


```js
const rd = new ReactionDiffusion(width, height, initialParams);
rd.step(iterations = 1);
rd.setParameters({ DA, DB, feed, kill, dt });
rd.reset({ seedMode: 'default' });
rd.randomize(seed); // seed es opcional
const fieldB = rd.getB();
```

**Condiciones obligatorias:**
- `getB()` devuelve `Float32Array` de longitud `width * height`.
- Orden de datos: fila por fila, índice `y * width + x`.
- Los valores de B son finitos y se mantienen en el rango documentado por el solver (esperado: 0 a 1).
- El consumidor no modifica el array devuelto.
- `step(n)` actualiza el estado completo n veces usando buffers anterior/siguiente; no actualiza celdas en sitio.
- `setParameters()` valida y limita los parámetros a los rangos admitidos.

## 3. Contrato de Ariadna: `TextureGenerator`

```js
const textureGen = new TextureGenerator(p, width, height, 'frog');
textureGen.setPalette('ocean');
textureGen.updateFromField(fieldB);
const image = textureGen.getImage(); // p5.Image
```

**Condiciones obligatorias:**
- La entrada tiene longitud `width * height` y usa el mismo orden `y * width + x`.
- `updateFromField()` actualiza la imagen ya creada.
- Paletas disponibles iniciales: `frog`, `ocean`, `lava`, `mono`.
- La textura representa el campo B, no una imagen fija.
- La paleta no altera el valor del campo ni los parámetros Gray–Scott.

## 4. Contrato de Deivid: `AnimalRenderer`

```js
const animal = new AnimalRenderer(p, frogModel, phongShader);
animal.setTexture(image);
animal.setLighting({
  lightDirection: [0.4, -0.7, -0.5],
  ambientColor: [0.18, 0.18, 0.18],
  lightColor: [1.0, 1.0, 1.0],
  specularColor: [1.0, 1.0, 1.0],
  shininess: 32,
  specularStrength: 0.45
});
animal.draw();
```

**Condiciones obligatorias:**
- El modelo se carga desde `assets/models/frog.obj` (o ruta local definida en config).
- El OBJ debe tener UV comprobables; verificar `vt` y referencias UV en las caras.
- El shader muestrea la textura mediante las coordenadas UV y usa normales transformadas correctamente.
- La iluminación implementa explícitamente:

```text
Phong = ambiente + difuso + especular
I = ka*Ia + kd*Il*max(dot(N,L), 0)
    + ks*Il*pow(max(dot(R,V), 0), shininess)
```

- `shininess` y `specularStrength` deben tener efecto visible.
- El shader debe permitir que la textura siga viéndose; la iluminación no debe tapar completamente el patrón.

## 5. Contrato de Ariadna: `ControlPanel`

```js
const ui = new ControlPanel({
  parent: document.querySelector('#controls'),
  initialState,
  onAction(action) { /* App interpreta y actualiza estado */ }
});
ui.update(state);
```

Acciones admitidas:

```js
{ type: 'preset', name: 'default' | 'coral' | 'mitosis' }
{ type: 'palette', name: 'frog' | 'ocean' | 'lava' | 'mono' }
{ type: 'parameter', key: 'feed' | 'kill', value: Number }
{ type: 'speed', value: Number }
{ type: 'simulation', action: 'reset' | 'randomize' | 'pause' | 'resume' }
```

**Condiciones obligatorias:**
- La UI informa acciones mediante `onAction`; no importa ni modifica directamente `ReactionDiffusion`.
- Sliders de `feed`, `kill` y velocidad muestran sus valores actuales.
- La velocidad cambia `stepsPerFrame`, no `dt`.
- Al elegir un preset se actualizan tanto solver como valores visibles.

## 6. Contrato de integración: `App`

Angel mantiene la orquestación. El orden esperado del frame es:

```js
if (!state.paused) rd.step(state.stepsPerFrame);
textureGen.setPalette(state.palette);
textureGen.updateFromField(rd.getB());
animal.setTexture(textureGen.getImage());
animal.draw();
```

El ejemplo es conceptual; la implementación debe respetar el ciclo de p5 (`preload`, `setup`, `draw`) y que el modelo/shader estén cargados antes de dibujar.
