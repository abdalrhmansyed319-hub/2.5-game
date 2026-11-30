# V16.1.1 northward expansion — working tree, not accepted

## What changed

Ten new 512×512 chunks extend the existing S02/S04 footprint northward from y=-1536 to y=-2560, x=-512 to 2048. The old floor assets and all 18 protected sprite PNGs were retained. A separate manifest adds new boundary and upper-river colliders and removes the two former northern rim colliders only when the ten new chunk JSON and texture paths exist. The camera and player north limits extend with that manifest. This is not a V16.2 region or new civilization.

The new authoring definition (`v161RecoveryWorldDef.ts`) explicitly places 84 individual props in two connected compositions: the sunward S02 meadow rise and its eastern loop, and the upper S04 riverbanks with a second cascade, ford and west-bank alcove. Paths, banks, river and tuft-rich terrain are baked by the separate recovery painter; their base textures use deterministic synthesis, not individually hand-painted pixels. The prop composition and path control points are curated. This is an **unreviewed first implementation**, not a claim of final art quality: visual density, seams, river collision alignment and route readability need actual rendered review. `buildV161RecoveryExpansion.ts` refuses to overwrite existing chunk files by default and never builds or changes the protected sprites. The existing V16.1 builder must not be run over protected assets.

The integrated route is intended to go from the S01 gateway to the S02 crossroads `(1024,-96)`, north past the amphitheater, along the rise `(1030,-1600)` and eastern loop `(1450,-2010)`, then west to the upper ford `(360,-1810)` / `(-240,-1850)` and the cascade bank `(250,-2200)`. The S04 hollow-log crossing remains around `(-103,-680)` on the original route. **This is a proposed route, not a recorded continuous playthrough.**

## Reachability comparison (headless physics-grid estimate)

`game/tests/v1611_reachable_area_probe.gd` loaded all authored prop collision chunks simultaneously in each checkout, sampled a 32-unit grid using a 12-unit circle against collision mask 11, applied the production clamp and floor footprint, and flood-filled four-neighbor cells from near `(1024,-96)` with shape sweeps between adjacent cells. Using the same custom Linux Godot 4.7.2 headless build and probe on `5ff4122` versus this working tree:

| | Baseline | Expansion | Difference |
|---|---:|---:|---:|
| Connected sampled cells | 2,861 | 4,947 | +2,086 |
| Estimated connected area (world-unit²) | 2,929,664 | 5,065,728 | +2,136,064 (+72.9%) |
| Connected sampled cells north of old y=-1370 clamp | 0 | 2,086 | +2,086 |

This is a **sampled, conservative-ish approximation**, not an exact continuous walkable area: the circle differs from Mara's foot capsule, cell resolution can miss narrow features, and the probe preloads all props and uses static physics rather than actually walking the streamed world. It excludes areas outside its specified survey bounds and does not account for performance, visual ground coverage, camera and moving gameplay systems. It found all six route checkpoint cells reachable from its start. `reachable_area_probe.png` is the labeled grid-map output, **not a Godot gameplay screenshot**. Results should be repeated and supplemented by manual continuous traversal before acceptance.

## Boundary audit and fixes

Three existing split titan crown/trunk ownership pairs were found: `s02_titan_east_1`, `s04_titan_gorge_e2`, `gw_titan_w`. Their crown JSON placements now share their respective trunk owner chunk, with positions unchanged, and the original builder's assignment logic is updated to preserve that pairing. This prevents the pair being independently unloaded by chunk ownership. It does not prove correct y-sort, offscreen culling, complete silhouettes, or halo readiness in real gameplay. The broad-base crown pairing from the earlier experimental commit also remains visually unverified. A full route-wide large-asset/atlas/camera audit is still required.

## Verification and open defects

- Custom Linux 4.7.2 headless production smoke passed; a later run reported six leaked ObjectDB instances at exit. The production failure and player-boundary failure-injection tests passed, but reported 14 leaked instances and five resources in use at exit in that run. The expected injected error logs are not unexpected defects.
- Full Pixel Forge suite passed: 20 suites / 101 tests; TypeScript typecheck passed. The added tests check chunk data and paired crown ownership, not rendering. All 18 protected sprite hashes matched.
- No Windows, working graphical renderer, screenshot, gameplay video, Intel HD 3000 measurement, or before/after frame-time measurement is available here. The pre-existing halo's node/memory overhead has not yet been optimized. The motion gate and newly opened boundaries are not a proof that missing terrain can never be reached. See `ENGINEERING_FOLLOWUP.md` for known safety and shutdown caveats.

## Windows manual review

Import with the official Windows Godot 4.7.2 console executable, then run the smoke and failure tests listed in `ENGINEERING_FOLLOWUP.md`. Launch the actual world with `-- --v161-profile`; at 640×360 native viewport and the intended integer display scale, walk the proposed route above in both directions without F8 warps. Record continuous video, frame-time trace, node count, GPU/driver, RAM/VRAM and settings. Observe terrain coverage, ford/cascade collisions, S01-to-S02 transitions, y-sort, crown ownership across chunk transitions, seams, and viewport clipping. Compare halo-on and `--v161-no-halo` at identical positions only as a diagnostic; the no-halo option may pop scenery. Capture actual Godot screenshots at each landmark and revisit every large prop from neighboring camera positions. Do not treat offline plates or the collision-grid map as screenshots.
