# Manual smoke test — Milestone 0

Quick check to confirm that the project base starts. It does not cover the
final modules (solver, texture, fox, Phong); those arrive in later milestones
(see docs/TEST_PLAN.md).

## Steps

1. `npm install`
2. `npm run dev`
3. Open the URL that Vite prints (default http://localhost:5173).

## Expected result

- [ ] A full-screen WEBGL canvas opens, dark background.
- [ ] A provisional 3D sphere is visible, textured with an animated grayscale
      pattern (placeholder of the B field).
- [ ] The sphere can be orbited with the mouse (`orbitControl`).
- [ ] The top-left panel shows feed/kill/speed/palette/state.
- [ ] The "Pause / Resume" button stops and resumes the pattern animation.
- [ ] The browser console shows no errors.
- [ ] `npm run build` finishes without errors.

## Notes

The pattern is NOT real Gray-Scott yet: it is a placeholder to verify the
solver -> texture -> renderer flow. Farid replaces it in his branch.
