# Gray-Scott solver tests — Farid (pending)

This file reserves the place for the solver test. Farid replaces it with an
executable test (for example with Vitest or Node) once he has the first version
of `src/core/ReactionDiffusion.js`.

Minimal cases to cover (from docs/TEST_PLAN.md, section A):

- A starts at 1 and B at 0 except the seeds.
- `step(n)` produces changes in the field.
- `getB()` returns a Float32Array of length width*height, order y*width + x.
- No NaN or Infinity; values within the documented range.
- `reset()` restores the initial state.
- `randomize(seed)` is reproducible with the same seed.
- Changing feed/kill alters the pattern.
- The default/coral/mitosis presets set the correct parameters.

Note: a test runner is not included in package.json yet, to avoid imposing a
dependency that Farid may prefer to choose. If Vitest is adopted, add
`"test": "vitest"` to the scripts and document it in WORKFLOW.md.
