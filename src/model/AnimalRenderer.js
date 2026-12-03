/**
 * 3D fox renderer.
 * Draws the textured and lit 3D fox using a local OBJ (with verified UVs) and
 * an explicit Phong shader (ambient + diffuse + specular). The dynamic texture
 * from the Gray-Scott field (Ariadna) is the base color; the lighting modulates
 * it without covering the pattern.
 */

import { DEFAULT_TRANSFORM } from "../config";

export class AnimalRenderer {
  /**
   * @param {object} p              p5 instance.
   * @param {object|null} foxModel  p5.Geometry of the OBJ.
   * @param {object|null} phongShader p5.Shader (Phong).
   */
  constructor(p, foxModel = null, phongShader = null) {
    this.p = p;
    this.model = foxModel;
    this.shader = phongShader;
    this.texture = null;
    this.lighting = null;
    this.transform = { ...DEFAULT_TRANSFORM };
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
   * p5 fills the matrix/attribute uniforms (uModelViewMatrix, uNormalMatrix,
   * aPosition, aNormal, aTexCoord) automatically when model() is drawn.
   */
  _applyShaderUniforms() {
    const s = this.shader;
    const L = this.lighting;

    if (L.lightDirection) s.setUniform('uLightDirection', L.lightDirection);
    if (L.ambientColor) s.setUniform('uPhongAmbientColor', L.ambientColor);
    if (L.lightColor) s.setUniform('uLightColor', L.lightColor);
    if (L.specularColor) s.setUniform('uSpecularColor', L.specularColor);
    if (typeof L.shininess === 'number') s.setUniform('uPhongShininess', L.shininess);
    if (typeof L.specularStrength === 'number') {
      s.setUniform('uSpecularStrength', L.specularStrength);
    }
  }

  /**
   * Draws the fox with the Phong shader and the dynamic texture.
   */
  draw() {
    const p = this.p;
    const t = this.transform;

    p.textureMode(p.NORMAL);

    p.shader(this.shader);
    this._applyShaderUniforms();
    if (this.texture) {
      this.shader.setUniform('uTexture', this.texture);
    }

    p.push();
    // Center, scale and orient the OBJ for the WEBGL view.
    p.scale(t.scale);
    if (t.rotX) p.rotateX(t.rotX);
    if (t.rotY) p.rotateY(t.rotY);
    if (t.rotZ) p.rotateZ(t.rotZ);
    p.translate(0, -t.centerY, 0);

    p.noStroke();
    p.model(this.model);

    p.pop();

    if (this.shader && this.texture) p.resetShader();
  }
}
