/**
 * PLACEHOLDER del renderer 3D de la rana. Responsable: Deivid.
 *
 * Dibuja el objeto 3D texturizado e iluminado. Esta version NO carga aun el
 * OBJ ni el shader Phong definitivo: dibuja una esfera provisional (ver
 * punto 11 del prompt de Angel) con la textura dinamica aplicada, para
 * verificar el flujo completo durante Milestone 0.
 *
 * Deivid debe:
 *  - cargar assets/models/frog.obj con UV verificadas,
 *  - implementar phong.vert / phong.frag,
 *  - sustituir la esfera por la malla, SIN cambiar la firma publica.
 *
 * Contrato publico (docs/INTERFACES.md, seccion 4):
 *   new AnimalRenderer(p, frogModel, phongShader)
 *   animal.setTexture(image)
 *   animal.setLighting({ ... })
 *   animal.draw()
 */
export class AnimalRenderer {
  /**
   * @param {object} p           Instancia de p5.
   * @param {object|null} frogModel  p5.Geometry del OBJ (null en placeholder).
   * @param {object|null} phongShader p5.Shader Phong (null en placeholder).
   */
  constructor(p, frogModel = null, phongShader = null) {
    this.p = p;
    this.model = frogModel;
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
   * Dibuja el objeto. PLACEHOLDER: esfera con iluminacion basica de p5 y la
   * textura dinamica. Deivid reemplaza esto por la rana + shader Phong.
   */
  draw() {
    const p = this.p;

    // Iluminacion basica temporal de p5 (NO es el Phong definitivo del shader).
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
      // Cuando Deivid cargue el OBJ, se dibuja aqui.
      p.model(this.model);
    } else {
      // Objeto 3D provisional del Milestone 0.
      p.sphere(150);
    }
    p.pop();
  }
}
