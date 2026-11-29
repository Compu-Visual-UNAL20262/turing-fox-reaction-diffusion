/**
 * Estado global centralizado de la aplicacion.
 *
 * Decision de arquitectura (Angel, Milestone 0): en vez de variables globales
 * dispersas, toda la informacion compartida vive en un unico objeto. Los
 * modulos leen el estado y solicitan cambios a traves de la App; no se
 * modifican entre si directamente.
 *
 * Este modulo es la implementacion del "estado comun" que PROJECT_PLAN.md y el
 * plan de equipo asignan a Angel. Es intencionadamente simple (sin framework
 * reactivo): es un contenedor con metodos de actualizacion validados.
 */

import { DEFAULT_CONFIG, PRESETS, PARAM_RANGES } from '../config.js';

/** Limita un valor numerico a un rango [min, max]. */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export class State {
  /**
   * @param {object} [overrides] Valores iniciales que sobreescriben DEFAULT_CONFIG.
   */
  constructor(overrides = {}) {
    const cfg = DEFAULT_CONFIG;

    this.simulation = {
      width: cfg.simulation.width,
      height: cfg.simulation.height,
      DA: cfg.simulation.DA,
      DB: cfg.simulation.DB,
      feed: cfg.simulation.feed,
      kill: cfg.simulation.kill,
      dt: cfg.simulation.dt,
      stepsPerFrame: cfg.simulation.stepsPerFrame,
      boundary: cfg.simulation.boundary,
      paused: cfg.paused,
    };

    this.texture = {
      palette: cfg.palette,
    };

    this.scene = {
      rotationX: 0,
      rotationY: 0,
      scale: 1,
    };

    // Aplica sobreescrituras superficiales por seccion.
    Object.assign(this.simulation, overrides.simulation || {});
    Object.assign(this.texture, overrides.texture || {});
    Object.assign(this.scene, overrides.scene || {});
  }

  /** Aplica un preset de quimica (solo feed/kill). */
  setPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return false;
    this.simulation.feed = preset.feed;
    this.simulation.kill = preset.kill;
    return true;
  }

  /** Cambia la paleta de color (no afecta la quimica). */
  setPalette(name) {
    this.texture.palette = name;
    return true;
  }

  /** Ajusta un parametro de la simulacion dentro de su rango permitido. */
  setParameter(key, value) {
    const range = PARAM_RANGES[key];
    if (range) {
      this.simulation[key] = clamp(Number(value), range.min, range.max);
    } else if (key in this.simulation) {
      this.simulation[key] = Number(value);
    } else {
      return false;
    }
    return true;
  }

  /** Cambia los pasos de simulacion por frame (velocidad). No toca dt. */
  setSpeed(value) {
    const range = PARAM_RANGES.speed;
    this.simulation.stepsPerFrame = clamp(Math.round(Number(value)), range.min, range.max);
    return true;
  }

  setPaused(paused) {
    this.simulation.paused = Boolean(paused);
  }

  togglePaused() {
    this.simulation.paused = !this.simulation.paused;
    return this.simulation.paused;
  }

  /** Vista plana y legible del estado, util para la UI y para depurar. */
  snapshot() {
    return {
      feed: this.simulation.feed,
      kill: this.simulation.kill,
      speed: this.simulation.stepsPerFrame,
      palette: this.texture.palette,
      paused: this.simulation.paused,
    };
  }
}
