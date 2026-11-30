# VERDANT SIGNAL — V16.1 Northern Expansion Acceptance Report

## Decision: NOT ACCEPTED — graphical and hardware review outstanding

Working branch: `arena/1d52d1b9-2-5-game`. The recovery work builds on `5ff4122fd8f017e0b3f676ffbe60d084b01ffffb`. This is a documented, unaccepted engineering checkpoint, not V16.1 acceptance. Main and PR #1 remain untouched; subsequent roadmap work is no longer categorically paused.

The expansion adds ten northern floor/placement chunks, a new boundary/river-collider manifest, explicit path and prop compositions and a motion readiness guard. It is not established to be seamless or beautiful in the actual renderer. The current two-chunk halo is not yet optimized, its visibility lead is unproved, and starting in missing terrain, unusual direct movement, camera transitions, all failure types and all collision-slide cases remain unproved. A complete visual audit and actual Windows gameplay are mandatory before acceptance.

## Continuous headless controller route — actual measured test, not a rendering test

On a custom Linux Godot `4.7.2.stable.custom_build`, `game/tests/v1611_continuous_route.gd` instantiated the production world, built a conservative collision-grid route by preloading every authored chunk, unloaded those planning-only chunks, prepared one S01 starting position, then advanced the actual cardinal player controller with normal streamer and collisions. No waypoint teleports occurred after the single initial setup. It checked the player's center chunk was loaded each tick. Preloading for planning warms resource/JSON caches, and checking a center coordinate does not prove full foot coverage, valid ground inside a loaded chunk, early scenery readiness or absence of pop-in. The test ran headless, not on Windows or a GPU.

Actual checkpoints, in order: `(1088,320)` S01 → `(1024,-96)` crossroads → `(1024,-1600)` northern rise → `(1440,-2016)` eastern loop → `(352,-1824)` eastern upper ford → `(-224,-1856)` west bank → `(-96,-672)` lower S04 bridge approach → `(256,-1088)` cascade approach. Result: PASS; 248 planned grid waypoints, 5,800 controller ticks, 7,910.1 world units of accumulated movement, 100.76 s wall elapsed in the profiled run. This does not prove a human-readable route or visual continuity. Log: `docs/v161_living_spine/recovery/headless_route_profile.log`.

A separate `game/tests/v161_boundary_readiness.gd` injected an invalid neighboring record and drove the production player toward the boundary, with environmental collision mask intentionally disabled to isolate the gate; it observed the stop, rejected a warp, then crossed after retry. `v161_production_stream_failure.gd` tested invalid record bookkeeping, retention, retry and duplicate suppression. Both returned zero assertions; expected injected `ERROR` logs appear in their saved logs. Actual missing-file, all-direction, real-collision and repeated-failure cases remain outstanding.

## Area and maps

Identical custom-engine 32-unit collision-grid probes, with a 12-unit circle, shape sweeps and all authored prop chunks preloaded, produced 2,861 connected cells (2,929,664 world-unit²) at `5ff4122` and 4,947 cells (5,065,728 world-unit²) in the current working tree, an estimated +2,136,064 (+72.9%). This is a bounded sampled estimate, not an exact measured polygon or evidence of visual terrain; it differs from the player's capsule and may miss narrow openings. The route run above is a separate controller test, not the basis of this estimate.

- `docs/v161_living_spine/recovery/world_floor_before_after.png`: same-scale **offline baked floor composites**, labels S01, S02, S04 and all ten new chunks; no props or renderer, not screenshots.
- `docs/v161_living_spine/recovery/reachable_area_probe.png`: labeled **collision-grid visualization**, not gameplay imagery.
- No genuine graphical Godot screenshots or video were obtainable here; no graphical renderer, Windows or `/dev/dri` was available. Neither map substitutes for them.

## Cropping / ownership audit

The static inventory `docs/v161_living_spine/recovery/asset_boundary_inventory.csv` covers 240 GLF JSON placements and 172 S01 scene Sprite2D placements, including source frame dimensions, alpha-edge contacts, owner/anchor mismatch and declared layer. It excludes floor/light overlays and is not a renderer audit. There were 42 placements with one or more nontransparent frame-edge pixels; these include intentionally cropped titan trunks, broad-base trees, and terrace edges. Edge contact alone is not proof of a visible defect. S01 scene positions in the inventory are parent-local and visibility, final transforms, shadow, canvas z-order, shader, occlusion, animations and camera culling are not assessed.

Corrections made in the working tree: co-owned `s02_titan_east_1_crown`, `s04_titan_gorge_e2_crown`, and `gw_titan_w_crown` with their corresponding trunks, preserving each position; the original builder is updated so it does not re-split those pairs. The previously committed `5ff4122` proposed a separate crown for the three V80 broad-base placements, still visually unverified. The inventory also finds `s04_tree_delta_w2` with an anchor in an unavailable apron chunk and nearest owner `(-1,-1)`; no change was made because its correct culling/lifetime needs visual review. The three co-owned crowns deliberately have owner/anchor chunk differences. No other cropping fix is claimed. Large trees, roots, landmarks and all adjacent camera states still require an actual visual audit; detached lower trunks and layering have not been ruled out.

## Headless performance measurements — not target hardware

The profiled controller route above reports, **after** the `BEGIN LIVE STREAMING` marker: 42 GLF load calls, median 14.711 ms, p95 17.529 ms, maximum 20.569 ms; 37 unload calls, median 0.620 ms, p95 2.896 ms, maximum 3.091 ms. Unload timings exclude deferred freeing, GLF load timings exclude legacy/non-GLF loads, and these are CPU function timings, not GPU timings. During the same warm-cache run, sampled peak streamed subtree count was 1,938 nodes and sampled engine static memory peak was 135,780,487 bytes (process-wide). The largest maximum in the opt-in 600-frame `delta` windows after the marker was 149.743 ms; headless frame deltas are quantized and include scheduling, and cannot be compared to Windows gameplay. Controller-step maximum was 1.439 ms and excludes world streaming work. No frame-time improvement or Intel HD 3000 compatibility is claimed.

The previous controlled headless halo comparison at `(1024,-768)` gave 879 vs 1,259 streamed nodes, i.e. +380: 247 tuft sprites, 48 other sprites, 47 Node2D, 19 static bodies and 19 collision shapes. Process-wide static memory was 116,492,259 vs 126,457,039 bytes (+9,964,780). Full chunks, including distant floor, tufts and physics, remain in the halo; it is not yet optimized. A diagnostic no-halo flag exists, but visual pop-in and gameplay implications have not been evaluated.

## Shutdown resource warnings

Verbose baseline `5ff4122` smoke reported 24 leaked ObjectDB instances and nine still-used WAV resources. These include four SFX, three R05 ambience files and the two GLF ambience WAVs. Test-runner audio shutdown cleanup reduced warnings in some runs; the latest expansion smoke reported six leaked objects and no named-resource error. The latest boundary and chunk failure tests each reported 14 leaked objects and five still-used resources. Verbose boundary output identifies `r05_katabatic_wind_loop.wav`, `r05_wind_flute_cliff_loop.wav`, `r05_resonance_scar_hum.wav`, `glf_meadow_breeze_loop.wav`, and `glf_river_cascade_loop.wav`; leaked instances are audio streams/playbacks. Logs: `headless_baseline_smoke_verbose.log`, `headless_boundary_verbose.log` and the saved smoke/failure logs in the recovery folder. This is consistent with audio playback/shutdown lifetime, but its exact root cause and severity in a normal graphical session are unresolved; it is not proven harmless or fully fixed.

## Test and preservation results

- Production Godot headless smoke, controller route, chunk failure and boundary failure tests: passed assertions, with the shutdown warnings above. Custom engine is not the official Windows binary.
- TypeScript typecheck passed; full Vitest suite: 20 suites / 101 tests passed. Static tests do not establish runtime visuals.
- `sha256sum -c docs/v161_living_spine/audit/baseline_sprite_sha256.txt`: all 18 protected sprites matched; source assets were not regenerated. `git diff --check` passed.

## Windows acceptance procedure

Import with the official Windows Godot 4.7.2 console executable. Run `game/tools/run_v161_vertical_slice_verification.bat`, and run the three headless scripts named above after import. Launch `res://world/rimlands_prototype.tscn -- --v161-profile` and walk the listed route continuously in both directions without debug warps. At the actual 640×360 viewport and integer display scaling, record uninterrupted video and graphical screenshots at the S01 gateway, crossroads, rise, eastern loop, upper ford, west bank, lower bridge and cascade. Review every oversized prop from neighboring chunk states; record terrain gaps, culling, Y-sort, atlas clipping, missing lower trunks and collision transitions. Repeat cold/warm route and failures with comparable profiler traces, frame-time percentiles and GPU/RAM/VRAM measurements on target hardware; compare halo enabled/disabled only as a diagnostic. Do not infer target performance from the rendererless numbers above.

## Subsequent movement-guard regression (autonomous development mandate)

The initial overlapping-margin rule allowed a diagonal move further into a missing neighbor whenever another component increased distance from the neighbor's center. The guard now permits retreat only toward a nearest rectangle face (including equal-distance corner faces). `game/tests/v161_motion_guard_geometry.gd` checks four directions, diagonal deeper motion, retreat, tied faces and ordinary segment crossing; it passes on the custom headless 4.7.2 build. The production-controller injected boundary test still passes, and the full seven-leg controller route again passed (5,800 ticks / 7,910.1 units). Saved logs are `headless_boundary_guard_retest.log` and `headless_route_guard_retest.log`; the latter again reported 14 ObjectDB instances and five resources at shutdown. This geometric change does not prove collision-sliding safety or visual continuity; performance numbers earlier in this report predate it. Typecheck, 101 Vitest tests and all 18 protected hashes passed after the change.

## Subsequent west-edge streaming investigation

New opt-in per-sync, legacy-load and slow-frame correlation showed one headless live-route transition into `(-1,-4)` taking 165.343 ms synchronously, followed by a 145.381 ms frame-delta sample. A separate controlled setup (`game/tests/v161_stream_west_transition.gd`) measured 167.291 ms synchronously, including three legacy TileMap chunk constructions at `(-2,-5)`, `(-2,-4)` and `(-2,-3)` taking 59.328, 57.123 and 48.117 ms. This identifies a concrete source of a west-edge spike, not necessarily every frame hitch; profiling includes logging overhead, and headless deltas include scheduling.

Production legacy terrain generation now computes sand and moss masks together, sharing the same four corner-elevation calculations instead of calculating each twice. The production code retains the previous single-threshold function as the reference for `v161_terrain_mask_equivalence.gd`; all 148,225 coordinates in the tested domain matched exactly. One subsequent isolated sample reported 137.799 ms (individual legacy loads 47.506, 48.918 and 38.692 ms), with its core ready. These are single unpaired observations, not statistically rigorous benchmarking, not a target-hardware claim, and still far too slow to demonstrate seamlessness. The separate post-change seven-leg headless controller route and production smoke passed; the stream failure test passed with 14 leaked objects/five audio resources, while the latest smoke reported six leaked objects. Test results vary across runs. Full Vitest: 20 suites/101 tests, typecheck and protected hashes passed. No terrain or art was removed.

Logs `headless_west_baseline.log`, `headless_west_optimized.log`, `headless_route_correlated.log`, `headless_route_combined_masks.log` and `headless_smoke_combined_masks.log` are saved in the recovery directory. Profiling-enabled logs from different runs are not a like-for-like target GPU comparison; the combined-mask route ran concurrently with other tests. Further optimization, rendered verification and official Windows testing remain open.

## Subsequent opt-in west prefetch experiment

`--v161-prefetch-west` schedules the three legacy chunks immediately west of the Great Forest while the player is still in column zero. It is **disabled by default**: it does not solve the expensive individual build calls, and memory, visual and target-hardware consequences need review. It uses the existing one-item-per-frame queue and retains the synchronous essential core, including safe fallback if the player crosses before preparation finishes; it does not introduce a loading screen or replace terrain. This is an experiment, not an accepted streaming optimization.

Three sequential headless fixture pairs (after the combined-mask optimization, profiling on) compared the same position and drained queue. With prefetch disabled, boundary synchronization was 139.306 / 149.599 / 185.589 ms; with it enabled, 2.079 / 2.086 / 2.241 ms. The preparation work was shifted earlier, not eliminated: max measured single pending call was 47.888–51.224 ms with prefetch (vs 18.343–19.719 ms without). At the prepared position, streamer count was 2,361 vs 1,545 nodes (+816), and process-wide engine static memory was 133,854,129 vs 128,573,957 bytes (+5,280,172). These are separate process measurements and not GPU memory. Three legacy chunks contain generated props as well as TileMap cells.

A live headless controller route with the flag completed the same 5,800 ticks and 7,910.1 units; the tested west-bound sync was 3.105 ms, but three adjacent preparation frames had delta samples 82.752, 96.544 and 89.648 ms, and peak sampled streamed nodes reached 2,510. This is not a smoothness pass. The run logged 14 leaked ObjectDB instances and five resources at shutdown. The fixture compared 8,673 nonempty west terrain cells and produced the same SHA-256 (`4cf2349727f15d85734a55f916a01743dba3b4abcd11abf9e1975c52ac5814f8`) in both modes; that covers tile source/atlas/alternative only, not prop behavior, rendered appearance or collision geometry. Later fixture checks showed old west chunks unload when leaving the area, and an immediate crossing before the queue drains still prepares the core. The production failure-injection test passed with the flag enabled (four leaked instances in that run). Typecheck, 101 tests, parser and 18 protected hashes passed. Logs `headless_prefetch_{off,on}_{1,2,3}.log`, `headless_prefetch_regression_{off,on}.log`, `headless_prefetch_failure.log` and `headless_route_prefetch.log` are in the recovery folder. No Windows/GPU/visual acceptance is implied.

A subsequent isolated phase breakdown found the tile-population pass took 34.858 / 34.802 / 29.714 ms of the first westward three legacy chunk loads (46.804 / 47.202 / 37.954 ms total); the remainder includes props and bookkeeping. This points to both tile population and prop creation as optimization targets. `headless_west_phase_breakdown.log` records the instrumented run; timings do not include deferred rendering/physics work.

## Subsequent collision-slide regression and correction

An angled `SegmentShape2D` synthetic wall and the real production `PlayerController` / streamer exposed that checking only requested motion was insufficient: `move_and_slide()` pushed the player to x=1012.544 while the east neighbor was invalid and the expanded safety boundary was x=1012. The pre-fix test intentionally fails, recorded in `headless_slide_before_fix.log`. The controller now checks actual displacement after `move_and_slide` with the same streamer guard. If the guard rejects any of it, the controller returns to the position before that step and clears velocity rather than projecting the player into a potentially solid intermediate point. In the identical headless fixture it held at x=1011.977 and, after the bad record was cleared and the core reloaded, slid to x=1061.084. The fix may produce a noticeable stop near a missing neighbor, and restoration when already overlapping geometry, interpolation, other angled surfaces and normal gameplay require further tests; it does not prove every collision path safe.

`v161_boundary_directions.gd` separately used the real controller and invalid records in all four cardinal directions, with environmental collisions disabled. It verified approach to the 12-unit margin, retreat and movement after explicit core reload in each direction. `headless_boundary_four_directions.log` records PASS (with 14 leaked objects and five resources). These tests complement, not replace, real-collision and visual testing. Following the fix, the production smoke and seven-leg headless route passed; the latter again ran 5,800 controller ticks / 7,910.1 units. The headless slide test reported six leaked objects and one resource; shutdown counts vary. Typecheck and 20 suites / 101 tests passed, and all 18 sprite hashes matched. Saved logs: `headless_slide_after_fix.log`, `headless_smoke_post_slide_fix.log` and `headless_route_post_slide_fix.log`.

An additional full-precision, per-chunk lazy corner cache was tested in three alternating headless fixture pairs. It preserved the west TileMap-cell digest, but timings overlapped the uncached measurements and an outlier worsened; no reliable benefit was demonstrated. The cache and its flag were removed, preserving the prior production implementation. Raw observations are `headless_corner_cache_{off,on}_{1,2,3}.log`; those logs describe an experiment, not the current source.

## Subsequent audio lifecycle fix and remaining leaks

The production world's ambience updates start two looping players on the persistent `AudioDirector` autoload. A new headless lifecycle test showed that the coast and forest loops **kept playing after the production world was freed**, including on return to the boot scene. In the pre-fix four-cycle run this produced eight failed assertions. The world now asks `AudioDirector.stop_world_ambience()` on exit; this stops its coast, forest and resonance voices, while subsequent world updates start the loops again. Four create/free cycles then passed: nine world audio-player nodes per cycle, five playing during the world, all world-owned audio player weak references cleared, global loops stopped after each exit and restarted on the next entry. Scene node count returned to the baseline of 11 on each cycle. Object count warmed from 1,830 to 1,854 and stayed at 1,854 during those four cycles; that observation does not prove that all resources are released or that longer sessions cannot leak.

In an earlier verbose lifecycle run the remaining four leaked ObjectDB instances were two duplicated `AudioStreamWAV` streams and two `AudioStreamPlaybackWAV` objects. Their instance IDs match the playing `CoastalAmbiencePlayer` and `ForestAmbiencePlayer` stream/playback IDs from the same fixture (`headless_audio_cycle_original_verbose.log` and `headless_audio_autoload_identity.log`; Godot's verbose ID display is unsigned while GDScript's is signed). This connects that *particular* warning signature to persistent global playback, not necessarily every prior shutdown warning. The fixed lifecycle run allowed 0.5 s after each world free and exited without an ObjectDB warning in that run; a clean run is not proof that shutdown is globally fixed.

Other fast-exit tests continue to report audio warnings after this fix: the boundary test reported 10 leaked instances and five named WAV resources (three R05 ambience, two GLF ambience), and the angled-slide test reported 16 and six named WAV resources (the same five plus `step_grass.wav`). Their cause and behavior on the official Windows audio driver remain unresolved; do not suppress the warnings or assume them harmless. Production smoke, boundary, slide and four-cycle lifecycle tests passed their assertions; TypeScript typecheck and 20 suites / 101 tests passed; 18 protected hashes matched. Relevant logs are `headless_audio_transition_before_fix.log`, `headless_audio_transition_after_fix.log`, `headless_audio_boundary_verbose.log`, `headless_audio_slide_verbose.log` and `headless_smoke_audio_fix.log`. No audible output was verified in the headless environment.

## Subsequent northern expansion fail-safe validation

The prior loader checked only that the expansion manifest contained ten entries and that declared resources existed. Ten duplicates or a missing collider could therefore remove the original northern rim despite an incomplete replacement; `ResourceLoader.exists()` also returned true when the imported texture target had been removed. The loader now validates the ten distinct expected integer coordinates, exactly the two permitted removed-rim IDs, all nine current replacement-collider IDs with finite positions and positive finite dimensions, and each chunk's parsed coordinates, floor reference, prop/tuft array presence and actual 512×512 loadable floor texture before removing the old rim. These checks are specific to the current authored manifest and must be updated alongside any future deliberate revision. They do not establish correct collider placement, valid prop contents or visual quality; streaming still validates resources as chunks are loaded.

`v161_manifest_guard.gd` checks the actual manifest, duplicate/fractional/out-of-range coordinates, duplicate removal IDs and malformed colliders; with the valid data the production world installed all 15 resulting boundary shapes and removed the two old rim shapes. In a disposable imported project copy only, three separate runs injected a duplicate manifest coordinate, mismatched chunk JSON coordinate and physically missing chunk JSON; all retained the original eight boundary shapes including both old rims. Removing both the source PNG and its imported texture likewise retained the old rim after the fix. Removing only the source PNG while retaining the valid imported texture still allowed the expansion, as required for exported/imported resources. Injected error messages in these logs are expected. No repository art was modified for failure injection. Logs: `headless_manifest_{good,duplicate,corrupt_chunk,missing_json,missing_import,source_absent}.log`.

The actual floor load preflight adds startup work. Three alternating, custom-Linux-headless instantiate/add-child samples with the floor-load check temporarily removed were 830.859 / 860.789 / 825.309 ms; with it present 1011.250 / 993.674 / 979.531 ms. These are small, noisy samples, include the rest of world startup and do not measure target GPU memory or frame times; the old rim is retained if floor loading fails. `v161_world_startup_probe.gd` measures the current configuration, and saved pair logs are `headless_preflight_startup_{off,on}_{1,2,3}.log`. No inference of Windows load performance is made.

After the fix, manifest, audio lifecycle and slide tests, production smoke and the seven-leg headless controller route passed; the route again reports 5,800 ticks / 7,910.1 units and 14 shutdown instances / five resources in that run. Typecheck and 20 suites / 101 tests passed; all 18 protected sprite hashes matched. Graphical, real hardware, smoother streaming and audio-cleanup gates remain open.

## Integrated boundary, resource, streaming and audio hardening batch

The expansion preflight and runtime streamer now share `game/world/great_living_forest/chunk_validation.gd`. It verifies exact chunk coordinates, 512-unit origins and floor identities; finite prop positions, allowed source/layer, local unique IDs, safe sprite paths and valid scale/animation metadata; positive finite collision radii and offsets; and valid, in-owner tuft positions and species. Runtime loading also checks actual floor, tuft and prop atlas dimensions before publishing a chunk. Startup additionally checks the northern version/subregion identities, global prop-ID uniqueness across the ten northern chunks, actual loadability of their prop textures and supporting atlas, and sprite-frame width compatibility. This is structural/resource validation, not a visual or artistic audit.

Both base and replacement boundary sets are checked against explicit authored identity, geometry and kind contracts. If the base manifest is missing or malformed, an in-code copy of the eight authored base shapes is installed, expansion remains unavailable and both old rim shapes remain. If expansion preflight fails, no replacement is installed and the full validated base remains. These duplicated contracts and fallback must be updated together with any future intentionally edited manifest; they are not a substitute for visual collision review.

`game/tools/test_v161_failure_matrix.py` copies an imported project to a temporary directory and performs 31 actual failure injections plus two valid controls. It covered malformed/missing manifests, missing or duplicated identities, out-of-range/fractional coordinates, altered/missing/duplicated collider geometry, invalid chunk origin/subregion/version/floor/props/tufts, duplicate props within/across chunks, bad animation and collider data, missing/incorrect imported floors, missing imported props, and missing/altered base boundaries. All 31 cases passed the production boundary check, which verifies the full eight-shape fallback set and old rim; the valid control checks all 15 expected installed shapes. The imported-texture-without-source control also passed. All mutations were confined to the disposable copy. `headless_failure_matrix_integrated.log` records the results; `v161_chunk_schema.gd` checked all 29 authored chunks and ten additional in-memory invalid cases.

Performance remains a blocker. For startup, three uncontended headless instantiate/add-child samples with the full current validation measured 968.939 / 1020.485 / 961.251 ms, with static memory after startup 103,182,733 bytes; this includes all other world setup. A threaded-floor-load experiment produced overlapping timings and was **not adopted**, because a material gain, pending-request cleanup and target memory behavior were not established. Its temporary test logs are `headless_preflight_thread_{sequential,threaded}_{1,2,3}.log`. No validation was removed to improve the numbers.

For streaming, the existing paired sand/moss mask calculation was unrolled without changing outputs. Three isolated headless west-transition samples were 134.061 / 134.200 / 134.450 ms with the former loop and 133.561 / 129.201 / 130.679 ms unrolled. Each had the same 8,673-cell digest; `v161_terrain_mask_equivalence.gd` compared 148,225 coordinates. These are small noisy improvements and the remaining 129–134 ms synchronous transition is **not acceptable evidence of seamlessness**. The opt-in west prefetch still shifts expensive work rather than eliminating it, adds nodes and memory, and remains off by default. `headless_mask_{loop,unrolled}_{1,2,3}.log` contains the paired data. Target FPS, frame-time and memory remain unmeasured.

World exit now explicitly stops global effects as well as world-owned forest and steppe playback; the four-cycle lifecycle check verifies that effects and global loops stop and loops restart in the next world. In three separate verbose fast-exit runs, boundary cleanup produced respectively no warning, 8 objects / 2 named GLF WAV resources, and 14 objects / 5 named R05/GLF WAV resources. Slide cleanup produced no warning once and 16 objects / 6 named steppe/forest/footstep WAV resources twice. The intermittent warning root cause and Windows audio-driver behavior remain open. The teardown improvement is not a blanket leak fix.

Final available checks: normal headless bootstrap, production smoke, 11 dedicated boundary/schema/audio/streaming tests, 31 failure injections, the real-controller seven-leg headless route (5,800 ticks, 7,910.1 units), TypeScript typecheck and 20 suites / 101 tests passed; 18 protected sprite hashes matched and `git diff --check` passed. Several test exits still produced the audio warnings described above. The automated route remains collision-grid-planned and rendererless, not a manual playthrough or graphical acceptance. Raw logs include `headless_manifest_integrated.log`, `headless_chunk_schema_integrated.log`, `headless_audio_lifecycle_integrated.log`, `headless_route_integrated.log`, `headless_smoke_integrated.log`, `headless_boot_integrated.log`, and the warning/clean audio logs in the recovery directory.

**Acceptance remains open.** The Linux custom engine has no graphical driver, no `/dev/dri`, and no Windows/target GPU; real captures, visual asset/collision review, frame-time and memory measurements on target hardware, a human playthrough, and audio cleanup verification remain necessary. No V16.1 milestone or complete game is claimed.

## Subsequent bounded west-edge staging experiment

An opt-in `--v161-stage-west` experiment prepares legacy west-edge TileMap cells in detached, off-tree layers, four rows per process frame. Incomplete stages are neither published nor used as a loaded chunk. Once a stage is complete, its cells and existing deterministic props are installed as a whole chunk ahead of the player's core; one activation is performed per process frame, and staging does not run in a frame already used for GLF halo loading. If the player crosses before a stage is ready, the partial stage is discarded and the existing synchronous core path completes the chunk. Canceled stages and off-tree layer objects are freed on direction changes and world exit. The mode is **disabled by default** and conflicts with the prior `--v161-prefetch-west` flag (the prior flag takes precedence).

Three alternating, isolated custom-Linux-headless fixture runs measured the boundary call at 133.672 / 134.898 / 136.755 ms with the experiment off and 2.296 / 2.383 / 3.803 ms with it enabled *after the queue had fully drained*. This shifts work earlier: total pending work was 280–291 ms vs 125–127 ms; maximum individual pending call was 20.578–24.001 ms with staging vs 20.564–20.781 ms off, including GLF work. At the prepared position the experiment loaded three extra chunks: 2,361 vs 1,545 streamed nodes (+816) and 134,058,025 vs 128,777,589 process-wide static bytes (+5,280,436); sampled peak static was 134,058,105 vs 128,777,589 bytes. These do not include GPU memory, and the test manually advances the queue without real frame pacing. The experiment does **not** reduce total work or establish Intel HD 3000 viability.

The same 8,673-cell source/atlas/alternative SHA-256 `4cf2349727f15d85734a55f916a01743dba3b4abcd11abf9e1975c52ac5814f8` matched in both modes. Tests verify incomplete stages are not published into the live water layer, cancellation frees detached layer objects, immediate crossing uses the synchronous fallback, old chunks unload when leaving, and a forced missing TileSet retains the old core and recovers after restoration. A separate forced world exit freed unfinished detached layers. These tests do not prove all five layers are visually seamless, every collision-slide state is safe, or that ecology and culling are unchanged under real play; additional off-screen legacy props enter the scene early.

An automated real-controller route with staging completed 5,800 ticks / 7,910.1 units; its tested west-core synchronization was 2.962 ms, and 48 four-row stage slices had median 4.162 ms and maximum 5.795 ms; six activations peaked at 20.119 ms in this headless run. The largest reported frame window was 135.142 ms at the initial streaming transition; another later frame sample was 55.168 ms. These `delta` samples include headless scheduling and deferred work. Peak sampled streamed nodes were 2,510 and process-wide static memory 140,865,412 bytes, with 8 leaked objects and two resources reported at exit. No smoothness or target-hardware acceptance is claimed.

After the change, the default-mode and opt-in boundary/failure regressions, 31 disposable-copy failure injections, production smoke, default-mode controller route, typecheck and 20 suites / 101 tests passed; the opt-in staging and failure checks also passed with `--v161-no-halo`. All 18 protected hashes matched and `git diff --check` passed. Logs: `headless_staged_{off,stage}_{1,2,3}.log`, `headless_staged_route.log`, `headless_staged_failure.log`, `headless_staged_no_halo.log`, `headless_staged_default_route.log`, `headless_staged_final_matrix.log`, and `headless_staged_final_smoke.log`. The full graphical review, visible pop-in, fast movement, audio cleanup and Windows/GPU performance gates remain open.

## Detached prop staging follow-up — experimental, default off

The west-stage experiment now builds legacy prop buckets off-tree in a separate preparation step, attaches them only on successful chunk activation, refreshes the flora night state at attachment, and frees detached buckets on cancellation or world exit. Three alternating headless fixture pairs measured maximum activation calls of 20.280–20.772 ms before vs 14.446–15.411 ms with prop staging; the added prop-preparation calls were 2.967–4.345 ms. Maximum pending calls remained 19.231–19.301 ms with props vs 20.357–21.333 ms before. These manually advanced fixtures are not frame-pacing or GPU measurements and do not prove smoother gameplay. Terrain digest was unchanged.

The new equivalence fixture compared detailed node/selected sprite and collider properties in three legacy chunks, a sparse 32-unit physics grid and 59 targeted tree-center collider queries, including a night-state change while staging; fingerprints matched. Cancellation and exit weakrefs, immediate crossing during incomplete terrain preparation, invalid TileSet with both partial and fully prepared props, and core retry passed. The fully prepared invalid-TileSet check directly calls the chunk loader; an integrated player crossing at exactly that stage is still untested. Rendering, all collision geometries, animation and fast movement remain unverified.

A further headless staged controller route passed 248 waypoints/5,800 ticks/7,910.1 units: west sync 2.634 ms, 48 terrain slices median 4.146/max 6.994 ms, six prop builds median 3.505/max 6.142 ms, six activations median 11.533/max 16.968 ms. The max frame window was 142.379 ms and a later sampled frame was 55.168 ms; peak streamed nodes 2,510 and static bytes 140,874,472. Eight objects/two resources were reported on exit. These are headless, cache-warmed and not Windows/GPU results. The default route also passed, and the 31-case disposable failure matrix, dedicated headless regressions, production smoke, TypeScript typecheck, 101 tests and protected sprite hashes passed. The smoke reported six leaked objects; rapid-exit resource warnings remain unresolved. Archived logs use the `headless_props-*` prefix. The option remains off by default and V16.1 remains **not accepted**.

## Checkpoint file inventory

The list records checkpoint changes before staging; ignored generated caches/builds are excluded.

- `M` `game/assets/world/great_living_forest/chunks/chunk_0_-1.json`
- `M` `game/assets/world/great_living_forest/chunks/chunk_0_-2.json`
- `M` `game/assets/world/great_living_forest/chunks/chunk_1_-1.json`
- `M` `game/assets/world/great_living_forest/chunks/chunk_1_0.json`
- `M` `game/assets/world/great_living_forest/chunks/chunk_3_-2.json`
- `M` `game/assets/world/great_living_forest/chunks/chunk_3_-3.json`
- `M` `game/assets/world/great_living_forest/data/v161_living_spine_manifest.json`
- `M` `game/autoload/audio_director.gd`
- `M` `game/characters/player/player.gd`
- `M` `game/tests/smoke_runner.gd`
- `M` `game/world/basalt_steppe/verdant_basalt_steppe.gd`
- `M` `game/world/rimlands_prototype.gd`
- `M` `game/world/world_chunk_streamer.gd`
- `M` `tools/verdant-pixel-forge/src/__tests__/v161ProductionWiring.test.ts`
- `M` `tools/verdant-pixel-forge/src/v161_living_spine/buildV161LivingSpine.ts`
- `??` `V16_1_ACCEPTANCE_REPORT.md`
- `??` `docs/MASTER_DEVELOPMENT_ROADMAP.md`
- `??` `docs/v161_living_spine/recovery/ENGINEERING_FOLLOWUP.md`
- `??` `docs/v161_living_spine/recovery/NORTHERN_EXPANSION_WIP.md`
- `??` `docs/v161_living_spine/recovery/STREAMING_WORK_IN_PROGRESS.md`
- `??` `docs/v161_living_spine/recovery/asset_boundary_inventory.csv`
- `??` `docs/v161_living_spine/recovery/headless_audio_autoload_identity.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_boundary_clean_run.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_boundary_verbose.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_boundary_warning_run.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_cycle_original_verbose.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_lifecycle_integrated.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_slide_verbose.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_slide_warning_run.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_transition_after_fix.log`
- `??` `docs/v161_living_spine/recovery/headless_audio_transition_before_fix.log`
- `??` `docs/v161_living_spine/recovery/headless_baseline_smoke_verbose.log`
- `??` `docs/v161_living_spine/recovery/headless_boot_integrated.log`
- `??` `docs/v161_living_spine/recovery/headless_boundary_failure.log`
- `??` `docs/v161_living_spine/recovery/headless_boundary_four_directions.log`
- `??` `docs/v161_living_spine/recovery/headless_boundary_guard_retest.log`
- `??` `docs/v161_living_spine/recovery/headless_boundary_verbose.log`
- `??` `docs/v161_living_spine/recovery/headless_chunk_failure.log`
- `??` `docs/v161_living_spine/recovery/headless_chunk_schema_integrated.log`
- `??` `docs/v161_living_spine/recovery/headless_corner_cache_off_1.log`
- `??` `docs/v161_living_spine/recovery/headless_corner_cache_off_2.log`
- `??` `docs/v161_living_spine/recovery/headless_corner_cache_off_3.log`
- `??` `docs/v161_living_spine/recovery/headless_corner_cache_on_1.log`
- `??` `docs/v161_living_spine/recovery/headless_corner_cache_on_2.log`
- `??` `docs/v161_living_spine/recovery/headless_corner_cache_on_3.log`
- `??` `docs/v161_living_spine/recovery/headless_failure_matrix_integrated.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_corrupt_chunk.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_duplicate.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_good.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_integrated.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_missing_import.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_missing_json.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_route.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_smoke.log`
- `??` `docs/v161_living_spine/recovery/headless_manifest_source_absent.log`
- `??` `docs/v161_living_spine/recovery/headless_mask_loop_1.log`
- `??` `docs/v161_living_spine/recovery/headless_mask_loop_2.log`
- `??` `docs/v161_living_spine/recovery/headless_mask_loop_3.log`
- `??` `docs/v161_living_spine/recovery/headless_mask_unrolled_1.log`
- `??` `docs/v161_living_spine/recovery/headless_mask_unrolled_2.log`
- `??` `docs/v161_living_spine/recovery/headless_mask_unrolled_3.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_failure.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_off_1.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_off_2.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_off_3.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_on_1.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_on_2.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_on_3.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_regression_off.log`
- `??` `docs/v161_living_spine/recovery/headless_prefetch_regression_on.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_startup_current.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_startup_off_1.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_startup_off_2.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_startup_off_3.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_startup_on_1.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_startup_on_2.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_startup_on_3.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_thread_sequential_1.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_thread_sequential_2.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_thread_sequential_3.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_thread_threaded_1.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_thread_threaded_2.log`
- `??` `docs/v161_living_spine/recovery/headless_preflight_thread_threaded_3.log`
- `??` `docs/v161_living_spine/recovery/headless_production_smoke.log`
- `??` `docs/v161_living_spine/recovery/headless_props-before-1.log`
- `??` `docs/v161_living_spine/recovery/headless_props-before-2.log`
- `??` `docs/v161_living_spine/recovery/headless_props-before-3.log`
- `??` `docs/v161_living_spine/recovery/headless_props-default-route.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-js.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-matrix.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-smoke.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-smoke_runner.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_audio_scene_lifecycle.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_boundary_directions.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_boundary_readiness.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_chunk_schema.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_collision_slide_guard.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_legacy_stage_equivalence.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_manifest_guard.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_motion_guard_geometry.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_production_stream_failure.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_staged_stream_failure.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_stream_halo_headless.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_stream_west_transition.log`
- `??` `docs/v161_living_spine/recovery/headless_props-final-v161_terrain_mask_equivalence.log`
- `??` `docs/v161_living_spine/recovery/headless_props-live-route.log`
- `??` `docs/v161_living_spine/recovery/headless_props-props-1.log`
- `??` `docs/v161_living_spine/recovery/headless_props-props-2.log`
- `??` `docs/v161_living_spine/recovery/headless_props-props-3.log`
- `??` `docs/v161_living_spine/recovery/headless_route_combined_masks.log`
- `??` `docs/v161_living_spine/recovery/headless_route_correlated.log`
- `??` `docs/v161_living_spine/recovery/headless_route_guard_retest.log`
- `??` `docs/v161_living_spine/recovery/headless_route_integrated.log`
- `??` `docs/v161_living_spine/recovery/headless_route_post_slide_fix.log`
- `??` `docs/v161_living_spine/recovery/headless_route_prefetch.log`
- `??` `docs/v161_living_spine/recovery/headless_route_profile.log`
- `??` `docs/v161_living_spine/recovery/headless_slide_after_fix.log`
- `??` `docs/v161_living_spine/recovery/headless_slide_before_fix.log`
- `??` `docs/v161_living_spine/recovery/headless_slide_integrated.log`
- `??` `docs/v161_living_spine/recovery/headless_smoke_audio_fix.log`
- `??` `docs/v161_living_spine/recovery/headless_smoke_combined_masks.log`
- `??` `docs/v161_living_spine/recovery/headless_smoke_integrated.log`
- `??` `docs/v161_living_spine/recovery/headless_smoke_post_slide_fix.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_default_route.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_failure.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_final_matrix.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_final_smoke.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_no_halo.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_off_1.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_off_2.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_off_3.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_route.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_stage_1.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_stage_2.log`
- `??` `docs/v161_living_spine/recovery/headless_staged_stage_3.log`
- `??` `docs/v161_living_spine/recovery/headless_startup_integrated_1.log`
- `??` `docs/v161_living_spine/recovery/headless_startup_integrated_2.log`
- `??` `docs/v161_living_spine/recovery/headless_startup_integrated_3.log`
- `??` `docs/v161_living_spine/recovery/headless_west_baseline.log`
- `??` `docs/v161_living_spine/recovery/headless_west_optimized.log`
- `??` `docs/v161_living_spine/recovery/headless_west_phase_breakdown.log`
- `??` `docs/v161_living_spine/recovery/reachable_area_probe.png`
- `??` `docs/v161_living_spine/recovery/world_floor_before_after.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_-1_-4.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_-1_-4.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_-1_-5.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_-1_-5.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_0_-4.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_0_-4.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_0_-5.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_0_-5.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_1_-4.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_1_-4.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_1_-5.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_1_-5.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_2_-4.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_2_-4.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_2_-5.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_2_-5.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_3_-4.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_3_-4.png`
- `??` `game/assets/world/great_living_forest/chunks/chunk_3_-5.json`
- `??` `game/assets/world/great_living_forest/chunks/chunk_3_-5.png`
- `??` `game/assets/world/great_living_forest/data/v1611_northern_expansion.json`
- `??` `game/tests/v1611_continuous_route.gd`
- `??` `game/tests/v1611_reachable_area_probe.gd`
- `??` `game/tests/v161_audio_scene_lifecycle.gd`
- `??` `game/tests/v161_boundary_directions.gd`
- `??` `game/tests/v161_boundary_readiness.gd`
- `??` `game/tests/v161_chunk_schema.gd`
- `??` `game/tests/v161_collision_slide_guard.gd`
- `??` `game/tests/v161_legacy_stage_equivalence.gd`
- `??` `game/tests/v161_manifest_guard.gd`
- `??` `game/tests/v161_motion_guard_geometry.gd`
- `??` `game/tests/v161_production_stream_failure.gd`
- `??` `game/tests/v161_staged_stream_failure.gd`
- `??` `game/tests/v161_stream_halo_headless.gd`
- `??` `game/tests/v161_stream_west_transition.gd`
- `??` `game/tests/v161_terrain_mask_equivalence.gd`
- `??` `game/tests/v161_world_startup_probe.gd`
- `??` `game/tools/test_v161_failure_matrix.py`
- `??` `game/world/great_living_forest/chunk_validation.gd`
- `??` `tools/verdant-pixel-forge/src/__tests__/v1611Expansion.test.ts`
- `??` `tools/verdant-pixel-forge/src/v161_living_spine/auditV161Boundaries.ts`
- `??` `tools/verdant-pixel-forge/src/v161_living_spine/buildV161RecoveryExpansion.ts`
- `??` `tools/verdant-pixel-forge/src/v161_living_spine/v161RecoveryTerrainPainter.ts`
- `??` `tools/verdant-pixel-forge/src/v161_living_spine/v161RecoveryWorldDef.ts`
