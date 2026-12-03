import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TextureGenerator } from '../src/texture/TextureGenerator.js';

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
  it('updates a reusable image from a row-major B field', () => {
    const p = createMockP5(2, 2);
    const texture = new TextureGenerator(p, 2, 2, 'frog');
    const image = texture.getImage();

    texture.updateFromField(new Float32Array([0, 0.5, 0.5, 1]));

    assert.equal(texture.getImage(), image);
    assert.equal(image.pixels[0 + 3], 255);
    assert.notDeepEqual(
      Array.from(image.pixels.slice(0, 4)),
      Array.from(image.pixels.slice(12, 16))
    );
  });

  it('uses distinct colors for all palettes', () => {
    const p = createMockP5(1, 1);
    const texture = new TextureGenerator(p, 1, 1, 'frog');
    const field = new Float32Array([0.75]);
    const colors = {};

    for (const name of ['frog', 'ocean', 'lava', 'mono']) {
      texture.setPalette(name);
      texture.updateFromField(field);
      colors[name] = Array.from(texture.getImage().pixels.slice(0, 3));
    }

    assert.equal(new Set(Object.values(colors).map((color) => color.join(','))).size, 4);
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
