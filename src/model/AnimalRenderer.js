/**
 * 3D fox renderer. Owner: Nicolas.
 *
 * Draws the textured and lit 3D fox using a local OBJ (with verified UVs) and
 * an explicit Phong shader (ambient + diffuse + specular). The dynamic texture
 * from the Gray-Scott field (Ariadna) is the base color; the lighting modulates
 * it without covering the pattern.
 *
 * Public contract (docs/INTERFACES.md, section 4):
 *   new AnimalRenderer(p, foxModel, phongShader)
 *   animal.setTexture(image)
 *   animal.setLighting({ ... })
 *   animal.draw()
 */

import { DEFAULT_LIGHTING, DEFAULT_TRANSFORM } from '../config.js';

export class AnimalRenderer {
  /**
   * @param {object} p               p5 instance.
   * @param {object|null} foxModel   p5.Geometry of the OBJ (or null fallback).
   * @param {object|null} phongShader p5.Shader Phong (or null fallback).
   * @param {object} [transform]     Optional model transform overrides.
   */
  constructor(p, foxModel = null, phongShader = null, transform = DEFAULT_TRANSFORM) {
    this.p = p;
    this.model = foxModel;
    this.shader = phongShader;
    this.texture = null;
    this.lighting = null;
    this.transform = { ...DEFAULT_TRANSFORM, ...(transform || {}) };
  }

  /** Sets the base-color texture. */
  setTexture(image) {
    this.texture = image;
  }

  /** Sets the Phong lighting parameters. */
  setLighting(config) {
    this.lighting = config;
  }

  /**
   * Pushes the lighting/texture uniforms into the active Phong shader.
   * p5 fills matrix/attribute uniforms (uModelViewMatrix, uNormalMatrix,
   * aPosition, aNormal, aTexCoord) automatically when model() is drawn.
   */
  _applyShaderUniforms() {
    const s = this.shader;
    if (!s) return;

    const L = this.lighting ? { ...DEFAULT_LIGHTING, ...this.lighting } : DEFAULT_LIGHTING;

    if (L.lightDirection) s.setUniform('uLightDirection', L.lightDirection);
    if (L.ambientColor) s.setUniform('uPhongAmbientColor', L.ambientColor);
    if (L.lightColor) s.setUniform('uLightColor', L.lightColor);
    if (L.specularColor) s.setUniform('uSpecularColor', L.specularColor);
    if (typeof L.shininess === 'number') s.setUniform('uPhongShininess', L.shininess);
    if (typeof L.specularStrength === 'number') {
      s.setUniform('uSpecularStrength', L.specularStrength);
    }
  }

  /** Centers, scales, and orients the OBJ for the p5 WEBGL coordinate space. */
  _applyModelTransform(p) {
    const t = this.transform;
    if (typeof t.scale === 'number') p.scale(t.scale);
    if (t.rotX) p.rotateX(t.rotX);
    if (t.rotY) p.rotateY(t.rotY);
    if (t.rotZ) p.rotateZ(t.rotZ);
    if (t.centerY) p.translate(0, -t.centerY, 0);
  }

  /**
   * Draws the fox with the Phong shader and dynamic texture, or falls back
   * safely when the model/shader is unavailable.
   */
  draw() {
    const p = this.p;
    const hasModel = Boolean(
      this.model && (!Array.isArray(this.model.vertices) || this.model.vertices.length > 0),
    );

    if (this.shader && hasModel) {
      if (typeof p.textureMode === 'function') p.textureMode(p.NORMAL);

      p.shader(this.shader);
      this._applyShaderUniforms();
      if (this.texture) {
        this.shader.setUniform('uTexture', this.texture);
      }

      p.push();
      this._applyModelTransform(p);
      p.noStroke();
      p.model(this.model);
      p.pop();

      p.resetShader();
      this._drawContactShadow(p);
      return;
    }

    // Safe fallback if the OBJ or custom shader has not loaded / failed to load.
    p.ambientLight(45);
    if (this.lighting && this.lighting.lightDirection) {
      const [lx, ly, lz] = this.lighting.lightDirection;
      p.directionalLight(255, 255, 255, lx, ly, lz);
    } else {
      p.directionalLight(255, 255, 255, 0.4, -0.7, -0.5);
    }

    p.push();
    if (this.texture) {
      p.texture(this.texture);
      p.noStroke();
    } else {
      p.normalMaterial();
    }

    if (hasModel) {
      this._applyModelTransform(p);
      p.model(this.model);
    } else {
      p.sphere(150);
    }
    p.pop();
    if (hasModel) {
      this._drawContactShadow(p);
    }
  }

  /** Draws a soft elliptical contact shadow aligned with the fox's ground footprint. */
  _drawContactShadow(p) {
    if (typeof p.fill !== 'function' || typeof p.ellipse !== 'function') return;

    p.push();
    if (typeof p.noLights === 'function') p.noLights();
    p.noStroke();
    // Reuse the model transform so the shadow matches the fox's exact heading & scale.
    this._applyModelTransform(p);
    // Fox.obj paws sit at y = 0 (+Y is up in model space), so -0.04 places the
    // shadow just beneath the paws on the XZ floor plane.
    p.translate(0, -0.04, 0);
    p.rotateX(Math.PI / 2);

    const layers = [
      [2.3, 6.9, 14],
      [1.9, 5.9, 18],
      [1.55, 4.9, 22],
      [1.2, 3.9, 26],
    ];
    for (const [w, h, alpha] of layers) {
      p.fill(4, 6, 10, alpha);
      p.ellipse(0, 0, w, h);
      // Step slightly upward toward the paws along local -Z to avoid Z-fighting.
      p.translate(0, 0, -0.004);
    }
    p.pop();
  }
}
