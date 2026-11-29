# ANGEL — Architecture and integration

> Your personal work guide. If anything in this document contradicts
> `docs/INTERFACES.md` or `docs/INTEGRATION_CONTRACT.md`, those two win and this
> file must be corrected.

## Your responsibility

- Overall project architecture.
- Global state (`src/core/State.js`) and configuration (`src/config.js`).
- Application cycle (`src/app.js`, `src/main.js`).
- Integration of the team branches.
- Pull Request review.
- Integration tests.
- Conflict resolution between modules.
- Preparation of the final delivery (README, demo, screenshots).

## Files that belong to you

```text
src/app.js
src/main.js
src/config.js
src/core/State.js
docs/ARCHITECTURE.md
docs/WORKFLOW.md
docs/INTEGRATION_CONTRACT.md
docs/team/ANGEL.md
tests/
.github/
README.md
```

You do not directly modify the others' modules (`ReactionDiffusion.js`,
`TextureGenerator.js`, `AnimalRenderer.js`, `phong.*`, `ControlPanel.js`,
`styles.css`) except during an integration or an agreed fix with their owner,
always making it clear in the PR.

## Working branch

```text
feature/angel-app-integration
```

## Project integration flow

```text
Farid
  ↓
Reaction-Diffusion (Float32Array B)
  ↓
Ariadna
  ↓
Texture (p5.Image from B)
  ↓
Nicolas
  ↓
3D + UV + Phong
  ↓
Angel
  ↓
Integration
  ↓
main
```

## How you review each Pull Request

Review every PR against these documents, in this order:

1. `docs/INTERFACES.md` — does it honor the module's public signature?
2. `docs/INTEGRATION_CONTRACT.md` — do the data enter and leave in the agreed format?
3. `docs/TEST_PLAN.md` — does it meet the tests in its section?
4. `docs/RUBRIC.md` — does it provide the evidence that earns points?
5. `docs/WORKFLOW.md` — does it follow the branch, commit and PR-checklist conventions?

Reject (request changes) if:

- it changes a public interface without updating `INTERFACES.md` and `INTEGRATION_CONTRACT.md`;
- the UI touches the solver arrays directly;
- the texture is downloaded instead of generated from B;
- there is no identifiable specular lighting (when it applies to that PR);
- `npm run build` fails or there are console errors.

## Integration order (merges to main)

1. **PR #1 — Farid:** real Gray-Scott solver.
2. **PR #2 — Ariadna:** B → texture (palettes).
3. **PR #3 — Nicolas:** OBJ + UV + Phong.
4. **PR #4 — Ariadna:** final UI (presets, sliders, controls).
5. **PR #5 — Angel:** integration, tests, documentation and delivery.

Do not integrate all five at once. Merge in order, running the
`tests/integration-test.md` checklist after each merge.

## Your technical work in Milestone 0.5 (this iteration)

Already done: team documentation, integration contract, asset policies, PR
template and integration checklist. You do not implement the final solver,
model or UI.

## Your next technical work (when the PRs arrive)

- Keep `State.js` and `config.js` as the single source of parameters.
- Wire the real implementations into `app.js` as they come in.
- Replace placeholders with real modules without changing the frame cycle.
- Measure FPS and record the resolution / steps per frame used.

## What you must NOT do

- Do not rewrite Farid's solver, Nicolas's shader or Ariadna's generator without coordinating.
- Do not introduce frameworks (React, Three.js), a backend or new dependencies.
- Do not swap Vite for another tool.
- Do not break file names or existing contracts.
