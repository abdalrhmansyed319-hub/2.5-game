# VERDANT SIGNAL V15.0 — R05 Basalt Steppe: Regional Layout & Coordinate Map

- **Milestone:** `V15.0_R05_BASALT_STEPPE` (Standalone Playable Vertical Slice)
- **Canonical Region ID:** `r05_basalt_steppe` (*"Steppe of Wind-Carved Basalt"*)
- **Canon Authority:** `docs/world-atlas-v140/oura_iv_world_atlas_data_v14_1_canon_lock.json`
- **Standalone Project Path:** `game/studies/v150_r05_basalt_steppe/` (strictly isolated from production `game/project.godot` and `game/world/rimlands_prototype.*`)
- **Authoritative Runtime Layout JSON:** `game/studies/v150_r05_basalt_steppe/data/r05_world_layout.json`

---

## 1. World Dimensions & Canonical Boundary Continuity

| Parameter | Value | Canonical Reference |
| --- | --- | --- |
| **Playable World Canvas** | `2048 × 1280` px | Bounded, explorable highland vertical slice |
| **Northern Horizon Vista Band** | `y = 0..176` px (non-walkable) | Distant skyline of unbuilt `R06 Resonant Quartz Peaks` (`1,150–4,820 m`) |
| **Safe Playable Bounds** | `x = 84..1948`, `y = 226..1188` | Clamped south of northern cliff rim and inside western ecotone |
| **Rimlands NE Exit Anchor (Unmodified Production)** | `(1974, 466)` | `game/world/living_forest/verdant_living_forest.gd` (`WORLD_MAX_X = 1974.0`) |
| **Relay Node 1 — Waystone Spiral (Unmodified Production)** | `(1694, 466)` | Canonical `L03` acoustic beacon guiding NE along `tr_03_canopy_steppe` |
| **R05 Initial Mara Entry Spawn** | `(208, 936)` facing **East** | Zone 1 Waystone Ridge Ecotone emerging from R02 Singing Canopy |
| **Canonical Elevation Range** | `240 m – 1,150 m` ASL | Smoothly climbs from `~353 m` at Zone 1 Entrance -> `~834 m` at `L08` -> `~1,089–1,140 m` at `R06` Piezo-Stair Overlook |

---

## 2. Stepped Flood-Basalt Terrace & Ravine Geography

R05 climbs across **4 stepped volcanic flood-basalt terraces** linked by **7 carved stone-slab ramps**, bisected in the southeast by the **Wind-Flute Ravine** (`x = 900..1620`, spanned by a natural weathered basalt arch bridge at `x = 1094..1208`), and bounded to the north by the sheer `1,150 m` **Piezo-Stair Escarpment**:

1. **Terrace 1 (Lowest Southern & Ecotone Shelf, ~260–420 m):**
   - Western Rimlands NE exit ecotone (`x = 0..270, y > 620`) feathers real V8.0 Singing Canopy moss-grass seamlessly into dry silver-ochre Wind-Grain Grass, anchored ONLY on the far-west edge (`x = 56..108`) by unmodified V8.0 Singing Reedwoods (`full_tree_redwood.png`).
   - Climbs onto Terrace 2 via **Ramp 1A** (`x = 310..445, y ≈ 948`) and **Ramp 1B** (`x = 695..815, y ≈ 1018`).
2. **Terrace 2 (First Panoramic Overlook, Thistle Grove & Wind-Flute Ravine Rim, ~420–680 m):**
   - Opens into the sweeping silver-ochre & muted-golden open plain with clear sightlines NE toward `L08 Whispering Monoliths`.
   - Houses the **Snap-Burr Thistle & Sun-Drop Shelter Grove** (`x = 658..842, y = 924..1020`) and the **Wind-Flute Ravine Natural Basalt Arch Bridge** (`x = 1094..1208, y = 935..1092`), leading south to the Rift-Hound Pack Rim Patrol (`x = 1340..1416, y = 1126..1152`).
   - Climbs onto Terrace 3 via **Ramp 2A** (`x = 455..595, y ≈ 608`), **Ramp 2B** (`x = 1110..1270, y ≈ 734`), and **Ramp 2C** (`x = 1665..1795, y ≈ 746`).
3. **Terrace 3 (Mid-Highland Open Grass-Sea & `L08` Whispering Monoliths Amphitheater, ~680–900 m):**
   - Houses the iconic **Waystone Harmonic Sightline Trail** (`x = 790, y = 415`), exposed dark basalt amphitheater stone shelves, the monumental **`L08` Whispering Monoliths** (`1368, 492`), the **Keystone Resonant Horn-Beast Matriarch (`1466, 586`) & Juvenile (`1346, 616`)**, and the **Abandoned Surveyor-01 Piezo-Extraction Drill Pylon (`1692, 626`)**.
   - Climbs onto Terrace 4 via **Ramp 3A** (`x = 710..855, y ≈ 378`) and **Ramp 3B** (`x = 1455..1595, y ≈ 388`).
4. **Terrace 4 (Northern `1,150 m` Piezo-Stair Overlook & Unbuilt `R06` Boundary, ~900–1,150 m):**
   - Crowns the map along `y = 226..375`, culminating at the natural leaning basalt portal arch (`1525, 266`, split left/right stone abutment colliders so Mara can step cleanly into the portal frame) gazing straight north at the translucent **4,820 m `R06 Resonant Quartz Peaks` (`L09` Piezoelectric Spires)** across the misty alpine abyss.

---

## 3. All 10 Curated R05 Reviewer Zones (`1..9, 0` Teleport Hotkeys)

| Hotkey | Zone ID | Name | Coordinates `(x, y)` | Elev. (m) | Spatial Role |
| :---: | --- | --- | :---: | :---: | --- |
| **`1`** | `zone_1_ne_ecotone_entrance` | Waystone Ridge Ecotone (Rimlands NE Entry) | `(208, 936)` | `353 m` | Seamless transition from Rimlands NE Exit `(1974, 466)` / Relay Node 1 |
| **`2`** | `zone_2_first_terrace_overlook` | First Terrace Overlook ("Exhale Into Sky") | `(470, 785)` | `485 m` | Distinctive first panoramic reveal opening onto stepped terraces & wind plain |
| **`3`** | `zone_3_basalt_staircase` | Stepped Flood-Basalt Staircase | `(560, 620)` | `615 m` | Carved hexagonal basalt stone-slab stair pass climbing into mid-steppe |
| **`4`** | `zone_4_whispering_monoliths` | `L08` Whispering Monoliths & Horn-Beast Grounds | `(1410, 560)` | `834 m` | Monumental organ-pipe basalt cathedral + Keystone Horn-Beast Matriarch |
| **`5`** | `zone_5_silver_ochre_plain` | Silver-Ochre Wind-Grain Grass Plain | `(910, 765)` | `540 m` | Composed open wind-swept prairie with sweeping yardang outcrops |
| **`6`** | `zone_6_wind_flute_ravine` | Wind-Flute Ravine & Natural Basalt Bridge | `(1148, 958)` | `435 m` | Deep wind-carved acoustic chasm crossed by natural volcanic arch bridge |
| **`7`** | `zone_7_thistle_flora_grove` | Snap-Burr Thistle & Sun-Drop Shelter Grove | `(755, 955)` | `405 m` | Distinctive crimson Snap-Burr Thistle + golden Sun-Drop highland flora cluster |
| **`8`** | `zone_8_srv01_piezo_drill` | `L08` East: Abandoned Surveyor-01 Piezo-Drill | `(1650, 645)` | `820 m` | Weathered Solstice Consortium extraction tripod embedded in piezo-basalt |
| **`9`** | `zone_9_waystone_harmonic_ridge` | Waystone Harmonic Sightline Trail | `(790, 415)` | `765 m` | Ancient turquoise-inlaid basalt cairns linking Relay Node 1 -> `L08` -> `R06` |
| **`0`** | `zone_10_r06_quartz_overlook` | Piezo-Stair Overlook (Unbuilt `R06` Boundary) | `(1525, 286)` | `1,135 m` | Natural leaning basalt wind-portal overlooking distant `R06` Quartz Peaks |

---

## 4. Collision Architecture Summary

- **178 solid terrain boundary colliders** (`cliff_riser`, `ravine_chasm`, `r06_boundary`, plus split arch pillars `col_r06_arch_l` / `col_r06_arch_r`) automatically carved cleanly around all **7 terrace stair ramps** and the **110 px-wide Wind-Flute Ravine bridge**.
- **Curated solid prop base colliders** on boulders, pillars, monoliths, cairns, and the `SRV-01` drill, leaving generous natural clearances around Mara's `20 × 12` px boot collider so navigation around rock formations feels crisp and never snags.
- Live toggle via **`F4`** inside Godot and statically verified in `game/studies/v150_r05_basalt_steppe/captures/00b_r05_collision_debug_overview_1024x640.png`.
