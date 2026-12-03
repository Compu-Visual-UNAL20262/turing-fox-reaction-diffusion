import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TextureGenerator } from '../src/texture/TextureGenerator.js';
import { ReactionDiffusion } from '../src/core/ReactionDiffusion.js';

function createMockP5(width, height) {
  return {
    createImage() {
      return {
        width,
        height,
        pixels: new Uint8ClampedArray(width * height * 4),
        loadPixels() {},
        updatePixels() {},
      };
    },
  };
}

describe('TextureGenerator', () => {
  it('creates a distinguishable image from a half-zero, half-one B field', () => {
    const p = createMockP5(4, 2);
    const texture = new TextureGenerator(p, 4, 2, 'frog');
    texture.updateFromField(new Float32Array([
      0, 0, 0, 0,
      1, 1, 1, 1,
    ]));

    const image = texture.getImage();
    const topPixel = Array.from(image.pixels.slice(0, 3));
    const bottomPixel = Array.from(image.pixels.slice(20, 23));

    assert.notDeepEqual(topPixel, bottomPixel);
  });

  it('changes the pixels of the SAME image through updateFromField()', () => {
    const p = createMockP5(2, 2);
    const texture = new TextureGenerator(p, 2, 2, 'mono');
    const image = texture.getImage();

    texture.updateFromField(new Float32Array([0, 0, 0, 0]));
    const firstPixels = Array.from(image.pixels);
    texture.updateFromField(new Float32Array([1, 1, 1, 1]));

    assert.equal(texture.getImage(), image);
    assert.notDeepEqual(Array.from(image.pixels), firstPixels);
  });

  it('colors the same B field differently with all four palettes', () => {
    const p = createMockP5(4, 1);
    const texture = new TextureGenerator(p, 4, 1, 'frog');
    const field = new Float32Array([0, 0.25, 0.75, 1]);
    const colors = {};

    for (const name of ['frog', 'ocean', 'lava', 'mono']) {
      texture.setPalette(name);
      texture.updateFromField(field);
      colors[name] = Array.from(texture.getImage().pixels);
    }

    assert.equal(new Set(Object.values(colors).map((pixels) => pixels.join(','))).size, 4);
  });

  it('does not alter solver fields or parameters when palette changes', () => {
    const solver = new ReactionDiffusion(8, 8);
    const texture = new TextureGenerator(createMockP5(8, 8), 8, 8, 'frog');
    const initialParams = { ...solver.params };
    const initialB = Array.from(solver.getB());

    for (const name of ['ocean', 'lava', 'mono', 'frog']) {
      texture.setPalette(name);
      texture.updateFromField(solver.getB());
    }

    assert.deepEqual(solver.params, initialParams);
    assert.deepEqual(Array.from(solver.getB()), initialB);
  });

  it('validates input length and fallback palette', () => {
    const texture = new TextureGenerator(createMockP5(2, 2), 2, 2, 'unknown');
    const image = texture.getImage();
    const before = Array.from(image.pixels);

    texture.updateFromField(new Float32Array([0, 1]));
    assert.deepEqual(Array.from(image.pixels), before);
    assert.equal(texture.palette, 'frog');
  });
});
