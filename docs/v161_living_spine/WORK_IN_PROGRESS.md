# V16.1 Living Spine — work in progress

## Current production wiring (supersedes earlier historical status below)

`rimlands_prototype.gd` configures the existing `WorldChunkStreamer`, temporarily opens two northern S01 perimeter bodies/canopies, builds the manifest's proposed solid rectangles, extends northern movement/camera bounds, provides F8 viewpoints and a runtime capture command, applies a simple ford slowdown, and adds positional meadow/river audio. `world_chunk_streamer.gd` adds V16.1 floor, vegetation, props, animations and prop collision to the existing 3×3 lifecycle; the prior separate ground-only streamer remains unused. `verdant_living_forest.gd` ignores hidden perimeter sprites for player occlusion. The existing player scene and story content were not modified. No V16.1 Codex entries are registered.

**All of this is unverified in Godot.** Ground and asset streaming use dynamic resource loading: project imports and exported-build inclusion of JSON/PNG must be verified. The existing V13 lightmap does not extend above y=0; only existing global mood modulation applies there, so northern lighting continuity is not complete. The river is painted with animated overlays, the ford has a rectangular slowdown, and proposed collision rectangles are approximate; river current, full water surface classification, fauna, tuft sway and actual collision alignment remain unfinished. Visual seams, performance, crossings, Y-sort, gateway, old regions and accessibility need real testing and likely corrections. No actual runtime screenshot or hardware metric exists yet. `game/tools/run_v161_vertical_slice_verification.bat` supplies an import, production smoke and graphical capture procedure; F8 cycles five candidate viewpoints. A static parser does not validate the Godot runtime.

Static results: TypeScript passed; 19 Vitest files / 97 tests passed; third-party gdparse passed for the three modified GDScript files; 18 sprite SHA-256 hashes match. No Godot binary or GPU device is available in this environment. Earlier status entries below are historical and should not be read as the current wiring state.


**Production wiring is implemented but unverified: do not consider it playable or complete until tested in Godot.** The approved narrative direction has changed. See `NARRATIVE_COMPATIBILITY_AUDIT.md` for the safe/deferred classification and preserved legacy conflicts, and `IMPLEMENTATION_AND_VERIFICATION.md` for detailed implementation state and Windows verification steps. Do not start V16.2 or implement civilization systems.

## Protected baseline

The complete initial untracked inventory is `audit/baseline_untracked_files.txt`; the 18 sprite hashes are `audit/baseline_sprite_sha256.txt`. All 18 hashes were rechecked without rebuilding during the narrative-pivot audit. The ten raw references and 18 editable VPF sources remain available. The source builder is intact and references its repository-local `raw/` directory. **The build writes over generated assets**: preserve copies and verify hashes before any future rebuild.

Starting branch: `arena/1d52d1b9-2-5-game`; starting HEAD: `5110135bddfdd8d9f0a594511b1576bc8c484172`. At request start there were no staged or tracked modifications; all prior V16.1 work was untracked. No reset or cleanup was used.

## Offline art iteration

Pass 1 identified abstract ground, chopped tree tops and bridge/falls alignment issues. Pass 2 revised terrain, hero sprites and placements. Pass 3 refined crowns, transition, water and stones and added an authentic 88×88 character reference. Five images per pass and `comparison_pass1_vs_pass3_offline.png` are **offline renders**, not live Godot proof. The left and right comparison columns show Pass 1 and Pass 3; rows are gateway, amphitheater, bridge and falls. Bog lantern reeds and terrace steps remain procedural sprites due to the earlier image-generation limit. Final in-game artistic review and a true S01-before/gateway-after runtime comparison remain pending.

## Checks run in the pivot audit

- `sha256sum -c docs/v161_living_spine/audit/baseline_sprite_sha256.txt`: 18/18 matched.
- `cd tools/verdant-pixel-forge && npx tsc --noEmit`: passed.
- `npx vitest run`: 18 suites, 94 tests passed, including 4 offline V16.1 asset checks. These are static/asset tests, not Godot runtime or performance tests.
- Godot 4.7.2 executable absent; official Linux binary download attempt failed after redirect to an inaccessible GitHub release-assets host. No headless Godot test, rendered Godot capture, Windows verification, or Intel HD 3000 measurement was performed.

## Remaining V16.1 work

Integrate the forest into Godot without replacing approved assets: streaming, shared Y-sort, gateway opening and collisions, river/bridge/ford mechanics, camera and boundaries, lighting, ecological life and spatial audio. Verify real transitions and crossings and preserve S01, R01 and R05. The six new regional Codex entries are preserved but deferred for narrative review. Implement dedicated integration smoke/capture support, perform the Windows/GPU procedure, document actual metrics and remaining limitations, and complete the three-pass in-game review. Only then assess the acceptance gate and request review. The existing narrative content is still active and may conflict with the pivot; do not silently migrate it.

## Preservation and partial streamer work

The reviewed preservation baseline was committed and pushed as `5ab8b7ef4a2ecea4e917b17405410a3757f224d8`. The detailed categorization is in `audit/preservation_review.md`. Following that commit, an **isolated, unmounted, ground-only** 3×3 streamer was added at `game/world/great_living_forest/forest_chunk_streamer.gd`, together with `game/tests/v161_ground_streamer_smoke.gd`. Neither has been executed in Godot; the scripts are experimental, not production integration. Props, collisions, Y-sort, scene wiring, gateway, river interactions, camera and atmosphere remain unimplemented. No narrative entries were activated.

A third-party `gdparse` syntax check passed for the two new files, but it is not the Godot parser or runtime. `gdlint` parsed them but reported nine style violations (line length and return count). TypeScript and the full Vitest suite passed again: 18 suites / 94 tests. Sprite hashes still match 18/18. Godot runtime, screenshots, visual quality gate and actual target hardware measurements remain **PENDING**.

## Additional integration preparation

A static audit found that the proposed falls showcase warp `(136, -1082)` lay inside the proposed `river_deep_upper_pool` blocking rectangle. The proposal was moved to `(250, -1082)` in both source and manifest; a new asset test checks all warp center points against proposed rectangular blockers and checks source/manifest consistency. This is not proof that a full player collision shape fits, that other colliders are clear, that the position is on the riverbank, or that any warp is connected to the game. Earlier offline captures still show the previous illustrative location and were not rebuilt.

No production world integration was completed in this work. The existing north perimeter trunks at x=1066 and x=1272 and their canopy/roof sprites remain untouched; S01's minimum-y clamp remains 290. The isolated streamer is still unmounted. Godot 4.7.2, actual rendering, movement, collision, screenshots and hardware measurements remain pending. The static TypeScript check and all 18 Vitest suites / 95 tests passed; the 18 sprite hashes still match.
