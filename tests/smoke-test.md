# Manual smoke test — quick start check

Fast check that the project starts and the integrated pipeline runs. For the
full per-module and integration checklists see `docs/TEST_PLAN.md` and
`tests/integration-test.md`.

## Steps

1. `npm install`
2. `npm run dev`
3. Open the URL that Vite prints (default http://localhost:5173).

## Expected result

- [ ] A full-screen WEBGL canvas opens with a dark background.
- [ ] The **3D fox** is visible, textured with the evolving Gray–Scott pattern
      (its skin changes over time with no interaction).
- [ ] The model can be orbited with the mouse and zoomed with the wheel
      (`orbitControl`).
- [ ] The top-left panel shows Feed / Kill / Speed sliders, the Palette
      selector, the Preset buttons and Pause / Reset / Randomize.
- [ ] "Pause" freezes the pattern and "Resume" continues it.
- [ ] The browser console shows no errors.
- [ ] `npm run build` finishes without errors.

## Notes

The skin texture is the real Gray–Scott `B` field produced by
`ReactionDiffusion` → `TextureGenerator`; it is never a static image. If the
OBJ or the Phong shader fails to load, `AnimalRenderer` falls back to a simple
lit shape and a notice appears at the bottom-left, but the normal path shows
the textured `Fox.obj`.
