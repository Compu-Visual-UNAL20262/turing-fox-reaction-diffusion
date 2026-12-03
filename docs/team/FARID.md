# FARID — Gray-Scott solver

> Source of truth for the contract: `docs/INTERFACES.md` (section 2) and
> `docs/INTEGRATION_CONTRACT.md`. If you need to change the public interface,
> update those documents first and note it in the PR.

## Your responsibility

Implement the Gray-Scott reaction-diffusion core: the A and B fields, their
time evolution and the exposure of the B field to the rest of the project.

## Files that belong to you

```text
src/core/ReactionDiffusion.js
tests/reaction-diffusion.test.*   (your executable test)
```

You do not touch `State.js`, `config.js`, the texture, the model or the UI.
Your module knows nothing about p5, the DOM, colors or geometry: only math and
arrays.

## Working branch

```text
feature/farid-gray-scott
```

## Public interface you MUST keep

```js
const rd = new ReactionDiffusion(width, height, params);
rd.step(iterations = 1);        // advance 'iterations' steps
rd.setParameters({ DA, DB, feed, kill, dt });
rd.reset({ seedMode: 'default' });
rd.randomize(seed);             // seed optional, reproducible
const B = rd.getB();            // Float32Array, length width*height
```

Contract rules:

- `getB()` returns a `Float32Array` of length `width * height`.
- Data order, row by row: `index = y * width + x`.
- B values are finite (no `NaN`, no `Infinity`), in the documented range (expected 0..1).
- The consumer does NOT modify the returned array; if you need to protect it, document that it is read-only.
- `step(n)` uses separate buffers (current/next), never updates cells in place.
- `setParameters()` validates and clamps the parameters.

## Mathematical requirements

Explicit Euler:

```text
dA/dt = DA * Laplacian(A) - A*B*B + feed*(1 - A)
dB/dt = DB * Laplacian(B) + A*B*B - (kill + feed)*B

A_next = A + dt * dA/dt
B_next = B + dt * dB/dt
```

Use four separate buffers: `A`, `B`, `nextA`, `nextB`; at the end of each step
swap current ↔ next.

### Laplacian (3×3 stencil, Karl Sims)

```text
center    : -1
cardinals :  0.20   (up, down, left, right)
diagonals :  0.05
```

Periodic boundary (`wrap`): the top edge connects with the bottom and the left
with the right. Note it in the code.

### Initialization

- A = 1 in all cells.
- B = 0 in all cells.
- Seed B = 1 in a central patch (and optionally secondary patches).

### Reference values (from `config.js` / `INTERFACES.md`)

```text
DA = 1.0   DB = 0.5   feed = 0.055   kill = 0.062   dt = 1.0
grid = 256 × 256   stepsPerFrame = 5
```

## Presets (applied by App via setParameters, but you must support them)

```text
default : feed 0.055  kill 0.062
coral   : feed 0.039  kill 0.058   (tuned from Karl Sims' 0.0545/0.062 to stand apart from default)
mitosis : feed 0.0367 kill 0.0649
```

## Minimal tests (section A of docs/TEST_PLAN.md)

- A starts at 1 and B at 0 except the seeds.
- `step(n)` produces visible changes after several steps.
- `getB()` returns a `Float32Array` of length `width*height`, order `y*width + x`.
- `NaN` and `Infinity` never appear; values within the documented range.
- No out-of-range index access.
- `reset()` restores the initial condition.
- `randomize(seed)` is reproducible with the same seed.
- Changing `feed`/`kill` modifies the pattern.
- The default/coral/mitosis presets set the correct parameters.

Turn `tests/reaction-diffusion.test.md` into an executable test. If you adopt
Vitest, add `"test": "vitest"` to the `package.json` scripts (coordinate with
Angel) and note it in `docs/WORKFLOW.md`. Your class is p5-independent, so it
can be tested with plain Node.

## How you progress without blocking

You depend on no one. For a quick 2D visual demo you can dump B to a test
canvas, but the real rendering is done by Ariadna (texture) and Nicolas (3D).

## What you must NOT do

- Do not change the shape of the B array or the index order without updating the contracts.
- Do not put p5, DOM, colors or palettes in the solver.
- Do not run the solver on the GPU in this version (an explainable implementation is prioritized).
