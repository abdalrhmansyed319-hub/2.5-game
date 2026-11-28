# 01 — Existing-World Audit (Evidence-Based Repository Baseline)

> **Audit Principle:** Every coordinate, dimension, scene node, asset count, and system constraint in this document was verified directly against active files in `/home/user/2.5-game/game/` and `/home/user/2.5-game/docs/concept/` on branch `arena/1d52d1b9-2-5-game` (HEAD `03471a3`). Nothing below is assumed from historical summaries without direct file inspection.

---

## 1. Unified Production World Footprint (`game/world/rimlands_prototype.tscn`)

**Active Production Entry Scene:** `game/world/rimlands_prototype.tscn` (scripted by `game/world/rimlands_prototype.gd`) assembles the verified continuous Rimlands playable world from two overlapping handcrafted `2304×1536 px` regions plus runtime systems:

| Production Metric | Verified Value | Source File(s) |
| --- | --- | --- |
| **Total Unified World Extent** | **`2304 × 2880 px`** (`144 × 180` tiles at `16 px/tile`) | `game/world/broken_shore/verdant_broken_shore.gd` (`WORLD_WIDTH = 2304`, `UNIFIED_WORLD_HEIGHT = 2880`) |
| **Native Render Viewport** | **`640 × 360 px`** (note: pre-production `docs/concept/16` proposed `480×270`, while active production `game/project.godot` & `magical_world_lighting.gd` run `640×360` with `288×360` lightmap) | `game/project.godot`, `game/systems/magical_world_lighting.gd` |
| **Camera Limits** | `x: 240..2064`, `y: 200..2860` | `game/world/rimlands_prototype.gd` |
| **Playable Player Clamp** | `x: 330..1974`, `y: 290..2520` | `game/world/rimlands_prototype.gd`, `verdant_broken_shore.gd` |
| **Player Spawn Position** | **`(748, 2288)`** — Zone A: Waking Shore beside surf & *ICV Meridian* hull | `game/world/broken_shore/verdant_broken_shore.gd` |
| **Region 1: Living Forest Sanctuary (`R02`)** | **`y = 0..1536`** (`2304 × 1536 px`) — V8.0 / V10.0 handcrafted reedwood woodland | `game/world/living_forest/verdant_living_forest.tscn` & `.gd` |
| **Region 2: The Broken Shore (`R01`)** | **`y = 1344..2880`** (`2304 × 1536 px`) — V9.0 / V10.0 / V12.0 coastal crash-site littoral | `game/world/broken_shore/verdant_broken_shore.gd` |
| **Seamless Ecotone Overlap Collar** | **`y = 1344..1536`** (`192 px` = `12 tiles` vertical blend across Zone F Inland Gateway) | `verdant_broken_shore.gd`, `verdant_living_forest.tscn` |

### Exact Cardinal Orientation (MUST BE PRESERVED)
Inspecting `v80_living_floor_2304x1536.png`, `v90_broken_shore_floor_2304x1536.png`, and `field_codex.gd` confirms the exact compass orientation of the existing world:
- **SOUTH (`y = 2400..2880`)**: Open ocean surf (**The Azure Sea**), 8-depth Prussian-teal wave foam, wet artisanal sand shoreline.
- **NORTH (`y = 0..1536`)**: Inland ascent through **Zone F Inland Gateway** (`1088, 1492`) into **The Singing Canopy** (`VerdantLivingForest`), culminating at **Exposed Root Archway** (`1118, 472`) and **Waystone Spiral Conduit** (`1694, 466`).
- **WEST (`x = 330..700`)**: **Zone D Piezo-Basalt Headland** (`468, 2224`) bearing the `SRV-01 // K.V.` survey peg, **Coastal Blight Crust** (`478, 1796`), **SW Choked Root-Nerve Blight** (`668, 1108`), and **NW Sub-Bark Luminous Mycelium** (`596, 568`).
- **EAST (`x = 1650..1974`)**: **Zone C Tidepool Coast** (`1762, 2188`, 5 reflective tidepools + Outer Surge Channel at `1892, 2212`) on the shore, and **Sunlit Chime Clearing** (`1712, 774`) / **Waystone Spiral Conduit** (`1694, 466`) in the upper forest.

---

## 2. Verified Production Zones & Interactive Content Inventory

### A. The Broken Shore (`R01` — `VerdantBrokenShore`, `y = 1344..2880`)
Verified from `game/assets/world/broken_shore/broken_shore_ecosystem_data.json` and `verdant_broken_shore.gd`:
- **6 Connected Coastal Zones + 1 Breached Interior:**
  - **Zone A — Waking Shore** (`748, 2288`): Player start, golden artisanal sand terrace, wet surf margin.
  - **Zone B — *ICV Meridian* Crash Site** (`1300, 2168`) & **Zone B2 — Breached Lander Interior** (toggleable hull cutaway / cargo bay access).
  - **Zone C — Tidepool Coast & Outer Surge Channel** (`1762, 2188` / `1892, 2212`): `5` hand-authored reflective tidepools with ambient marine life.
  - **Zone D — Stratified Piezo-Basalt Headland** (`468, 2224`): Early *Surveyor-01* clue (`SRV-01 // K.V.` survey peg) and **Coastal Blight Crust** (`478, 1796`).
  - **Zone E — Coastal Vegetation Belt** (`y ~ 1620..1920`): Transition dunes, Amber Tide-Kelp, Mirror Glasswort, salt shrubs.
  - **Zone F — Inland Gateway & Waymarker** (`1088, 1492` / `1142, 1470`): Direct dirt-trail threshold bridging Broken Shore seamlessly into the Living Forest.
- **Verified Asset & Entity Density:** `1,037` grass/dune tufts, `66` handcrafted props, `14` coastal fauna instances, `8` warp/transition triggers (including lander cutaway), `18` Field Codex discovery sites.
- **V12.0 Artisanal Sand Collection:** `80` seamless `32×32` sand tiles across `10` coastal sediment categories (`game/assets/world/broken_shore/sand_artisanal/v120_artisanal_sand_master_atlas_256x320.png` + `v120_artisanal_sand_catalog.json`).

### B. Living Forest Sanctuary (`R02` — `VerdantLivingForest`, `y = 0..1536`)
Verified from `game/world/living_forest/verdant_living_forest.tscn` and `game/assets/world/living_forest/data/living_ecosystem_data.json`:
- **Verified Scene Complexity:** `718` grass tufts, `7` woodland critters, `81` `StaticBody2D` colliders, `148` `CollisionPolygon2D` hulls, `174` `Sprite2D` handcrafted foliage/trunk/prop nodes, `9` Field Codex sites (including `2` hidden western traces: NW Sub-Bark Luminous Mycelium `596, 568` & SW Choked Root-Nerve Blight `668, 1108`).
- **Key Playable Landmarks:** South Reflective Rain Basins (`1144, 1038`), Woodland Hub & Colossal Reedwood (`1088, 796`), Sunlit Chime Clearing (`1712, 774`), Waystone Spiral Conduit (`1694, 466` — harmonic precursor to Relay Node 1), and Exposed Root Archway (`1118, 472` — northern boundary portal).

### C. Field Codex & Narrative Foundation (`game/systems/field_codex.gd` + `game/autoload/game_state.gd`)
- **`27` Verified Codex Entries** (`18` Broken Shore + `9` Living Forest), **`4` Emergent Cross-Zone Insights**, and the **4-Stage Working Hypothesis Engine** (`Hypothesis I -> II -> III -> IV` tracking Mara's evolving understanding of Oura-IV's acoustic ecosystem and *Surveyor-01* interference).
- Authoritative runtime names verified in `game_state.gd`: **`Oura-IV (Catalog K-419b)`**, protagonist **`Dr. Mara Lin`**.

---

## 3. Prototype, Fallback & Showcase Areas (Clearly Separated from Core World)

| Area / Scene | File Path | Verified Role | V14.0 Integration Guidance |
| --- | --- | --- | --- |
| **`WorldChunkStreamer`** | `game/world/world_chunk_streamer.gd` | Prototype deterministic `32×32`-tile (`512×512 px`) `3×3` procedural streamer with `5` `TileMapLayer` stacks. Explicitly **defers inside `tx 0..144, ty 0..182`** to the handcrafted Rimlands sanctuary. | Do **NOT** delete or rewrite in V14; V14 Section 07 documents how a future regional sector streamer can evolve cleanly from this proven `3×3` pattern without touching the handcrafted sanctuary core. |
| **`DropPodClearing`** | `game/world/landmarks/drop_pod_clearing.gd` & `.tscn` | Early prototype hero landmark assembled from `AST-006` regions; currently spawned at chunk `(0,0)` by `WorldChunkStreamer`. | Legacy prototype landmark; superseded narratively on the Broken Shore by the handcrafted `ICV Meridian` crash hull (Zone B/B2). Preserve file untouched to avoid breaking references. |
| **`SandShowcasePreview`** | `game/world/broken_shore/sand_showcase_preview.gd` & `.tscn` | Standalone V12.0 interactive showcase displaying all `10` artisanal sand categories (`8` seamless variants each) in `5×5` live tiling beds. | Standalone inspection tool — preserve unchanged. |
| **`MagicalLightingShowcase`** | `game/world/lighting_showcase/magical_lighting_showcase.tscn` | Standalone V13.0 4-view lighting showcase verifying `288×360` lightmap, sunbeams, canopies, and quality tiers (`Low/Med/High`). | Standalone inspection tool — preserve unchanged. |

---

## 4. Reusable Production Assets & Systems Inventory

Verified file counts under `game/` (all preserved untouched in V14.0):
- **Visual Assets:** `235` active `.png` sprites/floors/atlases (including Mara's approved `88×88` character sheets — SHA-256 `3f1af2382e43545db215ff24265297dace44170308a672d17cadc07f9a1839ac`), `7` GL-Compatibility `.gdshader` files (water, foam, sunbeams, foliage sway, atmospheric lighting/grade, lightmap composite).
- **Audio Assets:** `12` `.wav` ambience/SFX files managed by `AudioDirector`.
- **Typed Godot Resource Schemas (`game/resources/`):**
  - `biome_data.gd` (`BiomeData`: tier, elevation stratum, moisture, temperature, hazard, 5-band color script + water tint)
  - `flora_species_data.gd` (`FloraSpeciesData`: taxonomy, habitat biomes, toxicity, weather behavior, ecological link, ecotype flag)
  - `fauna_species_data.gd` (`FaunaSpeciesData`: role, locomotion, social structure, activity window, temperament, keystone flag, diet)
  - `weather_event_data.gd` (`WeatherEventData`: cadence, affected biomes, telegraph lead time, gameplay & audio/visual summary)
- **Approved Core Gameplay & Rendering Systems (MUST REMAIN UNCHANGED):**
  - `MagicalWorldLighting` (`game/systems/magical_world_lighting.gd` — V13.0 GL-Compatibility `288×360` lightmap, `14/34/64` mote tiers, warm/cool atmospheric balance, `03471a3` Godot 4.7.2 compile fix)
  - `PlayerController` (V13.0 4-direction last-pressed input priority, `88×88` Mara animation rigging)
  - `FieldCodex`, `AudioDirector`, `PrototypeHud`, `GameState`

---

## 5. Natural Geographic Expansion Corridors (Preserving 100% of Existing World)

Rather than relocating or reshaping the approved `2304×2880` Rimlands, the V14.0 World Atlas anchors it intact at **`33.0°W, 26.2°S`** on Southern Veridia (see **Plate 06: `maps/06_existing_world_integration_map_1800x1080.png`**) and extends five organic corridors outward from its verified perimeter landmarks:

| Exit ID | Production Edge & Pixel Anchor | Existing Production Landmark | Seamless V14.0 Planetary Destination |
| --- | --- | --- | --- |
| **`exit_north`** | North Edge `(1118, 290)` | Exposed Root Archway (`1118, 472`) | Deeper **Singing Canopy (`R02`)** Root-Terrace Uplands → Lumen River watershed & Vesper foothills |
| **`exit_northeast`** | Northeast Edge `(1974, 466)` | Waystone Spiral Conduit (`1694, 466`) | **Steppe of Wind-Carved Basalt (`R05`)** via Waystone Ridge Ascent (`tr_03`) |
| **`exit_northwest`** | Northwest Edge `(330, 568)` | NW Sub-Bark Luminous Mycelium (`596, 568`) | **Vitreous Fen (`R03`)** via Western Mycelial Marshland Margin (`tr_02`) |
| **`exit_east`** | East Edge `(1974, 2188)` | Tidepool Coast & Outer Surge Channel (`1892, 2212`) | **Bioluminescent Lagoon (`R10`)** & **Pelagic Coral Archipelago (`R09`)** via low-tide reef causeway (`tr_04`) |
| **`exit_west`** | West Edge `(330, 1960)` | Zone D Piezo-Basalt Headland (`468, 2224`) & Coastal Blight Crust (`478, 1796`) | Western coastal basalt escarpment toward **Vitreous Fen (`R03`)** Mist Estuary & early *Surveyor-01* overland traces |
| *(Vertical Subterranean)* | Interior Sinkholes & Root Arches | Root Archway (`1118, 472`) / Fen Sinkhole (`L06`) | **Deep Mycelial & Crystal Caverns (`R15`)** directly beneath Veridia (`tr_14..tr_18`) |
