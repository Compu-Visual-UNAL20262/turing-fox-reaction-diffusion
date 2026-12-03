/**
 * Dynamic texture generator. Owner: Ariadna.
 *
 * Converts the Gray-Scott B field (Float32Array, order y*width + x) into a
 * single reusable p5.Image. The palette only maps a B value in [0, 1] to an
 * RGB color; it never changes the field or the solver parameters.
 *
 * Public contract (docs/INTERFACES.md, section 3):
 *   new TextureGenerator(p, width, height, palette)
 *   textureGen.setPalette(name)
 *   textureGen.updateFromField(fieldB)
 *   const image = textureGen.getImage(); // p5.Image (same instance reused)
 */

/**
 * Palette color stops (module-level constants, allocated once). Each palette is
 * four RGB stops from background to highlight. Names match PALETTES in
 * src/config.js (frog=green, ocean=blue, lava=purple/magenta-orange, mono).
 */
const PALETTE_STOPS = {
  frog: [
    [18, 24, 20], // background
    [35, 95, 55], // figure
    [74, 190, 92], // shine
    [210, 245, 160],
  ],
  ocean: [
    [8, 14, 38],
    [18, 64, 130],
    [24, 145, 190],
    [180, 235, 245],
  ],
  lava: [
    [20, 8, 35],
    [115, 20, 150],
    [235, 70, 120],
    [255, 190, 70],
  ],
  mono: [
    [12, 12, 12],
    [92, 92, 92],
    [180, 180, 180],
    [248, 248, 248],
  ],
};

const DEFAULT_PALETTE = 'frog';
const LUT_SIZE = 256; // one RGB entry per quantized B level.

/**
 * Precomputes a flat Uint8Array lookup table (LUT_SIZE * 3) for a palette so
 * updateFromField() only reads from it (zero heap allocations per pixel/frame).
 */
function buildLut(stops) {
  const lut = new Uint8Array(LUT_SIZE * 3);
  const segments = stops.length - 1;
  for (let i = 0; i < LUT_SIZE; i++) {
    const value = i / (LUT_SIZE - 1);
    const scaled = value * segments;
    let lowIndex = Math.floor(scaled);
    if (lowIndex >= segments) lowIndex = segments - 1;
    const highIndex = lowIndex + 1;
    const mix = scaled - lowIndex;
    const low = stops[lowIndex];
    const high = stops[highIndex];
    const o = i * 3;
    lut[o] = Math.round(low[0] + (high[0] - low[0]) * mix);
    lut[o + 1] = Math.round(low[1] + (high[1] - low[1]) * mix);
    lut[o + 2] = Math.round(low[2] + (high[2] - low[2]) * mix);
  }
  return lut;
}

/** Precomputed LUT per palette (built once at module load). */
const PALETTE_LUTS = Object.fromEntries(
  Object.entries(PALETTE_STOPS).map(([name, stops]) => [name, buildLut(stops)]),
);

export class TextureGenerator {
  /**
   * @param {object} p p5 instance (instance mode).
   */
  constructor(p, width, height, palette = DEFAULT_PALETTE) {
    this.p = p;
    this.width = width;
    this.height = height;
    this.palette = this._validPaletteName(palette);
    this.lut = PALETTE_LUTS[this.palette];

    // A single image is created and reused (do not recreate per frame).
    this.image = p.createImage(width, height);
  }

  setPalette(name) {
    this.palette = this._validPaletteName(name);
    this.lut = PALETTE_LUTS[this.palette];
  }

  /**
   * Writes the B field into the reused image using the active palette LUT.
   * Performs no per-pixel heap allocations.
   */
  updateFromField(fieldB) {
    if (!fieldB || fieldB.length !== this.width * this.height) return;

    const img = this.image;
    const lut = this.lut;
    img.loadPixels();
    const pixels = img.pixels;
    for (let i = 0; i < fieldB.length; i++) {
      const raw = fieldB[i];
      // Clamp to [0, 1]; non-finite values map to 0.
      const v = Number.isFinite(raw) ? (raw < 0 ? 0 : raw > 1 ? 1 : raw) : 0;
      const lutIndex = ((v * (LUT_SIZE - 1) + 0.5) | 0) * 3;
      const p = i * 4;
      pixels[p] = lut[lutIndex];
      pixels[p + 1] = lut[lutIndex + 1];
      pixels[p + 2] = lut[lutIndex + 2];
      pixels[p + 3] = 255;
    }
    img.updatePixels();
  }

  getImage() {
    return this.image;
  }

  _validPaletteName(name) {
    return PALETTE_STOPS[name] ? name : DEFAULT_PALETTE;
  }
}
