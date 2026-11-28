# 02 — Planetary Master Atlas & Regional Specifications (Oura-IV)

> **Primary Visual References:**
> - **Plate 01:** `maps/01_planetary_master_map_2048x1152.png` (Global Equirectangular Shaded-Relief Atlas)
> - **Plates 02a–02d:** `maps/02a..02d` (Zoomed Regional Atlas Plates & Subterranean Geological Cutaway)
> - **Machine-Readable Data:** `oura_iv_world_atlas_data.json`

---

## 1. Planetary Astrophysics & Global Geography

| Planetary Parameter | Value | Provenance |
| --- | --- | --- |
| **Designation** | **Oura-IV (Catalog K-419b)** | `established_production` (`game_state.gd`) |
| **Host Star** | **Aurelia-K** (K-type Orange-Gold Dwarf) | `established_concept` (`docs/concept/05`) |
| **Natural Satellites** | **Sela** (Inner Pearl Moon) & **Vesh** (Outer Iron-Rust Moon) — drives Twin-Moon Syzygy spring/neap tides | `established_concept` (`docs/concept/05`) |
| **Surface Gravity / Day Cycle** | **`0.86 g`** / **`24 min` real-time rotation** (`Dawn 3m / Sun 10m / Dusk 3m / Night 8m`) / **`340`-day orbital year** | `established_concept` (`docs/concept/05`) |
| **Planetary Radius & Circumference** | **`5,240 km`** radius / **`32,924 km`** equatorial circumference (`1° lon ≈ 91.46 km` at equator) | `v14_proposed_frontier` (V14 calibrated scale) |
| **Axial Tilt & Ocean/Land Ratio** | **`11.5°`** gentle tilt (mild seasons, vivid regional microclimates) / **`62%` Ocean, `38%` Land** | `v14_proposed_frontier` (V14 calibrated scale) |
| **Prevailing Atmospheric Flow** | **West-to-East** moisture-laden oceanic trade winds striking continental windward coasts | `established_concept` (`docs/concept/05`) |
| **Crustal Composition** | Piezoelectric quartz-veined basalt & silicate strata interlaced with living bio-electric mycelial root-nerves | `established_concept` + `established_production` |

---

## 2. Six-Tier Hierarchical Geographic Classification

Oura-IV is organized across six clean geographic scales so every playable pixel sits inside an unambiguous planetary hierarchy:

1. **Tier 0 — Planet:** *Oura-IV (Catalog K-419b)* (`32,924 km` equatorial circumference).
2. **Tier 1 — Macro-Territories (`7` Global Realms):**
   - **Veridia** (Primary Supercontinent — `R01–R08`) `[established_production + established_concept]`
   - **The Azure Sea** (Southern Reefs & Archipelago — `R09–R10`) `[established_concept]`
   - **Borealis Crown** (Circumpolar Ice Shelf — `R11`) `[established_concept]`
   - **The Subterranean Choir** (Deep Mycelial Caverns & Geode Vaults beneath Veridia — `R15`) `[established_concept]`
   - **Kalyra** (Eastern Highland Continent & Singing Inland Sea — `R12`) `[v14_proposed_frontier]`
   - **Veshra** (Sub-Polar Volcanic Fjordland Arc — `R13`) `[v14_proposed_frontier]`
   - **Western Pelagic Gyre** (Open-Ocean Drift-Kelp Vortex — `R14`) `[v14_proposed_frontier]`
3. **Tier 2 — Primary Regions (`15` Distinct Biomes: `R01–R15`):** Each with unique geology, climate, palette, silhouettes, hydrology, fauna, flora, hazards, and narrative purpose — zero recolored variants.
4. **Tier 3 — Subregions (`30+` Named Sub-Biomes):** E.g., *Drift-Wreck Cove*, *Hollow Flute Groves*, *Lantern Mire*, *Cloud-Bridge Ridges*, *Fossil-Root Canyon*, *Floating Atoll Rings*, *Lake Sela-Mirror Travertine Terraces*.
5. **Tier 4 — Playable Sectors (`~2.3k × 1.5k px` to `2.3k × 2.8k px` handcrafted regions):** Equivalent in scale to the verified `VerdantBrokenShore` + `VerdantLivingForest` unified Rimlands (`2304×2880 px`).
6. **Tier 5 — Local Zones & Interiors:** Individual micro-zones (`Zone A–F`, `ICV Meridian` interior bay, tidepools, sinkholes, waystone shrines, relay chambers).

---

## 3. Global Tectonic Spines (`6`) & Downhill Watersheds (`9`)

### Mountain Spines (Tectonic & Climatic Drivers)
| ID | Mountain Spine | Macro-Territory | Peak Elevation | Climatic & Geographic Role |
| --- | --- | --- | --- | --- |
| `ms_quartz_divide` | **Resonant Quartz Spine** | Veridia | **`4,820 m`** | Continental backbone & primary orographic rain-shadow wall; intercepts west winds to feed `R02–R04` while creating arid `R07` to the east. |
| `ms_basalt_escarpment` | **Basalt Escarpment** | Veridia | `1,450 m` | Stepped hexagonal flood-basalt staircase lifting the southern Rimlands (`R02`) up onto `R05` Steppe. |
| `ms_caldera_rim` | **Sulfur Rift Caldera Rim** | Veridia | `1,950 m` | Active volcanic ring enclosing `R08` Blighted Caldera and trapping heavy sulfur/blight plumes. |
| `ms_borealis_crest` | **Borealis Glacial Crest** | Borealis Crown | `2,900 m` | Circumpolar ice-sheathed mountain spine radiating glacial melt toward the Frost-Gate Saddle. |
| `ms_opaline_ridge` | **Opaline Ridge** *(Proposed)* | Kalyra | `2,450 m` | Eastern mineral crescent feeding alkaline snowmelt inward into **Lake Sela-Mirror**. |
| `ms_cinder_spine` | **Veshra Cinder-Spine** *(Proposed)* | Veshra | **`4,120 m`** | Active sub-polar volcanic subduction arc carving boiling geothermal fjords. |

### Planetary Rivers & Watersheds (All Strictly Downhill)
1. **Lumen River (`Veridia`):** Headwaters on western Quartz Peaks (`-12°, 14°`) → carves `R04` Vesper Gorge → fans into `R03` Vitreous Fen ocean delta (`-55°, -15°`).
2. **Glass-Silt River (`Veridia`):** Northern Quartz snowmelt (`-8°, 26°`) → sweeps through upper Vesper canopy → empties into Mist Gulf delta (`-58°, -11°`).
3. **Reed-Chime River (`Veridia`):** Rises on Basalt Escarpment (`-17°, -12°`) → nurtures eastern `R02` Singing Canopy → drains to coastal lagoon estuary (`-27.5°, -28°`).
4. **Basalt Cataract (`Veridia`):** Plunges southward off `R05` Steppe (`-12°, -11°`) over stepped basalt ledges into the Azure Sea lagoon (`-13°, -29°`).
5. **Ochre Dry-Wash (`Veridia`, Seasonal Paleo-River):** Ancient carved canyon descending east off the Quartz rain-shadow (`-6°, 12°`) into an endorheic salt-pan (`24°, -9°`); dry except during rare monsoon cloudbursts.
6. **Aurora Melt-Stream (`Borealis Crown`):** Geothermal-fed sub-glacial river (`6°, 64°`) draining southwest to arctic fjord mouth (`-20°, 50°`).
7. **Opaline Cascade (`Kalyra`, Proposed):** Flows southwest off Opaline Ridge (`124°, 22°`) down travertine pools into **Lake Sela-Mirror** (`113°, 15°`).
8. **Travertine Run (`Kalyra`, Proposed):** Flows northwest from southern Opaline heights (`127°, -4°`) into **Lake Sela-Mirror** (`112°, 7°`).
9. **Geyser-Melt Fjord (`Veshra`, Proposed):** Superheated geothermal runoff (`-124°, -45°`) carving a steaming ice-free fjord north to the sea (`-116°, -34°`).

---

## 4. Complete 15-Region Planetary Master Catalogue (`R01–R15`)

| Code | Region Name | Territory | Provenance | Access Tier | Elev (m) | Temp (°C) | Moisture | Core Geology, Ecology & Narrative Identity |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **`R01`** | **The Broken Shore & Amber Kelp Littoral** | Veridia (S) | `established_production` | `T1` Direct | `-8..35` | `15..22` | `85%` | **Verified Production Start.** Artisanal ochre beaches, 8-depth teal surf, 5 tidepools, basalt headland (`SRV-01 // K.V.` peg), *ICV Meridian* hull. Amber Tide-Kelp, Mirror Glasswort, Stilt-Striders, Mirror-Shell Crabs. |
| **`R02`** | **The Singing Canopy (Reedwood Sanctuary)** | Veridia (S) | `established_production` | `T1` Direct | `25..240` | `18..24` | `72%` | **Verified Production Sanctuary.** Cathedral hollow Singing Reedwoods over conductive loam, rainwater mirror basins, Waystone Spiral Conduit (Relay Node 1), Exposed Root Archway, Sun-Drop Bulbs, Prism-Pollen Moths, Moss-Back Grazers. |
| **`R03`** | **Vitreous Fen & Lantern Mire** | Veridia (W) | `established_concept` | `T2` Survival | `2..65` | `21..27` | `96%` | Silica-crusted alluvial islands of the Lumen/Glass-Silt delta, drowned karst sinkholes (`L06`), acid mist at dawn/dusk. Breath-Sponge Lichen (Bio-Membrane filter source), Mimic Pitchers, Bog Lantern Reeds, Lichen-Back Newts, Reed-Fang Lurkers. |
| **`R04`** | **Vesper Fungal Jungle** | Veridia (NW) | `established_concept` | `T2` Survival | `60..480` | `23..29` | `88%` | Humid windward gorge beneath 40m violet-indigo Vesper Umbrella-Trees blocking 80% sunlight. Periodic neuro-spore fall, Static Siphon-Vines, Lumen-Cap Bells, Canopy Dusk-Stalkers, Arc-Shell Beetles. First clear proof of synchronized Blooming Tide signals. |
| **`R05`** | **Steppe of Wind-Carved Basalt** | Veridia (SC) | `established_concept` | `T1` Direct | `240..1150` | `10..21` | `42%` | Sweeping flood-basalt staircases & organ monoliths (`L08`), katabatic crosswinds, Wind-Grain Grass, Snap-Burr Thistle, **Resonant Horn-Beast (Keystone)** herds, Rift-Hound packs. Exposes *Surveyor-01* piezo-extraction pylons. |
| **`R06`** | **Resonant Quartz Peaks** | Veridia (Central Spine) | `established_concept` | `T3` Equipment | `1150..4820` | `-6..8` | `48%` | Continental uplift wall pierced by colossal translucent piezoelectric quartz spires (`L09` **Relay Node 3**), ion storms, Cloud-Bridge High Pass (`L10`), Grounding Storm-Ferns, Thermal Cushion-Moss, Storm-Crest Kites. Locus of Ending A broadcast. |
| **`R07`** | **Ochre Salt-Canyon Desert** | Veridia (E Leeward) | `established_concept` | `T2` Survival | `120..760` | `8..46` | `14%` | Rain-shadow evaporated ancient seabed carved into vermilion slot canyons & fulgerite glass needles (`L12`). Midday Zenith Heat Scour (safe Dusk/Night/Dawn). Mirage Wax-Barrel, Verdigris Salt-Bloom, Glass-Burrow Skinks. Houses **Fossil-Root Canyon & Kaelen Voss's Camp (`L11`)**. |
| **`R08`** | **The Blighted Caldera (*Surveyor-01* Scar)** | Veridia (SE) | `established_concept` | `T5` Extreme | `350..1950` | `36..54` | `25%` | Collapsed obsidian volcanic rift floored with sulfur fumaroles and ash-grey metallic blight radiating from ***Surveyor-01* Wreck Core (`L13`)**. Cinder-Bloom Mats, Grey Catalyst Husk, **Cinder-Back Tortoise (Keystone)**. Climax locus of Ending B Symbiosis healing. |
| **`R09`** | **Pelagic Coral Archipelago** | Azure Sea | `established_concept` | `T3` Equipment | `-25..110` | `19..25` | `90%` | Arc of ivory-rose calcified coral atolls, tidal sandbars, Sunken Monolith Shoals (`L14`), and Shattered Strait stepping atolls (`L24`). Float-Bladder Rafts, Star-Fin Shoals. Maritime bridge from Veridia toward Kalyra. |
| **`R10`** | **Bioluminescent Lagoon & Tidal Reef** | Azure Sea (S Coast) | `established_concept` | `T3` Equipment | `-380..12` | `9..15` | `95%` | Directly east of Broken Shore Zone C; stepped teal reef terraces plunging into the Glass-Water Kelp Drop (`L15`). Drains during Twin-Moon Low Tide to expose submerged *Surveyor-01* Black-Box Buoy and **Tide-Singing Ray (Keystone)** sanctuary. |
| **`R11`** | **Rime-Glass Tundra & Aurora Glacier** | Borealis Crown | `established_concept` | `T5` Extreme | `0..2900` | `-28..-4` | `35%` | Circumpolar crystalline ice shelves linked overland via **Frost-Gate Glacial Saddle (`L17`)**. Magnetic aurora curtains, **Aurora Geothermal Oasis (`L16`)**, Aurora Ice-Lotus, Rime-Puff Burrowers, Cryo-Enzyme & Superconductor Veins plus Voss's frozen log. |
| **`R12`** | **Solis-Veld & The Singing Inland Sea (Kalyra)** | Kalyra (E) | `v14_proposed_frontier` | `T4` Discovered | `-15..2450` | `14..31` | `38%` | **Proposed V14 Eastern Frontier.** Crescent highland continent cradling **Lake Sela-Mirror**, a vast alkaline inland sea ringed by golden-ivory travertine cascades (`L20`) and the **Great Petrified Salt-Choir (`L21`)** — demonstrating acoustic life evolved independently across Oura-IV. |
| **`R13`** | **Cinder-Spine & Geothermal Fjordlands (Veshra)** | Veshra (SW) | `v14_proposed_frontier` | `T5` Extreme | `0..4120` | `-12..28` | `78%` | **Proposed V14 Sub-Polar Frontier.** Sheer charcoal-basalt volcanic peaks plunging into steaming ice-free cobalt fjords (`L22`), thermophilic silica-moss mats, boiling mineral vents — testing whether the Choir bridges oceanic crust beneath trenches. |
| **`R14`** | **The Drift-Kelp Gyre & Abyssal Seamount** | Western Pelagic Gyre | `v14_proposed_frontier` | `T4` Discovered | `-3200..18` | `16..22` | `98%` | **Proposed V14 Pelagic Frontier.** Rotating kilometers-wide living archipelago of braided amber-emerald mega-kelp spiraling around **Sela Seamount (`L23`)**, linking Mist Gulf currents (`R03`) and Veshra upwellings (`R13`). |
| **`R15`** | **Deep Mycelial & Crystal Caverns (Subterranean Choir)** | Subterranean Choir | `established_concept` | `T4` Discovered | `-1400..-40` | `14..22` | `84%` | **Sub-Continental Planetary Spine beneath Veridia.** Zero-sunlight vaulted crystal caverns threaded by luminous cyan root-nerve highways linking **Root-Nerve Nexus (Relay Node 2, `L18`)** and **Piezoelectric Geode Vaults (`L19`)** — earned fast-transit hub & locus of Ending C (The Witness). |
