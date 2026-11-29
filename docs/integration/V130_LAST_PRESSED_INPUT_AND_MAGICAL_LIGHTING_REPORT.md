# VERDANT SIGNAL V13.0 — Last-Pressed Direction Priority + Magical World Lighting System

**Milestone:** V13.0 (Visual Review Gate — STOP before larger world construction)  
**Branch:** `arena/1d52d1b9-2-5-game` (`main` untouched; PR #1 open/unmerged)  
**Recoverable V12.0 Checkpoint:** Tag `v12.0-pre-v13-checkpoint` (`a7579a3`)  
**Target Hardware & Runtime:** Intel HD Graphics 3000 · `1366×768` · `60 Hz` · Godot 4.7.2 · `GL Compatibility` (`640×360` native viewport, `1280×720` exact `2×` integer scale)

> **Honesty & Environment Disclosure:**
> 1. **No Godot 4.7.2 binary or Intel HD Graphics 3000 GPU exists in this Linux sandbox.** All automated unit tests, TypeScript/Vite builds, strict GDScript/shader static audits, asset verification, and pixel-exact native `1×` software renders matching the exact shader equations executed and passed here; **live Godot 4.7.2 runtime execution and real Intel HD Graphics 3000 GPU profiling on Windows remain PENDING user execution** via the procedure in Section 7.
> 2. **Reference image note:** The prompt referenced an attached visual reference image, but no image attachment was present in the message payload or workspace. All lighting art direction was therefore designed directly from the Phase 2 artistic goals and VERDANT SIGNAL's approved Living Forest + V12.0 Broken Shore palette.

---

## 1. Phase 1 — Last-Pressed Held Direction Priority (Movement Behavior Report)

### Why V12 Active-Direction Lock Was Replaced
V12.0 used an "Active-Direction Lock" where holding `UP` and pressing `LEFT` kept moving `UP`. Per explicit V13.0 direction, `game/characters/player/player.gd` (`PlayerController`) has been replaced with pure **LAST PRESSED HELD DIRECTION WINS** (ordered held-input priority stack).

### Exact Authoritative Mechanics (`game/characters/player/player.gd`)
- **Ordered Held Stack (`_held_dirs: PackedInt32Array`):**
  - On physical press (`_unhandled_input` / `press_cardinal_dir`), if a direction is **not already present** in `_held_dirs`, it is appended to the end (making it the newest held key) and immediately becomes `_active_move_dir`.
  - **Repeat-Event Immunity:** Key-repeat (`event.is_echo()`) is ignored in `_unhandled_input`, and `press_cardinal_dir()` is a strict no-op if `dir` is already in `_held_dirs` — repeated key events can never reorder or corrupt the stack.
  - On release (`release_cardinal_dir`), only that direction is removed; the newest remaining element (`_held_dirs[_held_dirs.size() - 1]`) immediately takes movement, facing, and animation control with zero dead frames.
  - When `_held_dirs` becomes empty, movement stops cleanly (`velocity = Vector2.ZERO`), `_active_move_dir = DIR_NONE`, and Mara holds her last facing direction in idle animation.
- **Deterministic Opposite Keys & Zero Diagonals:**
  - Holding `LEFT` then pressing `RIGHT` immediately moves `RIGHT` (180° reversal). Releasing `RIGHT` while `LEFT` stays held immediately resumes `LEFT`.
  - Simultaneous polling fallback (`_sync_held_stack_from_polled_state`) resolves multi-key arrivals within the same physics tick via deterministic cardinal tie-break (`UP → DOWN → LEFT → RIGHT`) and prunes any released key even across window focus loss.
- **Flicker-Free Animation Sync:**
  - Exact Mara `88×88` sheet row mapping preserved unmodified: `DIR_DOWN = 0`, `DIR_UP = 1`, `DIR_RIGHT = 2`, `DIR_LEFT = 3`.
  - Switching active cardinal directions immediately updates `_facing_dir`, `_sprite.frame_coords.y`, and resets `_frame_col = 0` cleanly when transitioning between states (idle ↔ walk ↔ run).
- **Post-Slide Cardinal Velocity Clamp (`clamp_velocity_to_cardinal`):**
  - After `move_and_slide()`, `velocity` is clamped strictly to the active cardinal axis (zero residual diagonal velocity on angled wall/boulder slides).

---

## 2. Automated Movement & Lighting Verification Results

All tests ran in Node/Vitest inside `tools/verdant-pixel-forge` (`12/12` test files, `59/59` tests PASS, `0` failures, `0` TypeScript errors, `0` Vite build errors):

| Test Suite | Coverage | Result |
|---|---|---|
| `src/__tests__/v130InputPriorityValidation.test.ts` | **6/6 PASS** — All 4 singles; all 12 ordered cardinal transitions (`4×3`) incl. 180° opposites + repeat-echo immunity; exact 6-step nested sequence (`UP → +LEFT → +DOWN → -DOWN → -LEFT → -UP`); rapid multi-key switching & 4-key LIFO stack; all 16 simultaneous key masks (zero diagonals); animation row sync on every transition + post-slide `clamp_velocity_to_cardinal` + GDScript contract checks | **PASS** |
| `src/__tests__/v130MagicalLightingValidation.test.ts` | **5/5 PASS** — All 16 `V130_REQUIRED_PATHS` + 9 `.vpf.json` sources; Intel HD 3000 GL Compatibility shader compliance (zero `hint_screen_texture`, zero multi-tap blur loops, Bayer 4×4 dithering, `quality_tier` uniforms); 4 showcase presets & strictly approved production assets (zero placeholders/uncapped mid-ground broad bases); Iteration 3b native `1×` luminance/clipping/shadow/before-after delta checks; strict GDScript architecture checks | **PASS** |
| `src/__tests__/v120MasterInitiativeValidation.test.ts` | **4/4 PASS** — Harmonized V13.0 input contract, V12.0 10-category artisanal sand seamlessness (`meanSeamDiff = 0.0000`), cross-script GDScript member audit across ALL active `.gd` files in `game/` (`0` mismatches) | **PASS** |
| Regression Suites (M01, V7.2, V7.3, V8.0, V9.0, V10.0, V11.0, Studio UI) | **44/44 PASS** — Zero regressions across existing world, audio, codex, sand, Mara integrity (`SHA-256 3f1af2382e43545db215ff24265297dace44170308a672d17cadc07f9a1839ac`), and UI workflows | **PASS** |
| `game/tests/smoke_runner.gd` | Extended with V13.0 Last-Pressed 4-direction matrix + `verify_v130_magical_lighting_assets()` + live `MagicalLightingShowcase` scene & `LOW/MEDIUM/HIGH` tier verification | **READY FOR WINDOWS GODOT 4.7.2** |

---

## 3. Phase 2 & 3 — Magical World Lighting Architecture & Shaders

### Layered Pixel-Art-Respecting Pipeline (`game/systems/magical_world_lighting.gd`)
Rather than slapping an orange tint over the viewport or using expensive `PointLight2D` shadow maps / multi-pass bloom blur, `MagicalWorldLighting` renders 6 carefully ordered, low-overdraw layers anchored in world space (zero shimmer or seams while the camera moves):

1. **Layer 1 (`z = -5` / `-4`): Soft Canopy Contact Shadows** — Reused `canopy_shade_blob_192x128.png` anchored under trees and overhead crowns in cool jade-indigo (never muddy black).
2. **Layer 2 (`z = -3` / `-2`): Sunlit Ground Bounce Pools** — Reused `sun_ground_pool_192x112.png` (`BLEND_MODE_ADD`, enabled on Medium/High) gently brightening moss, trails, and sand where sun shafts land.
3. **Layer 3 (`z = 45`): World Canopy Shade & Dapple Pass (`game/shaders/magical_canopy_shade.gdshader`, `blend_mul`, 1 draw call)** — Samples a compact world lightmap (`R = sunlight`, `G = warmth`, `B = coastal openness`) plus drifting seamless `canopy_dapple_tile_256x256.png` (`LOW` skips dapple fetch; `MEDIUM` uses 1 drifting fetch; `HIGH` uses 2 counter-drifting fetches). Shifts deep canopy shade to cool luminous jade-teal-indigo while keeping sunlit zones crisp warm ivory.
4. **Layer 4 (`z = 58`): Golden Sunlit Lift & Atmospheric Depth (`game/shaders/magical_sun_glow_and_depth.gdshader`, `blend_add`, 1 draw call)** — Adds warm golden lift strictly inside sunlit openings (`smoothstep(0.32, 0.96, sun_factor)`), adds subtle top-edge aerial depth haze without blurring a single pixel of pixel art, and applies branchless 4×4 Bayer ordered dithering to eliminate 8-bit banding.
5. **Layer 5 (`z = 62`): Localized Multi-Filament Sun Shafts (`game/shaders/magical_sun_shaft.gdshader`, `blend_add`)** — 3 handcrafted feathered shaft textures (`wide_192x288`, `mid_144x256`, `slender_112x224`) with zero rectangular borders (`2 / 5 / 6` active shafts in Showcase for `Low / Medium / High`; static on Low, gentle breathing on Medium, breathing + delicate filament shimmer on High).
6. **Layer 6 (`z = 68`): Restrained Sun-Caught Pollen Motes** — Pre-allocated `PackedFloat32Array` buffers (**zero per-frame heap allocations**), `14 / 34 / 64` motes for `Low / Medium / High`, ~55% gently clustered around sun-shaft corridors, gleaming warm gold when crossing sunbeams (`0.07 + smoothstep(0.28, 0.85, sun) * 0.89`) and dimming in shade.
7. **Dynamic Character Readability (`compute_player_tint`)** — Smoothly tints Mara (`_player.set_lighting_tint`) from cool luminous canopy tint in shade to warm sunlit rim in clearings/beach, preserving silhouette contrast everywhere.

### Future Weather & Time-of-Day Extensibility (Clean Hooks Without Over-Building)
`MagicalWorldLighting` exposes `apply_atmosphere_preset(preset: Dictionary)` and `blend_atmosphere_presets(preset_a: Dictionary, preset_b: Dictionary, weight: float)`, driving shadow tint, sunlit multiply tint, golden lift, dapple contrast, shaft intensity, ground bounce, depth haze, mote brightness, and character shade/sun tints from pure data dictionaries. Future weather or day/night cycles plug in directly without changing shaders or scene trees.

### Production World Integration (Consistent Across Living Forest & Broken Shore)
`game/world/rimlands_prototype.gd` mounts `MagicalWorldLighting` across the full continuous `2304×2880` world via `build_unified_world_lightmap()` (`288×360` baked once at startup) and `build_unified_world_shafts()`, synchronizing smoothly with `[T]`/`[F5]` lighting moods (`Morning Sunlight`, `Golden Clearing`, `Twilight Bioluminescence`), dialing back legacy `SunbeamsOverlay` (`0.18×`) to prevent highlight washout, and exposing live `[L]` quality tier cycling + `[B]` Before/After toggling.

---

## 4. Complete Inventory of New & Modified Files

### New Files Added in V13.0
- **Godot Lighting System & Shaders:**
  - `game/systems/magical_world_lighting.gd`
  - `game/shaders/magical_canopy_shade.gdshader`
  - `game/shaders/magical_sun_glow_and_depth.gdshader`
  - `game/shaders/magical_sun_shaft.gdshader`
- **Playable V13.0 Dedicated Lighting Showcase Scene:**
  - `game/world/lighting_showcase/magical_lighting_showcase.tscn`
  - `game/world/lighting_showcase/magical_lighting_showcase.gd`
- **Production Lighting Assets & Manifest (`game/assets/world/lighting/`):**
  - `canopy_dapple_tile_256x256.png`
  - `sun_shaft_wide_192x288.png`, `sun_shaft_mid_144x256.png`, `sun_shaft_slender_112x224.png`
  - `sun_ground_pool_192x112.png`, `canopy_shade_blob_192x128.png`, `sun_mote_sprites_16x8.png`
  - `v130_showcase_floor_1152x720.png`, `v130_showcase_lightmap_288x180.png`
  - `v130_lighting_showcase_data.json`
- **Editable VPF Sources (`game/assets/_vpf_sources/v130_lighting/`):**
  - All 9 matching `.vpf.json` editable pixel-art sources.
- **Asset Generator, Pixel-Exact Reference Renderer & Automated Tests:**
  - `tools/verdant-pixel-forge/src/v130_lighting/v130MagicalLightingAssets.ts`
  - `tools/verdant-pixel-forge/src/v130_lighting/v130ShowcaseRenderer.ts`
  - `tools/verdant-pixel-forge/src/__tests__/v130InputPriorityValidation.test.ts`
  - `tools/verdant-pixel-forge/src/__tests__/v130MagicalLightingValidation.test.ts`
- **Final Native `1×` Review Gallery & Report:**
  - `docs/asset-production/v130_lighting_review/` (15 final native `1×` PNG captures)
  - `docs/integration/V130_LAST_PRESSED_INPUT_AND_MAGICAL_LIGHTING_REPORT.md`

### Existing Files Modified (Strictly Scoped & Documented)
- `game/characters/player/player.gd` — Replaced V12 Active-Direction Lock with V13.0 Last-Pressed Held Direction Wins stack + repeat immunity + post-slide cardinal clamp.
- `game/systems/asset_paths.gd` — Added `V130_REQUIRED_PATHS` (16 paths) and `verify_v130_magical_lighting_assets()`.
- `game/world/living_forest/verdant_living_forest.gd` — Added `set_legacy_sunbeams_scale()` so legacy `SunbeamsOverlay` scales down cleanly under V13.0 Magical World Lighting (zero double-stack washout).
- `game/world/rimlands_prototype.gd` — Integrated `MagicalWorldLighting` across the `2304×2880` Living Forest + Broken Shore world (`[L]` quality cycling, `[B]` before/after toggle, unified mood sync, Mara tint blending).
- `game/scenes/boot/main.gd` — Added V12+V13 asset gate check and `[L]` shortcut to launch `magical_lighting_showcase.tscn` directly from boot diagnostics.
- `game/tests/smoke_runner.gd` — Updated `_verify_four_direction_movement()` to assert full V13.0 Last-Pressed stack semantics and added `_verify_v130_lighting_showcase()` + `V130_REQUIRED_PATHS` gate.
- `tools/verdant-pixel-forge/src/__tests__/v120MasterInitiativeValidation.test.ts` — Harmonized Pillar 4 input contract assertion from V12 Active-Direction Lock to V13.0 Last-Pressed priority while preserving all V12 sand & cross-script audit checks.

---

## 5. Phase 5 — Iterative Artistic Refinement & Native `1×` Screenshot Gallery

Every visual pass was inspected at native `1×` resolution (`640×360` per frame, `1282×360` Before/After strips, `1924×360` Low/Med/High strip, `1152×720` overview):

- **Iteration 1 → Iteration 2 Fixes:**
  - Replaced coastal floor crop offset (`shoreOx=420 → 110`) to eliminate Meridian crash-site dark sand gouge from the pristine coastal showcase cove.
  - Replaced uncapped flat-topped `titan_*` trunks in mid-ground with self-contained rounded canopies (`full_tree_redwood.png`, `full_tree_rock.png`).
  - Concentrated ~55% of restrained golden pollen motes inside sun-shaft air corridors so motes naturally catch sunlight rather than scattering flatly.
- **Iteration 2 → Iteration 3 Fixes:**
  - Softened `groundPoolStrength` (`0.36 → 0.18–0.23`) and widened landing ellipses (`1.18–1.62`) to eliminate artificial circular "spotlight" discs under Mara's boots.
  - Boosted `dappleContrast` (`0.38–0.58`) for crisper leaf-filtered dappling across clearings and forest floor.
  - Replaced remaining uncapped mid-ground `full_tree_broad_base.png` props (`cathedral_tree_sw`, `path_flank_tree_left`) with natural silhouettes; repositioned `coast_driftwood` (`374, 590`) to reveal the sparkling coastal tidepool.
- **Iteration 3 → Iteration 3b Final Framing Polish:**
  - Nudged Mara in View 1 (`[774, 246]`) and View 2 (`[516, 342]`, cam `[378, 224]`) so Mara stands **100% unobstructed head-to-boot** in all 4 curated showcase compositions.

### Approved Native `1×` Review Screenshots (`docs/asset-production/v130_lighting_review/`)
| View / Comparison | File Path | Before Mean / p05 / p95 | After (Med) Mean / p05 / p95 | Clipped % |
|---|---|---|---|---|
| **1. Warm Morning Sunlight** (Before vs After) | `docs/asset-production/v130_lighting_review/v130_warm_morning_sunlight_before_vs_after_1282x360_1x.png` | `73.6 / 17.8 / 163.1` | `77.9 / 24.7 / 151.8` | `0.000%` |
| **2. Dense Canopy Shade** (Before vs After) | `docs/asset-production/v130_lighting_review/v130_dense_canopy_shade_before_vs_after_1282x360_1x.png` | `71.4 / 16.8 / 165.4` | `60.5 / 17.0 / 124.2` | `0.000%` |
| **3. Sunlight Breaking Canopy** (Before vs After) | `docs/asset-production/v130_lighting_review/v130_sunlight_breaking_canopy_before_vs_after_1282x360_1x.png` | `84.2 / 21.1 / 176.2` | `87.3 / 28.6 / 163.0` | `0.002%` |
| **4. Balanced Coastal Light** (Before vs After) | `docs/asset-production/v130_lighting_review/v130_balanced_coastal_light_before_vs_after_1282x360_1x.png` | `120.6 / 34.0 / 198.7` | `120.9 / 36.9 / 201.7` | `0.001%` |
| **Quality Tiers (Low \| Med \| High)** | `docs/asset-production/v130_lighting_review/v130_quality_low_med_high_1924x360_1x.png` | Low `75.8` \| Med `87.3` \| High `88.5` | All readable, monotonic depth | `<= 0.002%` |
| **Full Showcase World (`1152×720`)** | `docs/asset-production/v130_lighting_review/v130_full_showcase_1152x720_1x.png` | Full 4-zone composition | `96.2 / 26.2 / 190.4` | `0.000%` |

---

## 6. Performance & Hardware Budget (Measured Sandbox Data vs. Theoretical Intel HD 3000 Estimates)

### A. Measured Static / Sandbox Resource Footprint (Exact)
- **Native Render Resolution:** `640×360` = `230,400` pixels (`1280×720` via hardware `2×` integer blit; MSAA off, HDR 2D off).
- **Total New Lighting VRAM Footprint (uncompressed RGBA8):**
  - `canopy_dapple_tile_256x256.png`: `256 KB`
  - `sun_shaft_wide` (`192×288`) + `mid` (`144×256`) + `slender` (`112×224`): `458 KB`
  - `sun_ground_pool` (`192×112`) + `canopy_shade_blob` (`192×128`) + `sun_mote_sprites` (`16×8`): `181 KB`
  - `v130_showcase_lightmap_288x180.png`: `202 KB` (unified world `288×360` lightmap: `405 KB`)
  - **Combined shared lighting textures:** **~1.1 MB VRAM** (fits trivially inside Sandy Bridge's shared LLC / aperture).
- **Zero Expensive Constructs Verified by Automated Shader Audit:**
  - `0` `hint_screen_texture` screen copies
  - `0` multi-pass blur / bloom ping-pong FBOs
  - `0` real-time `PointLight2D` shadow-occluder passes
  - `0` per-frame GDScript heap allocations (`PackedFloat32Array` pre-allocated mote pool)

### B. Quality Tier Scaling & Theoretical Intel HD Graphics 3000 Budget *(Theoretical Estimate — Pending Windows Hardware Measurement)*
| Quality Tier | Full-Viewport Passes | Dapple Texture Fetches | Active Sun Shafts (Showcase) | Ground Bounce Pools | Active Floating Motes | Theoretical HD 3000 Lighting GPU Cost* |
|---|---|---|---|---|---|---|
| **Low** (`HD 3000 Ultra-Lean`) | 2 (`blend_mul` + `blend_add`) | `0` (lightmap only) | `2` (static) | Off | `14` | *~0.5–0.8 ms est.* |
| **Medium** *(Default — Balanced Magic)* | 2 (`blend_mul` + `blend_add`) | `1` drifting fetch | `5` (gentle breath) | `5` | `34` | *~0.8–1.2 ms est.* |
| **High** (`Rich Atmosphere`) | 2 (`blend_mul` + `blend_add`) | `2` counter-drifting fetches | `6` (breath + shimmer) | `6` | `64` | *~1.1–1.6 ms est.* |

*\*Theoretical estimates computed from `230,400 px` fillrate at Sandy Bridge Intel HD Graphics 3000 (~3.4–4.4 GPix/s peak ROPs / ~1.7–2.2 GTex/s) against `16.67 ms` (`60 Hz`) total frame budget. Must be confirmed on real Windows hardware using Section 7.*

---

## 7. Windows Godot 4.7.2 & Intel HD Graphics 3000 Verification Procedure

Execute these exact steps on your Windows machine (`Godot_v4.7.2-stable_win64_console.exe`, `1366×768 @ 60 Hz`, Intel HD Graphics 3000):

1. **Pull Branch & Confirm Clean Working Tree:**
   ```powershell
   git fetch origin
   git checkout arena/1d52d1b9-2-5-game
   git pull origin arena/1d52d1b9-2-5-game
   ```
2. **Run Headless Smoke & Input Priority / Showcase Suite (Expect `RESULT: PASS`, exit code `0`, `0` GDScript warnings/errors):**
   ```powershell
   Godot_v4.7.2-stable_win64_console.exe --headless --path game res://tests/smoke_runner.tscn
   ```
   Verify console output reports:
   - `[SMOKE] V13.0 Magical Lighting System & Showcase verified (16 paths)`
   - `[SMOKE] V13.0 4-direction LAST-PRESSED priority verified` (`singles=4/4`, `transitions=12/12`, `6-step nested=PASS`, `masks=16/16`)
   - `[SMOKE] V13.0 MagicalLightingShowcase verified | presets=4 | shafts(L/M/H)=2/5/6 | motes(L/M/H)=14/34/64`
3. **Capture Live Godot 4.7.2 Native `640×360` Showcase Proofs & FPS Telemetry:**
   ```powershell
   Godot_v4.7.2-stable_win64_console.exe --path game res://world/lighting_showcase/magical_lighting_showcase.tscn -- --capture-v130-showcase
   ```
   Inspect saved PNGs in `%APPDATA%\Godot\app_userdata\VERDANT SIGNAL\v130_godot_captures\` and verify console prints real Intel HD Graphics 3000 `Adapter`, `MinFPS`, and `MaxFrameMs`.
4. **Interactive Play & Visual Inspection (Showcase + Main Unified World):**
   - Launch `Godot_v4.7.2-stable_win64.exe --path game`
   - On the boot screen, verify `ART GATE: V13 (16/16) + V12 (14/14) ... | 0/7 placeholders` and `RENDERER: gl_compatibility`.
   - Press **`[L]`** to open the **V13.0 Magical Lighting Showcase**:
     - Test **`[1]`–`[4]`** (4 curated lighting compositions), **`[B]`** (live Before/After toggle), **`[L]`** (`Low / Medium / High` live FPS check — verify steady `60 FPS` / `< 16.6 ms` on Medium & Low), **`[C]`** (free-walk camera follow), and **`[H]`** (clean borderless view).
     - Test **V13.0 Last-Pressed Held Direction Priority** with `WASD` / Arrow keys: hold `W`, press `A` (immediately turns left), hold `W+A` and press `S` (immediately turns down), release `S` (resumes left), release `A` (resumes up), release `W` (stops cleanly facing up); test rapid `A↔D` and `W↔S` reversals and boulder sliding (zero diagonal movement, zero flicker).
   - Return to boot (`Esc` in main world) or relaunch and press **`[ENTER]`** to walk across **Broken Shore ↔ Living Forest** verifying lighting consistency while moving across zones (`[T]` mood cycle, `[L]` quality tier, `[B]` lighting toggle).

---

## 8. Warnings, Errors & Preservation Confirmation

- **TypeScript (`npx tsc --noEmit`):** `0` errors, `0` warnings.
- **Vitest (`npx vitest run`):** `12/12` files, `59/59` tests PASS.
- **Vite Production Build (`npm run build`):** PASS (`2.55s`).
- **GDScript Strict Static & Cross-Script Audit:** `0` untyped declarations, `0` unsafe casts, `0` cross-script member mismatches across all active `.gd` scripts in `game/`.
- **Preservation Check:** Unmodified Mara `88×88` sheets verified intact (`SHA-256 3f1af2382e43545db215ff24265297dace44170308a672d17cadc07f9a1839ac`), V12.0 artisanal sand collection untouched (`meanSeamDiff = 0.0000`), V12.0 checkpoint tagged (`v12.0-pre-v13-checkpoint`).
- **Milestone Stop Gate:** Work halts at V13.0 for visual review prior to any larger world expansion.
