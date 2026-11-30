# V16.1.1 engineering follow-up — uncommitted, incomplete

## Implemented experiment and boundaries of evidence

The production player controller now offers an optional streamer motion guard. For controller-driven motion, it clips the intended movement against unloaded chunk rectangles expanded by 12 world units (the player's rotated capsule is approximately 11 by 6 units), allowing retreat from a margin. The world also applies it to clamping and predator knockback, and preflights the 3×3 destination before the explicit debug/retreat warps. These are experimental changes: they are **not a guarantee that the player can never reach missing terrain**. Startup without a valid spawn floor, other direct repositioning, collision-slide behavior, uncovered terrain within an otherwise loaded chunk, and camera/clamp discontinuities require additional implementation and tests. No guarantee of smooth movement under failure or fast scrolling is made; a blocked missing neighbor visibly stops the player.

With custom Linux Godot 4.7.2 headless, `game/tests/v161_boundary_readiness.gd` injected an invalid in-memory chunk at (2,-2), drove the real controller toward its boundary with environmental collisions disabled, observed the 12-unit margin stop, rejected a warp into the bad destination, and crossed after the two-second retry. Exit 0, zero assertions; injected `[V161 STREAM]` errors are expected. This is one cardinal approach, not a full failure, sliding, or gameplay matrix. `game/tests/v161_production_stream_failure.gd` also passed its invalid-record/retention/retry/duplicate scenario; neither test exercises real missing files or render output. Some runs of these tests still report shutdown leaks; a later failure-test run did not, while the boundary test reported four leaked objects. The normal production smoke passed after its synthetic V13 controller-direction matrix was explicitly isolated from the streaming gate; the gate has its separate test.

Texture preflight now hands its already-loaded floor texture directly to chunk construction rather than requesting the floor twice; this is a code-path reduction, not a measured frame-time improvement. The flag `--v161-no-halo` is provided for comparisons and must not be taken as a verified production setting.

## Halo measurement and composition

Two independent runs of `v161_stream_halo_headless.gd` at the same `(1024,-768)` position after 30 process frames, custom 4.7.2 Linux headless build:

| | Disabled | Enabled | Difference |
|---|---:|---:|---:|
| Loaded chunks | 9 | 16 | 7 |
| Streamed nodes | 879 | 1259 | 380 |
| Engine-wide static memory bytes | 116,492,259 | 126,457,039 | 9,964,780 |
| GLF tuft Sprite2D | 666 | 913 | 247 |
| Other Sprite2D | 74 | 122 | 48 |
| Node2D | 77 | 124 | 47 |
| StaticBody2D | 31 | 50 | 19 |
| CollisionShape2D | 31 | 50 | 19 |

The seven extra coordinates were `(0,-2), (2,0), (0,-3), (0,-1), (1,0), (3,0), (0,0)`; these are outside the core ring. The body/shape counts mean the halo is also retaining distant physics, not just silhouettes. Tufts account for most additional nodes. Engine static memory is process-wide and includes other initialization; separate-process differences are not exclusive per-chunk allocations. The values are from a rendererless, non-Windows build and do not measure GPU memory or establish Intel HD 3000 viability. The existing halo still instantiates complete chunks, including ground, tufts, physics and props; it has **not been optimized** to strip unnecessary content because doing so safely requires a validated camera/asset extent and promotion/demotion design. There is no evidence yet that scenery is always ready before visible, or that runtime frame times improved.

Reproduce after project import:

```powershell
& $godot --headless --path game --script res://tests/v161_stream_halo_headless.gd -- --v161-no-halo
& $godot --headless --path game --script res://tests/v161_stream_halo_headless.gd
& $godot --headless --path game --script res://tests/v161_boundary_readiness.gd
& $godot --headless --path game --script res://tests/v161_production_stream_failure.gd
& $godot --headless --path game res://tests/smoke_runner.tscn
```

## Shutdown investigation

With `--verbose`, the untouched `5ff4122` baseline smoke reported 24 leaked ObjectDB instances and 9 resources still in use: four SFX WAVs (`acoustic_lens_chime`, `insight_discovery`, `blight_static`, `glider_mimic_call`), three R05 ambient WAVs (`r05_katabatic_wind_loop`, `r05_wind_flute_cliff_loop`, `r05_resonance_scar_hum`), and the two GLF ambient WAVs (`glf_meadow_breeze_loop`, `glf_river_cascade_loop`); leaked instances were audio streams/playbacks. The same leak signature was observed before this follow-up, so the warnings are not evidence that the new chunk guard caused them.

The smoke runner used `queue_free()` and immediately quit. The uncommitted test cleanup now stops 2D/3D/non-positional audio and allows a short process interval for deferred cleanup. One current headless smoke run passed with no leak/resource warning. A separate baseline experiment with cleanup still reported six unnamed WAV/playback instances and no named resources. The boundary and failure tests still report leaks on shutdown. This is evidence of a shutdown/test-harness issue and improvement in one smoke run, **not proof that all production leaks are fixed**; repeat and investigate remaining instances on the official Windows binary.

## Still missing

No additional handcrafted geography or measured reachable-area increase has been implemented. No complete visual silhouette audit, live graphical capture, target hardware timings, collision-continuity proof, all-direction boundary test, or Windows verification has been performed. Existing Windows route and profiling guidance are in `RECOVERY_STATUS.md`; it must not be mistaken for evidence of a successful traversal. Acceptance remains open; no V16.2 and no PR merge.
