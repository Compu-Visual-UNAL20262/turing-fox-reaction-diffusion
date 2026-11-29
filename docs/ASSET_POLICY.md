# Política de assets

El elemento visual principal del proyecto se **genera por código** (textura de
reacción-difusión). Esta política limita qué recursos externos se permiten y
quién responde por ellos.

## Único asset externo obligatorio

```text
assets/models/frog.obj   (+ .mtl solo si el OBJ lo requiere)
```

...y solo si se elige la ruta OBJ. La alternativa permitida es una rana
construida con primitivas definidas por código (sin asset externo).

## Prohibido

- Descargar una imagen/textura externa para usarla como textura final de la piel.
- Usar un modelo sin licencia clara.
- Usar un modelo sin coordenadas UV (si se elige la ruta OBJ).
- Cargar modelos o texturas desde una URL remota en tiempo de ejecución.

## Textura final

La textura de la piel la produce `ReactionDiffusion` → `TextureGenerator`. No se
descarga ni se incluye una imagen pre-renderizada como sustituto.

## Opcional (solo pruebas)

- Checkerboard para validar UV. **Preferiblemente generado por código**
  (`createImage` / `createGraphics`) para no añadir dependencias; si se guarda
  como `assets/textures/checkerboard.png`, es solo para pruebas, nunca para la
  entrega final.

## Documentación / demo (no forman parte de la app)

- Capturas del resultado.
- GIF o video corto de demostración.

Se guardan fuera de `src/` (por ejemplo en `docs/` o adjuntos al PR) y no se
cargan en la aplicación.

## Responsabilidades

| Integrante | Assets |
|---|---|
| Deivid | Busca, valida y registra `frog.obj` en `docs/ASSET_SOURCES.md`. |
| Ariadna | NO busca texturas externas; la textura sale de B. |
| Farid | No necesita assets. |
| Angel | Revisa la licencia del modelo antes del merge. |

## Registro obligatorio

Todo asset externo se registra en `docs/ASSET_SOURCES.md` con nombre, autor,
URL, licencia, fecha de descarga, formato, presencia de UV y normales, y
restricciones/atribución. Sin ficha completa y licencia verificada, no se
integra.
