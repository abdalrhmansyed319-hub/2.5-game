# VERDANT SIGNAL — V14.0: THE WORLD ATLAS: OURA-IV
## Master World Design Overview & Deliverables Index

> **MILESTONE SCOPE — WORLD DESIGN ONLY:** V14.0 establishes the authoritative planetary geography, regional identities, traversal network, ecological logic, narrative geography, landmark catalogue, and technical scale blueprint for **Oura-IV (Catalog K-419b)**. **Zero production code, gameplay systems, scenes, or assets inside `game/` were modified.** No new biomes, streaming systems, or traversal gates have been implemented in this milestone.

---

## 1. Planetary Vision

**Oura-IV** is a single, coherent, handcrafted alien world orbiting the K-type orange-gold dwarf **Aurelia-K**, orbited by twin moons **Sela** (inner pearl moon) and **Vesh** (outer iron-rust moon). Rather than treating biomes as disconnected color-swapped stages, Oura-IV behaves as a unified geophysical and living organism:

- **One Crust, One Resonance:** A quartz-rich piezoelectric silicate crust (`0.86 g`, `5,240 km` radius, `32,924 km` equatorial circumference, `62%` ocean / `38%` land) couples seismic stress, twin-moon tidal pressure, and sub-crustal conductivity into a planet-spanning fungal-nerve network — the **Mycelial Choir**.
- **One Weather Engine:** Prevailing West-to-East ocean winds strike the `4,820 m` **Resonant Quartz Spine** dividing the supercontinent **Veridia**, forcing lush orographic rainfall across **Broken Shore (`R01`)**, **Singing Canopy (`R02`)**, **Vitreous Fen (`R03`)**, and **Vesper Fungal Jungle (`R04`)**, while starving the leeward east into the **Ochre Salt-Canyon Desert (`R07`)** and framing the volcanic **Blighted Caldera (`R08`)**.
- **Zero Relocation of Approved Production Content:** The verified playable **Rimlands** (`2304×2880 px` seamless `VerdantBrokenShore` + `VerdantLivingForest`) remains anchored intact on the southern windward coast of Veridia (`33.0°W, 26.2°S`), preserving its exact cardinal orientation (Azure Sea south, Singing Canopy north, Basalt Headland/blight west, Tidepool Surge Channel east).
- **Planet-Scale Wonder Beyond Veridia:** Extending outward from the established Veridian canon, V14.0 proposes three distinct planetary-scale outer frontiers (**Kalyra** & its singing alkaline inland sea `R12`, **Veshra** sub-polar volcanic fjordlands `R13`, and the rotating **Drift-Kelp Gyre** `R14`) so Oura-IV reads as a true planet with unexplored horizons while keeping established canon strictly separated from proposed expansions.

---

## 2. Canon Provenance Matrix (Established Facts vs. Proposed V14 Design)

Every region, landmark, route, and planetary parameter in this atlas is explicitly tagged by provenance:

| Provenance Tag | Meaning | Examples in V14.0 Atlas |
| --- | --- | --- |
| **`established_production`** | Verified directly inside `game/` scenes, scripts, assets, and Field Codex. **Protected & unchanged.** | `R01` The Broken Shore (Zones A–F, `ICV Meridian`, Tidepools, `SRV-01 // K.V.` peg), `R02` The Singing Canopy (`VerdantLivingForest`, Waystone Spiral Conduit, Exposed Root Archway), `2304×2880 px` unified layout, V12 Artisanal Sand, V13 Magical World Lighting. |
| **`established_concept`** | Verified in pre-production bible (`docs/concept/04..12`, `data/*.json`). Harmonized spatially into Oura-IV's planetary map. | `R03` Vitreous Fen, `R04` Vesper Fungal Jungle, `R05` Steppe of Wind-Carved Basalt, `R06` Resonant Quartz Peaks, `R07` Ochre Salt-Canyon Desert, `R08` Blighted Caldera (*Surveyor-01* Scar), `R09` Pelagic Coral Archipelago, `R10` Bioluminescent Lagoon, `R11` Rime-Glass Glacier, `R15` Deep Mycelial Caverns & Piezoelectric Geode Vaults; `24` flora, `20` fauna, `4` Keystones, 3-Node Harmonic Relay, Endings A/B/C. |
| **`v14_proposed_frontier`** | Newly proposed V14.0 planetary-scale extensions pending design review & approval. **Not yet established lore or gameplay scope.** | Planet radius (`5,240 km`) & equirectangular projection; `R12` **Kalyra** (Solis-Veld & Lake Sela-Mirror Singing Inland Sea); `R13` **Veshra** (Cinder-Spine Geothermal Fjordlands); `R14` **Western Pelagic Drift-Kelp Gyre** & Sela Seamount; outer maritime traversal crossings (`tr_19..tr_23`); landmarks `L20..L24`. |

---

## 3. Complete Visual Atlas Plates Directory (Deliverables A–H)

All 9 publication-grade cartographic plates are generated deterministically from the single-source-of-truth planetary data model (`tools/verdant-pixel-forge/src/v140_world_atlas/ouraPlanetaryAtlasData.ts`) and exported into `docs/world-atlas-v140/maps/`:

| Deliverable | Plate File | Dimensions | Scope & Visual Purpose |
| --- | --- | --- | --- |
| **A — Planetary Master Map** | `maps/01_planetary_master_map_2048x1152.png` | `2048×1152` | Full equirectangular shaded-relief map of Oura-IV (`-180°..+180°`, `-78°..+78°`), 7 macro-territories, 15 regions, 6 mountain spines, 9 downhill rivers, wind/ocean currents, climate bands, production Rimlands callout, canon legend. |
| **B1 — Regional Atlas: Western Veridia** | `maps/02a_regional_atlas_western_veridia_1600x1080.png` | `1600×1080` | Zoomed map & dossier for `R01` Broken Shore, `R02` Singing Canopy, `R03` Vitreous Fen, `R04` Vesper Fungal Jungle (`L01–L07`). |
| **B2 — Regional Atlas: Eastern Veridia** | `maps/02b_regional_atlas_eastern_veridia_1600x1080.png` | `1600×1080` | Zoomed map & dossier for `R05` Basalt Steppe, `R06` Resonant Quartz Peaks, `R07` Ochre Desert, `R08` Blighted Caldera (`L08–L13`). |
| **B3 — Regional Atlas: Maritime & Polar** | `maps/02c_regional_atlas_maritime_polar_1600x1080.png` | `1600×1080` | Dual-focus plate & dossier for `R11` Borealis Crown (top) and `R09`/`R10` Azure Sea Lagoon & Coral Archipelago (bottom, `L14–L17, L24`). |
| **B4 — Regional Atlas: Outer Frontiers & Deep Choir** | `maps/02d_regional_atlas_frontiers_subterranean_1600x1080.png` | `1600×1080` | Proposed outer frontiers `R12` Kalyra & `R13`/`R14` Veshra/Kelp Gyre (top) + panoramic West-to-East geological cutaway of `R15` Subterranean Choir & Geode Vaults (`-1,400 m` to `+4,820 m`, bottom). |
| **C — Geographic Connection Map** | `maps/03_geographic_connection_map_1800x1080.png` | `1800×1080` | Full 23-route non-teleport traversal graph (`1..23`) color/style-coded by corridor type with complete corridor registry. |
| **D — Biome Identity Sheets** | `maps/04_biome_identity_sheets_1920x1360.png` | `1920×1360` | 5×3 master sheet of all 15 regions, each with a custom pixel-art silhouette vignette, 7 labeled hex color swatches (`SKY/BG/GRD/ACC/WTR/SHD/V13`), motif, geology, flora, and V13 lighting spec. |
| **G — Exploration Progression Map** | `maps/05_exploration_progression_map_1800x1080.png` | `1800×1080` | 5-tier environmental access map (`T1–T5`), 3-Node Harmonic Relay Spine, Kaelen Voss trail, 4 Keystones, and Endings A/B/C convergence sites. |
| **H — Existing-World Integration Map** | `maps/06_existing_world_integration_map_1800x1080.png` | `1800×1080` | Real downsampled `2304×2880` production Rimlands composite (`v80_living_floor` + `v90_broken_shore_floor`) with all 13 verified production zones & 5 outward corridors bridged cleanly onto Southern Veridia. |

---

## 4. Documentation Suite Index

1. [`00_WORLD_ATLAS_OVERVIEW.md`](00_WORLD_ATLAS_OVERVIEW.md) — Executive summary, provenance separation, visual plate directory, and iterative QA record.
2. [`01_EXISTING_WORLD_AUDIT.md`](01_EXISTING_WORLD_AUDIT.md) — Evidence-based repository audit of `game/` production world, scenes, assets, and preservation rules.
3. [`02_PLANETARY_MASTER_ATLAS_AND_REGIONS.md`](02_PLANETARY_MASTER_ATLAS_AND_REGIONS.md) — Global geography, macro-territories, hydrology/mountains, 6-tier hierarchy, and full specifications for `R01–R15`.
4. [`03_GEOGRAPHIC_CONNECTIONS_AND_TRAVERSAL.md`](03_GEOGRAPHIC_CONNECTIONS_AND_TRAVERSAL.md) — Complete 23-route traversal matrix, anti-teleport architecture, and documented 5-tier access progression.
5. [`04_BIOME_VISUAL_IDENTITY_AND_LIGHTING.md`](04_BIOME_VISUAL_IDENTITY_AND_LIGHTING.md) — 15-region visual design bible, color scripts, silhouettes, water, and V13 Magical World Lighting integration.
6. [`05_LANDMARK_CATALOGUE_AND_EXPLORATION.md`](05_LANDMARK_CATALOGUE_AND_EXPLORATION.md) — Full 24-landmark registry (`L01–L24`), distant sightline geometry, and curiosity-driven exploration loops.
7. [`06_PLANETARY_ECOLOGY_AND_NARRATIVE_GEOGRAPHY.md`](06_PLANETARY_ECOLOGY_AND_NARRATIVE_GEOGRAPHY.md) — Planetary ecology (climate, food web, Choir network, events) fused with canon narrative geography & Endings A/B/C.
8. [`07_TECHNICAL_SCALE_AND_WORLD_ARCHITECTURE.md`](07_TECHNICAL_SCALE_AND_WORLD_ARCHITECTURE.md) — 6-tier planetary-to-local coordinate scale model and Godot 4.7.2 / GL Compatibility / Intel HD 3000 engineering recommendations.
9. [`oura_iv_world_atlas_data.json`](oura_iv_world_atlas_data.json) — Machine-readable planetary atlas manifest synchronized 1-to-1 with all visual plates and validation tests.

---

## 5. Iterative Visual QA Changelog (Draft 1 → Final Edition)

Every cartographic plate underwent full visual inspection via direct image review between Draft 1 and Final Edition:

| Plate(s) | Defect Identified in Draft 1 Visual Audit | Concrete Refinement Applied in Final Edition (Pass 2) |
| --- | --- | --- |
| **All Relief Maps (`01`, `02a–02d`, `03`, `05`, `06`)** | Straight polygon edges visible along Borealis Crown, Veshra, Kalyra, and Veridia flanks; Lake Sela-Mirror read too small. | Upgraded `planetaryReliefField.ts` with multi-scale organic domain warping (`±9.5°` macro + `±4.6°` peninsula/gulf warps), 18 sculpted arctic/volcanic fjord & gulf carves, offshore skerries, and a 2.2× enlarged turquoise-opal **Lake Sela-Mirror** inland sea. |
| **Plate 06 (`Existing-World Integration`)** | Top half of Left Panel was blank dark navy because `v80_living_floor_2304x1536.png` lives under `sprites/`; several production zone pills overlapped (`Zone B/B2` vs `Zone C`). | Fixed path to `game/assets/world/living_forest/sprites/v80_living_floor_2304x1536.png` so the complete `2304×2880` Rimlands renders seamlessly; added greedy `LabelPlacer` so all 13 production zone callouts and 5 exit arrows have zero overlap. |
| **Plate 01 (`Planetary Master Map`)** | Right-margin climate zone labels (`TEMPERATE`, `EQUATORIAL`, `SUB-POLAR`) clipped past the right canvas edge. | Narrowed map width by `46 px` (`mapW = 1906`) so all 5 latitude climate tags sit comfortably inside the `2048 px` plate frame; shifted `VERIDIA` and `R15` labels clear of peak chevrons. |
| **Plates `02a`, `02b`, `02c`, `02d`** | Region titles collided with nearby landmark pills (`L07/R04`, `L09/R06`, `L11/R07`, `L13/R08`, `L01/R01`); `L24` clipped off right edge of Plate 02c bottom panel. | Shared `LabelPlacer` across region headers, landmark pins, and callouts; strictly clamped `L24` inside viewport; enriched `R15` geological cutaway with crystalline spires in `L19`, rising Choir root tendrils, and 4 strata depth labels. |
| **Plate 03 (`Geographic Connections`)** | Route numbers `1..7` and `14..17` bunched tightly in Southern Veridia; several right-panel descriptions clipped at border; missing `;` glyph in bitmap font. | Added `; ? ! @ * ~` glyphs to `FONT_5X7`; ran all 23 route badges & 15 region labels through `LabelPlacer`; cleanly truncated right-panel text with ellipsis inside margin. |
| **Plate 04 (`Biome Identity Sheets`)** | `R12`/`R13`/`R15` elevation subheaders touched right card border; `R07`/`R11`/`R13` vignettes needed stronger silhouette landmarks. | Fitted card subheaders cleanly inside margin; added terracotta arches & fulgerite needles (`R07`), steaming geothermal oasis & ice-lotus crystals (`R11`), and volcanic fumarole steam plumes (`R13`). |
| **Plate 05 (`Exploration Progression`)** | Right-panel tier summary text drifted slightly from exact per-region `accessClass` values in `ouraPlanetaryAtlasData.ts`; ending banners overlapped Southern Veridia pills. | Bound every tier card **dynamically** to `REGIONS.filter(r => r.accessClass === tier)` for 100% map-to-text parity; placed all 3 ending banners and 15 tier badges via `LabelPlacer` with zero collision. |
