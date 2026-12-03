# Manual smoke test — quick start check

Fast check that the project starts and the integrated pipeline runs. For the
full per-module and integration checklists see `docs/TEST_PLAN.md` and
`tests/integration-test.md`.

## Steps

1. `npm install`
2. `npm run dev`
3. Open the URL that Vite prints (default http://localhost:5173).

## Expected result

- [ ] A full-screen WEBGL canvas opens with a dark radial studio backdrop.
- [ ] The **3D fox** is visible, textured with the pre-warmed evolving Gray–Scott pattern in the default `fox` palette.
- [ ] The model can be orbited with the mouse and zoomed with the wheel (`orbitControl`, clamped zoom).
- [ ] The top-left panel (or bottom sheet on mobile) shows Growth (`feed`), Decay (`kill`), and Speed sliders, the 5 Palette swatches, the Preset buttons, and Pause / Reset / Randomize.
- [ ] Switching a Preset (`default`, `coral`, `mitosis`) updates parameters and restarts the animation.
- [ ] "Pause" freezes the pattern and "Resume" continues it (`Space` shortcut also works).
- [ ] The browser console shows no errors.
- [ ] `npm run build` finishes without errors.

## Notes

The skin texture is the real Gray–Scott `B` field produced by
`ReactionDiffusion` → `TextureGenerator`; it is never a static image. If the
OBJ or the Phong shader fails to load, `AnimalRenderer` falls back to a simple
lit shape and a notice appears at the bottom-left, but the normal path shows
the textured `Fox.obj`.
