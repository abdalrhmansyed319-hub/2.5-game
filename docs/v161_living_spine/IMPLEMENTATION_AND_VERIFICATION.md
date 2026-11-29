# V16.1 implementation and verification status

## Current status — production wiring added, runtime acceptance pending

The production world now calls the existing world chunk streamer for V16.1, opens a narrow S01 gateway at runtime, mounts manifest terrain and prop colliders, expands bounds/camera, includes a ford slowdown, environmental audio, F8 warps and a proposed live capture command. The separate `GreatForestChunkStreamer` is **not used**. No runtime load, scene instantiation, traversal or visual result has been verified. V16.1 is not complete. Earlier sections below describe the historical baseline; where they say integration is absent, this current section supersedes them.

Changed scripts: `game/world/world_chunk_streamer.gd`, `game/world/rimlands_prototype.gd`, `game/world/living_forest/verdant_living_forest.gd`; no scene or controller changes. New static checks and Windows script are `tools/verdant-pixel-forge/src/__tests__/v161ProductionWiring.test.ts` and `game/tools/run_v161_vertical_slice_verification.bat`. Static TypeScript passed, 19 suites/97 Vitest tests passed, 18 sprite hashes match, and a third-party GDScript syntax parser passed. None of these is Godot project-load or gameplay evidence.

**Known gaps:** Northern V13 lightmap coverage, water current and accurate surface masks, dynamic fauna/tuft animation, physics tuning and visual/pixel-art review remain outstanding. Dynamic JSON/PNG loading in exported builds needs explicit export inclusion testing. The proposed static rectangular colliders and warp locations have not been physically tested. Rendered snapshots from the prior three passes remain offline only. Missing Godot executable and lack of a graphical display/GPU prevent project-load checks, scene instantiation, screenshots, movement/collision/streaming verification and actual Intel HD 3000 measurements here.

For reproducible Windows verification, run `game\tools\run_v161_vertical_slice_verification.bat "C:\path\Godot_v4.7.2-stable_win64_console.exe"`. This imports resources, runs the pre-existing production smoke runner, and invokes a graphical five-view production capture. Do not interpret script success as a completed visual/gameplay or hardware test: walk the full route, record errors and captures, test chunk boundaries and both old regions, and measure real hardware. F8 cycles the gateway, crossroads, amphitheater, bridge and falls.


**Incomplete: offline foundation only. No V16.1 Godot production integration has been implemented.** This report explicitly separates proposed data from verified playability. The existing S01, Broken Shore and R05 production systems are untouched by this V16.1 working tree.

## Starting baseline and preservation

- Branch: `arena/1d52d1b9-2-5-game`; starting HEAD `5110135bddfdd8d9f0a594511b1576bc8c484172`.
- At the start of this request there were no staged or tracked-file changes. The complete initial untracked file listing is `audit/baseline_untracked_files.txt` (the listing itself appears because it was created during the inventory). It covers all 113 pre-existing untracked files.
- The exact 18 runtime sprite hashes are `audit/baseline_sprite_sha256.txt`; check with `sha256sum -c docs/v161_living_spine/audit/baseline_sprite_sha256.txt`. No sprite was rewritten during this request. The 18 editable VPF sources and ten raw hero inputs are present. The builder uses its local `raw/` directory; a previous rebuild matched all sprite hashes. A rebuild overwrites generated outputs, so do not run it over the protected baseline without first preserving and comparing files.
- The existing asset test was extended with a hash check. It is a regression guard, not gameplay verification.

## Art and technical state

The offline build contains 19 512px chunks, 18 sprites, 156 placed props, tuft placement data, and four ambient/effect WAVs. Pass 1–3 and their comparison in `captures/` are **offline composites**, not runtime screenshots. Final in-game artistic and readability review remains open. The two bog-lantern and terrace sprites were drawn procedurally after an earlier image-generation limit, not generated from raw references.

Critical integration work remains: production scene/3×3 chunk streamer and correct resource lifecycle; native Y-sort and animation/material integration; physically traversable northern S01 opening, existing perimeter collision/occlusion handling, camera limits and composite clamping; lower S04 collisions, bridge/ford semantics and river current; fauna/vegetation and spatial sound; V13 lighting integration for negative coordinates; F8 debug warps and real captures; Godot integration tests. Existing rectangle collider and zone data are unvalidated proposals and may not match visual river edges. V16.1 Codex registration is intentionally deferred per the compatibility audit.

## Verification categories

| Category | Result |
|---|---|
| Sprite integrity | 18/18 recorded SHA-256 values checked; no rebuild this request. |
| Static TypeScript and Vitest | See `WORK_IN_PROGRESS.md` for commands and actual results. These do not establish playability. |
| Godot 4.7.2 headless | **PENDING.** No Godot executable was installed. GitHub release metadata for 4.7.2 was reachable, but downloading the official Linux binary redirected to `release-assets.githubusercontent.com`, inaccessible from this environment (EOF). |
| Live runtime and screenshots | **PENDING.** No integrated V16.1 scene, Godot renderer, or Windows environment is available here. No runtime screenshots are claimed. |
| Intel HD Graphics 3000 | **PENDING.** No target GPU access. FPS, percentiles, stutter, memory, load/unload timings and shader costs have not been measured. Manifest VRAM figures are estimates, not performance results. |

## Reproducible Windows verification — after integration exists

1. Obtain official Godot 4.7.2 Windows executable and record its version, OS, GPU/driver, resolution and power profile. Open/import the `game` project with the editor and inspect import and script errors.
2. From the repository root run `"C:\path\Godot_v4.7.2-stable_win64_console.exe" --headless --path game res://tests/smoke_runner.tscn`; save output and exit code. This currently tests the existing production world, not V16.1. Add V16.1-specific smoke assertions before claiming it validates the expansion.
3. Run `"C:\path\Godot_v4.7.2-stable_win64.exe" --path game res://world/rimlands_prototype.tscn`; walk from S01 through the gateway into S02, visit the amphitheater, approach and cross the S04 bridge and ford, and examine falls and banks. Verify collisions, return routes, camera movement, chunk seams, tree/player occlusion and the R01/R05 connections. At present this route cannot be tested because the expansion is not mounted.
4. Capture the actual Godot viewport with the existing F9/manual capture mechanism or a future V16.1 capture command. Label outputs with scene, coordinates, version, quality and whether runtime GPU or headless; never substitute offline images.
5. On actual Intel HD 3000 hardware record adapter/driver, quality settings, frame-time samples (median, 95th/99th percentile and worst spikes), FPS, memory, chunk load/unload and stutter while crossing boundaries, and shader-on/off comparison. Document methodology, duration and failures, not just theoretical budgets. If Godot or driver compatibility prevents this, report the failure rather than a pass.

V16.2 and civilization implementation remain out of scope. PR #1 must not be merged.

## Partial ground-streamer prototype after preservation

Preservation commit `5ab8b7ef4a2ecea4e917b17405410a3757f224d8` was pushed to the Arena branch. `game/world/great_living_forest/forest_chunk_streamer.gd` now contains an isolated ground-only 3×3 streamer, and `game/tests/v161_ground_streamer_smoke.gd` proposes checks for negative coordinates, ring movement and loading/unloading. They are not mounted in the production scene, and have not run under Godot. Static `gdparse` accepted their syntax; `gdlint` reported nine style issues. Neither result establishes Godot compatibility, correct rendering, memory behavior or playability.

After importing the project in Godot 4.7.2, run the separate proposed check with `Godot_v4.7.2-stable_win64_console.exe --headless --path game --script res://tests/v161_ground_streamer_smoke.gd`. Record the real output and exit code. This test, even if it passes, checks only the isolated floor streamer and cannot satisfy the integration or GPU verification gates.

## Latest preparation: proposed warp correction

Static inspection found `chime_falls_basin` at `(136, -1082)` inside the planned `river_deep_upper_pool` rectangle. Its source definition and manifest now specify `(250, -1082)`, outside that rectangle. A static test checks each proposed warp center against the listed rectangles and requires source/manifest equality. This does not test the player's collision shape, the proposed prop colliders, river depth, real physics, visual suitability or access. The Pass 3 offline screenshots are historical and still show the former reference location.

The world remains unintegrated and unverified. S01's current clamp restricts y to at least 290; its northern perimeter includes trunks and roof sprites around the proposed connection. Any integration must reconcile their rendering, collision, cached geometry and preservation, as well as the existing R05 camera and world bounds. The isolated ground-only streamer is not accepted as production integration. No Godot runtime screenshots exist. Do not infer completion from the updated asset test.
