# Registro de recursos externos

## Modelo 3D de rana

Completar esta ficha antes de integrar el modelo en la rama principal.

| Campo | Valor |
|---|---|
| Nombre del modelo | Pendiente |
| Autor | Pendiente |
| Página de descarga / URL original | Pendiente |
| Licencia | Pendiente — no integrar hasta verificar |
| Archivo local | `assets/models/frog.obj` |
| Archivos auxiliares (`.mtl`, texturas) | Pendiente |
| Coordenadas UV (`vt`) | Sí / No — verificar |
| Normales (`vn`) | Sí / No — verificar |
| Atribución requerida | Pendiente |

## Condiciones para aceptar el recurso

1. La licencia permite el uso académico previsto y se respetan sus condiciones de atribución.
2. Se descarga una copia local al repositorio; la app no solicita el modelo a una web al ejecutarse.
3. El OBJ tiene UV verificables (`vt`) y las caras usan referencias a UV.
4. Se conservan los archivos auxiliares que realmente necesite el OBJ.
5. No se suben archivos de procedencia dudosa ni modelos sin licencia clara.

## Fuentes técnicas

- Karl Sims, *Reaction-Diffusion Tutorial*: https://www.karlsims.com/rd.html
- Video de referencia del enunciado: https://www.youtube.com/watch?v=alH3yc6tX98
- p5.js `loadModel()`: https://p5js.org/reference/p5/loadModel/
- p5.js `texture()`: https://p5js.org/reference/p5/texture/
- p5.js `textureMode()`: https://p5js.org/reference/p5/textureMode/
- p5.js `createImage()`: https://p5js.org/reference/p5/createImage/
- p5.js `loadShader()`: https://p5js.org/reference/p5/loadShader/
