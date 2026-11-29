/**
 * PLACEHOLDER del solver Gray-Scott. Responsable: Farid.
 *
 * Esta clase existe para que la App y los demas modulos puedan integrarse YA,
 * respetando el contrato de docs/INTERFACES.md (seccion 2). NO implementa la
 * quimica real: produce un campo B animado y sencillo para verificar el flujo
 * de datos completo (solver -> textura -> rana).
 *
 * Farid debe reemplazar el cuerpo de los metodos por la implementacion real
 * (ecuaciones Gray-Scott, laplaciano 3x3, buffers anterior/siguiente), SIN
 * cambiar la firma publica. Si necesita cambiar la interfaz, primero se
 * actualiza docs/INTERFACES.md.
 *
 * Contrato publico que debe mantenerse:
 *   new ReactionDiffusion(width, height, initialParams)
 *   rd.step(iterations = 1)
 *   rd.setParameters({ DA, DB, feed, kill, dt })
 *   rd.reset({ seedMode: 'default' })
 *   rd.randomize(seed)             // seed opcional
 *   rd.getB()                      // Float32Array de longitud width*height
 */
export class ReactionDiffusion {
  constructor(width, height, initialParams = {}) {
    this.width = width;
    this.height = height;
    this.params = {
      DA: 1.0,
      DB: 0.5,
      feed: 0.055,
      kill: 0.062,
      dt: 1.0,
      ...initialParams,
    };

    // Campo B expuesto por getB(). Orden: y * width + x.
    this.B = new Float32Array(width * height);

    // Estado interno del placeholder (no forma parte del contrato).
    this._time = 0;

    this.reset({ seedMode: 'default' });
  }

  /**
   * Avanza la simulacion. PLACEHOLDER: anima un patron concentrico simple en
   * lugar de resolver Gray-Scott. Mantiene valores finitos en [0, 1].
   */
  step(iterations = 1) {
    this._time += iterations * this.params.dt * 0.02;
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (x - cx) / w;
        const dy = (y - cy) / h;
        const r = Math.sqrt(dx * dx + dy * dy);
        const v = 0.5 + 0.5 * Math.sin(r * 40 - this._time * 4);
        this.B[y * w + x] = v;
      }
    }
  }

  /** Actualiza parametros de la quimica. El solver real debe validarlos. */
  setParameters(params = {}) {
    Object.assign(this.params, params);
  }

  /** Reinicia el campo al estado inicial. PLACEHOLDER: pone B a 0. */
  reset(options = {}) {
    void options;
    this.B.fill(0);
    this._time = 0;
  }

  /** Reinicio aleatorio reproducible. PLACEHOLDER: no hace nada util aun. */
  randomize(seed) {
    void seed;
    this.reset();
  }

  /** Devuelve el campo B. El consumidor NO debe modificar este array. */
  getB() {
    return this.B;
  }
}
