# Pull Request — PR #5 (Angel): integration, tests, robustness and delivery docs

> Draft body prepared from `.github/pull_request_template.md`.
> Branch: `feature/angel-app-integration` → `main`. Not merged: awaiting review
> per `docs/WORKFLOW.md` ("Protecting main"). Open this PR on GitHub using the
> template; this file is the filled-in content.

## Description

Milestone 4 integration pass. Adds the two missing automated test suites
(Sections B and D of `docs/TEST_PLAN.md`) and applies the resolved items from
`docs/ARIADNA_AUDIT.md` and `docs/NICOLAS_AUDIT.md`, without changing any module
public signature. `npm test` is 45/45; `npm run build` and `vite preview`
(all assets HTTP 200) pass. Remaining work is in-browser WebGL visual evidence,
documented as exact manual steps in `tests/integration-test.md`.

## Owner

Angel (integration). Changes to Ariadna-/Nicolas-owned files were made during
integration and are noted here (slider step, per-pixel allocation, orbitControl
propagation, UI robustness, `Fox.mtl` cleanup).

## Modified files

- `src/app.js` — load-failure `#status` notice, tolerate missing `#controls`,
  `handleKey` + `C` UV-checkerboard diagnostic, guard `ui` calls.
- `src/main.js`, `index.html` — wire `keyPressed`, add `#status` element.
- `src/config.js` — `PARAM_RANGES.feed/kill.step` `0.001 → 0.0001`.
- `src/core/State.js` — remove unused `scene` transform.
- `src/texture/TextureGenerator.js` — module-level palette LUTs (zero per-pixel
  allocation).
- `src/ui/ControlPanel.js`, `src/styles.css` — stop pointer/wheel propagation,
  defensive `update(state)`, active-preset highlight (`is-active` +
  `aria-pressed`), aria labels + focus styles.
- `public/assets/models/Fox.mtl` — drop dangling `map_Kd`, neutral `Kd`/`Ka`.
- `tests/control-panel.test.js`, `tests/app-state.test.js`,
  `tests/helpers/mock-dom.js` — new.
- Docs: `README.md`, `docs/INTERFACES.md`, `docs/ARCHITECTURE.md`,
  `docs/ASSET_SOURCES.md`, `docs/ARIADNA_AUDIT.md`, `docs/NICOLAS_AUDIT.md`,
  `tests/integration-test.md`, `tests/reaction-diffusion.test.md`,
  `tests/smoke-test.md`.

## Modified interface

`PARAM_RANGES.feed.step` and `PARAM_RANGES.kill.step` changed `0.001 → 0.0001`.
`docs/INTERFACES.md` §5 was updated in the same PR. No class/method signatures
changed; all module public contracts preserved.

## Tests performed

- `npm test` (`node --test`): **45 / 45 passing**, 0 skipped (ReactionDiffusion
  9, TextureGenerator 5, AnimalRenderer 4, ControlPanel 10, State+App 17).
- `npm run build`: passes; `dist/` has `index.html`, hashed JS/CSS,
  `assets/models/Fox.{obj,mtl}`, `assets/shaders/phong.{vert,frag}`, no junk.
- `vite preview`: `/`, JS, CSS, `Fox.obj`, `Fox.mtl`, `phong.vert`,
  `phong.frag` all return HTTP `200`.
- Not run (no WebGL browser in the integration environment): live rendering,
  console check, interactive controls, FPS. Left as manual steps.

## Screenshots / video

Pending — to be captured in a WebGL browser per `tests/integration-test.md`
(per-preset screenshots, 2-palette comparison, 30–60 s demo video, 30 s FPS
log).

## Does it modify contracts?

- [x] Yes (I updated docs/INTERFACES.md and docs/INTEGRATION_CONTRACT.md)
      — `INTERFACES.md` updated (slider step, `#status`, UV diagnostic).
      `INTEGRATION_CONTRACT.md` data flow is unchanged.
- [ ] No

## Does it modify assets?

- [x] Yes (I recorded source and license in docs/ASSET_SOURCES.md)
      — `Fox.mtl` edited (removed dangling `map_Kd`); `ASSET_SOURCES.md` note
      updated. No new asset added.
- [ ] No

## Documentation updated?

- [x] Yes
- [ ] No

## Checklist

- [x] `npm run build` passes
- [x] The application works (automated pipeline via mocks; manual WebGL pending)
- [x] No console errors (in tests; manual browser check pending)
- [x] Documentation updated
- [x] Does not break existing interfaces (docs/INTERFACES.md)
