/**
 * PLACEHOLDER of the 3D fox renderer. Owner: Nicolas.
 *
 * Draws the textured and lit 3D object. This version does NOT yet load the
 * OBJ or the final Phong shader: it draws a provisional sphere with the
 * dynamic texture applied, to verify the full flow during Milestone 0.
 *
 * Nicolas must:
 *  - load assets/models/Fox.obj with verified UVs,
 *  - implement phong.vert / phong.frag,
 *  - replace the sphere with the mesh, WITHOUT changing the public signature.
 *
 * Public contract (docs/INTERFACES.md, section 4):
 *   new AnimalRenderer(p, foxModel, phongShader)
 *   animal.setTexture(image)
 *   animal.setLighting({ ... })
 *   animal.draw()
 */
export class AnimalRenderer {
  /**
   * @param {object} p             p5 instance.
   * @param {object|null} foxModel  p5.Geometry of the OBJ (null in placeholder).
   * @param {object|null} phongShader p5.Shader Phong (null in placeholder).
   */
  constructor(p, foxModel = null, phongShader = null) {
    this.p = p;
    this.model = foxModel;
    this.shader = phongShader;
    this.texture = null;
    this.lighting = null;
  }

  setTexture(image) {
    this.texture = image;
  }

  setLighting(config) {
    this.lighting = config;
  }

  /**
   * Draws the object. PLACEHOLDER: sphere with p5 basic lighting and the
   * dynamic texture. Nicolas replaces this with the fox + Phong shader.
   */
  draw() {
    const p = this.p;

    // Temporary basic p5 lighting (NOT the final shader Phong).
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

    if (this.model) {
      // When Nicolas loads the OBJ, it is drawn here.
      p.model(this.model);
    } else {
      // Provisional 3D object for Milestone 0.
      p.sphere(150);
    }
    p.pop();
  }
}
