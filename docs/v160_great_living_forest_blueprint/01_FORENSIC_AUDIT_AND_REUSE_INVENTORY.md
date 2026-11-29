# DELIVERABLES 1, 2 & 3 — FORENSIC AUDIT, REUSE INVENTORY & GAP/RISK ANALYSIS

**Audit Baseline:** Branch `arena/1d52d1b9-2-5-game`, HEAD commit `11419cb` (`2026-11-25`)  
**Methodology:** Direct file-by-file code, `.tscn`, `.gdshader`, `.json`, `.wav`, and visual PNG inspection of `game/` and `docs/`. Zero assumptions carried forward from earlier status summaries.

---

## DELIVERABLE 1 — FORENSIC AUDIT OF THE CURRENT LIVING FOREST

### 1.1 Exact Boundaries, Coordinates & World Connections (Verified in Code)
Directly verified in `game/world/living_forest/verdant_living_forest.{gd,tscn}`, `game/world/rimlands_prototype.{gd,tscn}`, `game/world/broken_shore/verdant_broken_shore.gd`, and `game/world/basalt_steppe/verdant_basalt_steppe.gd`:

| Dimension / Anchor | Verified Value | Source File |
| --- | --- | --- |
| **Floor Bitmap Footprint** | `2304 × 1536 px` (`x = 0..2304, y = 0..1536`, `144 × 96` tiles @ `16 px`) | `v80_living_floor_2304x1536.png` |
| **Clamped Playable Living Forest Area** | `x = 330..1974` (`1644 px`), `y = 290..1536` (`1246 px`) = **`2,048,424 px²`** (`~8.9` viewports @ `640×360`) | `verdant_living_forest.gd:15–18` |
| **Camera2D Bounds (Default Rimlands)** | `left=240, right=2064, top=200, bottom=2860` | `verdant_living_forest.gd:20–23` |
| **Traversal Time (Walk `84` / Sprint `128 px/s`)** | E–W: `19.6 s` walk / **`12.8 s` sprint** • N–S: `14.8 s` walk / **`9.7 s` sprint** | `player.gd:26–27` |
| **South Seam → `R01 Broken Shore`** | Continuous overlap band `y = 1344..1536`; primary trail enters at `Zone F Inland Gateway (1142, 1470)` | `verdant_broken_shore.gd:17`, `field_codex.gd:235` |
| **East Seam → `V15.2 R05 Basalt Steppe`** | NE Corridor `y = 365..565` at `x = 1974` opened at runtime (`open_rimlands_ne_corridor`) into `VerdantBasaltSteppe` mounted at `WORLD_ORIGIN = (1880, -470)` (`x = 1880..3928, y = -470..810`) | `rimlands_prototype.gd:19–20, 397–405`, `verdant_basalt_steppe.gd` |
| **North Seam (`y = 290`)** | Hard-blocked by clamp (`WORLD_MIN_Y = 290`) AND a straight row of 10 static perimeter trees (`perim_n_tr0..9`) | `verdant_living_forest.tscn`, `v80_living_floor_2304x1536.png` |
| **West Seam (`x = 330`)** | Hard-blocked by clamp (`WORLD_MIN_X = 330`) AND a straight column of 5 static perimeter trees (`perim_w_tr0..4`) | `verdant_living_forest.tscn` |
| **WorldChunkStreamer Exclusion** | `_in_living_forest_sanctuary(tx, ty)` suppresses procedural tile/prop spawning across `tx = 0..144, ty = 0..182` (Rimlands) and `tx = 112..252, ty = -34..56` (R05) | `world_chunk_streamer.gd:364–372` |

> **Visual Blueprint Reference:** See [`diagrams/01_current_vs_great_living_forest_scale_comparison.png`](diagrams/01_current_vs_great_living_forest_scale_comparison.png) for an exact to-scale visual comparison against the surrounding production world (`R01`, `V15.2 R05`).

### 1.2 Scene Composition, Sub-Areas, Landmarks & Assets (Exact Counts)
Forensic parse of `game/world/living_forest/verdant_living_forest.tscn` (`2,872` lines) and `game/assets/world/living_forest/`:

- **Scene Node Composition (`423` total nodes):** `174` `Sprite2D`s, `81` `StaticBody2D`s, `148` `CollisionPolygon2D`s (`142` solid + `6` area zones), `6` `Area2D` walkable zones (`4` `slow_thicket` `0.78×` speed zones + `2` `walkable_arch` zones triggering `CaveReverb` & canopy peek), `4` `CPUParticles2D` (`FallingLeaves` + motes/spores), `5` `BiolumGlowLayer` sprites, `10` `CanopyLayer` sprites, `42` `PerimeterCanopyLayer` sprites.
- **Shader & Material Count (`CRITICAL FINDING`):** `97` distinct `ShaderMaterial` sub-resources (`foliage_sway.gdshader`) are instantiated individually per fern/bush/canopy sprite inside `verdant_living_forest.tscn`, plus `1` `puddle_ripples.gdshader` on `ForestFloor` and `1` additive `CanvasItemMaterial`.
- **Living Forest Asset Footprint (`36` PNGs = `21.52 MB` uncompressed RGBA VRAM, `2.68 MB` on disk):**
  - `v80_living_floor_2304x1536.png`: **`13.82 MB` VRAM** (64.2% of entire Living Forest VRAM!)
  - `sunbeams_1152x768.png`: **`3.46 MB` VRAM** (mostly redundant when V13 `MagicalWorldLighting` scales it down to `0.18×`!)
  - `6` colossal titan trunks (`titan_buttress`, `titan_gnarled` + flip, `titan_moss_pillar`, `titan_split_arch`, `titan_straight`): `~1.66 MB` combined — **highest visual craft in the project** (visually inspected `titan_buttress.png`).
  - `5` full trees + `3` crowns + `2` root arches + `4` boulders + `4` bushes + `4` fern clusters + `fallen_hollow_log` + `waystone_landmark` + `clearing_chime_outcrop`: `~2.46 MB` combined.
  - `living_grass_tufts_24x24_6x8.png` (`144×192`, `108 KB`): drives `718` tufted placements from `living_ecosystem_data.json` via a `192`-slot frustum-culled `Sprite2D` pool (`PHYSICS_INTERPOLATION_MODE_OFF`, wind wave + footstep bending).
  - `living_critters_12x12_4x3.png` (`48×36`, `6.8 KB`): drives the **only** wildlife in the Living Forest — `7` butterflies/moths.
- **6 Named Micro-Areas (`get_region_display_name`):** `WAYSTONE SHRINE`, `SUNLIT CHIME CLEARING`, `SHADED WESTERN GROVE`, `MOSSY HOLLOW CANOPY`, `EXPOSED ROOT ARCHWAY`, `THE SINGING CANOPY`. All 6 sit within ~`400–600 px` of one another inside the single `1644×1246` clearing.
- **Water Features:** Exactly `6` small static elliptical rainwater pools (`POOL_CENTERS`, radii `32×13` to `64×24 px`) hardcoded inside both `verdant_living_forest.gd:60–75` and `puddle_ripples.gdshader:16–21`. **Zero rivers, zero streams, zero waterfalls, zero marshes, zero caves, zero cliffs/elevation.**
- **Existing Living Forest `FieldCodex` Discoveries (`9` of `27` core Rimlands entries):**
  `south_basins`, `colossal_buttress`, `chime_reeds`, `clearing_pools`, `exposed_root_arch`, `waystone_spiral` (`L03`), `hollow_log_fungi`, `nw_mycelial_seam`, `sw_blight_trace`, plus `7` embedded `FloraProp` instances (`Amber Tide-Kelp` [misplaced inland at `(1542, 822)`!], `Mirror Glasswort`, `Sun-Drop Bulb`, `Cordage Frond`).

### 1.3 Five-Tier Forensic Implementation Status Matrix

> **Honesty Rule:** Every feature is strictly separated into its actual verified code state. Because no Godot binary exists in this Linux sandbox and `docs/integration/V120_WINDOWS_GODOT_472_VERIFICATION_REPORT.md` has every live check marked `_PENDING_`, **live Godot 4.7.2 runtime execution is explicitly separated in Category 5**.

| Feature / System | Status Category | Verified Evidence & Forensic Reality |
| --- | --- | --- |
| **Core S01 Living Forest Map, Colliders, Y-Sort & Grass Pool (`718` tufts / `192` slots)** | **5. Reported Implemented — NOT Verified in Live Godot Runtime** *(Static Code Complete)* | Complete in `verdant_living_forest.{tscn,gd}` & Vitest suites (`v80`, `v100`, `v120`); no live Godot 4.7.2 run recorded in repo (`godot_runtime_captures/` absent). |
| **V13.0 Last-Pressed 4-Direction Mara (`88×88` Originals) & Occlusion Peek** | **5. Reported Implemented — NOT Verified in Live Godot Runtime** *(Static Code Complete)* | Complete in `player.gd` + `v130InputPriorityValidation.test.ts`; live keyboard verification in `V120_WINDOWS_GODOT_472_VERIFICATION_REPORT.md` is `_PENDING_`. |
| **V13.0 `MagicalWorldLighting` (Low/Med/High, Sun Shafts, Dapple, Motes)** | **5. Reported Implemented — NOT Verified in Live Godot Runtime** *(Code Complete, Fixed Size)* | Complete in `magical_world_lighting.gd`, BUT hardcoded to `Vector2(2304, 2880)` unified lightmap — does NOT cover north (`y < 0`) or west (`x < 0`) expansions yet. |
| **V11.0 `FieldCodex` (27 Core + Regional Extension), Acoustic Echoes & Journal HUD** | **1. Fully Implemented & Integrated (Code)** *(Pending Live Runtime)* | `field_codex.gd` + `prototype_hud.gd` + `acoustic_echo_vfx.gd` fully wired; supports `register_regional_entries()`, `[Q]` scan, `[E]` sample, `[Tab/J]` Journal. |
| **V11.0 `AudioDirector` Biome Crossfade & `CaveReverb`** | **2. Implemented but Incomplete** | Crossfades `coastal_surf_breeze.wav` ↔ `living_forest_canopy.wav` on a single 1D `world_y` gradient (`y=1220..1980`) + `waymarker_resonance.wav` + 4 footsteps. Has **no river/waterfall ambience, no rain/storm loops, no marsh/cave ambient loops, no nocturnal chorus, and no 2D biome mixing**! |
| **`WorldChunkStreamer` (`32×32` tile `3×3` streaming)** | **2. Implemented but Incomplete (Legacy Prototype Dormant Inside Sanctuary)** | Streams `9` chunks around Mara, BUT `_in_living_forest_sanctuary()` disables all tiles/props inside `tx=0..144, ty=0..182` and R05 (`112..252, -34..56`). Outside those boxes, it spawns **legacy M01 procedural sand/cliff/reedwood tiles (`AST-002/003/004`)**—NOT handcrafted Great Living Forest content! |
| **Living Forest Wildlife & Ecology (`living_critters`)** | **2. Implemented but Incomplete (Critically Sparse)** | Only `7` tiny `12×12` butterflies/moths on Lissajous paths (`verdant_living_forest.gd:494–531`). **Zero** `Moss-Back Grazers`, **zero** `Chime-Wing Gliders` (exist only in Broken Shore!), **zero** predators, **zero** amphibians, **zero** aquatic fish, **zero** predator-prey loops. |
| **Water System (`puddle_ripples.gdshader`)** | **2. Implemented but Incomplete** | Hardcoded to exactly `6` `vec2` pool centers inside the shader; cannot animate rivers, currents, waterfalls, or marshes. |
| **Flora Diversity in Living Forest** | **2. Implemented but Incomplete** | Only `7` embedded `FloraProp` instances (`AST-005` 16×32 sprites), including `Amber Tide-Kelp` (coastal seaweed!) placed inland at `(1542, 822)`. Missing `Breath-Sponge Lichen`, `Mimic Pitcher`, `Bog Lantern Reed`, `Vesper Umbrella-Tree`, `Lumen-Cap Bell`, `Whisper-Velvet Moss`, and harvestable nodes. |
| **Dynamic Weather & Day/Night Cycle** | **2. Implemented but Incomplete** | Manual mood toggle (`T`/`F5` cycles 3 static tints) + wind gust (`F6`/`G`) only. No automatic day/night progression, no rainstorm cycle, no pre-storm Reedwood chime warning, no fog/spore-fall weather states, no nocturnal flora/fauna transitions. |
| **Survival, Botanical Rations, Crafting & Field Camp** | **3. Designed / Documented Only** | Extensively specified in `docs/concept/09-survival-and-gameplay-systems.md` and `11-progression-crafting-and-technology.md`, but **zero inventory, zero stamina, zero rations/remedies, zero shelter/camp, and zero crafting code exist in `game/`**. *(Only V15.2's 3-pip Suit Integrity in `rimlands_prototype.gd` exists as a lightweight predator damage loop.)* |
| **Multi-Elevation Terraces, Cliffs, Bridges & Underground Caves** | **4. Missing Entirely** | Zero elevation Z-routing, zero waterfall grottoes, zero elevated root sky-bridges, zero subterranean cave scenes or portals in the Living Forest. |
| **Autonomous Forest Predator-Prey Food Web & Regional Fauna AI** | **4. Missing Entirely** *(Predator AI exists ONLY in V15.2 R05)* | V15.2 proved a great 15-state raycast-LOS predator (`basalt_apex_predator.gd`) and 4-state fleeing scout (`basalt_rift_hound.gd`) in R05 — **none of it is yet generalized or populated inside the Living Forest**. |
| **Windows Intel HD Graphics 3000 Live FPS & Frame-Time Telemetry** | **4. Missing Entirely / Unverified** | Zero recorded Intel HD Graphics 3000 FPS measurements exist in the repository (`V120_WINDOWS_GODOT_472_VERIFICATION_REPORT.md` pending). |

---

## DELIVERABLE 2 — EXISTING-FEATURE REUSE INVENTORY

| Asset / System (`game/` Path) | Current Spec / Footprint | V16.0 Reuse Verdict | Action in Great Living Forest |
| --- | --- | --- | --- |
| `characters/player/player.{tscn,gd}` + `mara_original/` | V13.0 4-dir last-pressed Mara, SHA-256 locked `88×88` strips (`12.69 MB` folder incl. alt refs) | **KEEP AS-IS (UNTOUCHED)** | Reuse directly; add optional non-breaking hooks for elevation Z-layer & stamina/ration buffs later. |
| `autoload/game_state.gd` | Lean session state (`96` lines) | **EXTEND CLEANLY** | Add minimal typed fields for discovered camps, unlocked cave shortcuts, and lightweight harvested specimen counts (no bloat!). |
| `autoload/audio_director.gd` + `default_bus_layout.tres` | 7-bus hierarchy (`Master`, `Tier1..5`, `CaveReverb`), 2 ambient loops + 9 SFX | **EXTEND CLEANLY** | Upgrade `update_biome_ambience()` from 1D `world_y` to 2D subregion weight blending (Meadow, Elder-Grove, River/Waterfall, Marsh, Twilight, Cave) reusing exact 7 buses. |
| `systems/field_codex.gd` & `ui/prototype_hud.{tscn,gd}` | 27 core Rimlands entries + V15.2 `register_regional_entries()` + Field Journal UI | **KEEP & EXTEND VIA API** | Register Great Living Forest discoveries (`r02_great_forest`) via existing `register_regional_entries()` — preserves 27 core entries 100%! |
| `world/vfx/acoustic_echo_vfx.gd` & `ground_ring_vfx.gd` | Harmonic scan rings & echo replies | **KEEP AS-IS** | Reuse for river ripples, Mimic Pitcher decoy echoes, and Sonar Bell-Wing cave echolocation sweeps! |
| `systems/magical_world_lighting.gd` + `shaders/magical_*.gdshader` | 6-layer Low/Med/High lighting (`4.24 MB` assets), zero screen-copy shaders | **GENERALIZE FOR LARGE WORLD** | Expand lightmap dimensions (`320×288`, `360 KB`) and add subregion atmosphere preset blending (`blend_atmosphere_presets()` ALREADY exists at line 417!). |
| `world/basalt_steppe/basalt_apex_predator.gd` & `basalt_rift_hound.gd` | Proven 15-state raycast-LOS predator + 4-state fleeing small fauna | **REFACTOR INTO SHARED BASE** | Extract reusable `EcologicalActorBase` / `PredatorAiController` base class so Forest predators (`Reed-Fang Lurker`, `Canopy Dusk-Stalker`, `Thorn-Back Alpha`) + prey share battle-tested perception & obstacle raycasting! |
| `assets/world/living_forest/sprites/titan_*.png`, `full_tree_*.png`, `crown_*.png`, `root_arch*.png`, `waystone_landmark.png`, `fallen_hollow_log.png`, `mossy_boulder_*.png`, `fern_cluster*.png`, `bush_*.png` | 31 handcrafted hero & foliage sprites (`~4.12 MB` VRAM total) | **KEEP & REUSE AS CORE LIBRARY** | Reuse directly across S01, S02, S04, and S05; match their exact bark/moss pixel-art style when forging new subregion assets! |
| `assets/world/living_forest/sprites/living_grass_tufts_24x24_6x8.png` | 48-cell animated grass/fern/flower atlas (`108 KB`) | **KEEP & EXPAND POOL** | Keep `192`-slot frustum pool pattern; drive tuft lists per streamed `512×512` chunk instead of a single monolithic JSON. |
| `assets/world/living_forest/sprites/v80_living_floor_2304x1536.png` | Monolithic `13.82 MB` floor bitmap | **KEEP FOR S01 ANCHOR ONLY (DO NOT SCALE PATTERN!)** | Preserve inside S01 (feathered smoothly along N/W edges so it merges invisibly into modular chunked tilesets in S02–S08!). |
| `world/living_forest/verdant_living_forest.tscn` (`97` ShaderMaterials) | Monolithic 423-node scene | **PRESERVE S01 INTERIOR / MIGRATE EXPANSION TO CHUNKS** | Keep S01's approved landmarks & colliders intact; build S02–S09 inside a new `ForestChunkStreamer` using `<= 12` shared sway materials. |
| `world/world_chunk_streamer.gd` & `rimlands_tileset_builder.gd` | Deterministic `512×512` `3×3` streaming architecture | **UPGRADE / GENERALIZE** | Reuse the proven `512×512` `3×3` ring streaming lifecycle, replacing legacy M01 procedural generation inside R02 bounds with data-driven handcrafted chunk loaders! |
| `world/broken_shore/` (`Chime-Wing Glider`, `Amber Kelp`, `Mirror-Shell Crab`, footprints/splashes) | Proven aerial flyer + ground footprint/splash ring pool | **REUSE PATTERNS & GLIDER ASSET** | Bring `Chime-Wing Glider (fa_03)` (already canon in R02!) and the 32-slot wet/mud footprint & river splash pool into the Great Living Forest! |
| `world/props/singing_reedwood_tree.{tscn,gd}` (`AST-004`, `48×80`) | Legacy M01 miniature tree (incompatible scale vs `246×312` V8.0 titans!) | **RETIRE FROM GREAT FOREST** | Too small next to `88×88` Mara and V8.0 titans; keep only for legacy smoke compatibility, never place in V16 subregions. |

---

## DELIVERABLE 3 — FORENSIC GAP, LIMITATION & RISK ANALYSIS

### 3.1 Spatial & Exploration Weaknesses (Verified Visually on `v80_living_floor_2304x1536.png`)
1. **Tiny Enclosed Box:** `1644 × 1246 px` feels like a single park clearing, not an alien forest wilderness; Mara crosses the entire map in ~10–13 seconds.
2. **Artificial Geometry:** Direct visual inspection of `v80_living_floor_2304x1536.png` shows rigid straight-line brown dirt segments forming sharp corners and a ruler-straight northern/western/eastern perimeter row of identically spaced dark root-stars.
3. **Flat Single-Plane World:** Zero rivers, zero waterfalls, zero elevation changes, zero caves, zero wetlands — every corner of the current forest looks visually similar (same mid-emerald moss floor, same tree mix, same light).
4. **Zero Survival Reason to Explore:** Once Mara taps `[Q]`/`[E]` on the 9 static Codex points, there are no edible plants, no remedies, no crafting harvests, no shelter needs, no danger, and no dynamic wildlife encounters.

### 3.2 Ecological & Behavioral Weaknesses
1. **Near-Empty Wilderness:** `7` fluttering `12×12` butterflies/moths cannot carry the feeling of a living alien biosphere. Even canon R02 species (`Moss-Back Grazer`, `Chime-Wing Glider`) are completely absent from `VerdantLivingForest`.
2. **No Food Web or Tension:** Zero predator-prey interactions, zero nocturnal creatures, zero amphibious/aquatic life, and zero weather-triggered wildlife shifts.
3. **Misplaced Inland Flora:** `EMBEDDED_FLORA_PLACEMENTS` in `verdant_living_forest.gd:92` spawns coastal `Amber Tide-Kelp` (`species: 0`) inside the inland Chime Clearing (`1542, 822`) and `Mirror Glasswort` (`species: 1`) at the freshwater South Basins.

### 3.3 Critical Technical Scaling Bottlenecks (Intel HD Graphics 3000)
1. **Monolithic Floor VRAM Bomb (CRITICAL):** Current production already loads `21.52 MB` (Living Forest) + `15.23 MB` (Broken Shore) + `16.53 MB` (Basalt Steppe) + `12.69 MB` (Mara folder) + `4.24 MB` (Lighting) ≈ **`70 MB` VRAM** before framebuffers. Scaling a monolithic painted floor to `5120×4608` would add **`94.4 MB`** for the floor image alone — guaranteed crash/stutter on Intel HD Graphics 3000!
2. **ShaderMaterial Batching Fragmentation (HIGH):** `verdant_living_forest.tscn` creates **`97` unique `ShaderMaterial`s** (one per swaying sprite with a per-node `world_x`/`sway_phase` uniform), preventing Godot GL Compatibility 2D batching. Across a `10×` larger forest, that pattern would explode to `1,000+` state switches!
3. **Hardcoded World-Space Shaders & Clamps (HIGH):** `puddle_ripples.gdshader` hardcodes 6 pool coordinates; `MagicalWorldLighting.build_unified_world_lightmap()` hardcodes `2304×2880`; `AudioDirector.update_biome_ambience()` only checks 1D `world_y`; `rimlands_prototype.gd`'s `_clamp_player_to_unified_world()` uses an ad-hoc `if/else` box clamp. All four MUST be generalized cleanly before expanding.
4. **Unverified Live Runtime Baseline (HIGH PROCESS RISK):** Static TypeScript/Vitest checks (`17/17` suites, `90/90` tests) are green, but no real Godot 4.7.2 Windows runtime run or Intel HD Graphics 3000 FPS profile is recorded for V12–V15.2. Expanding 11× without a real hardware check at Phase 1 would compound any hidden runtime or shader issues.
