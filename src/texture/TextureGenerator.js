/**
 * PLACEHOLDER del generador de textura. Responsable: Ariadna.
 *
 * Convierte el campo B del solver en una p5.Image reutilizable. Esta version
 * mantiene el contrato de docs/INTERFACES.md (seccion 3) y ofrece un mapeo
 * minimo B -> escala de grises para que la textura se vea durante Milestone 0.
 *
 * Ariadna debe implementar las paletas reales (frog, ocean, lava, mono) y la
 * conversion definitiva, SIN cambiar la firma publica.
 *
 * Contrato publico:
 *   new TextureGenerator(p, width, height, palette)
 *   tex.setPalette('ocean')
 *   tex.updateFromField(fieldB)   // Float32Array, orden y*width + x
 *   tex.getImage()                // p5.Image
 */
export class TextureGenerator {
  /**
   * @param {object} p Instancia de p5 (modo instancia).
   */
  constructor(p, width, height, palette = 'frog') {
    this.p = p;
    this.width = width;
    this.height = height;
    this.palette = palette;

    // Se crea UNA sola imagen y se reutiliza (no recrear por frame).
    this.image = p.createImage(width, height);
  }

  setPalette(name) {
    this.palette = name;
  }

  /**
   * Actualiza los pixeles de la imagen a partir del campo B.
   * PLACEHOLDER: escala de grises. Ariadna aplica aqui las paletas reales.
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
