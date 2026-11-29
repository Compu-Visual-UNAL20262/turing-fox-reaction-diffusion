Fox.obj is the project's 3D model. Keep any auxiliary files it requires here.

Note: Fox.obj declares `mtllib Fox.mtl` (material Fox_Mat), but Fox.mtl is not
present in this folder. Either add the licensed Fox.mtl or verify at runtime
that p5 loadModel() tolerates its absence (the skin color comes from the
Gray-Scott texture, so the material may be cosmetically unnecessary).

Before integration, complete docs/ASSET_SOURCES.md and verify UV (vt) and
license.
