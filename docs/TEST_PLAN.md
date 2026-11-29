# Plan de pruebas y criterios de aceptación

## A. Pruebas del solver — Farid

- [ ] Con la inicialización base, A comienza en 1 y B en 0 salvo las semillas.
- [ ] El solver produce cambios al ejecutar varios pasos.
- [ ] `getB()` devuelve `Float32Array` de longitud `width * height` y orden `y * width + x`.
- [ ] No aparecen `NaN`, `Infinity` o valores fuera del rango documentado.
- [ ] `reset()` restaura la condición inicial.
- [ ] `randomize(seed)` produce resultados repetibles con la misma semilla.
- [ ] Cambiar `feed` y `kill` modifica el patrón.
- [ ] Los presets base, coral y mitosis actualizan los parámetros correctos.

## B. Pruebas de textura y UI — Ariadna

- [ ] Un campo B artificial (mitad 0, mitad 1) produce una imagen distinguible.
- [ ] `updateFromField()` cambia los píxeles de la misma imagen.
- [ ] Las cuatro paletas producen coloraciones diferentes para un mismo B.
- [ ] Cambiar paleta no modifica los valores del solver.
- [ ] Los botones emiten acciones con los nombres definidos en `INTERFACES.md`.
- [ ] Los sliders respetan sus límites y muestran sus valores.
- [ ] El control de velocidad cambia pasos por frame y no `dt`.
- [ ] Pausa congela la química; reanudar continúa desde el estado actual.

## C. Pruebas de modelo y Phong — Deivid

- [ ] El OBJ carga desde una ruta local y no depende de internet en ejecución.
- [ ] El archivo OBJ contiene datos UV (`vt`) y las caras referencian índices UV.
- [ ] Un checkerboard aplicado a la rana demuestra que el UV mapping funciona.
- [ ] La imagen no aparece en blanco, estirada de forma inesperada o totalmente invertida; corregir `flipU`/`flipV` si se requiere.
- [ ] La rana tiene orientación, escala y normales adecuadas.
- [ ] Con luz difusa apagada la superficie pierde iluminación difusa; con ambiente apagado las sombras se acentúan; al variar `shininess` el tamaño del brillo cambia.
- [ ] Los términos ambiente, difuso y especular se calculan explícitamente en el shader.
- [ ] La textura sigue siendo visible con iluminación activada.

## D. Pruebas integradas — Angel + equipo

- [ ] `npm install` termina correctamente.
- [ ] `npm run dev` abre la escena sin errores de consola.
- [ ] El modelo de rana se carga y es visible.
- [ ] El patrón de la piel cambia con el tiempo sin interacción.
- [ ] Cambiar presets modifica el patrón; cambiar paleta modifica colores, no la química.
- [ ] `feed` y `kill` afectan la evolución del patrón.
- [ ] Reset reinicia el estado; randomize cambia las semillas.
- [ ] La cámara permite inspeccionar el modelo (por ejemplo, mediante `orbitControl()`).
- [ ] Se ve iluminación Phong y reflejo especular sobre la malla.
- [ ] La aplicación mantiene al menos 24 FPS en la máquina de prueba durante una medición de 30 segundos; se registra resolución y pasos/frame usados.
- [ ] No hay errores de carga, referencias a assets rotas ni botones sin acción.

## E. Evidencia que se entrega

- Captura de la rana con cada preset principal.
- Captura comparativa de al menos dos paletas.
- Video corto (30–60 s) mostrando patrón en evolución, rotación de la rana y uso de controles.
- Consola sin errores y resultado de `npm run build`.
- URL/fuente/licencia del modelo y archivos auxiliares.
