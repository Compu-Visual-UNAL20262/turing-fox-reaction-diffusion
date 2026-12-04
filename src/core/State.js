/**
 * Centralized global application state.
 *
 * Instead of scattered global variables, all shared information lives in a
 * single container with validated update methods. Modules read the state and
 * request changes through App; they do not modify each other directly.
 */

import { DEFAULT_CONFIG, PRESETS, PARAM_RANGES, SIMULATION_METRICS } from '../config.js';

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

    this._progress = {
      status: this.simulation.paused ? 'paused' : 'running',
      steps: 0,
      coverage: 0,
      visualActivity: 1,
      reason: '',
    };

    this._tracker = {
      baselineStep: 0,
      lastCheckpointCount: 0,
      settledCheckpoints: 0,
      collapsedSteps: 0,
      lastStatusBeforePause: 'running',
    };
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
    const next = Boolean(paused);
    this.simulation.paused = next;
    if (next) {
      if (this._progress.status !== 'paused') {
        this._tracker.lastStatusBeforePause = this._progress.status;
      }
      this._progress.status = 'paused';
    } else if (this._progress.status === 'paused') {
      const prev = this._tracker.lastStatusBeforePause;
      this._progress.status = prev === 'complete' || prev === 'extinct' ? prev : 'running';
    }
  }

  togglePaused() {
    this.setPaused(!this.simulation.paused);
    return this.simulation.paused;
  }

  /** Resets lifecycle & visual settle tracking for a fresh or morphed run. */
  resetProgress(metrics = null) {
    const steps = metrics && Number.isFinite(metrics.stepCount) ? metrics.stepCount : 0;
    const coverage = metrics && Number.isFinite(metrics.activeFraction) ? metrics.activeFraction : 0;
    const checkpointCount =
      metrics && Number.isFinite(metrics.checkpointCount) ? metrics.checkpointCount : 0;

    this._tracker.baselineStep = steps;
    this._tracker.lastCheckpointCount = checkpointCount;
    this._tracker.settledCheckpoints = 0;
    this._tracker.collapsedSteps = 0;
    this._tracker.lastStatusBeforePause = 'running';

    this._progress.status = this.simulation.paused ? 'paused' : 'running';
    this._progress.steps = steps;
    this._progress.coverage = coverage;
    this._progress.visualActivity = 1;
    this._progress.reason = '';
    return this.progressSnapshot();
  }

  /** Updates lifecycle tracking after feed/kill parameter edits. */
  onParametersChanged(metrics = null, { reseeded = false } = {}) {
    if (
      reseeded ||
      this._progress.status === 'complete' ||
      this._progress.status === 'extinct' ||
      this._tracker.lastStatusBeforePause === 'complete' ||
      this._tracker.lastStatusBeforePause === 'extinct'
    ) {
      return this.resetProgress(metrics);
    }
    this._tracker.settledCheckpoints = 0;
    this._tracker.collapsedSteps = 0;
    return this.progressSnapshot();
  }

  /** Evaluates visual checkpoints and detects settled ('complete') or collapsed ('extinct') states. */
  updateProgress(metrics, stepsExecuted = 0) {
    if (!metrics || typeof metrics !== 'object') {
      return this.progressSnapshot();
    }

    const deltaSteps = Number.isFinite(stepsExecuted) ? Math.max(0, stepsExecuted) : 0;
    this._progress.steps = metrics.stepCount;
    this._progress.coverage = metrics.activeFraction;
    if (Number.isFinite(metrics.visualActivity)) {
      this._progress.visualActivity = metrics.visualActivity;
    }

    if (this.simulation.paused) {
      this._progress.status = 'paused';
      return this.progressSnapshot();
    }

    if (this._progress.status === 'complete' || this._progress.status === 'extinct') {
      return this.progressSnapshot();
    }

    const M = SIMULATION_METRICS;
    const collapsed =
      metrics.maxB < M.extinctMaxB || (metrics.hasStepped && metrics.contrast < M.flatContrast);

    if (collapsed) {
      this._tracker.collapsedSteps += deltaSteps;
      this._tracker.settledCheckpoints = 0;
      if (this._tracker.collapsedSteps >= M.collapseHoldSteps) {
        this._progress.status = 'extinct';
        this._progress.reason = metrics.maxB < M.extinctMaxB ? 'faded' : 'uniform';
        return this.progressSnapshot();
      }
    } else {
      this._tracker.collapsedSteps = 0;
    }

    const checkpointCount = Number.isFinite(metrics.checkpointCount)
      ? metrics.checkpointCount
      : this._tracker.lastCheckpointCount;

    if (checkpointCount > this._tracker.lastCheckpointCount) {
      this._tracker.lastCheckpointCount = checkpointCount;
      const elapsed = Math.max(0, metrics.stepCount - this._tracker.baselineStep);
      const settled =
        !collapsed &&
        metrics.hasStepped &&
        elapsed >= M.minStepsBeforeSettle &&
        this._progress.visualActivity < M.settleVisualActivity;

      if (settled) {
        this._tracker.settledCheckpoints += 1;
        if (this._tracker.settledCheckpoints >= M.settleCheckpoints) {
          this._progress.status = 'complete';
          this._progress.reason = 'settled';
          return this.progressSnapshot();
        }
      } else {
        this._tracker.settledCheckpoints = 0;
      }
    }

    this._progress.status = 'running';
    return this.progressSnapshot();
  }

  /** Flat, readable view of simulation progress and lifecycle status. */
  progressSnapshot() {
    return { ...this._progress };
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
