# Gray-Scott solver tests — Farid (implemented)

> **Status:** done. This placeholder has been replaced by the executable test
> `tests/reaction-diffusion.test.js`, run with `node --test` (`npm test`). No
> extra test-runner dependency was added; `package.json` uses `"test": "node
> --test"`.

The executable test covers all Section A criteria from `docs/TEST_PLAN.md`:

- A starts at 1 and B at 0 except the seeds.
- `step(n)` produces changes in the field (and `step(n)` == n× `step(1)`).
- `getB()` returns a `Float32Array` of length `width*height`, order `y*width + x`.
- No `NaN`/`Infinity`; values stay within `[0, 1]` over a 500-step run.
- `reset()` restores the initial state while preserving parameters.
- `randomize(seed)` is reproducible with the same seed and differs across seeds.
- Changing `feed`/`kill` alters the pattern; parameters are clamped.
- The `default`/`coral`/`mitosis` presets set the correct parameters.

Run it with:

```bash
npm test
# or just the solver file:
node --test tests/reaction-diffusion.test.js
```
