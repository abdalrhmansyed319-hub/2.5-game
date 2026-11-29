# 03 — Geographic Connections, Traversal Network & Access Progression

> **Primary Visual References:**
> - **Plate 03:** `maps/03_geographic_connection_map_1800x1080.png` (Complete 23-Route Non-Teleport Traversal Network)
> - **Plate 05:** `maps/05_exploration_progression_map_1800x1080.png` (5-Tier Access Ladder & Narrative Progression)
> - **Plate 06:** `maps/06_existing_world_integration_map_1800x1080.png` (5 Production Perimeter Exit Corridors)
>
> **DESIGN-ONLY NOTICE:** All 23 routes and all 5 access tiers below are **world design specifications ONLY**. Zero gameplay locks, crafting recipes, vehicle controllers, or world-streaming transitions have been added to `game/` in V14.0.

---

## 1. Anti-Teleport Spatial Continuity Principles

1. **Every Region Touches Physical Geography:** No biome on Oura-IV is reached by clicking a menu icon out of nowhere. Every surface border is a walkable ecotone, river gorge, canyon pass, glacial saddle, or tidal sandbar; every ocean frontier connects via prevailing currents and stepping atolls; every subterranean descent begins at a mapped karst sinkhole, chasm fissure, or root archway.
2. **Loops, Not Corridors:** Veridia forms a multi-loop exploratory web (`R01 ↔ R02 ↔ R03 ↔ R04 ↔ R06 ↔ R07 ↔ R08 ↔ R05 ↔ R02`, plus coastal `R01 ↔ R10 ↔ R09 ↔ R05`), ensuring players can route around dangerous barriers, approach major landmarks from multiple angles, and discover natural shortcuts back to earlier camps.
3. **Earned Subterranean Shortcuts (`R15` Piezoelectric Geode Vaults):** Consistent with established canon (`docs/concept/06`), **Piezoelectric Geode Vaults (`L19`)** serves as an organic sub-crustal transit nexus beneath Veridia — *only* unlocking harmonic shortcut shafts (`tr_16`, `tr_17`, `tr_18`) after Mara physically reaches and harmonizes their surface ingress points.

---

## 2. Complete 23-Route Planetary Traversal Registry (`tr_01..tr_23`)

| # | Route ID | Regions Linked | Corridor Type | Access Tier | Route Name & Physical Geography | Documented Preparation / Barrier Logic (Design Only) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `tr_01` | `R01 ↔ R02` | Forest-Coastal Ecotone | `T1` Direct | **Zone F Inland Gateway** *(Playable in Production)* | Already playable seamlessly across `y = 1344..1536` in `rimlands_prototype.tscn`. |
| 2 | `tr_02` | `R02 ↔ R03` | Forest-Coastal Ecotone | `T2` Survival | **Western Mycelial Marshland Margin** | Soft mossy descent past NW Sub-Bark Mycelium (`596, 568`); Breath-Sponge Lichen along wet edge yields Bio-Membrane Filter material. |
| 3 | `tr_03` | `R02 ↔ R05` | Mountain Pass | `T1` Direct | **Waystone Ridge Ascent** | Open highland trail climbing east-northeast past Waystone Spiral Conduit (`1694, 466`) up the Basalt Escarpment. |
| 4 | `tr_04` | `R01 ↔ R10` | Coastal Tidal Route | `T3` Equipment | **Eastern Tidepool Surge Channel** | Walkable reef ledge east of Zone C (`1892, 2212`) exposed at Twin-Moon Low Tide; deeper reef drop requires dive/skiff gear. |
| 5 | `tr_05` | `R03 ↔ R04` | River Valley | `T2` Survival | **Lumen River Gorge Corridor** | Follows the Lumen River upstream out of Fen marshes into towering Vesper Umbrella-Trees; needs Bio-Membrane Filter Mk1 & cap-shelter awareness. |
| 6 | `tr_06` | `R05 ↔ R06` | Mountain Pass | `T3` Equipment | **Piezo-Stair Alpine Switchbacks** | Terraced basalt ascent into Quartz Peaks; requires Thermal Lining + Grounding Storm-Fern shelter timing during Ion Tempests. |
| 7 | `tr_07` | `R05 ↔ R07` | Mountain Pass | `T2` Survival | **Southern Rain-Shadow Gap** | Low southern wind-gap bypassing the high Quartz wall into Ochre Desert; safely traversable at Dusk/Night/Dawn without heavy thermal gear. |
| 8 | `tr_08` | `R04 ↔ R06` | Dangerous Shortcut | `T3` Equipment | **Cloud-Bridge Cliff Ascent (High-Risk Shortcut)** | Steep vertical root-vine climb out of Vesper Parasite Crown directly onto Cloud-Bridge Pass (`L10`) past Static Siphon-Vines. |
| 9 | `tr_09` | `R06 ↔ R07` | River Valley | `T3` Equipment | **Ochre Dry-Wash Headwater Pass** | Leeward canyon descent following the carved paleo-riverbed from Quartz glaciers down into Fossil-Root Canyon (`L11`). |
| 10 | `tr_10` | `R07 ↔ R08` | Dangerous Shortcut | `T5` Extreme | **Obsidian Rift Throat** | Volcanic fissure descending from southern desert salt-pans into the Blighted Caldera; requires Thermal Suit + Bio-Filter + Cinder-Back Tortoise heat-shade. |
| 11 | `tr_11` | `R06 ↔ R11` | Mountain Pass | `T5` Extreme | **Frost-Gate Glacial Land-Bridge** | High northern ice-saddle (`L17`) connecting Veridia's Quartz Spine overland to Borealis Crown; demands Thermal Lining & Geothermal Oasis hopping. |
| 12 | `tr_12` | `R10 ↔ R09` | Coastal Tidal Route | `T3` Equipment | **Float-Bladder Reef Causeway** | Living tidal reef stepping stones & Buoyancy Skiff passage linking Bioluminescent Lagoon eastward into Pelagic Coral Archipelago. |
| 13 | `tr_13` | `R05 ↔ R09` | Coastal Tidal Route | `T3` Equipment | **Basalt Cataract Sea-Arch Bay** | Coastal cliff descent along Basalt Cataract river mouth to sheltered skiff launch coves facing the Coral Archipelago. |
| 14 | `tr_14` | `R03 ↔ R15` | Cave Descent | `T2` Survival | **Sunken Root Catacombs Sinkhole (`L06`)** | Primary western karst sinkhole opening from Vitreous Fen directly into upper Subterranean Choir root-tunnels (Bio-Filter + light source). |
| 15 | `tr_15` | `R04 ↔ R15` | Cave Descent | `T2` Survival | **Spore-Fall Abyssal Fissure** | Chasm floor descent beneath `L07` Umbrella Cathedral into Whisper-Velvet Moss acoustic corridors leading toward Relay Node 2 (`L18`). |
| 16 | `tr_16` | `R15 ↔ R06` | Subterranean Conduit | `T4` Discovered | **Geode Vaults → Quartz Fissure Lift** | Earned upward crystal-chimney shortcut unlocked after harmonizing `L19` Piezoelectric Geode Vaults and `L09` Quartz Summit. |
| 17 | `tr_17` | `R15 ↔ R10` | Hidden Passage | `T4` Discovered | **Geode Vaults → Low-Tide Reef Vent Shaft** | Secret submerged karst tube beneath the coastline opening briefly during Twin-Moon Low Tide directly into `R10` Glass-Water Kelp Drop. |
| 18 | `tr_18` | `R15 ↔ R08` | Dangerous Shortcut | `T5` Extreme | **Cauterized Root-Wound Tunnel** | Follows scorched Choir root-nerves underground directly into the *Surveyor-01* impact pit beneath `R08` Blighted Caldera. |
| 19 | `tr_19` | `R09 ↔ R12` | Sea Crossing *(Proposed)* | `T4` Discovered | **Shattered Strait Island-Hopping Route** | Long-range Buoyancy Skiff navigation eastward from `L24` Shattered Strait atolls to Kalyra's western landing bays. |
| 20 | `tr_20` | `R10 ↔ R13` | Sea Crossing *(Proposed)* | `T5` Extreme | **Sub-Polar Current Crossing** | Storm-hardened skiff voyage riding the cold southern gyre southwestward to Veshra's ice-free boiling fjords. |
| 21 | `tr_21` | `R13 ↔ R14` | Sea Crossing *(Proposed)* | `T4` Discovered | **Western Upwelling Drift Current** | Nutrient upwelling current carrying explorers northward from Veshra into the rotating Drift-Kelp Gyre (`R14`). |
| 22 | `tr_22` | `R03 ↔ R14` | Sea Crossing *(Proposed)* | `T4` Discovered | **Mist Gulf Equatorial Trade Drift** | Western pelagic departure from Veridia's Vitreous Fen delta tracking floating mega-kelp spore trails to `L23` Sela Seamount. |
| 23 | `tr_23` | `R11 ↔ R12` | Coastal Tidal Route *(Proposed)* | `T5` Extreme | **Borealis Pack-Ice Strait** | Seasonal circumpolar pack-ice shelf bridging eastern Borealis Crown southward onto Kalyra's northern mineral terraces. |

---

## 3. Documented 5-Tier Exploration Access Progression (Design Architecture Only)

Synchronized 1-to-1 with **Plate 05 (`maps/05_exploration_progression_map_1800x1080.png`)** and `oura_iv_world_atlas_data.json`:

| Access Tier | Regions Assigned | Natural World Barrier | How Player Overcomes It (Proposed Future Mechanics — Not Implemented) |
| --- | --- | --- | --- |
| **`T1` Direct Start** | `R01` Broken Shore, `R02` Singing Canopy, `R05` Basalt Steppe | Mild coastal surf, tall woodland thickets, open wind gusts | Immediately reachable on foot from spawn `(748, 2288)`; teaches locomotion, Field Codex observation, acoustic botany, and shelter reading. |
| **`T2` Survival Prepared** | `R03` Vitreous Fen, `R04` Vesper Jungle, `R07` Ochre Desert | Dawn/dusk Vitreous Acid Mist, Vesper Spore-Fall, midday Zenith Heat Scour | Overcome by environmental craft basics (**Bio-Membrane Filter Mk1** from Fen Breath-Sponge Lichen) and **time-of-day literacy** (crossing Ochre Desert at Dusk/Night/Dawn; ducking beneath Vesper umbrella caps during spore rains). |
| **`T3` Specialized Equipment** | `R06` Resonant Quartz Peaks, `R09` Coral Archipelago, `R10` Bioluminescent Lagoon | Ion Tempest lightning, deep ocean currents, low-tide submerged reef drops | Requires regional progression tools crafted from lower-tier ecology: **Buoyancy Skiff / Float-Bladder Raft**, **Grounding Storm-Gear**, **Climbing Resonance Spikes**, and **Thermal Cushion Lining**. |
| **`T4` Exploration Discovered** | `R12` Kalyra *(Proposed)*, `R14` Drift-Kelp Gyre *(Proposed)*, `R15` Subterranean Choir | Hidden karst sinkholes, unmapped open-ocean drift currents, dormant crystal resonators | Discovered through attentive cartography, Field Codex clue synthesis, tracking spore/current plumes, and harmonizing the **Piezoelectric Geode Vaults (`L19`)**. |
| **`T5` Exceptional / Climax** | `R08` Blighted Caldera, `R11` Aurora Glacier, `R13` Veshra Fjords *(Proposed)* | Extreme catalytic blight static, sulfur heat (`54°C`), lethal polar hypothermia (`-28°C`), boiling volcanic surge | Demands full synthesis of planetary gear, ecological cooperation (e.g., **Cinder-Back Tortoise** steam-shade in `R08`, **Geothermal Oasis** hopping in `R11`), and acoustic mastery of the Relay Array. |
