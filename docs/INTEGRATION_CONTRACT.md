# Integration contract

Defines exactly how data passes between modules. Together with
`docs/INTERFACES.md` it is the **source of truth**: no member assumes how
another module works internally; they only depend on what is written here.

If an implementation needs to change a contract:

1. document the reason;
2. modify `docs/INTERFACES.md`;
3. modify this file;
4. update the affected consumers;
5. state it explicitly in the Pull Request.

## Full data flow

```text
State (Angel)
  │  parameters: feed, kill, dt, stepsPerFrame, paused, palette
  ▼
ReactionDiffusion (Farid)
  │  getB()
  ▼
Float32Array B   (length width*height, order y*width + x, values 0..1)
  ▼
TextureGenerator (Ariadna)
  │  updateFromField(B) → getImage()
  ▼
p5.Image         (dynamic texture, reused; not recreated per frame)
  ▼
AnimalRenderer (Nicolas)
  │  setTexture(image) + setLighting(...) + draw()
  ▼
Phong Shader (phong.vert / phong.frag)
  ▼
WEBGL canvas
```

Control flows in the reverse direction only as actions:

```text
ControlPanel (Ariadna) --onAction--> App (Angel) --> State --> modules
```

## Per-module contracts

### ReactionDiffusion (Farid)

| | |
|---|---|
| Input | `width`, `height`, `params` ({ DA, DB, feed, kill, dt }) |
| Output | `Float32Array B` of length `width*height`, order `y*width + x`, finite values 0..1 |
| Methods | `step(n)`, `setParameters(p)`, `reset(opts)`, `randomize(seed)`, `getB()` |
| Does not do | p5, DOM, color, geometry |

### TextureGenerator (Ariadna)

| | |
|---|---|
| Input | `Float32Array B` (same format and order as above) |
| Output | `p5.Image` (same instance reused) |
| Methods | `setPalette(name)`, `updateFromField(B)`, `getImage()` |
| Palettes | `'fox'` (default), `'frog'`, `'ocean'`, `'lava'`, `'mono'` |
| Does not do | simulation, 3D model |

### AnimalRenderer (Nicolas)

| | |
|---|---|
| Input | `texture` (p5.Image), `lighting` (object), camera (p5 / orbitControl) |
| Output | 3D fox rendered on the WEBGL canvas |
| Methods | `setTexture(image)`, `setLighting(cfg)`, `draw()` |
| Does not do | chemistry, palettes |

### ControlPanel (Ariadna)

| | |
|---|---|
| Input | `ui.update(state)` (flat snapshot of the state) |
| Output | actions via `onAction(action)` |
| Does not do | touch the solver arrays, call the shader |

Actions (canonical form `{ type, ... }`):

```text
{ type: 'parameter', key: 'feed'|'kill', value }     // SET_FEED / SET_KILL
{ type: 'speed', value }                             // SET_SPEED
{ type: 'palette', name: 'fox'|'frog'|'ocean'|'lava'|'mono' } // SET_PALETTE
{ type: 'preset', name: 'default'|'coral'|'mitosis' }// SET_PRESET (applies feed/kill and resets/prewarms pattern)
{ type: 'simulation', action: 'reset' }              // RESET
{ type: 'simulation', action: 'randomize' }          // RANDOMIZE
{ type: 'simulation', action: 'pause'|'resume' }     // TOGGLE_PAUSE
```

## Frame order (App, Angel)

```text
if (!state.paused) rd.step(state.stepsPerFrame);
textureGen.setPalette(state.palette);
textureGen.updateFromField(rd.getB());
animal.setTexture(textureGen.getImage());
animal.draw();
```

## Invariants no one may break

- The shape and order of the B array (`y*width + x`) are fixed.
- The texture is generated from B; it is never a downloaded image.
- Phong lighting is independent of the texture.
- The UI never writes directly to the solver or the shader.
- The global state lives only in `State.js`; `config.js` provides the default
  values.
