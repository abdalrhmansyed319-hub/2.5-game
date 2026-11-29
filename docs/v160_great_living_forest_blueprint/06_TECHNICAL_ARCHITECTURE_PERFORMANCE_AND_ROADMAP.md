# DELIVERABLES 11, 12, 13 & 14 — TECHNICAL ARCHITECTURE, HD 3000 BUDGET, ROADMAP & VERIFICATION CRITERIA

> **Visual Reference:** [`diagrams/04_technical_chunk_streaming_and_vram_architecture.png`](diagrams/04_technical_chunk_streaming_and_vram_architecture.png) — `3×3` `512×512` streaming ring, GL Compatibility render stack, modular reuse map, 6 V8.0 scalability fixes, and `<= 68 MB` Intel HD Graphics 3000 VRAM budget.

---

## DELIVERABLE 11 — TECHNICAL IMPLEMENTATION ARCHITECTURE

### 11.1 Hybrid Chunked Streaming Architecture (`ForestChunkStreamer`)
Directly solves the monolithic `13.8 MB` bitmap bottleneck found in our Phase 1 forensic audit while preserving 100% handcrafted quality:
- **Chunk Grid:** Exact `512 × 512 px` (`32 × 32` tiles @ `16 px`) cells aligned identically to `WorldChunkStreamer.CHUNK_PX = 512` (`world_chunk_streamer.gd:10`).
- **Active Streaming Ring:** Always `3 × 3 = 9` active chunks (`1,536 × 1,536 px` centered on Mara, guaranteeing `>= 448 px` margin outside the `640 × 360` viewport in every direction).
- **Hybrid Handcrafted Terrain + Decal Composition (Zero Repetitive Grid Feel!):**
  1. **Base Terrain (`4` shared `TileMapLayer`s):** `WaterRiverLayer (z=-10)` → `BaseGroundLayer (z=-8)` → `EcotoneMossLayer (z=-6)` → `CliffElevationLayer (z=-4)`. Populated from compact data-driven chunk files (`res://assets/world/great_forest/chunks/chunk_X_Y.json`) using shared handcrafted `16×16` Wang tilesets (`~4.5 MB` VRAM total for ALL 9 subregions!).
  2. **Handcrafted Organic Decals (`z=-5..-3`):** Irregular curving trail segments, root-star stains, fallen leaves, puddle rims, moss carpets, and hero landmark ground plates streamed per chunk — breaking any tile repetition completely!
  3. **Streamed Y-Sorted Props & Colliders (`YSortWorld`):** Every chunk spawns/frees its own trees, rocks, cliffs, and harvestable flora cleanly into the shared `YSortWorld` (maintaining strict `<= 180` active `StaticBody2D`s across the `3×3` ring).
  4. **Preserved `S01` Anchor Seamlessness:** Inside chunks `(0,0)..(3,2)`, `VerdantLivingForest` remains intact (`v80_living_floor_2304x1536.png` alpha-feathered along its northern & western overlap margins `y=0..160`, `x=0..220` just like V15.2's feathered R05 floor!) so S01 melts seamlessly into chunked `S02`, `S03`, and `S04` with zero visual seam!

### 11.2 Solving All 6 Audited V8.0 Technical Bottlenecks
1. **Shared Foliage Sway Material Pool (`97` → `<= 12` `ShaderMaterial`s):** Upgrade `foliage_sway.gdshader` to compute deterministic wind phase directly from world-space vertex position (`MODEL_MATRIX[3].x`) instead of per-node `world_x` / `sway_phase` uniforms. Collapse 97 individual materials down to `<= 12` shared materials (`ferns`, `bushes`, `canopy`, `reeds`, `umbrella_caps`, `briars`), cutting GPU state switches by `> 60%`!
2. **Unified Animated Water & Waterfall Layer:** Replace the hardcoded 6-pool `puddle_ripples.gdshader` with a unified `forest_water_river.gdshader` driven by water tile UV/vertex flow direction (scrolling currents in `S04`, gentle standing ripples in `S03`/`S01`, player wading ring via single `player_world_pos` uniform, zero screen-texture copy!) + animated pixel-art waterfall curtain sprites.
3. **2.5D Elevation, Cliff Terraces & Canopy Sky-Bridge Z-Routing (`S04`, `S07`):**
   - Use lightweight **`ElevationGateArea` (`Area2D`)** triggers at ramp tops/bottoms and sky-bridge entries.
   - Mara tracks a clean integer `elevation_level: int` (`0 = valley/river floor`, `1 = mid terrace`, `2 = high sky-bridge`), toggling a single collision mask bit so she can walk **under** a Canopy Sky-Bridge on level `0` AND walk **over** the exact same pixels on level `2` with spotless Y-sorting and zero physics glitches!
4. **On-Demand Subterranean Layer Swap (`S09` Root-Catacombs):**
   - Entering Cave A, B, or C triggers a crisp `0.45 s` atmospheric crossfade + `CaveReverb` audio shift, suspends/unloads the surface `3×3` chunk ring, and loads the `1536×1536` `S09` subterranean `3×3` chunks — guaranteeing **zero simultaneous Surface + Cave VRAM overlap!**
5. **Generalized V13 `MagicalWorldLighting` + `RegionalWeatherDirector`:**
   - Replace the hardcoded `2304×2880` lightmap with a compact **`320 × 288` (`360 KB`!)** unified world lightmap covering `x = -3072..+2048, y = -3072..+2880`, paired with V13's ALREADY-BUILT `blend_atmosphere_presets()` (`magical_world_lighting.gd:417`) driven smoothly by Mara's current subregion weights (`S01..S09`) + live weather/time-of-day (`Afternoon → Dusk → Biolum Night → Dawn`, `Clear → Pre-Storm Warning → Rain → Clearing Mist`).
6. **Composite Region Containment & Dynamic `Camera2D` Limits:**
   - Replace `rimlands_prototype.gd`'s hardcoded `if/else` box clamp with a clean **chunk-walkable region mask** so Mara moves seamlessly across `R01 Broken Shore`, `S01–S08 Great Living Forest`, and `V15.2 R05 Basalt Steppe` without invisible rectangular wall artifacts, while `Camera2D` smoothly lerps limits near outer cliff/ocean edges.

### 11.3 Staggered `4 Hz` Ecological AI & Navigation Architecture (`ForestFaunaDirector`)
- **Zero Heavy NavMesh Rebuilds:** Uses local steering + raycast obstacle avoidance (`PhysicsRayQueryParameters2D` against Layer 1 `world_solid` & Layer 2 `water_barrier`, proven cleanly in V15.2 `basalt_apex_predator.gd`!).
- **Hard Active Cap:** Maximum **`12–16` live fauna instances** active simultaneously across the `3×3` chunk ring (`<= 2` active predators at any time), staggered across 4 frame buckets (`3–4` AI decisions per physics frame = `< 0.4 ms` CPU!).
- **Shared Base Hierarchy:** Extract common perception (vision cone + raycast LOS + acoustic ring hearing + crouch attenuation + `[R]` Pebble Lure + `[F]` Sonic Deterrent) from V15.2 into `game/world/ecology/ecological_actor_base.gd` so both R05 and Great Living Forest wildlife share one rock-solid, strictly typed GDScript foundation (zero code duplication!).

---

## DELIVERABLE 12 — INTEL HD GRAPHICS 3000 PERFORMANCE & MEMORY BUDGET

**Target Hardware Baseline (`game/project.godot`):** Windows • Godot `4.7.2-stable` • `GL Compatibility` (OpenGL 3.1 / ANGLE fallback) • `640×360` native viewport (`1280×720` 2× integer scale on `1366×768 @ 60 Hz`) • MSAA off, HDR 2D off, nearest filtering.

### 12.1 Peak Active VRAM Budget (Uncompressed RGBA8 Resident Simultaneously)

| Memory Category | Target Ceiling | Notes & Enforcement Strategy |
| --- | :---: | --- |
| **Shared Terrain & River Wang TileSets (`S01–S09`)** | **`4.5 MB`** | Modular `16×16` tiles across all 9 subregions (replaces `94.4 MB` monolithic floor!) |
| **Active `3×3` Chunk Ground Decals + Legacy `S01` Anchor Floor** | **`15.0 MB`** | `S01` (`13.8 MB`) unloads automatically once Mara travels `> 1` chunk north/west into `S02–S08`! |
| **Great Living Forest Trees, Roots, Cliffs & Landmarks** | **`14.0 MB`** | Shared reusable library (V8.0 `4.1 MB` + new subregion props loaded on demand per biome!) |
| **Wildlife Sprite Atlases (Zone-Scoped Resident Set)** | **`11.5 MB`** | Only species native to active `3×3` chunks resident (`<= 5–6` species atlases simultaneously) |
| **Mara `88×88` Originals + VFX + HUD + Audio Buffers** | **`13.5 MB`** | Reuses existing production assets (note: exclude unreferenced study folders from scene preloads!) |
| **V13 Lighting Maps, Sun Shafts, Biolum Halos & Weather** | **`5.5 MB`** | Single `320×288` lightmap (`0.36 MB`) + existing `4.24 MB` lighting textures |
| **Godot GL Compat Framebuffers & Driver Headroom** | **`4.0 MB`** | `640×360` main buffer + crisp integer blit |
| **TOTAL PEAK ACTIVE VRAM (SURFACE OR CAVE)** | **`<= 68.0 MB`** | Comfortably inside Intel HD Graphics 3000's safe `128–256 MB` shared-memory envelope! |

### 12.2 Frame-Time, Draw-Call & Shader Budgets (To Be Verified Live on Real HD 3000 Hardware!)
- **Draw Calls / Frame:** `<= 160` (`Low` preset) / `<= 220` (`Medium` default) / `<= 260` (`High`).
- **Active Physics Bodies (`3×3` ring):** `<= 180` `StaticBody2D`s, `<= 16` `CharacterBody2D` fauna.
- **Shader Discipline:** **STRICTLY ZERO** screen-texture copies, **ZERO** multi-pass blur, **ZERO** `PointLight2D` dynamic shadow chains, max `2` fullscreen single-pass blends (`MagicalWorldLighting` Multiply + Add), `<= 12` shared foliage sway `ShaderMaterial`s.
- **Pooled Foliage & Particles:** Fixed `224`-slot frustum-culled tuft pool (`PHYSICS_INTERPOLATION_MODE_OFF`), fixed `32`-slot footprint/splash decal pool, quality-scaled `CPUParticles2D` (`14 / 34 / 64` motes + rain streaks capped at `48 / 96 / 140` on Low/Med/High).
- **Honest Note:** These are engineered budgets; **actual FPS and frame-time (`ms`) cannot be claimed until executed on real Windows Intel HD Graphics 3000 hardware.**

---

## DELIVERABLE 13 — PHASED IMPLEMENTATION ROADMAP (6 GATED MILESTONES)

| Phase | Milestone Name | Scope & Concrete Deliverables | Mandatory Exit Gate |
| --- | --- | --- | --- |
| **Phase 1 (`V16.1`)** | **The Living Spine Foundation *(RECOMMENDED FIRST MILESTONE!)*** | `ForestChunkStreamer` (`512×512` `3×3` ring), shared `<= 12` sway material pool, unified water/river `TileMapLayer`, `ElevationGateArea` prototype, handcrafted Forest/Meadow/Riverbank/Cliff Wang tilesets, organic N-edge unwalling of `S01`, playable **`S02 Chime Meadows` (`Resonance Amphitheater`)** + **Lower `S04 Reed-Chime Gorge`**, generalized V13 lighting + biome audio blend, fix misplaced inland kelp in `S01`. | Vitest + `tsc` PASS + **Real Windows Godot 4.7.2 & HD 3000 smoke/FPS validation BEFORE Phase 2!** |
| **Phase 2 (`V16.2`)** | **Western Lowlands & Cathedral Wilderness** | Playable **`S03 Drowned Root Marsh`** (`Sunken Root-Bridge`, `Weeping Blight Weir`, `Breath-Sponge Lichen`, `Bog Lantern Reeds`, `Mimic Pitchers`, `Karst Sinkhole Mouth`), **Upper `S04 Singing Cataract & Mist-Veil Grotto`** (walkable behind-waterfall shelter + `SRV-01` Cache #1), and **`S05 Colossal Elder-Grove`** (modular `350+ px` Elder trunks + `Hollow Heart-Titan` interior camp). | 3-pass art QC + seam/collider/VRAM Vitest PASS + Windows live walk-through |
| **Phase 3 (`V16.3`)** | **Living Ecosystem, Wildlife AI & Food Web** | Shared `EcologicalActorBase` + `ForestFaunaDirector` (`4 Hz` staggered simulation), full predator-prey hunts & alarm cascades; forge & integrate `Moss-Back Grazer`, `Elder-Horned Bull`, `Lichen-Back Newt`, `Crystal-Fin Darter`, `Bark-Scale Runner`, `Reed-Fang Lurker`, `Canopy Dusk-Stalker`, and forest `Chime-Wing Glider` + `Prism-Pollen Moth` flocks. | Zero AI oscillation/clipping + observable predator-prey hunts + `< 0.5 ms` AI budget |
| **Phase 4 (`V16.4`)** | **Twilight Sanctuary, High Root-Terraces & Apex Highlands** | Playable **`S06 Twilight Spore-Shadow Woodland`** (`Vesper Umbrella-Trees`, `Lumen-Cap Bells`, `Static Siphon-Vines`, `Biolum Spore-Sanctuary`), **`S07 High Root-Terraces & Canopy Sky-Bridges`** (`Sky-Root Overlook`, `Storm-Crest Kite`), and **`S08 Thorn-Briar Hunting Grounds`** (`Thorn-Back Alpha Stalker`, `Rift-Hound` frontier scouts, `Quartz-Root Fissure`, `SRV-01` Ridge Blind). | Multi-elevation Sky-Bridge Z-sort PASS + apex 12-state animation & AI QC PASS |
| **Phase 5 (`V16.5`)** | **Root-Catacombs, Dynamic Weather & Survival Loop** | On-demand **`S09 Whispering Root-Catacombs`** (3 unlockable surface entries `A/B/C`, `Whisper-Velvet Moss`, `Choir Root-Nerves`, `Sonar Bell-Wing` echolocation radar, `Choir Root-Weaver` Ante-Chamber), `RegionalWeatherDirector` (60s Reedwood pre-storm chime → Rain → Acid Mist → Twilight/Night cycle), Exertion Stamina + Botanical Rations + Natural Camp shelter/rest loop. | Zero double VRAM on cave swap + full 3-way shortcut loop verified + weather/ration integration tests |
| **Phase 6 (`V16.6`)** | **Final 3-Pass Art Polish, Soundscape & Hardware Sign-Off** | Cross-subregion palette & silhouette harmonization, full spatial river/waterfall/marsh/night/cave audio mix, complete `FieldCodex` (`14` regional entries + `2` insights), `run_production_v160_verification.bat` Windows live capture suite, and final real Intel HD Graphics 3000 performance sign-off. | All automated Vitest + headless smoke + real Windows Godot 4.7.2 & HD 3000 acceptance criteria PASSED |

---

## DELIVERABLE 14 — VERIFICATION & ACCEPTANCE CRITERIA

### 14.1 Automated Static & Structural Gates (Run in Sandbox & CI After Every Phase)
1. **Zero Regressions on Existing Production World:** All existing Vitest suites (`17/17`, `90/90` tests at commit `11419cb`) remain 100% green — including `v110` (exact 27 core `FieldCodex` entries), `v120` (zero `.import` files, exact `.tscn` `load_steps`, strict GDScript typing, locked Mara `88×88` SHA-256 hashes), `v130` (Last-Pressed 4-dir & lighting shaders free of screen copies), and `v152` (R05 intact & untouched).
2. **New V16 Automated Validation Suite (`v160GreatLivingForestValidation.test.ts`):**
   - Verifies every chunk JSON parses cleanly, falls on exact `512×512` bounds, has zero overlap with `V15.2 R05` (`x >= 1880, y in [-470..810]`), and keeps all 3 subterranean entrances paired cleanly to valid `S09` portals.
   - Verifies every new sprite/tileset/atlas has exact expected dimensions, zero `#FF00FF` magenta residue, zero cross-cell bleed, an accompanying editable `.vpf.json` source, and combined resident VRAM `<= 68.0 MB`.
   - Verifies every new `.gd` script passes strict Godot 4.7.2 typing (`untyped_declaration`, `unsafe_cast`) and every `res://` path resolves on disk under `game/`.

### 14.2 Mandatory Live Windows Godot 4.7.2 & Intel HD Graphics 3000 Runtime Gates
*(Cannot be executed in this Linux sandbox; MUST be run on Windows via `game/tools/run_production_v160_verification.bat` and recorded truthfully with real logs and screenshots!)*
1. **Zero Console Errors / Warnings:** `--headless --path game --import --quit` and `--headless --path game res://tests/smoke_runner.tscn` exit `0` with zero parser, shader, or resource errors.
2. **Seamless Continuous Traversal Proof:** Live playthrough walking continuously without teleport glitches across `R01 Broken Shore → S01 Sanctuary → S02 Meadows → S04 Cascades & Behind-Waterfall Grotto → S03 Marsh → S09 Underground Catacombs → S05 Elder-Grove → S06 Biolum Sanctuary → S07 Sky-Bridges → S08 Apex Fissure` AND east through `S01 NE Exit (1974, 466) → V15.2 R05 Basalt Steppe`.
3. **Live Ecological Behavior Verification:** Visual runtime confirmation of (a) `Moss-Back Grazers` fleeing or `Moss-Bulls` defending against `Canopy Dusk-Stalkers`, (b) `Reed-Fang Lurkers` ambushing river/marsh prey & responding to `[R]` Pebble Lures / `[F]` Sonic Bursts, (c) `Singing Reedwoods` chiming before rain & herds taking shelter, and (d) `Sonar Bell-Wings` revealing cave contours in `S09`.
4. **Hardware Telemetry Sign-Off (`F3` Overlay on Intel HD Graphics 3000):**
   - Stable `>= 50–60 FPS` on `Low` preset and smooth playable performance on `Medium` across densest waterfall/canopy/biolum chunks.
   - Zero chunk-boundary freeze spikes (`> 40 ms` hitch) while sprinting continuously across chunk seams.
   - Resident GPU texture memory verified `<= 68 MB` via Godot Profiler / Windows GPU monitor.
