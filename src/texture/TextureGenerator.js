export class TextureGenerator {
  /**
   * @param {object} p p5 instance (instance mode).
   */
  constructor(p, width, height, palette = 'frog') {
    this.p = p;
    this.width = width;
    this.height = height;
    this.palette = this._validPaletteName(palette);

    // A single image is created and reused (do not recreate per frame).
    this.image = p.createImage(width, height);
  }

  setPalette(name) {
    this.palette = this._validPaletteName(name);
  }

  updateFromField(fieldB) {
    if (!fieldB || fieldB.length !== this.width * this.height) return;

    const img = this.image;
    const palette = this._getPaletteStops(this.palette);
    img.loadPixels();
    for (let i = 0; i < fieldB.length; i++) {
      const raw = fieldB[i];
      const v = Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0;
      const c = this._samplePalette(palette, v);
      const p = i * 4;
      img.pixels[p] = c[0];
      img.pixels[p + 1] = c[1];
      img.pixels[p + 2] = c[2];
      img.pixels[p + 3] = 255;
    }
    img.updatePixels();
  }

  getImage() {
    return this.image;
  }

  _validPaletteName(name) {
    return ['frog', 'ocean', 'lava', 'mono'].includes(name) ? name : 'frog';
  }

  _getPaletteStops(name) {
    const palettes = {
      frog: [
        [18, 24, 20], //background
        [35, 95, 55], //figure
        [74, 190, 92], //shine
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
    return palettes[name];
  }

  _samplePalette(stops, value) {
    const scaled = value * (stops.length - 1);
    const lowIndex = Math.floor(scaled);
    const highIndex = Math.min(stops.length - 1, lowIndex + 1);
    const mix = scaled - lowIndex;
    const low = stops[lowIndex];
    const high = stops[highIndex];

    return low.map((channel, index) =>
      Math.round(channel + (high[index] - channel) * mix)
    );
  }
}
