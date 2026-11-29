# Rúbrica de evaluación — 100 puntos

La misma rúbrica se usa para revisar módulos individuales y el producto integrado. Cada fila tiene un responsable principal, pero el puntaje de integración es compartido. Los resultados deben demostrarse en ejecución, código o evidencia de prueba, no solo describirse.

| Criterio | Responsable principal | Puntos | Evidencia para obtener el puntaje completo |
|---|---|---:|---|
| Solver Gray–Scott | Farid | 20 | Ecuaciones A/B correctas (8); laplaciano 3×3 (4); buffers separados, fronteras y estabilidad numérica (4); reset/semillas/presets y prueba (4). |
| Textura dinámica y paletas | Ariadna | 15 | Campo B convertido a imagen actualizable (7); paletas no alteran química (3); actualización continua sin recrear imagen por frame (3); prueba visual 2D (2). |
| Rana 3D y UV | Deivid | 15 | Modelo visible y local (4); UV reales y verificadas (6); escala/orientación/normales adecuadas (3); fuente y licencia registradas (2). |
| Iluminación Phong | Deivid | 15 | Ambiente, difuso y especular implementados en shader (8); normales y vectores correctos (3); brillo/`shininess` ajustables y visibles (2); textura sigue legible (2). |
| Controles de personalización | Ariadna | 10 | Presets, paletas, reset y randomize (4); sliders `feed`, `kill`, velocidad (4); UI refleja el estado real (2). |
| Integración y ejecución | Angel | 15 | App arranca siguiendo README (4); los cuatro módulos están conectados por contratos (5); errores de carga/estado controlados (2); rendimiento y ausencia de errores críticos comprobados (4). |
| Documentación y demostración | Angel, con aportes de todos | 10 | Instalación y uso (3); arquitectura/contratos (2); fuentes/licencias de assets (2); capturas o video y checklist de pruebas (3). |
| **TOTAL** |  | **100** |  |

## Escala de calidad por criterio

- **Excelente (90–100% de los puntos de la fila):** completo, correcto, probado y sin defectos importantes.
- **Bueno (75–89%):** funciona y cumple el objetivo, con detalles menores pendientes.
- **Parcial (50–74%):** hay una versión funcional, pero falta una parte importante o la evidencia es insuficiente.
- **Insuficiente (0–49%):** ausente, no funciona o no corresponde al requisito.

## Interpretación de la nota

- **90–100:** entrega sólida; todos los requisitos esenciales se ven y se pueden demostrar.
- **75–89:** entrega aceptable; puede tener limitaciones menores de presentación o rendimiento.
- **60–74:** entrega incompleta; necesita correcciones antes de presentarse.
- **0–59:** no cumple la mayoría de los requisitos.

## Fallos críticos que limitan la evaluación

Aunque el total numérico sea alto, no se puede considerar aprobada la entrega si ocurre cualquiera de estos casos:
1. El patrón de piel es una imagen estática y no procede del solver.
2. La rana no muestra la textura o el OBJ no tiene UV utilizables (si se eligió la ruta OBJ).
3. No hay iluminación especular identificable; una textura coloreada sin Phong no satisface el requisito.
4. Los controles son decorativos y no cambian la simulación o su apariencia.
5. El proyecto no arranca con las instrucciones del README.

## Comparación individual equilibrada

| Desarrollador | Puntaje directamente asociado | Qué debe mostrar en su revisión |
|---|---:|---|
| Angel | 25 | App arranca, conecta módulos, maneja estado/errores y aporta documentación/demo. |
| Farid | 20 | Solver correcto, estable, parametrizable y probado independientemente. |
| Deivid | 30 | Rana UV correcta y shader Phong verificable; probar primero con checkerboard. |
| Ariadna | 25 | Textura derivada de B, paletas y controles conectados al estado. |

El puntaje individual orienta la revisión del aporte; la nota final se calcula con los criterios de la primera tabla y no reemplaza la evaluación del resultado integrado.
