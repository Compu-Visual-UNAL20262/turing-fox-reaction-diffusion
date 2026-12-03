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

import { PALETTE_STOPS } from '../config.js';

const DEFAULT_PALETTE = 'fox';
const LUT_SIZE = 256; // one RGB entry per quantized B level.
// Gray-Scott B peaks around ~0.40-0.45; normalizing to this ceiling lets the
// reaction-diffusion patterns traverse the full 4-stop palette range.
const B_DISPLAY_MAX = 0.45;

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
      // Normalize B against B_DISPLAY_MAX and clamp to [0, 1]; non-finite values map to 0.
      const scaled = Number.isFinite(raw) ? raw / B_DISPLAY_MAX : 0;
      const v = scaled < 0 ? 0 : scaled > 1 ? 1 : scaled;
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
