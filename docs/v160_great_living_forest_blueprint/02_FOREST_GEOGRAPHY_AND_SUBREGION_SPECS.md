# DELIVERABLES 4 & 5 — PROPOSED FOREST GEOGRAPHY, SCALE & SUBREGION SPECIFICATIONS

> **Visual References:**
> - [`diagrams/01_current_vs_great_living_forest_scale_comparison.png`](diagrams/01_current_vs_great_living_forest_scale_comparison.png) — Unified production coordinate alignment (`R01`, `S01`, `V15.2 R05`, `S02–S09`).
> - [`diagrams/02_great_living_forest_master_geography_map.png`](diagrams/02_great_living_forest_master_geography_map.png) — Master cartography, downhill `Reed-Chime River` hydrology, elevation contours (`8 m → 240 m`), 9 subregions, landmarks, and 3 exploration loops.

---

## DELIVERABLE 4 — COMPLETE PROPOSED GEOGRAPHY, WORLD SCALE & COHERENCE

### 4.1 Scale Rationale & Coordinate Alignment
To feel **genuinely vast and unforgettable** while remaining **100% handcrafted** (zero generic procedural filler) and **safe for Intel HD Graphics 3000**, The Great Living Forest expands northward, westward, and underground from the existing `S01` V8.0 Sanctuary on an exact **`512 × 512 px` (`32 × 32` tile) chunk grid**:

- **Surface Bounding Span `[NEW PROPOSAL]`:** `x = -3072 .. +2048` (**`5,120 px`** = `10` chunks) × `y = -3072 .. +1536` (**`4,608 px`** = `9` chunks).
  - Cleanly steps around V15.2 `R05 Basalt Steppe` (`x = 1880..3928, y = -470..810`) along an organic east-facing basalt-root escarpment at `x <= 1880` for `y = -512..0` — **ZERO coordinate collision with `R01` or `R05`!**
  - Effective walkable surface footprint: **`~21.8M px²`** (**`~95` native `640×360` viewports** — `~10.6×` larger than the current `2.05M px²` Living Forest!).
- **Subterranean Layer (`S09`) `[NEW PROPOSAL]`:** `1,536 × 1,536 px` (`3 × 3` chunks = `9` cells, loaded strictly on-demand when entering any of 3 surface root-cavern mouths, unloading surface chunks so peak VRAM never doubles!). Effective playable cavern area: **`~1.85M px²`** (`~8` native viewports).
- **Combined Playable Area:** **`~23.65M px²` (`~103` screen viewports — `~11.5×` current Living Forest)** → **45–75+ minutes** of dense exploration, tracking, foraging, waterfall/cavern discovery, and nocturnal field science.

### 4.2 Planetary Atlas & Hydrological Coherence (`[ESTABLISHED CANON]` V14.1 Alignment)
Checked directly against `docs/world-atlas-v140/oura_iv_world_atlas_data_v14_1_canon_lock.json` and Plates `02a` & `06`:
1. **Single Downhill Watershed (`rv_reed_chime` — Reed-Chime River):** Originates from cold quartz-veined highland springs in the far N/NE (`(820, -2980)`, `~220 m` elevation), tumbles southwest across three stepped mossy basalt waterfalls (`Upper Cataract`, `Chime Falls`, `Lower Braided Ford`) carving `S04 Reed-Chime River Gorge` (`145 m → 35 m`), slows and braids across `S03 Drowned Root Marsh` (`8–30 m`), and drains smoothly southwest/south toward the coastal estuary between `R01` and future `R03 Vitreous Fen`. **Zero uphill flow, zero floating water!**
2. **Consistent Elevation Gradient (`8 m → 240 m`):**
   - **Lowland Flooded Basin (`8–35 m`, SW):** `S03 Drowned Root Marsh` (highest soil moisture, acid-mist pockets, amphibious ambush hunters).
   - **Midland Sanctuary & Cathedral Floor (`35–110 m`, SE/Central/W):** `S01 Hollow Flute Sanctuary`, `S02 Chime Meadows`, `S05 Colossal Elder-Grove`.
   - **Humid Twilight Foothills (`90–160 m`, NW):** `S06 Twilight Spore-Shadow Woodland` (natural moisture-trapping ecotone toward future `R04 Vesper Fungal Jungle`).
   - **Highland Terraces & Crag Frontier (`120–240 m`, N/NE):** `S07 High Root-Terraces` & `S08 Thorn-Briar Hunting Grounds` (dry-cool upland breeze, dramatic vistas overlooking the canopy sea and distant `R06 Quartz Peaks`).
3. **Border Connections Preserved & Future-Proofed:**
   - **South (`y = 1344..1536`):** Existing `R01 Broken Shore` (`Zone F Inland Gateway`) + optional western footpath linking `S03` south to Broken Shore's western basalt headland (`x ≈ 330, y ≈ 1796`).
   - **East (`x = 1974, y = 466`):** Existing V15.2 `R05 Basalt Steppe` NE Gateway — 100% intact!
   - **West (`x = -2560, y ≈ 400..1100`):** Natural bog-lantern causeway border reserved for future `R03 Vitreous Fen`.
   - **Northwest (`x = -3072, y ≈ -2500..-1900`) & North (`y = -3072`):** Natural fungal gorge & highland ridge seams reserved for future `R04 Vesper Jungle` & `R06` foothills.
   - **Underground (`S09`):** Sealed deep chasm at the heart of `S09` previews future deep `R15 Subterranean Choir`.

### 4.3 Interlocking Exploration Loops & Shortcuts (Anti-Linearity Architecture)
1. **Loop 1 — Sanctuary to Singing Cascades (Tier 1 Introductory Loop):** `S01 Sanctuary → S02 Chime Meadows (Resonance Amphitheater) → S04 Chime Falls & Hidden Mist-Veil Grotto → Lower Ford → S01`. Teaches grazing herds, storm-warning reeds, river wading, and hidden waterfall discoveries safely.
2. **Loop 2 — Flooded Marsh & Subterranean Shortcut Loop (Tier 1–2):** `S01 SW Blight Trail → S03 Weeping Blight Weir → Sunken Root-Bridge → Karst Sinkhole (Cave Entry B) → S09 Whispering Root-Catacombs → emerges at S05 Hollow Heart-Titan (Cave Entry C) OR L04 Exposed Root Archway (Cave Entry A)`. Unlocks genuine subterranean fast-travel shortcuts cutting cross-forest travel in half!
3. **Loop 3 — Primeval Cathedral to Apex Highlands (Tier 2 Mastery Loop):** `S05 Colossal Elder-Grove → S06 Twilight Spore-Shadow (Nocturnal Biolum Sanctuary) → S07 High Root-Terraces & Canopy Sky-Bridges → S08 Thorn-Briar Hunting Grounds (Quartz-Root Fissure) → descends back to S02 Meadows`. Combines stealth, night bioluminescence, multi-elevation overlooks, and apex predator mastery.

---

## DELIVERABLE 5 — DETAILED SUBREGION SPECIFICATIONS (`S01`–`S09`)

### S01 — The Hollow Flute Sanctuary
- **Governance:** `[ESTABLISHED CANON — PRODUCTION ANCHOR]` (N/W perimeter organically opened `[NEW PROPOSAL]`)
- **Coordinates & Elevation:** `x = 0..2048, y = 0..1536` (`4×3` chunks) | `35–65 m`
- **Geography & Visual Identity:** Preserves the entire beloved V8.0 sanctuary (Colossal Buttress Reedwood, Sunlit Chime Clearing, South Rain Basins, `L03 Waystone Spiral`, `L04 Exposed Root Archway`, Hollow Log, NW Mycelium, SW Blight Trace). Only its artificial straight perimeter wall along `y ≈ 290` and `x ≈ 330` is organically feathered into curving woodland trails opening seamlessly into S02, S03, and S04.
- **Lighting & Atmosphere:** Classic V13 hero dappled golden-afternoon sun shafts through emerald-jade canopy shade.
- **Flora & Fauna:** `Singing Reedwood (fl_03)`, `Sun-Drop Bulb (fl_04)`, `Cordage Frond (fl_05)`, Luminous Bracket Fungi *(fix misplaced inland `Amber Tide-Kelp`!)*. Fauna upgraded from `7` butterflies to active `Prism-Pollen Moths (fa_04)`, visiting `Chime-Wing Gliders (fa_03)`, and occasional cautious `Moss-Back Grazers (fa_05)` near the northern edge.
- **Exploration & Survival Role:** Safe orientation sanctuary, potable rainwater basins, Relay Node 1 (`L03`), and **Cave Entry A** beside `L04` (sealed from below until unlocked or discovered via Acoustic Lens!).

### S02 — Sun-Dappled Chime Meadows & Grazing Glades
- **Governance:** `[ESTABLISHED CANON SUBREGION ("Sun-Dappled Glades")]` — Layout & Landmark `[NEW PROPOSAL]`
- **Coordinates & Elevation:** `x = 512..1880, y = -1536..0` (`~2.7×3` chunks) | `65–110 m`
- **Geography & Visual Identity:** Open, sunlit terraced clearings carpeted in waist-high golden-chartreuse meadow grass, mossy limestone ribs, wind-carved leaning Reedwoods, and bright wildflower drifts — offering visual breathing room and sweeping sightlines after dense timber.
- **Lighting & Atmosphere:** High sun exposure (`65–80%` sunlit), warm honey-gold bounce light, drifting sunlit pollen clouds, strong wind-wave ripples across tall grass.
- **Flora & Fauna:** Dense `Sun-Drop Bulb (fl_04)` fields, `Singing Reedwood` acoustic ring, `Cordage Frond` clumps. Home to diurnal **`Moss-Back Grazer (fa_05)`** herds guarded by an **`Elder-Horned Moss-Bull`**, perched **`Chime-Wing Gliders`**, and crepuscular treeline patrols by a **`Canopy Dusk-Stalker (fa_08)`** at dusk.
- **Resources, Hazards & Hook:** Primary early ration & resin harvest zone; **The Resonance Amphitheater (`GLF-L01`)** rings audibly 60 seconds before incoming rainstorms, teaching Mara to read natural Oura-IV weather warnings!

### S03 — Drowned Root Marsh & Mirror-Silt Shallows
- **Governance:** `[NEW PROPOSAL — BRIDGES CANON R02 SW BLIGHT TO R03 VITREOUS FEN BORDER]`
- **Coordinates & Elevation:** `x = -2560..0, y = 0..1536` (`5×3` chunks) | `8–35 m`
- **Geography & Visual Identity:** Lowland flooded forest floor where the braided `Reed-Chime River` splits into still mirror-jade channels, moss-draped stilt-root islands, sunken hollow logs, rickety natural woven root-bridges, and misty reed banks.
- **Lighting & Atmosphere:** Humid silvery-teal diffused canopy light, low ground-hugging dawn/dusk acid-mist ribbons, glowing emerald `Bog Lantern Reeds` guiding safe dry footing at night.
- **Flora & Fauna:** **`Breath-Sponge Lichen (fl_06)`** (critical Tier-2 suit filter progression anchor placed safely on the wet border per `DDL-013`!), **`Bog Lantern Reed (fl_08)`**, carnivorous **`Mimic Pitcher (fl_07)`** (mimics Mara's scanner chime!), amber bracket fungi walling off creeping **`Metallic Blight (fl_24)`**. Wildlife: symbiotic **`Lichen-Back Newts (fa_06)`**, wading **`Stilt-Striders (fa_01)`**, **`Crystal-Fin Darters`**, and lurking **`Reed-Fang Lurkers (fa_07)`** ambushing splash noises in deep channels!
- **Resources, Hazards & Hook:** Filter Lichen, Bio-Resin, Acoustic Lure Enzyme; localized dawn/dusk mist hazard (countered by feeding Lichen-Back Newts or crafting Suit Filter Mk1); houses **`Sunken Root-Bridge (GLF-L02)`**, **`Weeping Blight Weir (GLF-L03)`**, and **Karst Sinkhole (`Cave Entry B`)**.

### S04 — The Reed-Chime River Gorge & Singing Cascades
- **Governance:** `[ESTABLISHED CANON HYDROLOGY (rv_reed_chime)]` — Gorge & Grotto Layout `[NEW PROPOSAL]`
- **Coordinates & Elevation:** `x = -1024..512, y = -1536..512` (diagonal NE→SW valley corridor) | `30–145 m`
- **Geography & Visual Identity:** The dramatic hydrological spine of the Great Living Forest: fast turquoise-emerald freshwater tumbling down 3 mossy terraced basalt ledges (`Upper Cataract`, `Chime Falls Basin`, `Lower Braided Ford`), flanked by water-smoothed stepping stones, fallen hollow trunk bridges, misty plunge pools, and spray-wet ferns.
- **Lighting & Atmosphere:** Cool sparkling cyan-aqua water bounce, drifting mist plumes backlit by diagonal sun shafts, continuous spatial waterfall roar fading gently into river babble downstream.
- **Flora & Fauna:** **`Mist-Berry & River-Sedge` `[NEW PROPOSAL]`** (freshwater hydration & edible berries), `Cordage Frond`, `Luminous Moss`. Wildlife: darting **`Crystal-Fin Darter Shoals`**, dawn-drinking **`Moss-Back Grazers`**, bathing **`Chime-Wing Gliders`**, **`Lichen-Back Newts`**, and a territorial **`Reed-Fang Lurker`** guarding the deep plunge-pool eddy.
- **Resources, Hazards & Hook:** Swift currents push wading players gently downstream (`terrain_current_vec`); slippery wet stones; houses **`The Singing Cataract & Mist-Veil Grotto (GLF-L04)`** — a walkable hidden chamber behind the roaring waterfall with dry camp shelter, `Whisper-Velvet Moss`, and Kaelen Voss (`SRV-01`) Field Cache #1!

### S05 — The Colossal Elder-Grove
- **Governance:** `[NEW PROPOSAL — DEEPENS CANON R02 CATHEDRAL REEDWOOD IDENTITY]`
- **Coordinates & Elevation:** `x = -2560..-1024, y = -1536..0` (`3×3` chunks) | `55–105 m`
- **Geography & Visual Identity:** Primeval deep-forest cathedral dominated by **Colossal Elder Reedwoods** with multi-piece buttress trunks spanning `300–450 px` wide! Mara walks *between* moss-covered root arches, *through* hollow resonance chambers carved into living giants, and across thick elevated root-ribs bridging shadowed moss gullies.
- **Lighting & Atmosphere:** Deep hushed cool jade-indigo shadow (`70%` canopy cover) sliced by towering razor-sharp golden cathedral light columns and slow-drifting pollen dust.
- **Flora & Fauna:** Ancient `Singing Reedwoods`, giant tiered `Luminous Bracket Fungi`, dense `Cordage Frond` ferns, hanging amber resin stalactites. Wildlife: climbing **`Bark-Scale Canopy Runners`** (scatter noisily up trunks when predators near!), grazing **`Moss-Back Herd + Elder-Horned Bull`**, and stalking **`Canopy Dusk-Stalkers (fa_08)`** using elevated root ribs as vantage lanes.
- **Resources, Hazards & Hook:** High-grade Resonant Heartwood & Pure Amber Sap; low-visibility root mazes; houses **`The Hollow Heart-Titan (GLF-L05)`** — an unforgettable dry cathedral bivouac camp inside a living colossal tree + spiraling roots descending into **Cave Entry C (`S09`)**!

### S06 — The Twilight Spore-Shadow Woodland
- **Governance:** `[NEW PROPOSAL — NATURAL ECOTONE TOWARD CANON R04 VESPER FUNGAL JUNGLE]`
- **Coordinates & Elevation:** `x = -3072..-1024, y = -3072..-1536` (`4×3` chunks) | `90–160 m`
- **Geography & Visual Identity:** Dense, hushed multi-tier woodland where giant violet-teal **`Vesper Umbrella-Trees (fl_09)`** interlock with old-growth Reedwoods, dimming daylight into rich plum-indigo twilight and turning night into a breathtaking bioluminescent dreamscape of glowing cyan-gold gills and luminous mycelium trails.
- **Lighting & Atmosphere:** Signature V13 cool indigo-violet shade (`85%` canopy block) illuminated from *below* by pulsing cyan, gold, and magenta bioluminescent flora (even stronger at dusk/night!).
- **Flora & Fauna:** **`Vesper Umbrella-Tree (fl_09)`** (natural physical shelter from rain & spore-fall!), nocturnal **`Lumen-Cap Bell (fl_10)`** (edible/brewable into Night-Vision Tonic after analysis), **`Static Siphon-Vine (fl_11)`** (minor charge-drain hazard if brushed), `Mimic Pitcher`. Wildlife: dense **`Prism-Pollen Moth`** clouds, nocturnal **`Sonar Bell-Wings (fa_10)`**, and apex nocturnal **`Canopy Dusk-Stalkers (fa_08)`**!
- **Resources, Hazards & Hook:** Luminous Caps, Mycelial Filament, Rare Botanical Remedies; spore-rain hazard during storms (duck under Umbrella-Trees!) + nocturnal stalker tension; houses **`The Bioluminescent Spore-Sanctuary (GLF-L06)`** (synchronous Blooming Tide light-wave spectacle!).

### S07 — The High Root-Terrace Uplands & Canopy Sky-Bridges
- **Governance:** `[ESTABLISHED CANON SUBREGION ("Northern Root-Terrace Uplands")]` — Multi-Elevation Sky-Bridge Layout `[NEW PROPOSAL]`
- **Coordinates & Elevation:** `x = -1024..1024, y = -3072..-1536` (`4×3` chunks) | `130–240 m`
- **Geography & Visual Identity:** Dramatic ascending mossy quartz-and-basalt cliff terraces connected by carved switchback root-stairs and broad braided **Canopy Sky-Bridges** spanning high over sunken fern ravines — giving players genuine vertical traversal and panoramic sightlines down over the canopy!
- **Lighting & Atmosphere:** Crisp bright highland sunlight (`75%` open sky), cooler slate-emerald alpine shadows, brisk wind gusts bending wind-sculpted ridge trees, distant hazy peaks visible along the northern horizon.
- **Flora & Fauna:** Alpine-ecotype `Sun-Drop Bulbs`, windswept `Wind-Grain Grass (fl_12)` fringe patches, cliff-clinging `Cordage Frond`. Wildlife: nesting **`Chime-Wing Gliders`**, agile cliff-side **`Bark-Scale Runners`**, and soaring **`Storm-Crest Kites (fa_17)`** riding ridge thermals and dive-warning near cliff nests!
- **Resources, Hazards & Hook:** High-altitude Sun-Drop Nectar, Quartz Flakes, panoramic cartographic sightlines; narrow sky-bridge wind gusts & territorial Kite dive-warnings; houses **`The Sky-Root Overlook (GLF-L07)`** (`240 m` highest vantage in the forest, previewing distant `R04 Vesper Jungle` & `R06 Quartz Peaks`).

### S08 — The Thorn-Briar Hunting Grounds & Quartz Crag Scars
- **Governance:** `[NEW PROPOSAL — HIGH-RISK PREDATOR FRONTIER NORTH OF R05 BORDER]`
- **Coordinates & Elevation:** `x = 1024..2048, y = -3072..-512` (`2×5` chunks, staying cleanly north of V15.2 R05's western rim!) | `120–210 m`
- **Geography & Visual Identity:** Jagged, wind-scoured mossy-basalt ravines tangled with gnarled red-brown **Briar-Spire Roots**, exposed humming quartz veins, splintered ancient trunks, bone-scattered dens, and shadowed ambush overhangs where deep woodland meets highland crags.
- **Lighting & Atmosphere:** High-contrast dramatic slanting gold-amber shafts cutting across dark charcoal-basalt rock shadows and crimson-russet briars; ominous low acoustic bass hum near quartz fractures.
- **Flora & Fauna:** Thorny `Briar-Spire` thickets (slow + snagging sound cues!), rare `Piezo-Quartz Crystal` seams, hardy `Snap-Burr Thistle (fl_13)` border clumps (acoustic tripwires!). Wildlife: stray highland **`Rift-Hound Scouts (fa_12)`** (fleeing from the alpha!), wandering `Moss-Back Grazers`, and the terrifying solitary **`Thorn-Back Alpha Stalker` `[NEW PROPOSAL]`** patrolling the ravine!
- **Resources, Hazards & Hook:** Highest-value synthesis rewards (**Pure Piezo-Quartz Cores**, **Heartwood Resin**, **Kaelen Voss High-Ridge Survey Blind `GLF-L08`**); dense predator danger rewarding stealth (`[C]`), Pebble Lures (`[R]`), Sonic Deterrent (`[F]`), and ambush-cone evasion (`[Shift]`).

### S09 — The Whispering Root-Catacombs & Mycelial Grotto
- **Governance:** `[NEW PROPOSAL — SHALLOW FOREST ROOT-CAVERN NETWORK PREVIEWING CANON R15 SUBTERRANEAN CHOIR]`
- **Coordinates & Elevation:** On-demand subterranean layer (`1,536 × 1,536 px` = `3×3` chunks) | `-15 m to -45 m` below surface
- **Geography & Visual Identity:** Damp, cathedral-echoing subterranean root tunnels and limestone chambers woven together by thick turquoise-pulsing **`Choir Root-Nerves (fl_21)`**, underground mirror streams seeping down from `S04`, hanging quartz stalactites, and dark velvety moss carpets. Connected to the surface via **3 unlockable entrances**:
  - **Entry A:** Beneath `L04 Exposed Root Archway` (`(1118, 430)` in `S01`) — initially barred by tangled dry bramble until opened from inside!
  - **Entry B:** Sunken Karst Root-Sinkhole (`(-1480, 740)` in `S03 Drowned Root Marsh`) — primary natural descent!
  - **Entry C:** Hollow Heart-Titan Spiral Shaft (`(-1780, -760)` in `S05 Colossal Elder-Grove`) — sheltered primeval descent!
- **Lighting & Atmosphere:** Zero sunlight; deep obsidian-indigo cavern darkness lit strictly by rhythmic travelling turquoise pulses along `Choir Root-Nerves`, glowing `Lumen-Cap Bells`, Mara's Acoustic Field Lens sweep, and optional Flash-Flares. Full `CaveReverb` audio bus active!
- **Flora & Fauna:** **`Whisper-Velvet Moss (fl_22)`** (completely silences footsteps + Acoustic Boot upgrade material!), **`Choir Root-Nerve (fl_21)`**, subterranean `Lumen-Cap Bells`. Wildlife: **`Sonar Bell-Wings (fa_10)`** (their natural sonar sweeps temporarily illuminate unseen dark tunnel walls on Mara's Acoustic Lens!), luminescent blind **Grotto Newts**, and a serene, guarded **`Choir Root-Weaver (fa_19)`** tending chamber (non-hostile wonder unless roots are damaged; grants peaceful passage upon `[Q]` Harmonic Greeting!).
- **Resources, Hazards & Hook:** `Whisper-Velvet Moss`, `Echo Mineral`, `Cave Fungal Spores`; low visibility & fragile root-disturbance tension; permanently unlocks a **3-way subterranean cross-forest shortcut triangle (`S01 ↔ S03 ↔ S05`)** and houses **`The Subterranean Choir Ante-Chamber (GLF-L09)`**!
