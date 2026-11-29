# DELIVERABLES 6 & 7 — FLORA & FAUNA DESIGN REGISTRY AND ECOSYSTEM DYNAMICS

> **Visual Reference:** [`diagrams/03_ecosystem_foodweb_and_behavior_diagram.png`](diagrams/03_ecosystem_foodweb_and_behavior_diagram.png) — Full 4-tier trophic web, predator-prey links, weather/night shifts, and bounded HD 3000 simulation budget.  
> **Anti-Inflation Taxonomy Rule (`docs/concept/07`, `08`, `DDL-009`):** Every listed species has a distinct pixel-art silhouette, distinct ecological niche, and >= 2 mechanical gameplay roles. Zero palette-swap clones!

---

## DELIVERABLE 6 — COMPLETE FLORA & FAUNA DESIGN REGISTRY

### 6.1 Great Living Forest Flora Registry (`11` Established Canon + `2` New V16 Proposals)

| ID | Species Name | Governance | Subregions | Survival / Crafting Use | Weather / Time Behavior | Ecological Partner | Asset Plan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `fl_03` | **Singing Reedwood** (*Arundo sonoris*) | `[ESTABLISHED CANON]` | S01, S02, S05, S07 | Resonant Reed, Amber Sap; natural hollow-trunk rain shelter | **Chimes loudly in harmonic fifths 60s before rainstorms!** | `Chime-Wing Glider`, `Bark-Scale Runner` | Reuse V8.0 `titan_*` & `full_tree_*` + add colossal modular multi-part Elder trunks for S05 |
| `fl_04` | **Sun-Drop Bulb** (*Mellifera solaris*) | `[ESTABLISHED CANON]` | S01, S02, S07 | **Edible daytime stamina ration** + adhesive resin | Opens bright gold by day; **folds shut at dusk/night** | Pollinated by `Prism-Pollen Moth`; eaten by `Chime-Glider` | Upgrade `AST-005` row 2 to dedicated `32×36` open/closed/glowing sprite |
| `fl_05` | **Cordage Frond** (*Filix tenax*) | `[ESTABLISHED CANON]` | S01, S02, S03, S05 | Fibrous Bast for field rope, shelter tarp & bindings | Swells visibly absorbing rain; sways in wind | Primary forage for `Moss-Back Grazer` herds | Reuse V8.0 ferns + add harvestable braided-frond node sprite |
| `fl_06` | **Breath-Sponge Lichen** (*Pneuma lichenis*) | `[ESTABLISHED CANON]` | S03 (Wet Border) | **Key Tier-2 Suit Filter Mk1 material** (purifies acid mist) | **Glows vivid emerald when Acid Mist rolls in** | Symbiotic food of `Lichen-Back Newt` (`fa_06`) | New `32×28` animated pulse cluster (`2` states: dry/mist-glow) |
| `fl_07` | **Mimic Pitcher** (*Nepenthes vocalis*) | `[ESTABLISHED CANON]` | S03, S06 | Digestive enzyme for **Acoustic Lure** crafting | Opens traps wide during rain; emits mimic scanner pings! | Carnivorous trap luring `Prism-Pollen Moths` & small prey | New `40×44` 4-frame idle/mimic-pulse/snap sprite |
| `fl_08` | **Bog Lantern Reed** (*Lucerna palustris*) | `[ESTABLISHED CANON]` | S03 | Bioluminescent lamp resin; diegetic safe-path markers | **Brightens automatically in marsh fog & night** | Illuminates dry root-islands for `Lichen-Newts` & Mara | New `28×52` 4-frame swaying lantern reed |
| `fl_09` | **Vesper Umbrella-Tree** (*Fungus megacap*) | `[ESTABLISHED CANON]` | S06 | **Physical umbrella shelter from rain & spore-fall**; mycelial filament | Releases glittering spore-drifts on thunder/twilight | Roosting canopy for `Sonar Bell-Wings` & `Dusk-Stalkers` | New `180×210` giant tiered plum-teal fungal tree + walkable under-canopy fade |
| `fl_10` | **Lumen-Cap Bell** (*Campanula noctis*) | `[ESTABLISHED CANON]` | S06, S09 | **Night-Vision Tonic** *(after Codex analysis! Raw = brief blur)* | **Pulses cyan-gold in night/twilight & Blooming Tide** | Primary nocturnal food of `Sonar Bell-Wings` (`fa_10`) | New `32×36` 4-frame breathing biolum bell cluster |
| `fl_11` | **Static Siphon-Vine** (*Parasita ferrum*) | `[ESTABLISHED CANON]` | S06, S08 | Refined into **Neuro-Static Antidote**; drains Sonic charge if brushed | Crackles visibly with faint sparks before storms | Hazards narrow ravines; avoided by `Dusk-Stalkers` | New `48×32` 4-frame hanging/creeping crackle vine |
| `fl_21` | **Choir Root-Nerve** (*Mycelia synaptica*) | `[ESTABLISHED CANON]` | S05 (deep roots), S09 | Neural Hyphae; living bioluminescent cave guidance & story web | Transmits travelling turquoise light-waves underground | Tended by `Choir Root-Weaver` (`fa_19`) | New modular glowing root tiles + animated pulse vein overlay |
| `fl_22` | **Whisper-Velvet Moss** (*Sonobryum caverna*) | `[ESTABLISHED CANON]` | S04 (Grotto), S09 | **Acoustic Boot upgrade**; stepping on it completely silences footsteps! | Soft indigo-jade shimmer in Acoustic Lens sweep | Dampens sound past subterranean/nocturnal hunters | New ground decal tileset + harvestable mat sprite |
| `fl_N1` | **Mist-Berry & River-Sedge** (*Riparia dulcis*) | `[NEW PROPOSAL]` | S04 (Riverbanks) | **Edible freshwater hydration & stamina tonic berry**; indicates potable water | Droplets glisten in waterfall spray | Spawning cover for `Crystal-Fin Darters` | New `32×32` riverbank sedge + translucent cyan-amber berry bush |
| `fl_N2` | **Briar-Spire Root Thicket** (*Spina ferox*) | `[NEW PROPOSAL]` | S08 (Hunting Grounds) | Tough thorn-resin; dense cover that **snaps loudly if rushed through** (alerts predators!) | Bristles dry in highland gusts | Natural ambush maze used by `Thorn-Back Alpha` | New `64×48` gnarled crimson-brown thorn wall & slow thicket |

> **Audit Fix Note:** Remove the misplaced coastal `Amber Tide-Kelp` (`species: 0`) and `Mirror Glasswort` (`species: 1`) from inland `S01` (`verdant_living_forest.gd:92–97`) when V16.1 ships, replacing them with authentic forest `Sun-Drop Bulb`, `Cordage Frond`, and `Mist-Berry` specimens!

---

### 6.2 Great Living Forest Fauna Registry (`9` Established Canon + `4` New V16 Proposals = `13` Active Wildlife Species)

| ID | Species Name | Governance | Niche & Activity | Subregions | Primary Behaviors & Ecological Role | Animation Atlas Plan |
| --- | --- | --- | --- | --- | --- | --- |
| `fa_04` | **Prism-Pollen Moth** | `[ESTABLISHED CANON]` | Flying Pollinator · Diurnal/Crepuscular | S01, S02, S05, S06 | Pollinates `Sun-Drop` & `Lumen-Cap`; **lands calmly on crouched Mara**; flight trails reveal hidden nocturnal blooms; lured by `Mimic Pitchers`. | Reuse/upgrade `living_critters_12x12_4x3.png` + `20×20` glowing night-moth variant |
| `fa_03` | **Chime-Wing Glider** | `[ESTABLISHED CANON]` | Flying Omnivore · Diurnal | S01, S02, S04, S07 | **Mimics Mara's `[Q]` Acoustic Lens chime**; harmonizing back leads Mara to fruiting shrubs or hidden paths; vocalizes alarm cries when predators approach! | Reuse existing Broken Shore `coastal_fauna_24x20` glider + add perched/hopping frames |
| `fa_05` | **Moss-Back Grazer** | `[ESTABLISHED CANON]` | Herd Herbivore · Diurnal | S01 edge, S02, S04, S05 | Grazes `Cordage Frond` in herds of 3–5; drinks at `S04` ford at dawn; **shelters visibly beneath Reedwood Arches before storms**; flees Stalkers/Lurkers; emergency ration/swab target. | New `72×56` 6-state atlas (`idle, graze, walk, alert, flee, shelter_rest`) |
| `fa_06` | **Lichen-Back Newt** | `[ESTABLISHED CANON]` | Amphibious Symbiote · Crepuscular/Nocturnal | S03, S04 | Eats `Breath-Sponge Lichen`; **non-violent ally — dropping/feeding lichen causes it to vent a clean-air bubble inside toxic Acid Mist!** Hunted by `Reed-Fang Lurkers`. | New `40×32` 5-state atlas (`idle, crawl, swim, bubble_vent, flee`) |
| `fa_10` | **Sonar Bell-Wing** | `[ESTABLISHED CANON]` | Flying Echoloctor · Nocturnal / Cave | S06 (Night), S09 (Always) | Eats `Lumen-Cap Bells` & moths; **natural radar — its cave sonar pulses briefly paint unseen dark tunnel walls & chasms on Mara's Acoustic Lens!** | New `40×36` 4-state atlas (`perch_hang, flutter, sonar_ping, scatter`) |
| `fa_07` | **Reed-Fang Lurker** | `[ESTABLISHED CANON]` | Amphibious Ambush Predator · Crepuscular/Fog | S03, S04 | Submerges in deep channels (`eyes/fin ripple cue!`); **hunts wading Darters, Newts & Grazers as well as loud splashing players**; easily distracted by `[R]` Pebble Lure or staggered by `[F]` Sonic Burst! | New `96×72` 8-state atlas (`submerged_wait, surface_alert, swim_stalk, ambush_windup, lunge_strike, recover, stagger, retreat`) |
| `fa_08` | **Canopy Dusk-Stalker** | `[ESTABLISHED CANON]` | Arboreal/Terrestrial Nocturnal Predator | S02 edge (dusk), S05, S06 | Sleek shadowy mycelial-furred forest hunter; **hunts Grazers, Gliders & Bark-Runners**; freezes/stalks behind trunks; startled & driven back by bright flares, sunlight clearings, or `[F]` Sonic Burst! | New `112×84` 10-state atlas (`idle, prowl, stalk, sprint_chase, crouch_windup, pounce_strike, recover, stagger, retreat, rest_fed`) |
| `fa_17` | **Storm-Crest Kite** | `[ESTABLISHED CANON]` | Aerial Territorial Predator · Diurnal | S07 (High Terraces), S04 (Cataract) | Soars high shadows over cliff terraces; **dives onto River Darters & cliff Runners**; emits unmistakable shadow-shrink + shriek dive-warning if Mara crowds a cliff nest! | New `72×56` 6-state atlas (`soar_glide, circle_lock, dive_telegraph, swoop_strike, perch, retreat`) |
| `fa_12` | **Steppe-Edge Rift-Hound** | `[ESTABLISHED CANON]` | Pack Scavenger/Scout · Diurnal | S08 (Frontier Edge) | Ventures from R05 edge to flank stray Grazers; **reuses V15.2 `BasaltRiftHound` predator-avoidance AI**, visibly fleeing whenever the `Thorn-Back Alpha` enters the ravine! | **100% REUSE** V15.2 `r05_rift_hound_anim_56x38_4x1.png` + `basalt_rift_hound.gd`! |
| `fa_19` | **Choir Root-Weaver** | `[ESTABLISHED CANON]` | Subterranean Symbiote Guardian · Cave | S09 (Ante-Chamber) | Blind luminous root-tender slowly repairing pulsing `Choir Root-Nerves`; **peaceful wonder — becomes defensive ONLY if Mara harms roots; answers `[Q]` Harmonic Greeting with safe passage!** | New `80×68` 5-state atlas (`tend_root, listen_headtilt, harmonic_bow, defensive_hiss, withdraw`) |
| `fa_N1` | **Crystal-Fin Darter Shoal** | `[NEW PROPOSAL]` | Aquatic Schooling Fish · Diurnal | S03, S04 | Translucent turquoise-silver stream fish darting through clear river shallows; scatters from wading footsteps; **prey for Lurkers & Kites; bio-indicator of clean drinkable water!** | New `24×16` 4-frame shimmering swim sprite (pooled shoals of 3–6) |
| `fa_N2` | **Bark-Scale Canopy Runner** | `[NEW PROPOSAL]` | Small Climbing Herbivore · Diurnal | S05, S07 | Squirrel-like armored-bark climber leaping across trunks & dropping audible bark-chips; **scatters loudly up tree trunks whenever a Dusk-Stalker or Kite enters range — living early-warning radar for Mara!** | New `32×28` 5-state atlas (`forage, alert_chirp, scamper, trunk_climb, hide`) |
| `fa_N3` | **Elder-Horned Moss-Bull** | `[NEW PROPOSAL]` | Dominant Herd Protector · Diurnal | S02, S05 | Larger lichen-antlered guardian accompanying `Moss-Back Grazer` herds; **actively lowers antlers to drive off `Canopy Dusk-Stalkers` & `Rift-Hounds`**, creating dramatic emergent wildlife standoffs! | New `88×68` 7-state atlas (`idle, graze, walk, snort_warn, defensive_charge, standoff, shelter`) |
| `fa_N4` | **Thorn-Back Alpha Stalker** | `[NEW PROPOSAL]` | Rare Solitary Apex Forest Predator | S08 (Hunting Grounds) | Massive scarred elder forest apex with thorny bark-plated shoulders & crimson-violet bio-glow; **hunts Grazers, Moss-Bulls & Rift-Hounds**; full 12-state telegraphed combat/stealth AI extending V15.2's `BasaltApexPredator`! | New `128×96` 12-state atlas (exact V15.2 `6×12` architecture!) |

---

## DELIVERABLE 7 — ECOSYSTEM & PREDATOR-PREY RELATIONSHIP DESIGN

### 7.1 Live Emergent Food-Web Encounters (Wildlife Lives Without Waiting for the Player!)
Every wildlife actor inside the active `3×3` streaming ring runs on a **shared staggered `4 Hz` ecological tick (`ForestFaunaDirector`)**, producing genuine unscripted nature encounters:

1. **Predator-Prey Hunts (Not Player-Only Aggro):**
   - `Reed-Fang Lurkers (fa_07)` actively stalk wading `Crystal-Fin Darters`, `Lichen-Back Newts`, and dawn-drinking `Moss-Back Grazers` in `S03`/`S04`.
   - `Canopy Dusk-Stalkers (fa_08)` stalk `Bark-Scale Runners`, `Chime-Gliders`, and separated `Moss-Back Grazers` in `S05`/`S06`.
   - `Storm-Crest Kites (fa_17)` dive onto `Crystal-Fin Darters` in `S04` cataracts and `Bark-Runners` on `S07` ledges.
   - `Thorn-Back Alpha Stalker (fa_N4)` drives `Rift-Hounds (fa_12)` out of its ravine and stalks wandering `Grazers` — **unless an `Elder-Horned Moss-Bull (fa_N3)` lowers its antlers in a defensive standoff!**
2. **Satiation & Rest Cycles (Believable Biology):**
   - Once a predator completes a hunt (or consumes carrion), it enters **`REST_FED`** for `90–150 s`, visibly resting beside cover with reduced vision radius (`50%`) and passive territoriality unless Mara steps straight onto it. Predators are **living animals**, never mindless homing missiles.
3. **Multi-Species Alarm Cascades (Diegetic Gameplay Information):**
   - When a `Bark-Scale Runner` scrambles noisily up a trunk, a `Chime-Glider` emits a sharp warning trill, or `Rift-Hounds` bolt south out of a ravine, Mara *hears and sees* the danger **before** the predator spots her — turning keen observation into real survival advantage!
4. **Weather, Time-of-Day & Acoustic Responsiveness:**
   - **Pre-Storm (`60 s` before rain):** `Singing Reedwoods` swell into deep resonant fifths → `Moss-Back Grazer` herds & `Chime-Gliders` visibly move underneath `Root Arches`, `Hollow Titans`, and `Vesper Umbrella-Trees`.
   - **Rain / Mist:** Raindrops mask Mara's walking footsteps (`-35%` predator hearing radius!), `Mimic Pitchers` open wide, `Breath-Sponge Lichen` glows emerald, and `Lichen-Back Newts` emerge onto wet banks.
   - **Dusk / Night:** `Sun-Drop Bulbs` fold shut, `Prism-Pollen Moths` & `Lumen-Cap Bells` illuminate `S06`, `Sonar Bell-Wings` spill out of cave mouths, and `Canopy Dusk-Stalkers` shift from `REST_SHADE` into active `PROWL / STALK` patrols!
5. **Deterministic Chunk Ecological State Windows (`DDL-010`):**
   - Unloaded chunks burn **zero CPU**. Whenever a `512×512` chunk streams into the `3×3` ring, `ForestFaunaDirector` resolves its active species & initial states deterministically from `(chunk_id, time_of_day, weather_state, recent_player_disruption)` — so arriving at `S04 Lower Ford` at dawn organically reveals drinking Grazers and a submerged Lurker with zero fragile off-screen pathing!
