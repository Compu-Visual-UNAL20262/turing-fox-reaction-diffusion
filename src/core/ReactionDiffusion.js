/**
 * PLACEHOLDER of the Gray-Scott solver. Owner: Farid.
 *
 * This class exists so that App and the other modules can integrate NOW,
 * honoring the contract in docs/INTERFACES.md (section 2). It does NOT
 * implement the real chemistry: it produces a simple animated B field to
 * verify the full data flow (solver -> texture -> fox).
 *
 * Farid must replace the method bodies with the real implementation
 * (Gray-Scott equations, 3x3 Laplacian, previous/next buffers) WITHOUT
 * changing the public signature. If the interface needs to change, update
 * docs/INTERFACES.md first.
 *
 * Public contract that must be kept:
 *   new ReactionDiffusion(width, height, initialParams)
 *   rd.step(iterations = 1)
 *   rd.setParameters({ DA, DB, feed, kill, dt })
 *   rd.reset({ seedMode: 'default' })
 *   rd.randomize(seed)             // seed optional
 *   rd.getB()                      // Float32Array of length width*height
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

    // B field exposed by getB(). Order: y * width + x.
    this.B = new Float32Array(width * height);

    // Internal placeholder state (not part of the contract).
    this._time = 0;

    this.reset({ seedMode: 'default' });
  }

  /**
   * Advances the simulation. PLACEHOLDER: animates a simple concentric pattern
   * instead of solving Gray-Scott. Keeps finite values in [0, 1].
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

  /** Updates the chemistry parameters. The real solver must validate them. */
  setParameters(params = {}) {
    Object.assign(this.params, params);
  }

  /** Resets the field to the initial state. PLACEHOLDER: sets B to 0. */
  reset(options = {}) {
    void options;
    this.B.fill(0);
    this._time = 0;
  }

  /** Reproducible random reset. PLACEHOLDER: does nothing useful yet. */
  randomize(seed) {
    void seed;
    this.reset();
  }

  /** Returns the B field. The consumer must NOT modify this array. */
  getB() {
    return this.B;
  }
}
