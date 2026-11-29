# Smoke test manual — Milestone 0

Prueba rapida para confirmar que la base del proyecto arranca. No cubre los
modulos definitivos (solver, textura, rana, Phong); eso llega en hitos
posteriores (ver docs/TEST_PLAN.md).

## Pasos

1. `npm install`
2. `npm run dev`
3. Abrir la URL que imprime Vite (por defecto http://localhost:5173).

## Resultado esperado

- [ ] Se abre un canvas WEBGL a pantalla completa, fondo oscuro.
- [ ] Se ve una esfera 3D provisional, texturizada con un patron animado en
      escala de grises (placeholder del campo B).
- [ ] La esfera se puede orbitar con el raton (`orbitControl`).
- [ ] Arriba a la izquierda se ve el panel con feed/kill/speed/palette/estado.
- [ ] El boton "Pausar / Reanudar" detiene y reanuda la animacion del patron.
- [ ] La consola del navegador no muestra errores.
- [ ] `npm run build` termina sin errores.

## Notas

El patron NO es Gray-Scott real todavia: es un placeholder para verificar el
flujo solver -> textura -> renderer. Lo reemplaza Farid en su rama.
