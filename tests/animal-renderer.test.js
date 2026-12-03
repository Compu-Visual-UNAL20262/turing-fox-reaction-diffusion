import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { AnimalRenderer } from '../src/model/AnimalRenderer.js';
import { DEFAULT_LIGHTING, DEFAULT_TRANSFORM } from '../src/config.js';

function createMockP5() {
  const calls = [];
  return {
    calls,
    NORMAL: 'normal',
    textureMode(mode) { calls.push(['textureMode', mode]); },
    shader(s) { calls.push(['shader', s]); },
    resetShader() { calls.push(['resetShader']); },
    push() { calls.push(['push']); },
    pop() { calls.push(['pop']); },
    scale(v) { calls.push(['scale', v]); },
    rotateX(v) { calls.push(['rotateX', v]); },
    rotateY(v) { calls.push(['rotateY', v]); },
    rotateZ(v) { calls.push(['rotateZ', v]); },
    translate(x, y, z) { calls.push(['translate', x, y, z]); },
    noStroke() { calls.push(['noStroke']); },
    model(m) { calls.push(['model', m]); },
    ambientLight(v) { calls.push(['ambientLight', v]); },
    directionalLight(...args) { calls.push(['directionalLight', ...args]); },
    texture(img) { calls.push(['texture', img]); },
    normalMaterial() { calls.push(['normalMaterial']); },
    sphere(r) { calls.push(['sphere', r]); },
  };
}

function createMockShader() {
  const uniforms = {};
  return {
    uniforms,
    setUniform(name, value) {
      uniforms[name] = value;
    },
  };
}

describe('AnimalRenderer & Fox/Phong assets', () => {
  it('stores local Fox.obj with UV coordinates (vt), normals (vn), and v/vt/vn faces', () => {
    const objPath = path.resolve('public/assets/models/Fox.obj');
    assert.ok(fs.existsSync(objPath), 'public/assets/models/Fox.obj must exist');

    const objText = fs.readFileSync(objPath, 'utf8');
    const lines = objText.split(/\r?\n/);
    const vtCount = lines.filter((line) => line.startsWith('vt ')).length;
    const vnCount = lines.filter((line) => line.startsWith('vn ')).length;
    const uvFaces = lines.filter((line) => /^f\s+\d+\/\d+\/\d+/.test(line)).length;

    assert.ok(vtCount > 0, 'Fox.obj must contain vt UV coordinates');
    assert.ok(vnCount > 0, 'Fox.obj must contain vn normals');
    assert.ok(uvFaces > 0, 'Fox.obj faces must reference UV indices');
  });

  it('includes explicit ambient, diffuse, and specular terms in Phong shaders', () => {
    const vertPath = path.resolve('public/assets/shaders/phong.vert');
    const fragPath = path.resolve('public/assets/shaders/phong.frag');
    assert.ok(fs.existsSync(vertPath), 'phong.vert must exist in public/assets/shaders');
    assert.ok(fs.existsSync(fragPath), 'phong.frag must exist in public/assets/shaders');

    const vertSrc = fs.readFileSync(vertPath, 'utf8');
    const fragSrc = fs.readFileSync(fragPath, 'utf8');

    assert.match(vertSrc, /uNormalMatrix/);
    assert.match(vertSrc, /aTexCoord/);
    assert.match(fragSrc, /uPhongAmbientColor/);
    assert.match(fragSrc, /uPhongShininess/);
    assert.match(fragSrc, /uSpecularStrength/);
    assert.match(fragSrc, /ambient\s*\+\s*diffuse\s*\+\s*specular/);
    assert.match(fragSrc, /diff\s*>\s*0\.0/);
    assert.match(fragSrc, /fresnel/);
    assert.match(fragSrc, /hemiFill/);
  });

  it('pushes lighting uniforms, texture, and transform when drawing the fox', () => {
    const p = createMockP5();
    const shader = createMockShader();
    const model = { vertices: [{ x: 0, y: 1, z: 0 }] };
    const tex = { width: 8, height: 8 };

    const renderer = new AnimalRenderer(p, model, shader);
    renderer.setTexture(tex);
    renderer.setLighting({ ...DEFAULT_LIGHTING, shininess: 64, specularStrength: 0.75 });
    renderer.draw();

    assert.deepEqual(shader.uniforms.uLightDirection, DEFAULT_LIGHTING.lightDirection);
    assert.deepEqual(shader.uniforms.uPhongAmbientColor, DEFAULT_LIGHTING.ambientColor);
    assert.deepEqual(shader.uniforms.uLightColor, DEFAULT_LIGHTING.lightColor);
    assert.deepEqual(shader.uniforms.uSpecularColor, DEFAULT_LIGHTING.specularColor);
    assert.equal(shader.uniforms.uPhongShininess, 64);
    assert.equal(shader.uniforms.uSpecularStrength, 0.75);
    assert.equal(shader.uniforms.uTexture, tex);

    const callNames = p.calls.map(([name]) => name);
    assert.ok(callNames.includes('shader'));
    assert.ok(callNames.includes('model'));
    assert.ok(callNames.includes('resetShader'));
    assert.deepEqual(
      p.calls.find(([name]) => name === 'scale'),
      ['scale', DEFAULT_TRANSFORM.scale],
    );
  });

  it('resets shader even if texture is null and falls back safely when model/shader/lighting are missing', () => {
    const p1 = createMockP5();
    const shader1 = createMockShader();
    const model1 = { vertices: [{ x: 0, y: 0, z: 0 }] };

    // No setLighting() and no setTexture()
    const renderer1 = new AnimalRenderer(p1, model1, shader1);
    renderer1.draw();
    assert.equal(shader1.uniforms.uPhongShininess, DEFAULT_LIGHTING.shininess);
    assert.ok(p1.calls.some(([name]) => name === 'resetShader'));

    // Null model & shader (or empty unloaded geometry) falls back without crashing
    const p2 = createMockP5();
    const renderer2 = new AnimalRenderer(p2, { vertices: [] }, null);
    renderer2.draw();
    assert.ok(p2.calls.some(([name]) => name === 'sphere'));
  });

  it('aligns the contact shadow with the fox model transform', () => {
    const p = createMockP5();
    p.noLights = () => p.calls.push(['noLights']);
    p.fill = (...args) => p.calls.push(['fill', ...args]);
    p.ellipse = (...args) => p.calls.push(['ellipse', ...args]);

    const shader = createMockShader();
    const model = { vertices: [{ x: 0, y: 1, z: 0 }] };
    const renderer = new AnimalRenderer(p, model, shader);
    renderer.draw();

    const resetIdx = p.calls.findIndex(([name]) => name === 'resetShader');
    const shadowCalls = p.calls.slice(resetIdx + 1);
    assert.ok(
      shadowCalls.some(([n, v]) => n === 'rotateX' && v === DEFAULT_TRANSFORM.rotX),
      'shadow must include model rotX before rotY so heading matches the fox',
    );
    assert.ok(
      shadowCalls.some(([n, v]) => n === 'rotateY' && v === DEFAULT_TRANSFORM.rotY),
    );
    assert.equal(shadowCalls.filter(([n]) => n === 'ellipse').length, 4);
  });
});
