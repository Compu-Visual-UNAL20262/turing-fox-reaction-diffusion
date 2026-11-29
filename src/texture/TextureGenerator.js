/**
 * PLACEHOLDER of the texture generator. Owner: Ariadna.
 *
 * Converts the solver's B field into a reusable p5.Image. This version keeps
 * the contract in docs/INTERFACES.md (section 3) and offers a minimal
 * B -> grayscale mapping so the texture is visible during Milestone 0.
 *
 * Ariadna must implement the real palettes (frog, ocean, lava, mono) and the
 * final conversion, WITHOUT changing the public signature.
 *
 * Public contract:
 *   new TextureGenerator(p, width, height, palette)
 *   tex.setPalette('ocean')
 *   tex.updateFromField(fieldB)   // Float32Array, order y*width + x
 *   tex.getImage()                // p5.Image
 */
export class TextureGenerator {
  /**
   * @param {object} p p5 instance (instance mode).
   */
  constructor(p, width, height, palette = 'frog') {
    this.p = p;
    this.width = width;
    this.height = height;
    this.palette = palette;

    // A single image is created and reused (do not recreate per frame).
    this.image = p.createImage(width, height);
  }

  setPalette(name) {
    this.palette = name;
  }

  /**
   * Updates the image pixels from the B field.
   * PLACEHOLDER: grayscale. Ariadna applies the real palettes here.
   */
  updateFromField(fieldB) {
    if (!fieldB || fieldB.length !== this.width * this.height) return;

    const img = this.image;
    img.loadPixels();
    for (let i = 0; i < fieldB.length; i++) {
      const v = Math.max(0, Math.min(1, fieldB[i]));
      const c = Math.round(v * 255);
      const p = i * 4;
      img.pixels[p] = c;
      img.pixels[p + 1] = c;
      img.pixels[p + 2] = c;
      img.pixels[p + 3] = 255;
    }
    img.updatePixels();
  }

  getImage() {
    return this.image;
  }
}
