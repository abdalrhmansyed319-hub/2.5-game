# 04 — Handcrafted Biome Visual Identity & V13 Lighting Integration

> **Primary Visual Reference:** **Plate 04 (`maps/04_biome_identity_sheets_1920x1360.png`)** — 15 art-directed silhouette vignettes + 7-swatch hex color scripts (`SKY`, `BG`, `GRD`, `ACC`, `WTR`, `SHD`, `V13`).
>
> **LIGHTING PROTECTION GUARANTEE:** All visual identity guidelines below extend the approved **V13.0 Magical World Lighting** pipeline (`game/systems/magical_world_lighting.gd`, `288×360` GL-Compatibility lightmap, cool jade-indigo ambient shadows + warm golden sunlight bounce + `14/34/64` dust motes). Zero changes are made to V13 shaders or scripts in V14.0.

---

## 1. Anti-Recolor Biodiversity Rule (5 Pillars of Regional Identity)

No two regions on Oura-IV may ever share a tile geometry or silhouette family with a mere hue swap. Every region (`R01–R15`) is differentiated simultaneously across **five handcrafted visual axes**:

1. **Ground Material Grammar:** Artisanal silica-amber ripple sand (`R01`, V12 verified) vs. deep emerald-mossy loam (`R02`, V8 verified) vs. silica-crusted fen peat (`R03`) vs. violet mycelial leaf-litter (`R04`) vs. hexagonal flood-basalt slabs (`R05`) vs. fractured quartz scree (`R06`) vs. terraced vermilion canyon sandstone (`R07`) vs. black volcanic obsidian & chalk-ash (`R08`) vs. calcified ivory coral limestone (`R09`) vs. wet Prussian-teal submerged reef ledges (`R10`) vs. translucent blue-white glacier rime (`R11`) vs. stepped ivory-gold travertine basins (`R12`) vs. wet charcoal fjord cliffs (`R13`) vs. braided floating amber-emerald mega-kelp weave (`R14`) vs. dark piezo-silicate cavern bedrock (`R15`).
2. **Signature Vertical Silhouettes:** Surf sea-stacks & breached steel hull (`R01`) → cathedral hollow reedwood trunks (`R02`) → bowed bog reeds & arched mangrove roots (`R03`) → 40m umbrella mushroom caps (`R04`) → stepped hexagonal basalt organ columns (`R05`) → razor-angled translucent quartz needles (`R06`) → flat-topped wind-carved mesas & turquoise fulgerite spires (`R07`) → jagged caldera rim & metallic *Surveyor-01* lattice needles (`R08`) → circular coral atoll arches (`R09`) → plunging abyssal trench rims (`R10`) → fractured ice-shelf walls & lotus shards (`R11`) → salt-organ flutes & terraced travertine bowls (`R12`) → smoking volcanic fjord peaks (`R13`) → undulating kelp islands & volcanic pinnacle (`R14`) → vaulted stalactite cathedrals & glowing root-nerves (`R15`).
3. **Water & Atmospheric Treatment:** Each region defines an individualized specular/caustic/haze character matching its chemistry (8-depth surf foam, rain-mirror puddles, steaming verdigris marsh water, bioluminescent abyssal reefs, boiling steam fjords, alkaline mirror-flat Lake Sela-Mirror).
4. **5-Band Value Separation:** Preserves Mara's silhouette readability (`88×88` suit + warm ochre/teal accents) against calm midground floors (`GRD`) so player locomotion and Field Codex interaction cues remain effortless in every lighting condition.
5. **V13.0 Magical World Lighting Adaptation:** Every biome inherits V13's **cool shadow / warm highlight contrast**, tuning only the lightmap ambient shadow tint (`SHD`), sunlight/emission warm lift (`V13`), sunbeam density, and `MOTE_COUNTS` (`14/34/64`) atmospheric particle palette.

---

## 2. Complete 15-Region Color Script & V13 Lighting Table

| Code | Region | `SKY` | `BG` | `GRD` | `ACC` | `WTR` | `SHD` (V13) | `V13` Warm Lift | Lighting & Atmospheric Direction |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **`R01`** | Broken Shore *(Prod)* | `#C9DCE3` | `#7E9AA2` | `#C4A06B` | `#FF6B3D` | `#2F7D8B` | `#648AA0` | `#D9A75A` | **Production V13 Baseline:** Open luminous coastal golden bounce with tamed additive warmth preserving wet V12 sand and 8-depth ocean clarity. |
| **`R02`** | Singing Canopy *(Prod)* | `#B0D4C8` | `#3F6458` | `#6E8C5C` | `#FFB838` | `#4B8B82` | `#466962` | `#F2C66D` | **Hero V13 Dappled Canopy:** Cool jade-indigo forest shade pierced by diagonal warm honey-gold sunbeams and glowing amber Sun-Drop halos. |
| **`R03`** | Vitreous Fen | `#6D837C` | `#2D423E` | `#4C6356` | `#6CF2B2` | `#36685E` | `#2A4A48` | `#8CE8A8` | Low-angle misty diffused twilight with bright emerald-cyan lantern-reed blooms and low-hugging dawn/dusk acid-mist ribbons. |
| **`R04`** | Vesper Jungle | `#3F3A56` | `#2A2440` | `#524468` | `#4CE8E0` | `#37556F` | `#2B2348` | `#6DE0D6` | Perpetual cool plum-indigo umbrella twilight punctuated by drifting cyan-gold bioluminescent gill motes and pulsing root veins. |
| **`R05`** | Basalt Steppe | `#D8E2E6` | `#8B9AA4` | `#A29476` | `#E6A42E` | `#4A7A8C` | `#5E6E82` | `#E6BF7A` | Wide-horizon golden wind-swept sunlight with fast-drifting high-altitude cloud shadow bands across ochre grass and basalt columns. |
| **`R06`** | Quartz Peaks | `#DDDFEE` | `#8CA0B5` | `#7B8694` | `#FFE047` | `#5A8BA6` | `#465D78` | `#F5E489` | Crisp high-altitude silver-blue sunlight, razor-sharp alpine shadows, and flickering amber-cyan piezoelectric storm arcs. |
| **`R07`** | Ochre Desert | `#E8CEAD` | `#BA835A` | `#A8673F` | `#22E0D8` | `#46757A` | `#5E3D4B` | `#F2AE63` | Blazing amber-apricot canyon sun with deep violet-indigo shade pockets; shifts at dusk/night into serene sapphire calm with turquoise fulgerite shimmer. |
| **`R08`** | Blighted Caldera | `#2B1E24` | `#473236` | `#5E4644` | `#FF912E` | `#8C5E2A` | `#2A1D24` | `#FF9B45` | Smoky plum-charcoal atmospheric veil cut by warm molten-amber vent glows and harsh chalky desaturated grey blight rings. |
| **`R09`** | Coral Archipelago | `#C6E7F0` | `#75A7B8` | `#C9B88E` | `#FF5E6C` | `#22728F` | `#3A7088` | `#FFE09E` | Sparkling high-clarity sunlit turquoise caustics, crisp ivory-coral highlights, and warm rose-gold dusk reflections on flat water. |
| **`R10`** | Biolum. Lagoon | `#0F2233` | `#1A384F` | `#2B5269` | `#FF9838` | `#133247` | `#12293D` | `#66E6D8` | Deep oceanic cobalt shadows pierced from underneath by glowing cyan-amber Star-Glass coral luminescence and surface refraction shafts. |
| **`R11`** | Aurora Glacier | `#263B54` | `#86A4BD` | `#B8CFE0` | `#FF5B4A` | `#2A5878` | `#2B4666` | `#7EF5B8` | Low-angle steel-cerulean polar light shifting into sweeping emerald-violet magnetic aurora curtains and warm golden geothermal oasis steam. |
| **`R12`** | Singing Inland Sea *(V14)* | `#E6DFD2` | `#8C806B` | `#D6B89A` | `#D9546A` | `#4EA6A3` | `#4B727A` | `#FFE380` | Luminous pale-gold mirror reflections bouncing upward off shallow alkaline waters with warm ivory travertine steps and crimson salt-organs. |
| **`R13`** | Geothermal Fjords *(V14)* | `#9EB3C2` | `#3B4854` | `#4F575E` | `#E8A838` | `#1F4B66` | `#243547` | `#F2C06B` | Dramatic low southern golden raking light cutting through sunlit silver steam plumes over dark cobalt glacier water and wet black rock. |
| **`R14`** | Drift-Kelp Gyre *(V14)* | `#A9D2E0` | `#1E4C66` | `#8C7A3E` | `#4CF0C8` | `#10354F` | `#153954` | `#D9BC62` | High open-sky solar brilliance on swaying wet amber kelp by day; mesmerizing spiraling turquoise pelagic bioluminescence by night. |
| **`R15`** | Subterranean Choir | `#111624` | `#212B40` | `#3C4B63` | `#5CF5E6` | `#1B4254` | `#0F1829` | `#58F0E2` | Zero sunlight; rhythmic travelling waves of cyan-aqua bioluminescent root pulses gliding across velvety navy-slate basalt vaults. |

---

## 3. Biome Transition & Ecotone Blending Rules

- **Feathered Ground Collars (`12–16 tiles` / `192–256 px`):** Following the verified `y = 1344..1536` Broken Shore ↔ Living Forest overlap, every overland border blends ground materials, grass/flora density, and V13 lightmap ambient tints smoothly over at least `192 px` so the player *feels* temperature, humidity, and acoustic timbre shifting organically step by step.
- **No Hard Hue Pops:** Adjacent biomes share a bridging undertone (e.g., `R02` emerald moss cools into `R03` verdigris fen peat; `R02` warm reedwood bark dries into `R05` golden steppe grass; `R06` pale slate warms across `R07` sandstone rim).
