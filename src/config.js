/**
 * Shared project configuration.
 *
 * This is the base parameter contract described in docs/INTERFACES.md.
 * Any change to names or ranges must be updated there before touching the
 * modules that depend on these values.
 */

/** Default application parameters (initial source of truth). */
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
 * Gray-Scott chemistry presets (feed/kill only).
 * Reference values from Karl Sims; must be validated visually.
 */
export const PRESETS = {
  default: { feed: 0.055, kill: 0.062 },
  coral: { feed: 0.0545, kill: 0.062 },
  mitosis: { feed: 0.0367, kill: 0.0649 },
};

/** Initial available palettes (affect color only, not the chemistry). */
export const PALETTES = ['frog', 'ocean', 'lava', 'mono'];

/**
 * UI control ranges (see docs/INTERFACES.md and the plan).
 *
 * feed/kill use step 0.0001 so the 4-decimal presets (coral feed 0.0545,
 * mitosis feed 0.0367 / kill 0.0649) are exactly representable by the sliders
 * and the thumb does not snap away from a preset value.
 */
export const PARAM_RANGES = {
  feed: { min: 0.01, max: 0.1, step: 0.0001, default: 0.055 },
  kill: { min: 0.045, max: 0.07, step: 0.0001, default: 0.062 },
  speed: { min: 1, max: 12, step: 1, default: 5 },
};

/**
 * Default lighting parameters that App passes to the renderer (Nicolas).
 */
export const DEFAULT_LIGHTING = {
  lightDirection: [0.4, -0.7, -0.5],
  ambientColor: [0.3, 0.3, 0.3],
  lightColor: [1.0, 1.0, 1.0],
  specularColor: [1.0, 1.0, 1.0],
  shininess: 32,
  specularStrength: 0.45,
};

/** Local model path served from public/assets/models/Fox.obj (never a remote URL). */
export const MODEL_PATH = 'assets/models/Fox.obj';

/** Default scale, centering, and orientation applied to Fox.obj in WEBGL view. */
export const DEFAULT_TRANSFORM = {
  scale: 50,
  centerY: 1.92,
  rotX: Math.PI,
  rotY: (Math.PI * 4) / 5,
  rotZ: 0,
};
