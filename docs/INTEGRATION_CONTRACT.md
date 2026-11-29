# Contrato de integración

Define exactamente cómo pasan los datos entre módulos. Junto con
`docs/INTERFACES.md` es la **fuente de verdad**: ningún integrante asume cómo
funciona otro módulo por dentro; solo depende de lo escrito aquí.

Si una implementación necesita cambiar un contrato:

1. documentar la razón;
2. modificar `docs/INTERFACES.md`;
3. modificar este archivo;
4. actualizar los consumidores afectados;
5. indicarlo explícitamente en el Pull Request.

## Flujo de datos completo

```text
State (Angel)
  │  parámetros: feed, kill, dt, stepsPerFrame, paused, palette
  ▼
ReactionDiffusion (Farid)
  │  getB()
  ▼
Float32Array B   (longitud width*height, orden y*width + x, valores 0..1)
  ▼
TextureGenerator (Ariadna)
  │  updateFromField(B) → getImage()
  ▼
p5.Image         (textura dinámica, se reutiliza; no se recrea por frame)
  ▼
AnimalRenderer (Deivid)
  │  setTexture(image) + setLighting(...) + draw()
  ▼
Phong Shader (phong.vert / phong.frag)
  ▼
Canvas WEBGL
```

El control fluye en sentido inverso solo como acciones:

```text
ControlPanel (Ariadna) --onAction--> App (Angel) --> State --> módulos
```

## Contratos por módulo

### ReactionDiffusion (Farid)

| | |
|---|---|
| Entrada | `width`, `height`, `params` ({ DA, DB, feed, kill, dt }) |
| Salida | `Float32Array B` de longitud `width*height`, orden `y*width + x`, valores finitos 0..1 |
| Métodos | `step(n)`, `setParameters(p)`, `reset(opts)`, `randomize(seed)`, `getB()` |
| No hace | p5, DOM, color, geometría |

### TextureGenerator (Ariadna)

| | |
|---|---|
| Entrada | `Float32Array B` (mismo formato y orden que arriba) |
| Salida | `p5.Image` (misma instancia reutilizada) |
| Métodos | `setPalette(name)`, `updateFromField(B)`, `getImage()` |
| No hace | simulación, modelo 3D |

### AnimalRenderer (Deivid)

| | |
|---|---|
| Entrada | `texture` (p5.Image), `lighting` (objeto), cámara (p5 / orbitControl) |
| Salida | rana 3D renderizada en el canvas WEBGL |
| Métodos | `setTexture(image)`, `setLighting(cfg)`, `draw()` |
| No hace | química, paletas |

### ControlPanel (Ariadna)

| | |
|---|---|
| Entrada | `ui.update(state)` (snapshot plano del estado) |
| Salida | acciones vía `onAction(action)` |
| No hace | tocar arrays del solver, llamar al shader |

Acciones (forma canónica `{ type, ... }`):

```text
{ type: 'parameter', key: 'feed'|'kill', value }     // SET_FEED / SET_KILL
{ type: 'speed', value }                             // SET_SPEED
{ type: 'palette', name }                            // SET_PALETTE
{ type: 'preset', name: 'default'|'coral'|'mitosis' }// SET_PRESET
{ type: 'simulation', action: 'reset' }              // RESET
{ type: 'simulation', action: 'randomize' }          // RANDOMIZE
{ type: 'simulation', action: 'pause'|'resume' }     // TOGGLE_PAUSE
```

## Orden del frame (App, Angel)

```text
if (!state.paused) rd.step(state.stepsPerFrame);
textureGen.setPalette(state.palette);
textureGen.updateFromField(rd.getB());
animal.setTexture(textureGen.getImage());
animal.draw();
```

## Invariantes que nadie debe romper

- La forma y el orden del array B (`y*width + x`) son fijos.
- La textura se genera desde B; nunca es una imagen descargada.
- La iluminación Phong es independiente de la textura.
- La UI nunca escribe directamente en el solver ni en el shader.
- El estado global vive solo en `State.js`; `config.js` da los valores por defecto.
