# Pruebas de integración

Checklist que Angel ejecuta después de cada merge y antes de la entrega.
Complementa `docs/TEST_PLAN.md` (que tiene las pruebas por módulo).

## Test 1 — Application

```bash
npm install
npm run dev
```

- [ ] La aplicación inicia sin errores.
- [ ] El canvas WEBGL aparece a pantalla completa.
- [ ] La consola del navegador no muestra errores.

## Test 2 — Reaction-Diffusion

- [ ] El campo B cambia con el tiempo sin interacción del usuario.
- [ ] No aparecen `NaN` ni `Infinity` (patrón estable, no se "quema" ni desaparece).

## Test 3 — Texture

- [ ] Los valores de B producen cambios visibles en la textura.
- [ ] Cambiar la paleta cambia los colores, no la química.

## Test 4 — UV

- [ ] La textura sigue correctamente la superficie de la rana.
- [ ] Un checkerboard de prueba demuestra el mapeo (sin estiramientos ni inversión inesperada).

## Test 5 — Phong

- [ ] Se distingue iluminación ambiente.
- [ ] Se distingue iluminación difusa.
- [ ] Se distingue reflejo especular.
- [ ] Variar `shininess` cambia el tamaño del brillo.
- [ ] La textura sigue siendo legible con la iluminación activada.

## Test 6 — UI

Cada control produce un efecto observable:

- [ ] Feed
- [ ] Kill
- [ ] Speed (cambia pasos por frame, no `dt`)
- [ ] Palette
- [ ] Preset (default / coral / mitosis dan patrones distintos)
- [ ] Pause / Resume
- [ ] Reset
- [ ] Randomize

## Test 7 — Full Pipeline

```text
Simulation → Texture → UV → Shader → Render
```

- [ ] El pipeline completo corre sin errores.
- [ ] La cámara (`orbitControl`) permite inspeccionar el modelo.
- [ ] Rendimiento ≥ 24 FPS durante 30 s en la máquina de prueba (registrar resolución y pasos/frame).

## Test 8 — Build

```bash
npm run build
```

- [ ] `npm run build` termina sin errores.
- [ ] No hay referencias a assets rotas.

## Registro de la corrida

```text
Fecha:
Commit / PR:
Resolución usada:        ___ × ___
stepsPerFrame:           ___
FPS medido (30 s):       ___
Errores de consola:      ninguno / ...
Notas:
```
