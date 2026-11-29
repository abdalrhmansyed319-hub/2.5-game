# VERDANT SIGNAL — Comparative Decision Brief: First V15 Expansion Region (`R05 Basalt Steppe` vs. `R03 Vitreous Fen`)

> **Decision Status (D5):** **`DEFERRED — AWAITING EXPLICIT USER SELECTION`**
> **Strict Scope Guarantee:** Zero V15 design lock, artwork, streaming code, or `game/` modifications have been started. This document provides an objective, side-by-side comparison so you can choose the exact first expansion region to authorize for V15.

---

## 1. Exact Anchor Context in Existing Production World (`game/world/rimlands_prototype.tscn`)

Both candidate regions connect **directly and physically** to the preserved `2304×2880 px` unified production world (`R01 Broken Shore` south `y=1344..2880` + `R02 Singing Canopy` north `y=0..1536`, `playableClampX = [330, 1974]`, `playableClampY = [290, 2520]`):

- **`R05 — Steppe of Wind-Carved Basalt`** (`Tier 1 — Direct Start`, `direct_start`, Elevation `240..1,150 m`, `42% RH`):
  - **Single Clean Exit Corridor:** `exit_northeast` at `(1974, 466)` — climbs east-northeast directly past **`Waystone Spiral Conduit (Relay Node 1)`** at `(1694, 466)` and the Sunlit Chime Clearing `(1712, 774)` out of the eastern canopy margin onto rising hexagonal basalt terraces.
- **`R03 — Vitreous Fen & Lantern Mire`** (`Tier 2 — Survival Prepared`, `survival_prep`, Elevation `2..65 m`, `96% RH`):
  - **Dual Exit Corridors:**
    1. `exit_northwest` at `(330, 568)` — descends northwest past **`NW Sub-Bark Luminous Mycelium`** `(596, 568)` into shaded Breath-Sponge wetland margins (`Lantern Fen`).
    2. `exit_west` at `(330, 1960)` — continues west past **`Zone D: Basalt Headland & Surveyor-01 Peg`** `(468, 2224)` and **`Coastal Blight Crust`** `(478, 1796)` into the tidal `Fen Estuary`.

---

## 2. Five-Axis Side-by-Side Evaluation

| Evaluation Axis | Option A: `R05 — Steppe of Wind-Carved Basalt` | Option B: `R03 — Vitreous Fen & Lantern Mire` |
| --- | --- | --- |
| **1. Geographic Continuity** | **Natural Vertical & Spatial Escalation (1 Clean Edge).** Continues Mara's existing South -> North -> Northeast journey cleanly past Relay Node 1 (`Waystone Spiral`, `1694, 466`). Transitions naturally from sheltered forest floor (`25..240 m`) up stepped basalt benches (`240..1,150 m`) along a single eastern border (`x = 1974`) — zero risk of conflicting coastal vs. forest seam geometry. | **Deep Coastal-to-Marsh Continuity (2 Connected Edges).** Bridges BOTH the `R01` western basalt headland/blight coast (`330, 1960`) AND `R02`'s damp NW mycelium grove (`330, 568`) into the low-lying Mist Gulf alluvial delta (`2..65 m`). Strong geographic payoff for players who explored the western blight edge, though reconciling two western entry elevations (coastal estuary vs. forest marsh) demands tighter perimeter planning. |
| **2. Artistic Transition** | **Maximum Visual Contrast ("Exhale Into Open Sky").** Moves from `R01`'s warm beach and `R02`'s enclosed dappled emerald cathedral out into sweeping **silver-ochre Wind-Grain Grass plains**, towering dark hexagonal **basalt organ-pipe monoliths**, crimson accent thistles, and wide **high-altitude drifting cloud shadows** under crisp golden V13 raking light. Proves the pixel-art engine excels at monumental open-horizon vistas, not only cozy foliage. | **Lush Atmospheric Inversion ("Descend Into Glowing Mist").** Shifts from sunlit canopy into **humid jade-verdigris mirror channels**, tangled arched peat-root causeways, low hanging **vitreous acid-mist ribbons**, and luminous **emerald-cyan Bog Lantern Reeds** under misty diffused V13 twilight. Showcases V13's moody bioluminescent bloom and reflective water aesthetics at peak intimacy, though palettes stay closer to `R02`'s green/teal family than `R05`'s bold ochre-slate contrast. |
| **3. Exploration Value** | **Immediate Unblocked Sightlines & Macro-Story Momentum (`T1 Direct Start`).** Zero mandatory gear gate lets players walk straight from Relay Node 1 onto the steppe right away. Immediately opens grand sightlines toward the **`4,820 m` Resonant Quartz Peaks (`R06`)** on the horizon, reveals the first unmistakable **Surveyor-01 piezo-extraction drill pylons (`L08`)**, and builds toward Mara's first **Keystone Guardian encounter (`Resonant Horn-Beast Matriarch`)**. | **Environmental Gating & Subterranean Mystery (`T2 Survival Prepared`).** Introduces the game's first genuine **natural survival gate** (low-lying dawn/dusk Vitreous Acid Mist requiring Breath-Sponge Bio-Membrane craft/timing), rewards acoustic scanning against **acoustic-mimic carnivorous pitchers**, and leads directly to **`L06 Sunken Root Catacombs`** — the first vertical sinkhole gateway toward **Relay Node 2 (`R15 Subterranean Choir`)**. |
| **4. Ecological Variety** | **Wind-Driven Megafauna & Acoustic Megaliths.** Introduces directional **katabatic crosswinds** bending vast Wind-Grain grass waves, singing wind-flute basalt cliffs, **Resonant Horn-Beast** herd acoustics, territorial **Rift-Hound** pack movement, and **Snap-Burr Thistle** ground hazards. Completely new soundscape (booming low-frequency organ wind & herd infrasound vs. forest birds/surf). | **Amphibious Wetland, Mist Cycles & Acoustic Deception.** Introduces **Breath-Sponge Lichen**, deceptive **Mimic Pitchers** (echoing Mara's own acoustic scan pulse!), glowing **Bog Lantern Reeds**, **Lichen-Back Newts**, and fog-shrouded **Reed-Fang Ambush Lurkers**. Rich nocturnal/dawn mist atmosphere with intimate splashing water/bubble soundscape. |
| **5. Technical Scope (Godot 4.7.2 + Intel HD 3000 GL Compatibility)** | **Lower Risk, Cleaner First Chunk-Streaming Proving Ground.** Single eastern boundary (`x = 1974`) makes extending the `3×3` `WorldChunkStreamer` deterministic and clean. Primary custom visuals are **layered wind-sway grass cards, stepped hexagonal basalt cliffs (reusing V9.0/V12.0 cliff-face craft!), and a lightweight low-cost scrolling cloud-shadow multiply band** — very friendly to Intel HD 3000 fill-rate budgets without heavy multi-layer water reflections or thick alpha-overdraw fog stacks. | **Moderate-to-Higher Technical & Fill-Rate Scope.** Dual western boundaries (coastal estuary + forest marsh) require unifying two distinct elevation/water seams cleanly. Gameplay demands **wadeable shallow-water vs. deep-channel navigation**, arched walkable root bridges (Z-order / Y-sort overpass care!), dawn/dusk **acid-mist hazard volumes**, Bio-Membrane gating logic, and careful alpha-overdraw budgeting so layered mist + water ripples stay smoothly above target FPS on Intel HD 3000. |

---

## 3. Balanced Decision Summary (No Pre-Selection Made)

Both candidates are strong, canonically adjacent, and deeply rewarding — the choice depends on **which pillar you want V15 to prove first**:

- **Choose `R05 — Steppe of Wind-Carved Basalt` first if you want:**
  - Immediate **`T1 Direct Start`** walkability right past Relay Node 1 with **zero mandatory new crafting/gating systems** required before entering,
  - Maximum **visual & tonal contrast** (sunlit golden-ochre open steppe & dark basalt cliffs breaking out of the enclosed emerald forest),
  - A **cleaner, lower-risk technical proving ground** for multi-region chunk streaming (`1` clean NE seam, low overdraw cost on Intel HD 3000),
  - Early macro-narrative propulsion via **Surveyor-01 drill pylons (`L08`)** and towering sightlines to `R06` Quartz Peaks.

- **Choose `R03 — Vitreous Fen & Lantern Mire` first if you want:**
  - To prove the **natural environmental survival-gate loop (`T2`)** immediately (acid-mist timing, Breath-Sponge filtration, acoustic-mimic flora),
  - To directly pay off **`Zone D`'s western blight headland** and **`R02`'s NW luminous mycelium** along the western rim,
  - Richer **moody bioluminescent V13 twilight showcase** (glowing bog lanterns, steaming verdigris water mirrors, tangled root bridges),
  - Faster progression along the **Harmonic Relay Spine** toward the **`L06` sinkhole & Relay Node 2 (`R15`)**.

---

**Awaiting your explicit choice:** Reply with **`R05`** or **`R03`** (and any scope preferences) when you are ready to authorize V15 planning/implementation. Until then, `game/` and all V15 work remain strictly paused.
