# VERDANT SIGNAL V12.0 — Four-Direction Active-Direction Lock, Artisanal Sand & Correction Pass Report

**Branch:** `arena/1d52d1b9-2-5-game` (checkpoint base `v11.0-pre-v12-checkpoint` / `5204951`, PR #1 open — NOT merged into `main`; V13 NOT authorized)  
**Target Engine:** Godot 4.7.2 Stable (Forward+ / GL Compatibility safe, strict GDScript warnings enabled)

---

## Validation Boundary: Static Verification vs. Live Godot 4.7.2 Runtime

| Verification Layer | Status | Scope & Evidence |
|---|---|---|
| **Static GDScript / Scene / Asset Forensics** | **PASSED** (Sandbox) | `23` active `.gd` scripts, `11` active `.tscn` scenes, `4` `.gdshader`, `0` `.import`, **0 cross-script member/method mismatches** across `21` custom classes/autoloads, `0` untyped declarations, `0` unsafe Variant casts, `0` missing `res://` targets. |
| **TypeScript / Vitest / Production Build** | **PASSED** (Sandbox) | `npx tsc --noEmit`, `npx vitest run` (`10/10` test files, `48/48` tests), `npm run build` (`vite build` green). |
| **Native `1×` Visual & Continuity QA** | **PASSED** (Sandbox) | Direct visual inspection of `256×320` master atlas (`1×`) + three large assembled `1×` terrain panoramas (`1152×560` west beach, `1152×560` east beach, `1152×440` ecotone/gateway); `meanSeamDiff = 0.0000` northern ecotone; `0` tuft border bleed; `0` solid/dry-pool overlaps. |
| **Live Godot 4.7.2 Execution (Windows)** | **PENDING EXECUTION** | **NOT YET EXECUTED** (no Godot 4.7.2 binary exists in this Linux sandbox). **Zero Godot runtime errors are NOT claimed** until executed and recorded in [`docs/integration/V120_WINDOWS_GODOT_472_VERIFICATION_REPORT.md`](./V120_WINDOWS_GODOT_472_VERIFICATION_REPORT.md). |

---

## Executive Summary (Including V12.0 Correction & Verification Pass)

V12.0 delivers four core upgrades across the unified `2304×2880` production world (**The Broken Shore** + **Living Forest**) while preserving Milestone 01–V11.0 invariants (unmodified Mara `88×88` sheets, `28`-file `broken_shore/` root count, and `0.0000` northern ecotone seam continuity):

1. **Pillar 1 — Static Zero-Error Recovery & Cross-Script Audit:** Eliminated `68` strict Godot 4.7.2 `UNSAFE_CAST` warnings, removed broken `candidates/ast001_char_mara_lin_sheet.png.import` (excluding `candidates/` via `.gdignore`), hardened WAV looping (`audio_director.gd`), fixed `coastal_ocean.gdshader` wet-slate vs. ocean classification, **and in the Correction Pass fixed three non-existent `PlayerController` method references in `smoke_runner.gd` (`reset_cardinal_input_state`, `resolve_cardinal_velocity_from_flags`, `facing_row`)** backed by an automated cross-script GDScript member audit in Vitest (`0` mismatches across all `23` active `.gd` scripts).
2. **Pillar 2 — Artisanal Handcrafted Pixel-Art Sand Collection (5-Cycle Visual QA incl. Native `1×` Panoramas):** Built a **10-category × 8-variant `32×32` seamless sand tile collection** (`80` tiles, `256×320` master atlas, `10` category strips, `11` editable `.vpf.json` sources, catalog JSON, and `sand_showcase_preview.tscn`), integrated into `v90_broken_shore_floor_2304x1536.png`. In the Correction Pass, native `1×` large-area panorama inspection caught and eliminated three subtle wide-scale artifacts (32px beat on wide flats, ochre/golden diagonal stripes & cushion frames, and axis-aligned 128px boxy ripple islands + vertical western ochre step).
3. **Pillar 3 — 7-Bug Vegetation Glitch Elimination (Re-verified Intact):** All 7 vegetation fixes remain verified intact (`PHYSICS_INTERPOLATION_MODE_OFF`, persistent `_tuft_slot` ownership + `roundf()` snapping, `GRASS_POOL_SIZE` `320`/`192`, coastal 6-column lean mapping, pre-frame fauna/critter positioning, `0` border-touching opaque pixels across all `96` cells of both `24×24` tuft atlases, and `0` solid-collider/dry-tidepool overlaps across `1037` Broken Shore and `718` Living Forest tufts).
4. **Pillar 4 — Strict 4-Direction ACTIVE-DIRECTION LOCK Movement (Hardened & Sequence-Verified):** Hardened `game/characters/player/player.gd` and rewrote `game/tests/smoke_runner.gd` + `v120MasterInitiativeValidation.test.ts` to enforce and test **Active-Direction Lock**: a newly pressed perpendicular key NEVER overrides an already-active held direction; it waits in the FIFO pending queue until the active direction is released (or cancelled by its opposite), at which point the next eligible held direction seamlessly takes movement and animation control. Opposite directions immediately cancel to `Vector2.ZERO`; diagonal velocity is mathematically impossible both before and after angled-wall collision sliding.

---

## Pillar 1 — Static Zero-Error Recovery & Cross-Script GDScript Audit

### Root Causes Fixed
| Issue | Location | Fix Applied |
|---|---|---|
| Broken `.import` referencing non-existent candidate sheet | `game/assets/characters/player/candidates/` | Deleted stale `ast001_char_mara_lin_sheet.png.import` and added `.gdignore`; verified `0` `.import` files remain anywhere under `game/`. |
| `68` strict `UNSAFE_CAST` warnings under `project.godot` `[debug]` (`unsafe_cast=1`) | `audio_director.gd`, `field_codex.gd`, `prototype_hud.gd`, `verdant_broken_shore.gd`, `verdant_living_forest.gd`, `rimlands_prototype.gd`, `smoke_runner.gd` | Replaced every untyped/Variant `as` cast with guarded typed variables (`is` checks + typed intermediates). |
| Non-existent `PlayerController` symbols in smoke test (`reset_cardinal_input_state`, `resolve_cardinal_velocity_from_flags`, `p.facing_row`) | `game/tests/smoke_runner.gd` | Rewrote `_verify_four_direction_movement` using real strongly typed `PlayerController` APIs (`reset_movement_input_state`, `press_cardinal_dir`, `release_cardinal_dir`, `simulate_cardinal_physics_step`, `get_active_move_dir`, `get_facing_dir`, `get_animation_facing_row`, `get_pending_dirs`, `clamp_velocity_to_cardinal`). |
| Hardcoded 16-bit mono WAV loop calculation & missing resource guard | `game/autoload/audio_director.gd` | Switched to `ResourceLoader.load` with general byte-depth/channel-aware loop-end calculation. |
| `coastal_ocean.gdshader` misclassifying wet slate sand (`b - r ≈ 0.106..0.122`) as ocean water (`b - r > 0.09`) | `game/shaders/coastal_ocean.gdshader` | Tightened `is_ocean_or_pool` to `base.b > base.r + 0.15 && base.g > base.r + 0.06` and matched `is_wet_slate` cleanly to wet slate foreshore (`#4c5f67..#95aeb4`). |
| Uninitialized physics interpolation on camera/player teleport & unguarded debug draw | `rimlands_prototype.gd`, `verdant_broken_shore.gd`, `verdant_living_forest.gd` | Added `reset_physics_interpolation()`, `img != null` guards, `poly.size() >= 3` guards, and clean `_on_debug_draw()` handling. |

### Static Audit Summary (Sandbox)
- **Active `.gd` scripts:** `23` checked -> `0` untyped declarations, `0` unsafe Variant casts, `0` cross-script member/method mismatches across `21` indexed custom classes/autoloads, `0` missing `res://` paths.
- **Active `.tscn` scenes:** `11` checked -> `0` `load_steps` mismatches, `0` missing `ext_resource` paths.
- **Project warnings (`game/project.godot`):** All 5 strict debug checks remain `=1` (`untyped_declaration`, `unsafe_property_access`, `unsafe_method_access`, `unsafe_cast`, `unsafe_call_argument`).
- **Asset integrity:** `66` unique prop IDs in `broken_shore_ecosystem_data.json` (`0` duplicates); Mara `char_idle_88x88_8x4.png` verified untouched (`704×352`, SHA-256 `3f1af238...`).

---

## Pillar 2 — Artisanal Handcrafted Pixel-Art Sand Collection (Native `1×` Panorama Polish)

### Generator & Production Deliverables
- **Generator:** `tools/verdant-pixel-forge/src/v120_artisanal_sand/v120ArtisanalSandCollection.ts`
- **Production Atlases & Catalog (`game/assets/world/broken_shore/sand_artisanal/`):**
  - `v120_artisanal_sand_master_atlas_256x320.png` (`256×320`, `10` categories × `8` variants, `0` magenta pixels)
  - `sand_01_fine_natural_256x32.png` through `sand_10_transitions_256x32.png` (`256×32` each)
  - `v120_artisanal_sand_catalog.json`
- **Editable VPF Sources (`game/assets/_vpf_sources/v120_artisanal_sand/`):** `11` `.vpf.json` files (isolated from `broken_shore/` so V9.0's `28`-file assertion remains untouched).
- **Interactive Godot Preview Scene:** `game/world/broken_shore/sand_showcase_preview.tscn` + `sand_showcase_preview.gd` (wired into `AssetPaths.V120_REQUIRED_PATHS` and `smoke_runner.gd`).

### Current Continuity Metrics (Post Cycle-5 Native `1×` Large-Area Polish)

| # | Category ID | Distinct Colors | Self Seam (H, V) | Cross-Variant Seam (H, V) | Notes |
|---:|---|---:|---:|---:|---|
| 01 | `sand_01_fine_natural` | 7 | `0.00, 0.00` | `0.00, 0.00` | Interior-attenuated shared border field — zero 32px beat on 1000px flats |
| 02 | `sand_02_coarse_grain` | 11 | `5.99, 8.00` | `5.99, 8.00` | Organic multi-tone grit & mineral collar |
| 03 | `sand_03_warm_golden` | 7 | `0.66, 7.76` | `0.66, 7.76` | Isotropic sunlit mottling — zero diagonal stripes & zero cushion frame |
| 04 | `sand_04_ochre_amber` | 6 | `2.95, 4.75` | `2.95, 4.75` | Organic iron-mineral mottling — zero 45° ribs & zero waffle grid |
| 05 | `sand_05_wet_coastal` | 10 | `4.23, 0.00` | `4.23, 0.00` | Wet slate & damp foreshore tuned for `coastal_ocean.gdshader` |
| 06 | `sand_06_wind_ripples` | 6 | `1.02, 8.50` | `1.02, 8.50` | Calmed eolian ripples fading across 4-step taper into flat sand |
| 07 | `sand_07_accumulations` | 6 | `1.02, 1.06` | `1.02, 1.06` | Broad coastal drift swells aligned with coastal wind (zero 45° clash) |
| 08 | `sand_08_stones_pebbles` | 17 | `1.27, 0.00` | `1.27, 0.00` | Quadrant-varied coastal pebbles with breather variants |
| 09 | `sand_09_eroded_washed` | 10 | `1.38, 5.60` | `1.38, 5.60` | Scalloped swash-cut terraces & staggered runoff trickles |
| 10 | `sand_10_transitions` | 33 | `2.71, 45.56`* | `43.81, 41.89`* | Intentional top->bottom biome transitions; smooth horizontal wrap `2.71` |

*\*Category 10 tiles intentionally transition vertically from Material A (top) to Material B (bottom) across 8 distinct biome pairings while wrapping cleanly horizontally (`self H = 2.71`).*

### Native `1×` Large-Area Panorama Inspection & Fixes (Correction Pass)
Direct visual inspection of `v120_artisanal_sand_master_atlas_256x320.png` (`1×`) and three full-width `1×` terrain plates (`1152×560` west beach, `1152×560` east beach, `1152×440` ecotone/gateway) caught and resolved:
1. **32px repeat beat on wide `fine_natural` flats:** Attenuated shared perimeter noise across tile interiors `(1 - env * 0.88)` so borders stitch at `0.00` while interiors stay fully variant-unique.
2. **45° ribs & cushion frames on `warm_golden` and `ochre_amber`:** Replaced diagonal periodic waves with isotropic multi-scale mineral mottling (`grid=3, 6, 8`) with matched border-to-interior contrast (`margin=2`) and border-spanning grit pillows — eliminating all waffle/cushion artifacts on the western ochre headland and golden pockets.
3. **Axis-aligned 128px boxy ripple islands, 45°/0° drift clash & vertical western ochre column (`v90BrokenShoreTerrain.ts`):** Replaced axis-aligned `vnoise` blocks with rotated domain-warped shoreline-following arcs (`warpX/Y`, `rx/ry`), reshaped western ochre around the curved basalt headland & Meridian crash apron with a smooth 3-step coarse-grain collar, re-aligned `sand_07_accumulations` with coastal wind flow, and widened the ripple/drift feather ramp to 4 gentle steps.
4. **Northern ecotone continuity:** Verified **`meanSeamDiff = 0.0000`** against `v80_living_floor_2304x1536.png`.

---

## Pillar 3 — 7-Bug Vegetation Glitch Elimination (Verified Intact)

1. **Physics Interpolation Streaking:** `Node.PHYSICS_INTERPOLATION_MODE_OFF` set on every pooled grass tuft sprite in `verdant_broken_shore.gd` and `verdant_living_forest.gd`.
2. **Unstable Pool-Slot Y-Sort Flickering:** Persistent per-tuft slot ownership (`_tuft_slot` + `_free_tuft_slots`) and integer position snapping (`roundf()`).
3. **Frustum Pool Overflow:** `GRASS_POOL_SIZE = 320` on Broken Shore (`peak 291 <= 320`) and `192` on Living Forest (`peak 121 <= 192`).
4. **Coastal Wind/Footstep Column Mapping & Release:** 6-column lean mapping (`[0.0, 2.2, 4.8, -1.8, -6.2, 6.2]`) and smooth release recovery (`offset.y = -10.0` aligned in Living Forest).
5. **Fauna / Critter Frame-0 `(0,0)` Streak:** All fauna/critter sprite positions initialized prior to frame 0 with `posmod()` guards.
6. **Cross-Cell Horizontal Sprite Bleed:** 1px safe gutter enforced in both `coastal_grass_tufts_24x24_6x8.png` and `living_grass_tufts_24x24_6x8.png` -> **`0` border-touching opaque pixels across all `96` cells**.
7. **Solid-Collider & Tidepool Tuft Overlaps:** `0` solid-collider and `0` dry-tidepool overlaps across `1037` Broken Shore tufts (`30` aquatic row-5 kelp preserved) and `718` Living Forest tufts (`142` `StaticBody2D` polygons).

---

## Pillar 4 — Strict 4-Direction ACTIVE-DIRECTION LOCK Movement

### Authoritative Behavior (`game/characters/player/player.gd`)
1. **Active-Direction Lock (Mandatory Rule):**
   - Pressing `UP` sets `_active_move_dir = DIR_UP`, accelerates strictly along `(0, -1)`, and locks `_facing_dir` & `_body_sprite.frame_coords.y` to `DIR_UP`.
   - Pressing perpendicular `RIGHT` or `LEFT` while `UP` is held records the perpendicular key in `_held_dirs` (FIFO pending queue) **WITHOUT overriding `UP`**: Mara continues moving `UP` and playing the `UP` animation.
   - Releasing `UP` while `RIGHT` (or `LEFT`) remains held immediately promotes the earliest eligible pending direction (`RIGHT`/`LEFT`), switching both movement velocity and animation row in lockstep.
   - Releasing a pending perpendicular key before releasing the active key never interrupts the active direction.
   - Identical symmetry holds across **all 4 directions** (`UP`, `DOWN`, `LEFT`, `RIGHT`) and **all 8 perpendicular pairs**.
2. **Opposite-Direction Cancellation:**
   - Holding `UP + DOWN` or `LEFT + RIGHT` cancels that axis immediately and zeroes `velocity = Vector2.ZERO` when no perpendicular uncancelled key remains (idle facing preserved; opposites NEVER produce movement).
   - In 3-key combinations (e.g., `UP -> RIGHT -> DOWN`), cancelling the active axis cleanly promotes the uncancelled pending perpendicular direction (`RIGHT`).
3. **Zero-Diagonal Physics & Post-Slide Clamping:**
   - `_compute_strict_cardinal_velocity()` accelerates purely on one axis and immediately zeroes opposing-sign inertia on 180° turnarounds so velocity sign and facing row never diverge.
   - `clamp_velocity_to_cardinal(velocity, resolved_dir)` executes after `move_and_slide()` for all 5 direction states (`DIR_NONE`, `DIR_DOWN`, `DIR_UP`, `DIR_RIGHT`, `DIR_LEFT`), guaranteeing `velocity.x == 0.0 or velocity.y == 0.0` even when sliding against angled collision polygons.

### Event-Sequence Verification Harness
- **Godot Smoke Suite (`game/tests/smoke_runner.gd` -> `_verify_four_direction_movement()`):** Runs strongly typed `PlayerController` sequence tests across all 4 single directions, all 8 perpendicular Active-Direction Lock press/hold/release pairs (plus early pending release), opposite-direction cancellations + 3-key/4-key promotion, all 16 directional masks, animation-row (`get_animation_facing_row()`) lockstep, 180° turnaround zeroing, and post-slide diagonal clamping.
- **TypeScript Vitest Mirror (`tools/verdant-pixel-forge/src/__tests__/v120MasterInitiativeValidation.test.ts`):** Verifies `player.gd` + `smoke_runner.gd` API contracts, runs the cross-script GDScript member audit, and proves every single event sequence, all 16 masks, animation-row lockstep, and post-slide clamping in `ActiveDirectionLockSim`.

---

## Sandbox Verification Output & Pending Windows Godot 4.7.2 Sign-Off

```bash
cd tools/verdant-pixel-forge
npx tsc --noEmit          # PASS (0 errors)
npx vitest run            # PASS (10/10 test files, 48/48 tests green)
npm run build             # PASS (tsc -b && vite build -> dist/ built in 2.31s)
```

**Important:** Live Godot 4.7.2 execution has **NOT** yet been performed in this sandbox. Follow the step-by-step checklist and record actual live results in:
- [`docs/integration/V120_WINDOWS_GODOT_472_VERIFICATION_REPORT.md`](./V120_WINDOWS_GODOT_472_VERIFICATION_REPORT.md)
