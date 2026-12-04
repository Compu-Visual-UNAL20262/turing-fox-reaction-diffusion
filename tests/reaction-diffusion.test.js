import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ReactionDiffusion } from '../src/core/ReactionDiffusion.js';

/**
 * Reference single-step Gray-Scott reference evaluator used to verify the
 * solver's 3x3 Laplacian stencil, periodic wrap boundaries, explicit Euler
 * integration, and non-in-place buffer updates against the spec.
 */
function referenceStep(A, B, width, height, { DA, DB, feed, kill, dt }) {
  const nextA = new Float32Array(width * height);
  const nextB = new Float32Array(width * height);

  const at = (arr, x, y) => {
    const wx = ((x % width) + width) % width;
    const wy = ((y % height) + height) % height;
    return arr[wy * width + wx];
  };

  const laplacian = (arr, x, y) =>
    at(arr, x, y) * -1.0 +
    (at(arr, x - 1, y) + at(arr, x + 1, y) + at(arr, x, y - 1) + at(arr, x, y + 1)) * 0.2 +
    (at(arr, x - 1, y - 1) +
      at(arr, x + 1, y - 1) +
      at(arr, x - 1, y + 1) +
      at(arr, x + 1, y + 1)) *
      0.05;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const a = A[i];
      const b = B[i];
      const abb = a * b * b;

      const dA = DA * laplacian(A, x, y) - abb + feed * (1 - a);
      const dB = DB * laplacian(B, x, y) + abb - (kill + feed) * b;

      nextA[i] = Math.min(1, Math.max(0, a + dt * dA));
      nextB[i] = Math.min(1, Math.max(0, b + dt * dB));
    }
  }

  return { A: nextA, B: nextB };
}

function maxDiff(arr1, arr2) {
  let max = 0;
  for (let i = 0; i < arr1.length; i++) {
    const d = Math.abs(arr1[i] - arr2[i]);
    if (d > max) max = d;
  }
  return max;
}

describe('ReactionDiffusion — Milestone 1 Specification', () => {
  it('exposes B as a Float32Array of length width * height in row-major order', () => {
    const width = 32;
    const height = 16;
    const rd = new ReactionDiffusion(width, height);
    const B = rd.getB();

    assert.ok(B instanceof Float32Array, 'getB() must return a Float32Array');
    assert.equal(B.length, width * height);

    // Center cell (width/2, height/2) using y * width + x indexing must be seeded (> 0).
    const centerIndex = Math.floor(height / 2) * width + Math.floor(width / 2);
    assert.ok(B[centerIndex] > 0, 'Center cell in y * width + x order should be seeded');
  });

  it('initializes A = 1 everywhere and B = 0 except the central seed patch(es)', () => {
    const width = 32;
    const height = 32;
    const rd = new ReactionDiffusion(width, height);
    const B = rd.getB();

    let seededCount = 0;
    let zeroCount = 0;
    for (let i = 0; i < B.length; i++) {
      assert.ok(Number.isFinite(B[i]), `B[${i}] must be finite`);
      assert.ok(B[i] >= 0 && B[i] <= 1, `B[${i}] must be within [0, 1]`);
      if (B[i] === 1) seededCount++;
      else if (B[i] === 0) zeroCount++;
    }

    assert.ok(seededCount > 0, 'At least one cell must be seeded with B = 1');
    assert.ok(zeroCount > 0, 'Most cells must start with B = 0');
    assert.equal(seededCount + zeroCount, B.length, 'Initial B cells should be 0 or 1');

    // Corners on a 32x32 grid should start unseeded (B = 0).
    assert.equal(B[0], 0);
    assert.equal(B[width - 1], 0);
    assert.equal(B[(height - 1) * width], 0);
    assert.equal(B[height * width - 1], 0);

    // If internal A buffer is exposed, verify A starts at 1 everywhere.
    if (rd.A) {
      assert.ok(rd.A instanceof Float32Array);
      assert.equal(rd.A.length, width * height);
      for (let i = 0; i < rd.A.length; i++) {
        assert.equal(rd.A[i], 1);
      }
    }
  });

  it('matches the exact Gray-Scott equations, 3x3 Laplacian, wrap boundaries, and double-buffering', () => {
    const width = 5;
    const height = 5;
    const params = { DA: 1.0, DB: 0.5, feed: 0.055, kill: 0.062, dt: 1.0 };
    const rd = new ReactionDiffusion(width, height, params);

    const initialB = new Float32Array(rd.getB());
    const initialA = new Float32Array(width * height).fill(1);

    // Step 1
    rd.step(1);
    const step1Ref = referenceStep(initialA, initialB, width, height, params);
    const actual1 = rd.getB();
    assert.ok(
      maxDiff(actual1, step1Ref.B) < 1e-5,
      `Step 1 deviated from reference by ${maxDiff(actual1, step1Ref.B)}`
    );

    // Step 2 & Step 3 (verifies wrap across borders as pattern reaches edges and non-in-place updates)
    rd.step(2);
    const step2Ref = referenceStep(step1Ref.A, step1Ref.B, width, height, params);
    const step3Ref = referenceStep(step2Ref.A, step2Ref.B, width, height, params);
    const actual3 = rd.getB();
    assert.ok(
      maxDiff(actual3, step3Ref.B) < 1e-5,
      `Step 3 deviated from reference by ${maxDiff(actual3, step3Ref.B)}`
    );
  });

  it('produces identical results for step(n) vs calling step(1) n times, and handles step(0)', () => {
    const params = { DA: 1.0, DB: 0.5, feed: 0.055, kill: 0.062, dt: 1.0 };
    const rdBatch = new ReactionDiffusion(24, 24, params);
    const rdSingle = new ReactionDiffusion(24, 24, params);

    const before = new Float32Array(rdBatch.getB());
    rdBatch.step(0);
    assert.equal(maxDiff(rdBatch.getB(), before), 0, 'step(0) must not mutate the field');

    rdBatch.step(10);
    for (let i = 0; i < 10; i++) {
      rdSingle.step(1);
    }

    assert.ok(maxDiff(rdBatch.getB(), rdSingle.getB()) > 0 || maxDiff(rdBatch.getB(), before) > 0);
    assert.equal(maxDiff(rdBatch.getB(), rdSingle.getB()), 0);
  });

  it('validates and clamps parameters without corrupting state on invalid inputs', () => {
    const rd = new ReactionDiffusion(16, 16);

    // Clamping upper/lower bounds
    rd.setParameters({
      DA: 99,
      DB: -5,
      feed: 0.5,
      kill: 0.001,
      dt: 5.0,
    });

    assert.equal(rd.params.DA, 2.0);
    assert.equal(rd.params.DB, 0.0);
    assert.equal(rd.params.feed, 0.1);
    assert.equal(rd.params.kill, 0.045);
    assert.equal(rd.params.dt, 1.2);

    // Invalid / non-finite values should be ignored cleanly
    rd.setParameters({
      DA: NaN,
      DB: Infinity,
      feed: undefined,
      kill: 'not-a-number',
      dt: -Infinity,
    });

    assert.equal(rd.params.DA, 2.0);
    assert.equal(rd.params.DB, 0.0);
    assert.equal(rd.params.feed, 0.1);
    assert.equal(rd.params.kill, 0.045);
    assert.equal(rd.params.dt, 1.2);
  });

  it('reset() restores initial field while preserving current parameters', () => {
    const rd = new ReactionDiffusion(32, 32);
    const initialB = new Float32Array(rd.getB());

    // Change parameters (e.g., mitosis preset) and advance simulation
    rd.setParameters({ feed: 0.0367, kill: 0.0649 });
    rd.step(40);
    const evolvedB = new Float32Array(rd.getB());
    assert.ok(maxDiff(evolvedB, initialB) > 1e-3, 'Simulation should visibly evolve after 40 steps');

    // Reset must restore the initial seeded state AND keep feed/kill
    rd.reset({ seedMode: 'default' });
    assert.equal(maxDiff(rd.getB(), initialB), 0, 'reset() must restore initial B field');
    assert.ok(Math.abs(rd.params.feed - 0.0367) < 1e-9);
    assert.ok(Math.abs(rd.params.kill - 0.0649) < 1e-9);

    // Evolving after reset must match a fresh instance initialized with the same params
    const fresh = new ReactionDiffusion(32, 32, { feed: 0.0367, kill: 0.0649 });
    rd.step(20);
    fresh.step(20);
    assert.equal(maxDiff(rd.getB(), fresh.getB()), 0);
  });

  it('randomize(seed) is reproducible with the same seed and differs across seeds', () => {
    const rd1 = new ReactionDiffusion(32, 32);
    const rd2 = new ReactionDiffusion(32, 32);
    const rd3 = new ReactionDiffusion(32, 32);

    rd1.randomize(12345);
    rd2.randomize(12345);
    rd3.randomize(99999);

    assert.equal(maxDiff(rd1.getB(), rd2.getB()), 0, 'Same seed must produce identical B');
    assert.ok(maxDiff(rd1.getB(), rd3.getB()) > 0, 'Different seeds should produce different B');

    rd1.step(15);
    rd2.step(15);
    assert.equal(maxDiff(rd1.getB(), rd2.getB()), 0, 'Evolution after same seed must match');

    // Optional seed (no arguments) must still seed valid finite values in [0, 1]
    rd1.randomize();
    let hasSeed = false;
    for (const v of rd1.getB()) {
      assert.ok(Number.isFinite(v) && v >= 0 && v <= 1);
      if (v > 0) hasSeed = true;
    }
    assert.ok(hasSeed, 'randomize() without seed must still seed B > 0');
  });

  it('supports default, coral, and mitosis parameter presets with distinct, stable evolution', () => {
    const presets = {
      default: { feed: 0.055, kill: 0.062 },
      coral: { feed: 0.0545, kill: 0.062 },
      mitosis: { feed: 0.0367, kill: 0.0649 },
    };

    const results = {};
    for (const [name, p] of Object.entries(presets)) {
      const rd = new ReactionDiffusion(48, 48);
      rd.setParameters(p);

      // Must not be clamped away from preset values
      assert.ok(Math.abs(rd.params.feed - p.feed) < 1e-7, `${name} feed changed`);
      assert.ok(Math.abs(rd.params.kill - p.kill) < 1e-7, `${name} kill changed`);

      rd.step(200);
      const B = rd.getB();
      let min = Infinity;
      let max = -Infinity;
      for (let i = 0; i < B.length; i++) {
        assert.ok(Number.isFinite(B[i]), `${name}: non-finite value at ${i}`);
        assert.ok(B[i] >= 0 && B[i] <= 1, `${name}: out-of-range value ${B[i]} at ${i}`);
        if (B[i] < min) min = B[i];
        if (B[i] > max) max = B[i];
      }
      assert.ok(max - min > 0.05, `${name}: pattern should remain active after 200 steps`);
      results[name] = new Float32Array(B);
    }

    assert.ok(maxDiff(results.default, results.coral) > 1e-4, 'default and coral should diverge');
    assert.ok(maxDiff(results.default, results.mitosis) > 1e-4, 'default and mitosis should diverge');
    assert.ok(maxDiff(results.coral, results.mitosis) > 1e-4, 'coral and mitosis should diverge');
  });

  it('remains finite and bounded in [0, 1] over long runs (500 steps)', () => {
    const rd = new ReactionDiffusion(64, 64);
    rd.step(500);
    const B = rd.getB();

    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < B.length; i++) {
      assert.ok(Number.isFinite(B[i]), `B[${i}] became non-finite`);
      assert.ok(B[i] >= 0 && B[i] <= 1, `B[${i}]=${B[i]} out of [0, 1]`);
      if (B[i] < min) min = B[i];
      if (B[i] > max) max = B[i];
    }
    assert.ok(max > min, 'Field should not collapse to a flat constant');
  });

  it('tracks stepCount, deltas, and detects extinction or uniform collapse via isCollapsed()', () => {
    const rd = new ReactionDiffusion(32, 32, { feed: 0.055, kill: 0.062 });
    const initial = rd.getMetrics();
    assert.equal(initial.stepCount, 0);
    assert.equal(initial.hasStepped, false);
    assert.equal(rd.isCollapsed(), false);

    rd.step(20);
    const active = rd.getMetrics();
    assert.equal(active.stepCount, 20);
    assert.equal(active.hasStepped, true);
    assert.ok(active.stepMaxDelta > 0);
    assert.ok(active.stepMeanDelta > 0);
    assert.ok(active.contrast > 0.1);
    assert.equal(rd.isCollapsed(), false);

    // Extinction case: low feed kills B completely
    rd.setParameters({ feed: 0.01, kill: 0.065 });
    rd.step(300);
    assert.ok(rd.getMetrics().maxB < 0.01);
    assert.equal(rd.isCollapsed(), true);

    // Uniform saturation case: high feed + low kill flattens contrast
    rd.reset();
    rd.setParameters({ feed: 0.1, kill: 0.045 });
    rd.step(600);
    assert.ok(rd.getMetrics().maxB > 0.3);
    assert.ok(rd.getMetrics().contrast < 0.015);
    assert.equal(rd.isCollapsed(), true);
  });

  it('computes identical visualActivity checkpoints at Speed 1 vs Speed 12 over equal steps', () => {
    const rdSlow = new ReactionDiffusion(32, 32, { feed: 0.055, kill: 0.062 });
    const rdFast = new ReactionDiffusion(32, 32, { feed: 0.055, kill: 0.062 });

    for (let i = 0; i < 300; i++) rdSlow.step(1);
    for (let i = 0; i < 25; i++) rdFast.step(12);

    const mSlow = rdSlow.getMetrics();
    const mFast = rdFast.getMetrics();
    assert.equal(mSlow.checkpointCount, 2);
    assert.equal(mFast.checkpointCount, 2);
    assert.equal(mSlow.visualActivity, mFast.visualActivity);
  });
});
