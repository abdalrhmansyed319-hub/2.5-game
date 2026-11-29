# VERDANT SIGNAL V15.2 — R05 Basalt Steppe Production Integration & Dependency Report

## 1. Phase 0 Production Audit Summary
Before integrating `R05 Basalt Steppe` (*Steppe of Wind-Carved Basalt*) into the active Godot 4.7.2 production project (`game/`), the existing codebase was audited end-to-end:

- **Engine & Render Configuration (`game/project.godot`):**
  - Godot 4.7.2 `gl_compatibility` renderer, native `640×360` viewport scaled to `1280×720` integer window, strict GDScript warnings (`untyped_declaration=1`, `unsafe_cast=1`), 8 named 2D physics layers (`world_solid`..`canopy_occluder`), 2 autoloads (`GameState`, `AudioDirector`), and 12 input actions (including pre-existing `crouch_stealth` `[C/Ctrl]`, `sprint_dodge` `[Shift/Space]`, `use_tool_primary` `[F]`, and `use_tool_secondary` `[R]`).
- **Unified World Host (`game/world/rimlands_prototype.tscn` + `.gd`):**
  - Mounts modular regions (`VerdantLivingForest` at `0..2304 × 0..1536`, `VerdantBrokenShore` at `0..2304 × 1344..2880`) into ONE shared `YSortWorld` owned by `VerdantLivingForest`, reparenting the single `PlayerController` (`Mara`) into that Y-sort tree.
- **Protected Canon & Regression Constraints Identified:**
  - `v110ArtOfImmersionValidation.test.ts` locks `FieldCodex.get_all_entries()` to the exact 27 core Rimlands entries and 4 core insights.
  - `v120MasterInitiativeValidation.test.ts` enforces zero `.import` files, exact `.tscn` `load_steps`, zero untyped declarations/unsafe Variant casts across all `.gd` files in `game/`, and locked SHA-256 hashes on Mara's original `88×88` sprite strips.
  - `WorldChunkStreamer` streams deterministic `3×3` chunks and marks handcrafted regions via `_in_living_forest_sanctuary(tx, ty)` so legacy procedural shore water/cliffs never spawn inside handcrafted maps.
  - `VerdantLivingForest`'s NE border (`x ≈ 2028..2066, y ≈ 382..550`) contained static perimeter foliage colliders (`perim_e_tr0`, `perim_e_bush_0`, `perim_e_bush_1`) blocking direct passage east past `(1974, 466)`.

---

## 2. Continuous World-Stitching Architecture
Rather than using a teleport door or duplicating `RimlandsPrototype`, `VerdantBasaltSteppe` (`2048×1280`) is mounted directly into `game/world/rimlands_prototype.tscn` at:

- **`WORLD_ORIGIN = Vector2(1880.0, -470.0)`** (world footprint `x = 1880..3928`, `y = -470..810`).
- **Exact Horizontal Continuity on `y = 466.0`:**
  - `L03 Waystone Spiral (Relay Node 1)`: world `(1694, 466)`
  - Canonical Rimlands NE Exit: world `(1974, 466)`
  - R05 Zone 1 Entry Cairn (`local (208, 936)`): world **`(2088, 466)`** — `114 px` due east on the exact same corridor line!
- **Seamless Ecotone Blending:**
  - `game/assets/world/basalt_steppe/sprites/r05_steppe_floor_2048x1280.png` applies an organic pixel-dithered feathered alpha fade along its western overlap margin (`local x = 0..215`, world `x = 1880..2095`), blending R05's golden Wind-Grain Grass and basalt ledges smoothly over live `v80_living_floor_2304x1536.png` without hard seams.
  - At runtime, `VerdantBasaltSteppe.open_rimlands_ne_corridor(_living_forest)` disables the 3 perimeter foliage blockers along `y = 370..560` and repositions `ne_titan_e` north to `(1934, 344)` to frame the natural gateway — keeping `verdant_living_forest.tscn` unmodified on disk.
- **Composite Playable Bounds & Camera Limits:**
  - `_clamp_player_to_unified_world()` creates a seamless L-shaped walkable volume: Rimlands (`x = 330..1974, y = 290..2520`) connects through the Waystone Ridge NE Corridor (`y = 365..565`) straight into R05 (`x = 1974..3828, y = -244..718`).
  - `_update_unified_camera_limits()` dynamically transitions `Camera2D` bounds between Rimlands (`240..2064, 200..2860`) and the R05 wing (`1880..3928, -470..810`) so zero out-of-bounds void is exposed from any angle.

---

## 3. Production System Reuse Matrix (Zero Duplication)

| Production System | How V15.2 R05 Integrates | Duplication Avoided |
| --- | --- | --- |
| `PlayerController` (`player.gd`) | Reused directly; V13.0 4-direction last-pressed movement, crouch `[C]`, run `[Shift]`, `[Q]` lens, `[E]` sampler, and `88×88` Mara originals preserved untouched | Zero duplicate player scripts or input maps |
| `FieldCodex` (`field_codex.gd`) | Extended cleanly via `register_regional_entries("r05_basalt_steppe", ...)` and `get_all_active_entries()`; `get_all_entries()` retains exact 27 Rimlands core entries | Zero separate R05 journal or codex manager |
| `PrototypeHud` (`prototype_hud.gd`) | Displays R05 region arrival whispers, proximity prompts, Korrax predator threat status, suit integrity, and R05 Field Journal entries | Zero duplicate UI / HUD layer |
| `AudioDirector` & Bus Layout | R05 spatial audio routes directly onto existing `Tier5_Atmosphere`, `Tier3_World`, and `Tier2_Action` buses | Zero new autoloads or audio bus layouts |
| `MagicalWorldLighting` | `L` quality toggle (`Low / Medium / High`) synchronizes live with R05 cloud-shadow shader opacity and wind-streak count | Zero conflicting global lighting system |
| `WorldChunkStreamer` | Extended `_in_living_forest_sanctuary(tx, ty)` to include R05 tile footprint (`tx = 112..252, ty = -34..56`) | Deterministic 9/9 chunk streaming preserved |
| Existing Input Actions | Bound `use_tool_primary` (`[F]`) to Sonic Deterrent Burst and `use_tool_secondary` (`[R]`) to Basalt Pebble Lure Throw | Zero new/conflicting `project.godot` inputs |

---

## 4. Production File Dependency Map

### New Production Files
- `game/world/basalt_steppe/verdant_basalt_steppe.tscn` & `.gd` — Modular R05 region controller
- `game/world/basalt_steppe/basalt_apex_predator.gd` — Redesigned Korrax Basalt-Stalker AI & 12-state animation controller
- `game/world/basalt_steppe/basalt_rift_hound.gd` — Preserved Rift-Hound scout with predator-avoidance AI
- `game/shaders/r05_cloud_shadow.gdshader` & `game/shaders/r05_wind_sway.gdshader` — Lightweight GL Compatibility shaders
- `game/assets/world/basalt_steppe/sprites/` — 22 approved/redesigned production PNGs (zero drill pylon, zero rejected lion predator)
- `game/assets/world/basalt_steppe/data/r05_production_layout.json` & `r05_production_asset_inventory.json`
- `game/assets/_vpf_sources/v152_basalt_steppe/` — Editable `.vpf.json` pixel-art sources
- `game/audio/ambient/r05_*.wav` (3 loops) & `game/audio/sfx/r05_*.wav` (8 SFX)
- `game/tools/run_production_v152_verification.bat` — Windows Godot 4.7.2 verification & live capture launcher

### Surgically Extended Production Files
- `game/world/rimlands_prototype.tscn` (`load_steps=8`, mounts `VerdantBasaltSteppe`)
- `game/world/rimlands_prototype.gd` (composite bounds, camera limits, R05 stepping, `[F]`/`[R]` tools, suit integrity, `--r05-start`, `--capture-v152-proofs`)
- `game/systems/field_codex.gd` (regional extension registry preserving 27 core Rimlands entries)
- `game/ui/prototype_hud.gd` (1-line update so Field Journal reads `get_all_active_entries()`)
- `game/world/world_chunk_streamer.gd` (R05 handcrafted region bounds)
- `game/tests/smoke_runner.gd` (includes all 3 new R05 scripts and `verdant_basalt_steppe.tscn`)

### Historical Study Isolation
- `game/studies/v150_r05_basalt_steppe/` remains preserved behind `game/studies/.gdignore` strictly as historical reference; zero active production scripts or scenes reference it.

### Modular Expansion Seam for Future R06
- The northern parapet (`Piezo-Stair Overlook`, local `y ≈ 266..315`, world `y ≈ -204..-155`) gazes directly onto the `R06 Resonant Quartz Peaks` horizon strip without implementing playable R06 geometry. Future V16+ integration can mount `VerdantQuartzPeaks` directly north of `world y = -470` via the same `mount_into_unified_ysort` pattern.
