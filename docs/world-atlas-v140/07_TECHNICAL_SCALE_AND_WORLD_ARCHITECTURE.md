# 07 — Technical Scale & World Architecture Recommendations

> **DESIGN & ARCHITECTURE SPECIFICATION ONLY:** This document provides concrete, Godot-realistic spatial scaling and architecture recommendations for turning the V14.0 World Atlas into playable sectors in future milestones (`V15+`). **Zero streaming code, shaders, or engine configurations were modified in V14.0.**
>
> **EPISTEMIC HONESTY NOTICE:** No live Godot `4.7.2` binary is available in this Linux sandbox; therefore **zero live Godot `4.7.2` Windows runtime performance measurements or Intel HD Graphics 3000 FPS claims are made here.** All memory budgets below are deterministic architectural calculations that MUST be profiled live on target Windows hardware before shipping any future streaming milestone.

---

## 1. Six-Tier Planetary-to-Pixel Coordinate & Scale Convention

To preserve the handcrafted intimacy of the approved `2304×2880 px` Rimlands (`640×360` native viewport, `16 px/tile`, `88×88` Mara sprite) while representing an entire `5,240 km`-radius alien planet without empty procedural bloat, V14.0 recommends a **Compressed Artistic Scale Hierarchy** (analogous to *Hollow Knight*, *Hyper Light Drifter*, *Eastward*, and classic JRPG/expedition atlases):

| Hierarchy Tier | Real/Lore Scale | Authoring Representation | Godot Coordinate Convention (Recommended) |
| --- | --- | --- | --- |
| **Tier 0 — Planetary Atlas** | `32,924 km` equatorial circumference (`-180°..+180°`, `-78°..+78°`) | `oura_iv_world_atlas_data.json` + Equirectangular Atlas UI | Logical `(lon, lat)` degrees (`Vector2` float metadata for World Map UI & weather phase) |
| **Tier 1 — Macro-Territory** | Continental realms (`7` territories: Veridia, Azure Sea, Borealis, Choir, Kalyra, Veshra, Gyre) | Separate World-Space Domain IDs (`StringName`) | Independent regional coordinate origins per continent to prevent 32-bit float precision drift (`> 100,000 px`) |
| **Tier 2 — Primary Region** | `15` distinct regions (`R01–R15`) | Each region composed of **`2–6` handcrafted Playable Sectors** linked by feathered ecotone collars | Region ID + Sector Grid coordinate `Vector2i(sx, sy)` (`1` Sector = `2304 × 1536 px` = `144 × 96` tiles at `16 px`) |
| **Tier 3 — Playable Sector** | Handcrafted regional chapter (**Exact match to verified `VerdantBrokenShore` & `VerdantLivingForest`**) | **`2304 × 1536 px`** (`4.5 × 3` `512×512` chunks) baked floor + handcrafted props/colliders/fauna JSON | Local sector pixel space `(0..2304, 0..1536)` mounted into a continuous continental root with `192 px` (`12`-tile) overlap collars |
| **Tier 4 — Runtime Streaming Chunk** | Sub-sector streaming unit | **`512 × 512 px`** (`32 × 32` tiles at `16 px/tile`, matching existing `world_chunk_streamer.gd`!) | Active `3×3` ring = **`9` chunks (`1536 × 1536 px`)** around `640×360` viewport (covers `2.4×` horizontal & `4.3×` vertical viewport margin) |
| **Tier 5 — Local Zone & Interior** | Micro-landmarks, breached hulls, tidepools, relay chambers, karst vaults | Hand-authored sub-scenes or cutaway toggles (e.g., Zone B2 *ICV Meridian* interior) | Local `Node2D` offsets + `Area2D` triggers with camera-fade / audio-reverb transitions (zero harsh cuts) |

### Why Sector Compression Beats 1:1 Procedural Kilometers
- A literal 1:1 scale planet at `16 px ≈ 1 m` would require `32,924,000 × 16 = 526,784,000 px` horizontally — mathematically guaranteeing repetitive procedural noise and empty walking tedium.
- By organizing **Veridia (`R01–R08`) + Azure Sea (`R09–R10`) + Borealis (`R11`) + Subterranean Choir (`R15`)** into **`~30–40` handcrafted `2304×1536` sectors** connected by **192 px ecotone collars and natural geographic passages (`tr_01..tr_18`)**, EVERY screen remains 100% handcrafted, visually distinctive, and ecologically purposeful while still delivering an epic, cohesive multi-hour continental journey!

---

## 2. Hybrid Handcrafted + Modular Sector Authoring Pipeline

Building directly on the verified `VerdantLivingForest` (V8), `VerdantBrokenShore` (V9/V12), and `VerdantPixelForge` pipelines:

1. **Baked Artisanal Ground Plates (`2304×1536` or `512×512` Tiled Slices):**
   - Continue generating handcrafted regional floor imagery (like V12's `80`-tile seamless artisanal sand collection) sliced into `512×512` PNG tiles so **Intel HD Graphics 3000** (`max_texture_size = 4096`, limited VRAM) only uploads the `9` visible `512×512` ground tiles at once (`~9 MB` uncompressed RGBA in VRAM instead of loading a whole continent!).
2. **Data-Driven Ecosystem Instancing (`Resource` + JSON):**
   - Reuse the four verified typed Godot `Resource` schemas already in `game/resources/` (`BiomeData`, `FloraSpeciesData`, `FaunaSpeciesData`, `WeatherEventData`) paired with per-sector placement JSONs (like `broken_shore_ecosystem_data.json` & `living_ecosystem_data.json`).
3. **192 px Feathered Ecotone Transition Collars:**
   - Every adjacent surface sector shares a `192 px` (`12`-tile) overlap band (identical to the verified `y = 1344..1536` overlap between `VerdantLivingForest` and `VerdantBrokenShore`), blending ground alpha, foliage density, ambient audio stems (`AudioDirector`), and V13 lighting mood parameters seamlessly with zero loading screens inside contiguous continental blocks.
4. **Natural Choke-Point Transition Gates (Between Macro-Territories & Underground):**
   - Crossing major maritime straits (`R09 → R12`, `R10 → R13`) or descending deep karst shafts (`R03/R04 → R15` Subterranean Choir) provides clean natural scene-domain transitions where the previous continental domain unloads completely, keeping memory strictly bounded regardless of total planet size.

---

## 3. Godot 4.7.2, GL Compatibility & Intel HD Graphics 3000 Feasibility Guidelines

Designed explicitly around the target constraint (**Godot 4.7.2 + GL Compatibility renderer + Intel HD Graphics 3000 / OpenGL 3.3 / low VRAM & fill-rate**):

| Subsystem | Recommended Constraint for Future Implementation (`V15+`) | Rationale for Intel HD 3000 + GL Compatibility |
| --- | --- | --- |
| **Texture Atlas Cap** | Slice regional floors into `512×512` or `1024×1024` tiles; keep all sprite atlases `<= 2048×2048` (`TEXTURE_FILTER_NEAREST`, no mipmaps) | Avoids Intel HD 3000 VRAM thrashing and texture-size limits while preserving razor-sharp pixel art. |
| **Active Streaming Window** | Evolve `world_chunk_streamer.gd` (`3×3` chunks of `512×512`) with `ResourceLoader.load_threaded_request()` + staggered 1-chunk-per-frame instantiation | Prevents main-thread frame hitches when crossing sector borders; caps active entities (`<= 60` fauna/critters, `<= 1,200` active tufts). |
| **V13.0 Magical World Lighting** | **Keep the approved `288×360` low-res lightmap pipeline unchanged** (`game/systems/magical_world_lighting.gd`), interpolating per-region `SHD` / `V13` color tints smoothly across ecotone collars | Zero extra full-res `PointLight2D` / `LightOccluder2D` shadow passes; preserves the proven GL-Compatibility fill-rate budget and `Low (14) / Med (34) / High (64)` mote tiers. |
| **Shader Complexity** | Limit screen-space post shaders to the single existing lightweight V13 composite pass; keep water/foliage shaders purely 2D UV/sine math (`SHADER_CANVAS_ITEM`) | Avoids expensive multi-pass blur or branching fragment loops on legacy integrated GPUs. |
| **GDScript 4.7.2 Compliance** | Maintain `const` literal array syntax (`const X: PackedInt32Array = [...]` — learned in `03471a3`) and run `gdparse` + live Windows Godot 4.7.2 smoke tests on every future scene | Prevents Godot 4.7.2 strict constant-expression regressions. |
| **Delta Save State** | Serialize only sparse per-sector world flags (Codex discoveries, Relay states, Voss caches, harvested rare nodes) — never tile grids | Keeps planetary save files compact (`< 150 KB`) even across all 15 regions. |

---

## 4. Recommended Future Build Phasing (Post-V14 Approval Roadmap)

> **Reminder:** V14.0 **STOPS HERE** for World Atlas review. No implementation begins until approved.

1. **Phase A (Core Veridia Vertical Expansion — Closest to Existing Rimlands):** Extend north/west/east from the preserved `2304×2880` Rimlands into `R03` Vitreous Fen (`exit_northwest`), `R05` Basalt Steppe (`exit_northeast`), and `R10` Bioluminescent Lagoon (`exit_east`).
2. **Phase B (Veridian Interior & Deep Choir Spine):** Author `R04` Vesper Jungle, `R15` Subterranean Choir (Relay Node 2 + Geode Vaults hub), `R06` Resonant Quartz Peaks (Relay Node 3), `R07` Ochre Desert (Voss Camp), `R09` Coral Archipelago, `R11` Borealis Crown, and `R08` Blighted Caldera (*Surveyor-01* Climax + Endings A/B/C).
3. **Phase C (Proposed Outer Planetary Frontiers — Optional Post-Approval Horizon):** Expand across Oura-IV's oceans to `R12` **Kalyra (Lake Sela-Mirror)**, `R13` **Veshra Geothermal Fjords**, and `R14` **Drift-Kelp Gyre**.
