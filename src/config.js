/**
 * Configuracion comun del proyecto.
 *
 * Este es el contrato base de parametros descrito en docs/INTERFACES.md.
 * Cualquier cambio de nombres o rangos debe actualizarse alli antes de tocar
 * los modulos que dependen de estos valores.
 */

/** Parametros por defecto de la aplicacion (fuente de verdad inicial). */
export const DEFAULT_CONFIG = {
  simulation: {
    width: 256,
    height: 256,
    DA: 1.0,
    DB: 0.5,
    feed: 0.055,
    kill: 0.062,
    dt: 1.0,
    stepsPerFrame: 5,
    boundary: 'wrap',
  },
  palette: 'frog',
  paused: false,
};

/**
 * Presets de quimica Gray-Scott (solo feed/kill).
 * Valores de referencia de Karl Sims; deben validarse visualmente.
 */
export const PRESETS = {
  default: { feed: 0.055, kill: 0.062 },
  coral: { feed: 0.0545, kill: 0.062 },
  mitosis: { feed: 0.0367, kill: 0.0649 },
};

/** Paletas disponibles iniciales (solo afectan color, no la quimica). */
export const PALETTES = ['frog', 'ocean', 'lava', 'mono'];

/** Rangos de los controles de UI (ver docs/INTERFACES.md, seccion 9 del plan). */
export const PARAM_RANGES = {
  feed: { min: 0.01, max: 0.1, step: 0.001, default: 0.055 },
  kill: { min: 0.045, max: 0.07, step: 0.001, default: 0.062 },
  speed: { min: 1, max: 12, step: 1, default: 5 },
};

/**
 * Parametros de iluminacion por defecto que la App pasa al renderer (Deivid).
 * Placeholder: el renderer definitivo puede ajustarlos.
 */
export const DEFAULT_LIGHTING = {
  lightDirection: [0.4, -0.7, -0.5],
  ambientColor: [0.18, 0.18, 0.18],
  lightColor: [1.0, 1.0, 1.0],
  specularColor: [1.0, 1.0, 1.0],
  shininess: 32,
  specularStrength: 0.45,
};

/** Ruta local del modelo (Deivid lo coloca; no se carga desde una URL remota). */
export const MODEL_PATH = 'assets/models/frog.obj';
