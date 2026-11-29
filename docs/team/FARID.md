# FARID — Solver Gray-Scott

> Fuente de verdad del contrato: `docs/INTERFACES.md` (sección 2) y
> `docs/INTEGRATION_CONTRACT.md`. Si necesitas cambiar la interfaz pública,
> primero actualiza esos documentos y avísalo en el PR.

## Tu responsabilidad

Implementar el núcleo de reacción-difusión Gray-Scott: los campos A y B, su
evolución en el tiempo y la exposición del campo B al resto del proyecto.

## Archivos que te pertenecen

```text
src/core/ReactionDiffusion.js
tests/reaction-diffusion.test.*   (tu test ejecutable)
```

No tocas `State.js`, `config.js`, la textura, el modelo ni la UI. Tu módulo no
conoce p5, el DOM, colores ni geometría: solo matemática y arrays.

## Rama de trabajo

```text
feature/farid-gray-scott
```

## Interfaz pública que DEBES mantener

```js
const rd = new ReactionDiffusion(width, height, params);
rd.step(iterations = 1);        // avanza 'iterations' pasos
rd.setParameters({ DA, DB, feed, kill, dt });
rd.reset({ seedMode: 'default' });
rd.randomize(seed);             // seed opcional, reproducible
const B = rd.getB();            // Float32Array, longitud width*height
```

Reglas del contrato:

- `getB()` devuelve `Float32Array` de longitud `width * height`.
- Orden de datos fila por fila: `index = y * width + x`.
- Los valores de B son finitos (sin `NaN`, sin `Infinity`), en el rango documentado (esperado 0..1).
- El consumidor NO modifica el array devuelto; si necesitas protegerlo, documenta que es de solo lectura.
- `step(n)` usa buffers separados (actual/siguiente), nunca actualiza celdas en sitio.
- `setParameters()` valida y acota los parámetros.

## Requisitos matemáticos

Euler explícito:

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1 - A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill + feed)*B

A_next = A + dt * dA/dt
B_next = B + dt * dB/dt
```

Usa cuatro buffers separados: `A`, `B`, `nextA`, `nextB`; al final de cada paso
intercambia (swap) actual ↔ siguiente.

### Laplaciano (stencil 3×3, Karl Sims)

```text
centro    : -1
cardinales:  0.20   (arriba, abajo, izquierda, derecha)
diagonales:  0.05
```

Frontera periódica (`wrap`): el borde superior conecta con el inferior y el
izquierdo con el derecho. Anótalo en el código.

### Inicialización

- A = 1 en todas las celdas.
- B = 0 en todas las celdas.
- Sembrar B = 1 en un parche central (y opcionalmente parches secundarios).

### Valores de referencia (de `config.js` / `INTERFACES.md`)

```text
DA = 1.0   DB = 0.5   feed = 0.055   kill = 0.062   dt = 1.0
grid = 256 × 256   stepsPerFrame = 5
```

## Presets (los aplica la App vía setParameters, pero debes soportarlos)

```text
default : feed 0.055  kill 0.062
coral   : feed 0.0545 kill 0.062
mitosis : feed 0.0367 kill 0.0649
```

## Pruebas mínimas (sección A de docs/TEST_PLAN.md)

- A empieza en 1 y B en 0 salvo las semillas.
- `step(n)` produce cambios visibles tras varios pasos.
- `getB()` devuelve `Float32Array` de longitud `width*height`, orden `y*width + x`.
- Nunca aparecen `NaN` ni `Infinity`; valores dentro del rango documentado.
- No hay accesos a índices fuera de rango.
- `reset()` restaura la condición inicial.
- `randomize(seed)` es reproducible con la misma semilla.
- Cambiar `feed`/`kill` modifica el patrón.
- Los presets default/coral/mitosis fijan los parámetros correctos.

Convierte `tests/reaction-diffusion.test.md` en un test ejecutable. Si adoptas
Vitest, añade `"test": "vitest"` a los scripts de `package.json` (coordínalo
con Angel) y anótalo en `docs/WORKFLOW.md`. Tu clase es independiente de p5, así
que se puede probar con Node puro.

## Cómo avanzas sin bloquearte

No dependes de nadie. Para una demo visual 2D rápida puedes volcar B a un canvas
de prueba, pero el renderizado real lo hacen Ariadna (textura) y Deivid (3D).

## Qué NO debes hacer

- No cambiar la forma del array B ni el orden de índices sin actualizar los contratos.
- No meter p5, DOM, colores ni paletas en el solver.
- No ejecutar el solver en GPU en esta versión (se prioriza una implementación explicable).
