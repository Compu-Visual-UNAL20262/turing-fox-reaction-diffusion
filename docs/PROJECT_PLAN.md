# Plan de proyecto y reparto del trabajo

## 1. Propósito

Construir una aplicación interactiva en p5.js que muestre una **rana 3D** cuya piel esté cubierta por una textura producida en tiempo real mediante el modelo Gray–Scott de reacción-difusión. La superficie debe usar UV mapping y la escena debe incluir iluminación Phong.

## 2. Alcance obligatorio

- Implementar la simulación numérica Gray–Scott sobre una cuadrícula 2D.
- Convertir el campo de concentración B en una imagen/ textura que se actualice mientras corre la simulación.
- Aplicar esa textura a una malla de rana 3D. Preferencia: OBJ local con coordenadas UV verificadas.
- Implementar iluminación Phong con componentes ambiente, difusa y especular.
- Crear controles visibles para modificar patrón, colores y velocidad; permitir reiniciar y aleatorizar.
- Entregar código modular, instrucciones de ejecución, fuentes y evidencia de pruebas.

## 3. Fuera de alcance

- No se exige una simulación química físicamente exacta ni partículas individuales.
- No se exige una interfaz compleja, almacenamiento de configuraciones o backend.
- No se acepta una imagen estática descargada como sustituto de la simulación.
- No se exige un rig, animación esquelética ni movimiento anatómico de la rana.

## 4. Decisiones técnicas cerradas

| Tema | Decisión del equipo |
|---|---|
| Lenguaje/librería | JavaScript + p5.js |
| Render 3D | `WEBGL` |
| Animal | Rana |
| Simulación | Gray–Scott, dos campos A y B |
| Resolución inicial | 256 × 256 celdas; reducir si el rendimiento lo requiere |
| Valores iniciales | DA = 1.0, DB = 0.5, feed = 0.055, kill = 0.062, Δt = 1.0 |
| Laplaciano | 3×3: centro −1; cardinales 0.20; diagonales 0.05 |
| Textura | `p5.Image` actualizado desde B; paletas aplicadas únicamente al color |
| Malla | OBJ local con UV; alternativa permitida: geometría propia con UV definidos y documentados |
| Iluminación | Shader GLSL Phong explícito (ambiente + difuso + especular) |
| Resolución de conflicto | El contrato de `docs/INTERFACES.md` prevalece; cualquier cambio se acuerda en equipo |

El solver implementa estas ecuaciones, usando valores de A y B de la generación anterior para calcular la siguiente:

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1-A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill+feed)*B

A_next = A + dt * dA/dt
B_next = B + dt * dB/dt
```

Los valores y el stencil inicial corresponden a los ejemplos de Karl Sims. La misma referencia da presets de ejemplo para mitosis (`feed=0.0367`, `kill=0.0649`) y coral (`feed=0.0545`, `kill=0.062`). No se deben presentar esos presets como patrones garantizados en todas las resoluciones: deben probarse y ajustarse visualmente.

## 5. Reparto de responsabilidades

### Angel — integración y arquitectura

**Responsabilidad:** que los módulos funcionen como una sola aplicación.

**Archivos principales:** `src/main.js`, `src/app.js`, `src/config.js`, `README.md`, `docs/` y pruebas de integración.

**Tareas:**
- Crear el proyecto base y asegurar que `npm install` y `npm run dev` funcionen.
- Mantener el estado común de la aplicación y conectar solver, textura, renderer y UI.
- Implementar el ciclo de actualización: simular → actualizar textura → renderizar rana.
- Definir errores de carga, estado de pausa y valores iniciales.
- Revisar PR, ejecutar pruebas integradas y preparar la demostración final.

**Entregable verificable:** aplicación ejecutable con todos los módulos conectados; README de instalación; checklist de integración aprobado.

**No debe hacer:** reescribir el solver de Farid, el shader de Deivid o el generador de Ariadna sin coordinarlo.

### Farid — núcleo Reaction-Diffusion

**Responsabilidad:** producir correctamente los campos A y B.

**Archivos principales:** `src/core/ReactionDiffusion.js`, `tests/reaction-diffusion.test.js`.

**Tareas:**
- Implementar las ecuaciones Gray–Scott con buffers actual/siguiente separados.
- Implementar el laplaciano 3×3 especificado.
- Inicializar A=1, B=0 y sembrar una o varias regiones de B.
- Exponer parámetros `DA`, `DB`, `feed`, `kill`, `dt` y pasos por actualización.
- Crear reset y aleatorización reproducible mediante semilla opcional.
- Probar que los valores se mantienen finitos y acotados; documentar el rango usado.

**Entregable verificable:** clase independiente de p5 que devuelve el campo B como `Float32Array`, con pruebas y una demo mínima de visualización 2D.

**Puede avanzar en paralelo:** usar datos de prueba o una matriz artificial mientras Ariadna prepara el renderizador.

### Deivid — rana 3D, UV y Phong

**Responsabilidad:** mostrar una malla de rana correctamente texturizada e iluminada.

**Archivos principales:** `src/model/AnimalRenderer.js`, `src/model/phong.vert`, `src/model/phong.frag`, `assets/models/` y `docs/ASSET_SOURCES.md`.

**Tareas:**
- Conseguir un modelo OBJ de rana con licencia compatible, o crear/ajustar una malla propia.
- Verificar que el OBJ contiene coordenadas UV (`vt`) y que las caras hacen referencia a ellas.
- Incluir el archivo local y los archivos auxiliares requeridos; no depender de una URL remota en tiempo de ejecución.
- Cargar, normalizar, orientar y escalar la malla.
- Implementar shader Phong explícito que use UV, normales y la textura recibida.
- Verificar normales, orientación de textura, costuras UV y respuesta de los brillos.

**Entregable verificable:** rana de prueba que recibe una textura checkerboard estática, luego una textura dinámica, y muestra iluminación ambiente, difusa y especular claramente diferenciables.

**Alternativa:** si no se consigue un OBJ con UV utilizable, avisar al equipo y construir una rana con esferas/elipsoides, cajas y cilindros (opción permitida por el enunciado). Cada primitiva visible debe recibir la textura; si se construye una malla personalizada, sus UV deben estar definidos y demostrados.

### Ariadna — textura dinámica e interfaz

**Responsabilidad:** convertir la salida matemática en una textura legible y permitir personalizarla.

**Archivos principales:** `src/texture/TextureGenerator.js`, `src/ui/ControlPanel.js`, `src/styles.css`.

**Tareas:**
- Recibir el campo B y convertir cada celda en RGBA.
- Crear y actualizar una `p5.Image` sin recrearla innecesariamente en cada frame.
- Implementar paletas intercambiables (rana/verde, océano/azul, lava, monocromo).
- Crear botones de presets (base, coral, mitosis), reset, randomize y pausa/reanudación.
- Crear sliders de `feed`, `kill` y velocidad (pasos de simulación por frame).
- Emitir cambios mediante callbacks; no modificar directamente el solver ni el renderer.
- Mostrar los valores activos en la interfaz.

**Entregable verificable:** textura actualizada en una vista 2D de prueba y panel funcional conectado a un estado simulado de prueba.

## 6. Trabajo en paralelo y dependencias

| Trabajo | Puede empezar con | Depende de |
|---|---|---|
| Farid: solver | Contrato de este documento | Ninguno |
| Deivid: modelo + shader | Textura checkerboard temporal | Ruta/forma final de la textura para integración |
| Ariadna: textura + UI | Matriz B simulada y callbacks definidos | Solver real para prueba final |
| Angel: app shell | Interfaces de este documento | Los cuatro módulos para integración final |

**Regla de desbloqueo:** cada desarrollador debe crear un pequeño stub/mock para que otro pueda integrar sin esperar el módulo terminado.

## 7. Secuencia de hitos

1. **Hito 0 — contrato y repositorio:** estructura acordada, ramas creadas, proyecto base arranca.
2. **Hito 1 — módulos aislados:** solver, textura/UI y rana/shader funcionan con datos de prueba.
3. **Hito 2 — primera integración:** el campo B real actualiza la textura aplicada a la rana.
4. **Hito 3 — personalización:** los controles modifican los parámetros reales y la apariencia.
5. **Hito 4 — validación y entrega:** pruebas, README, fuentes/licencias, capturas y demo.

## 8. Criterio de finalización

El proyecto solo se considera terminado cuando cumple todos los criterios de aceptación de `docs/TEST_PLAN.md`, obtiene al menos 75/100 en `docs/RUBRIC.md` y no tiene defectos críticos (pantalla vacía, textura estática, malla sin UV o shader sin iluminación especular).
