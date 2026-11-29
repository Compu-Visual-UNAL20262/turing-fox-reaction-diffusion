# DEIVID — Modelo 3D, UV e iluminación Phong

> Fuente de verdad del contrato: `docs/INTERFACES.md` (sección 4) y
> `docs/INTEGRATION_CONTRACT.md`. Registro obligatorio del modelo:
> `docs/ASSET_SOURCES.md`. Política de assets: `docs/ASSET_POLICY.md`.

## Tu responsabilidad

- Modelo 3D de la rana (OBJ con UV) o, como alternativa, geometría propia.
- UV mapping.
- Shader de vértices y de fragmentos.
- Iluminación Phong explícita (ambiente + difusa + especular).

## Archivos que te pertenecen

```text
src/model/AnimalRenderer.js
src/model/phong.vert
src/model/phong.frag
assets/models/frog.obj        (y auxiliares .mtl si el OBJ los requiere)
docs/ASSET_SOURCES.md         (ficha del modelo)
```

Eres el único del equipo que busca y valida un asset externo.

## Rama de trabajo

```text
feature/deivid-frog-phong
```

## Interfaz pública que DEBES mantener

```js
const animal = new AnimalRenderer(p, frogModel, phongShader);
animal.setTexture(image);        // p5.Image que viene de Ariadna
animal.setLighting({
  lightDirection: [0.4, -0.7, -0.5],
  ambientColor:   [0.18, 0.18, 0.18],
  lightColor:     [1.0, 1.0, 1.0],
  specularColor:  [1.0, 1.0, 1.0],
  shininess: 32,
  specularStrength: 0.45,
});
animal.draw();
```

El placeholder actual dibuja `sphere(150)`. Lo sustituyes por la rana sin
cambiar esta firma.

## Modelo 3D

Consigue una rana OBJ con:

- geometría válida,
- coordenadas UV (`vt`) y caras que referencian esos UV,
- normales (`vn`) válidas o calculables,
- tamaño razonable, bajo/medio número de polígonos,
- licencia compatible con uso académico.

**No uses un modelo sin UV mapping.** Si no encuentras uno con licencia clara y
UV verificables, la alternativa permitida es construir la rana con primitivas
(esferas/elipsoides, cajas, cilindros) definiendo UV por forma; avisa al equipo
si tomas esta vía.

El modelo se carga desde ruta **local** (`assets/models/frog.obj`), nunca desde
una URL remota en ejecución.

## Ficha obligatoria en docs/ASSET_SOURCES.md

Antes de integrar, completa:

```text
Nombre:
Autor:
URL original:
Licencia:
Fecha de descarga:
Formato:
¿Tiene UV?:
¿Tiene normales?:
Restricciones / atribución:
```

Angel revisa la licencia antes del merge. No se integra un asset sin licencia
verificada.

## Validación del OBJ (en este orden)

1. Cargar el OBJ.
2. Comprobar que aparece en pantalla.
3. Aplicar un **checkerboard** (generado por código, ver `ASSET_POLICY.md`).
4. Verificar que la textura sigue la superficie (corregir `flipU`/`flipV` si hace falta).
5. Comprobar orientación.
6. Comprobar escala.
7. Comprobar normales.

Haz toda esta validación con checkerboard **antes** de conectar la textura de
reacción-difusión.

## Phong (shader explícito)

Implementa ambiente + difusa + especular:

```text
I = ka*Ia
  + kd*Il*max(dot(N, L), 0)
  + ks*Il*pow(max(dot(R, V), 0), shininess)
```

El shader debe recibir al menos:

```text
model matrix / modelView matrix
projection matrix
normal matrix (o normales transformadas)
textura (sampler2D)
información de luz (dirección, colores, shininess, specularStrength)
información de cámara / vista (posición de vista)
```

Requisitos:

- La textura de B es el color base; la iluminación la modula, no la tapa.
- `shininess` y `specularStrength` deben tener efecto visible.
- La textura y la iluminación son sistemas **independientes**: nunca uses una
  textura estática para fingir el especular.

Esqueleto inicial en `src/model/phong.vert` y `src/model/phong.frag`; complétalo
y verifícalo.

## Pruebas mínimas (sección C de docs/TEST_PLAN.md)

- El OBJ carga local y no depende de internet en ejecución.
- El OBJ tiene `vt` y las caras referencian UV.
- Un checkerboard demuestra que el UV mapping funciona.
- La imagen no sale en blanco, estirada ni invertida.
- Orientación, escala y normales correctas.
- Apagar difusa / ambiente / variar `shininess` produce cambios visibles.
- Ambiente, difusa y especular se calculan explícitamente en el shader.
- La textura sigue visible con iluminación activada.

## Cómo avanzas sin bloquearte

Usa un checkerboard generado por código como textura temporal hasta que la
textura dinámica de Ariadna esté lista. Solo necesitas respetar que
`setTexture()` recibe una `p5.Image`.

## Qué NO debes hacer

- No integrar un modelo sin licencia registrada.
- No calcular reacción-difusión ni paletas aquí.
- No depender de una URL remota para el modelo.
- No sustituir la iluminación por una textura pre-sombreada.
