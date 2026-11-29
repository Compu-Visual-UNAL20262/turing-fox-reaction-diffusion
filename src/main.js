/**
 * Punto de entrada. Responsable: Angel.
 *
 * Deliberadamente minimo: crea la instancia de p5 (modo instancia) y delega
 * todo el trabajo a App. No debe acumular logica del proyecto.
 *
 * Se usa el modo instancia de p5 (en vez de funciones globales setup/draw)
 * porque el proyecto usa modulos ES con Vite; es la forma recomendada de
 * integrar p5 sin contaminar el ambito global. Decision registrada en
 * docs/ARCHITECTURE.md.
 */

import p5 from 'p5';
import { App } from './app.js';

const sketch = (p) => {
  let app;

  p.setup = () => {
    app = new App(p);
    app.setup();
  };

  p.draw = () => {
    app.update();
    app.render();
  };

  p.windowResized = () => {
    app.onResize();
  };
};

// Monta el sketch dentro del contenedor #app.
new p5(sketch, document.querySelector('#app'));
