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
    prewarmSteps: 500,
    boundary: 'wrap',
  },
  palette: 'fox',
  paused: false,
};

/**
 * Gray-Scott chemistry presets (feed/kill only).
 * Tuned so each preset produces a distinct Turing pattern family.
 */
export const PRESETS = {
  default: { feed: 0.055, kill: 0.062 },
  coral: { feed: 0.039, kill: 0.058 },
  mitosis: { feed: 0.0367, kill: 0.0649 },
};

/** Short human-readable descriptions for each preset shown in the UI. */
export const PRESET_DESCRIPTIONS = {
  default: 'Organic spots & rings',
  coral: 'Dense branching coral maze',
  mitosis: 'Dividing cell-like spots',
};

/** Available palettes (affect color only, not the chemistry). */
export const PALETTES = ['fox', 'frog', 'ocean', 'lava', 'mono'];

/**
 * Shared four-stop sRGB palette definitions from base coat (B = 0) to pattern
 * highlight (B >= B_DISPLAY_MAX). Used by TextureGenerator and UI swatches.
 */
export const PALETTE_STOPS = {
  fox: [
    [176, 82, 32],
    [226, 122, 46],
    [248, 176, 82],
    [255, 236, 198],
  ],
  frog: [
    [46, 118, 74],
    [74, 168, 96],
    [126, 212, 116],
    [218, 248, 176],
  ],
  ocean: [
    [42, 112, 184],
    [56, 162, 218],
    [112, 208, 238],
    [212, 244, 252],
  ],
  lava: [
    [150, 56, 186],
    [216, 74, 150],
    [252, 122, 104],
    [255, 210, 104],
  ],
  mono: [
    [108, 108, 108],
    [158, 158, 158],
    [212, 212, 212],
    [250, 250, 250],
  ],
};

/**
 * UI control ranges (see docs/INTERFACES.md).
 *
 * feed/kill use step 0.0001 so 4-decimal presets (such as mitosis: feed 0.0367,
 * kill 0.0649) are exactly representable by the sliders and the thumb does not
 * snap away from a preset value.
 */
export const PARAM_RANGES = {
  feed: { min: 0.01, max: 0.1, step: 0.0001, default: 0.055 },
  kill: { min: 0.045, max: 0.07, step: 0.0001, default: 0.062 },
  speed: { min: 1, max: 12, step: 1, default: 5 },
};

/** Gray-Scott B ceiling mapped to the top palette stop in TextureGenerator and visual checkpoints. */
export const B_DISPLAY_MAX = 0.45;

/** Thresholds for visual activity checkpoints, settle detection, and collapse recovery. */
export const SIMULATION_METRICS = {
  activeThreshold: 0.05,
  extinctMaxB: 0.02,
  reseedMaxB: 0.12,
  flatContrast: 0.015,
  checkpointInterval: 150,
  visualLevelTolerance: 8,
  settleVisualActivity: 0.006,
  settleCheckpoints: 3,
  minStepsBeforeSettle: 1000,
  collapseHoldSteps: 100,
  reseedPrewarmSteps: 120,
};

/**
 * Default lighting parameters passed from App to AnimalRenderer.
 * In p5.js WEBGL view space, -Y points upward on screen and +Z points toward
 * the viewer, so +0.70 Y illuminates the fox from above.
 */
export const DEFAULT_LIGHTING = {
  lightDirection: [-0.35, 0.70, -0.60],
  ambientColor: [0.40, 0.40, 0.40],
  lightColor: [1.0, 0.98, 0.95],
  specularColor: [1.0, 0.98, 0.94],
  shininess: 32,
  specularStrength: 0.45,
};

/** Local model path served from public/assets/models/Fox.obj (never a remote URL). */
export const MODEL_PATH = 'assets/models/Fox.obj';

/** Default scale, centering, and orientation applied to Fox.obj in WEBGL view. */
export const DEFAULT_TRANSFORM = {
  scale: 80,
  centerY: 1.92,
  rotX: Math.PI,
  rotY: (Math.PI * 4) / 5,
  rotZ: 0,
};
