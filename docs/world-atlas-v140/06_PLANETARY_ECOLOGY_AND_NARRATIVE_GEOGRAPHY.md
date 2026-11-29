# 06 — Planetary Ecology & Narrative Geography

> **Primary Visual References:**
> - **Plate 01 & 02d:** Watershed hydrology, orographic rain-shadow mechanics, and Subterranean Choir root connectivity.
> - **Plate 05:** Narrative Geography overlay (3-Node Harmonic Relay Spine, Kaelen Voss / *Surveyor-01* Investigation Trail, 4 Keystones, and Endings A / B / C).
>
> **Canon Honesty Note:** Sections 1–3 integrate verified ecology from `docs/concept/data/{biomes,flora,fauna,weather,progression}.json` (`24` flora, `20` fauna, `4` Keystones, `8` planetary events) and `game/systems/field_codex.gd` (`27` sites, `4` insights). Proposed V14 outer-frontier ecology (`R12–R14`) is explicitly tagged `[V14 Proposed]`.

---

## 1. Interlocked Planetary Climate & Biogeography Engine

Oura-IV's regions emerge from four coupled geophysical forces rather than arbitrary placement:

1. **Orographic Rain-Shadow Engine (West → East across Veridia):**
   - Warm, moisture-laden prevailing winds blow West-to-East across the **Western Pelagic Sea** onto Veridia's windward coast.
   - As humid air rises against the `4,820 m` **Resonant Quartz Spine (`R06`)**, it condenses heavily — sustaining the lush coastal/canopy belt (`R01` `85% RH`, `R02` `72% RH`), soaking the alluvial river deltas of **Vitreous Fen (`R03`, `96% RH`)**, and feeding the perpetual cloud-rainforest of **Vesper Fungal Jungle (`R04`, `88% RH`)**.
   - Stripped of moisture upon crossing the Quartz crests, dry descending katabatic air creates the dramatic leeward rain-shadow of **Ochre Salt-Canyon Desert (`R07`, `14% RH`)**, where ancient inland seabeds evaporated into vermilion canyons and salt pans.
2. **Twin-Moon Syzygy Tidal Mechanics (`Sela` + `Vesh`):**
   - Periodic alignments of inner pearl moon **Sela** and outer iron moon **Vesh** drive dramatic spring/neap tidal swings across **Broken Shore (`R01`)**, **Bioluminescent Lagoon (`R10`)**, and **Pelagic Coral Archipelago (`R09`)**.
   - Extreme Low Tides expose otherwise submerged reef terraces (`tr_04`, `L14`, `L15`, `tr_17`), while Syzygy High Tides flood low sandbars and activate Float-Bladder Raft bridges (`tr_12`).
3. **Sub-Crustal Mycelial Choir Conductivity (`R15`):**
   - Veridia's quartz-veined silicate mantle generates subtle piezoelectric currents under tidal and tectonic flex.
   - Living **Choir Root-Nerves (`fl_21`)** tap this crustal current beneath `R01–R08`, coupling distant surface ecosystems into a unified bio-acoustic network centered at **Root-Nerve Nexus (`L18`)** and **Piezoelectric Geode Vaults (`L19`)**.
4. **Planetary Dynamic Events (`8` Canon Events from `docs/concept/data/weather.json`):**
   - *Aurelia-K Solar Calm*, *Twin-Moon Syzygy Tide*, *Vitreous Acid Mist* (`R03` dawn/dusk), *Vesper Spore-Fall* (`R04` synchronized blooming rain), *Katabatic Organ Gale* (`R05`), *Piezoelectric Ion Tempest* (`R06`), *Zenith Heat Scour* (`R07` midday), and *Magnetic Aurora Whiteout* (`R11`). Every event telegraphs visually/audibly (`60 s` lead in canon data) so attentive explorers adapt through environment literacy rather than RNG punishment.

---

## 2. Regional Trophic & Symbiotic Food-Web Matrix

| Ecological Stratum | Primary Producers (Flora) | Primary Consumers / Symbionts | Apex / Hazard / Keystone Roles |
| --- | --- | --- | --- |
| **Windward Littoral & Canopy (`R01`, `R02`)** | Amber Tide-Kelp (`fl_01`), Mirror Glasswort (`fl_02`), Singing Reedwood (`fl_03`), Sun-Drop Bulb (`fl_04`), Cordage Frond (`fl_05`) | Stilt-Strider (`fa_01`), Mirror-Shell Crab (`fa_02`), Chime-Wing Glider (`fa_03`), Prism-Pollen Moth (`fa_04`), Moss-Back Grazer (`fa_05`) | Coastal surf surges, early coastal blight crust; acoustic reedwood-to-moth pollination network (verified in `FieldCodex`). |
| **Humid Delta & Cloud Jungle (`R03`, `R04`)** | Breath-Sponge Lichen (`fl_06`), Mimic Pitcher (`fl_07`), Bog Lantern Reed (`fl_08`), Vesper Umbrella-Tree (`fl_09`), Lumen-Cap Bell (`fl_10`), Static Siphon-Vine (`fl_11`) | Lichen-Back Newt (`fa_06`), Arc-Shell Beetle (`fa_09`), Sonar Bell-Wing (`fa_10`) | Reed-Fang Ambush Lurker (`fa_07`), Canopy Dusk-Stalker (`fa_08`), neuro-spore rains. |
| **Highland Steppe & Alpine Divide (`R05`, `R06`)** | Wind-Grain Grass (`fl_12`), Snap-Burr Thistle (`fl_13`), Grounding Storm-Fern (`fl_18`), Thermal Cushion-Moss (`fl_19`) | Rime-Puff Burrower (`fa_18`), Storm-Crest Kite (`fa_17`) | Rift-Hound Packs (`fa_12`), **Resonant Horn-Beast (`fa_11` — Keystone Matriarch)** whose calls stabilize steppe acoustics. |
| **Leeward Desert & Volcanic Scar (`R07`, `R08`)** | Mirage Wax-Barrel (`fl_14`), Verdigris Salt-Bloom (`fl_15`), Cinder-Bloom Mat (`fl_23`), Grey Catalyst Husk (`fl_24` — synthetic blight) | Glass-Burrow Skink (`fa_13`), Copper-Plate Roller (`fa_14`) | **Cinder-Back Tortoise (`fa_20` — Keystone)** whose mobile geothermal shell shades life from `54°C` caldera radiation. |
| **Azure Sea & Polar Crown (`R09`, `R10`, `R11`)** | Float-Bladder Raft (`fl_16`), Star-Glass Coral (`fl_17`), Aurora Ice-Lotus (`fl_20`) | Star-Fin Shoal (`fa_15`), Rime-Puff Burrower (`fa_18`) | **Tide-Singing Ray (`fa_16` — Keystone)** guiding lagoon low-tide currents; polar geothermal refuge ecology. |
| **Subterranean Choir (`R15`)** | Choir Root-Nerve (`fl_21`), Whisper-Velvet Moss (`fl_22`), Lumen-Cap Bell (`fl_10`) | Acoustic cavern dwellers & bio-electric Choir Root-Weavers | **The Subterranean Choir** itself — planet-scale symbiotic coordinator bridging surface ecosystems. |
| **Outer Frontiers `[V14 Proposed]` (`R12`, `R13`, `R14`)** | Crimson Salt-Organ Reeds & Opaline Crust-Lichens (`R12`), Thermophilic Silica-Moss (`R13`), *Sargassum Resonans* Mega-Kelp (`R14`) | Alkaline basin grazers, fjord vent-feeders, pelagic kelp-drifters | Unblighted evolutionary control biospheres proving Oura-IV's acoustic ecology spans the entire globe. |

---

## 3. Narrative Geography (Environmental Storytelling Across Oura-IV)

Oura-IV's story unfolds **through landscape evidence** aligned directly with the 4-stage Field Codex Competing-Hypothesis Engine (`game/systems/field_codex.gd`) and `docs/concept/04` + `docs/concept/12`:

1. **Act I — The Crash & The Anomaly (`R01` Broken Shore → `R02` Singing Canopy, *Established Production*):**
   - Mara wakes beside the breached *ICV Meridian* (`L01`) on warm ochre sand. Exploring westward uncovers an unexplained `SRV-01 // K.V.` survey peg (`L02`) and a small crust of grey metallic blight; walking north into the Singing Canopy reveals musical hollow reedwoods, glowing sub-bark mycelium, and the **Waystone Spiral Conduit (`L03` — Relay Node 1)**.
   - *Hypothesis I → II:* Is this an alien botanical coincidence, an ancient artificial array, or a living planetary network?
2. **Act II — Following Kaelen Voss & The Choir's Breadth (`R03`, `R04`, `R05`, `R07`, `R10`, `R15`):**
   - Crossing into **Vitreous Fen (`R03`)** and **Vesper Jungle (`R04`)** reveals synchronized cross-species Blooming Tides (`L07`) and the karst descent (`L06`) down to **Root-Nerve Nexus (`L18` — Relay Node 2)**, proving the living network spans the continent.
   - Simultaneously, traversing **Basalt Steppe (`R05`, `L08`)**, **Bioluminescent Lagoon (`R10`, `L15`)**, and **Ochre Desert (`R07`, `L11`)** reconstructs the 19-year-old tragedy of ***Surveyor-01*** and dissident researcher **Kaelen Voss**: *Surveyor-01*'s deep piezo-extraction rig cracked the Choir's southeast volcanic root-well, leaking synthetic metallic catalyst blight into the planet's acoustic nervous system.
3. **Act III — Polar Synthesis, Quartz Summit & Three Geographic Endings (`R06`, `R08`, `R11`, `R15`):**
   - Reaching **Borealis Crown (`R11`, `L16`)** yields Cryo-Enzyme & Voss's frozen log, while ascending **Resonant Quartz Peaks (`R06`, `L09` — Relay Node 3)** brings Mara to the planetary broadcast spire.
   - **Every Ending Corresponds to a Distinct Geographic Locus & Ecological Choice:**
     - **Ending A — Extraction (`L09` Piezoelectric Spires Summit, `R06`):** Harness *Surveyor-01*'s reactor core at Relay Node 3 to punch a high-power orbital distress beacon home — escaping Oura-IV while leaving the wounded Choir unhealed.
     - **Ending B — Symbiosis (`L13` Blighted Caldera Scar, `R08`):** Carry Cryo-Enzyme and tuned Relay frequencies into the volcanic impact crater to neutralize the metallic catalyst wound alongside the Cinder-Back Tortoise — healing Oura-IV's biosphere permanently.
     - **Ending C — The Witness (`L19` Piezoelectric Geode Vaults, `R15`):** Harmonize all three Relay Nodes, all Keystones, and the deep Geode Vault archive to preserve Oura-IV's unbroken acoustic memory and remain as its scientific witness.
4. **Beyond the Horizon (`R12` Kalyra, `R13` Veshra, `R14` Drift-Kelp Gyre — `[V14 Proposed]`):**
   - Positioned strictly as post-Veridian / long-range oceanic horizons that expand Oura-IV into a true multi-continental planet without invalidating or delaying the core Veridian narrative arc.
