/**
 * Entry point. Owner: Angel.
 *
 * Deliberately minimal: creates the p5 instance (instance mode) and delegates
 * all work to App. It must not accumulate project logic.
 *
 * p5 instance mode is used (instead of global setup/draw functions) because the
 * project uses ES modules with Vite; this is the recommended way to integrate
 * p5 without polluting the global scope. Decision recorded in
 * docs/ARCHITECTURE.md.
 */

import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import p5 from 'p5';
import { App } from './app.js';

const sketch = (p) => {
  let app;

  p.preload = () => {
    app = new App(p);
    app.preload();
  };

  p.setup = () => {
    app.setup();
  };

  p.draw = () => {
    app.update();
    app.render();
  };

  p.windowResized = () => {
    app.onResize();
  };

  p.keyPressed = (event) => {
    app.handleKey(p.key, event);
  };
};

// Mount the sketch inside the #app container.
new p5(sketch, document.querySelector('#app'));
