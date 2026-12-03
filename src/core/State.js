/**
 * Centralized global application state.
 *
 * Architecture decision (Angel, Milestone 0): instead of scattered global
 * variables, all shared information lives in a single object. Modules read the
 * state and request changes through App; they do not modify each other
 * directly.
 *
 * This module implements the "shared state" that PROJECT_PLAN.md and the team
 * plan assign to Angel. It is intentionally simple (no reactive framework): a
 * container with validated update methods.
 */

import { DEFAULT_CONFIG, PRESETS, PARAM_RANGES } from '../config.js';

/** Clamps a numeric value to a range [min, max]. */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export class State {
  /**
   * @param {object} [overrides] Initial values that override DEFAULT_CONFIG.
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

    // Note on the camera/scene transform: the interactive camera is handled by
    // p5's orbitControl() at render time, and the model's base orientation and
    // scale live in DEFAULT_TRANSFORM (src/config.js). There is intentionally no
    // scene rotation/scale stored here, so there is no second, unused source of
    // truth for the view transform.

    // Apply shallow overrides per section.
    Object.assign(this.simulation, overrides.simulation || {});
    Object.assign(this.texture, overrides.texture || {});
  }

  /** Applies a chemistry preset (feed/kill only). */
  setPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return false;
    this.simulation.feed = preset.feed;
    this.simulation.kill = preset.kill;
    return true;
  }

  /** Changes the color palette (does not affect the chemistry). */
  setPalette(name) {
    this.texture.palette = name;
    return true;
  }

  /** Adjusts a simulation parameter within its allowed range. */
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

  /** Changes simulation steps per frame (speed). Does not touch dt. */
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

  /** Flat, readable view of the state, useful for the UI and for debugging. */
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
