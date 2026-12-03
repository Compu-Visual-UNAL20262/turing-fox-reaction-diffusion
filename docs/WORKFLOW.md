# Team workflow

## Branches

- `main`: stable, integrated version.
- `develop`: module integration (optional, if the team prefers two protected branches).
- `feature/angel-app-integration`
- `feature/farid-gray-scott`
- `feature/nicolas-fox-phong`
- `feature/ariadna-texture-ui`

> Reconciliation note (Milestone 0): Angel's initial prompt proposed shorter
> names (`feature/angel-foundation`, `feature/farid-reaction-diffusion`,
> `feature/nicolas-model-phong`, `feature/ariadna-texture-ui`). The names in this
> table are kept for consistency with the already-agreed plan v1.0. If the team
> prefers the short names, just rename here and notify; the mapping is
> one-to-one.

Each member works on their branch and opens a Pull Request toward `develop` or
`main`, as the team agrees. No one works directly on `main`.

## Initial file ownership

| Member | Files they may modify directly |
|---|---|
| Angel | `src/main.js`, `src/app.js`, `src/config.js`, `src/core/State.js`, README and integration documentation |
| Farid | `src/core/ReactionDiffusion.js`, solver tests |
| Nicolas | `src/model/*`, `public/assets/models/*`, `public/assets/shaders/*`, model license record |
| Ariadna | `src/texture/*`, `src/ui/*`, `src/styles.css` |

Shared files (`INTERFACES.md`, `package.json`, `index.html`) are changed in a
coordinated way. Do not overwrite others' work with broad commits.

## Commits

Use short, descriptive messages:

```text
feat(core): implement Gray-Scott solver
feat(model): add fox OBJ and UV mapping
feat(shader): implement Phong illumination
feat(texture): update image from B field
feat(ui): add presets and parameter controls
fix(integration): synchronize preset state
docs: describe asset license and setup
```

## Pull Request: mandatory checklist

- [ ] The module honors `docs/INTERFACES.md`.
- [ ] The code has clear names and comments where the math/GLSL requires it.
- [ ] It was tested in isolation with real data or an identified mock.
- [ ] No temporary files or unnecessary dependencies are included.
- [ ] A screenshot/video is attached when the change is visual.
- [ ] Known limitations are listed.

## Agreements

1. Do not integrate an OBJ without a recorded license.
2. Do not change the shape of the B array or the index order without updating the contracts.
3. Do not make the UI import solver or renderer internals.
4. Do not accept decorative buttons or a static texture as completion.
5. Resolve conflicts by talking first with the module owner.
6. When integrating, run the checklist in `docs/TEST_PLAN.md` and `tests/integration-test.md`.

## Pull Requests

Every PR uses the `.github/pull_request_template.md` template (GitHub loads it
automatically). Angel reviews each PR against `docs/INTERFACES.md`,
`docs/INTEGRATION_CONTRACT.md`, `docs/TEST_PLAN.md` and `docs/RUBRIC.md`.

## Recommended integration order

Do not integrate everything at once. Merge in this order, running
`tests/integration-test.md` after each merge:

1. PR #1 — Farid: Gray-Scott solver.
2. PR #2 — Ariadna: B → texture (palettes).
3. PR #3 — Nicolas: OBJ + UV + Phong.
4. PR #4 — Ariadna: final UI.
5. PR #5 — Angel: integration, tests and documentation.

## Protecting `main`

Configure in GitHub when the repo is ready:

- forbid direct pushes to `main`;
- require a Pull Request and review before merge;
- `main` as the stable branch; Angel performs the merges.

## Individual guides

- `docs/team/ANGEL.md`, `docs/team/FARID.md`, `docs/team/NICOLAS.md`, `docs/team/ARIADNA.md`.
