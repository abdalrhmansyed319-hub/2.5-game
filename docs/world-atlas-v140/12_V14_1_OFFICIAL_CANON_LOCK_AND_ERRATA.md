# VERDANT SIGNAL — V14.1 Official Acceptance, Canon Lock & Historical V14.0 Errata Addendum

> **Canonical Status:** **`OFFICIALLY ACCEPTED & CANON LOCKED`** (Accepted: `2026-11-25`)
> **Scope Boundary:** **Foundational Planetary World-Design Reference for Oura-IV ONLY.**
> **V15 Implementation Authorization:** **`NOT YET AUTHORIZED`** (Decision **D5** is formally **DEFERRED** pending explicit user selection between `R05 — Basalt Steppe` and `R03 — Vitreous Fen`; see `13_V15_FIRST_EXPANSION_COMPARISON_R05_VS_R03.md`).

---

## 1. Official Authority Hierarchy

Effective with this Canon Lock, the authoritative world-design reference for **VERDANT SIGNAL (Oura-IV / Catalog K-419b)** follows this strict precedence order:

1. **Implemented Production Ground Truth (`game/` — 100% Preserved & Untouched):**
   - `game/world/rimlands_prototype.tscn` & `rimlands_prototype.gd` (`2304×2880 px` seamless `R01 Broken Shore` + `R02 Singing Canopy` unified world),
   - `game/assets/characters/player/mara_original/char_{idle,running,walking}_88x88_8x4.png`,
   - `game/assets/world/living_forest/sprites/v80_living_floor_2304x1536.png` & `game/assets/world/broken_shore/v90_broken_shore_floor_2304x1536.png`.
2. **Authoritative V14.1 Canon-Locked World Atlas (Superseding Reference):**
   - This Canon Lock & Errata Addendum (`docs/world-atlas-v140/12_V14_1_OFFICIAL_CANON_LOCK_AND_ERRATA.md`),
   - Structured Canon-Locked JSON (`docs/world-atlas-v140/oura_iv_world_atlas_data_v14_1_canon_lock.json`, generated from `tools/verdant-pixel-forge/src/v141_atlas_audit/v141CanonicalAtlasData.ts`),
   - All 9 synchronized Canon-Locked visual plates (`docs/world-atlas-v140/maps_v14_1/*.png`) & contact sheet (`docs/world-atlas-v140/audit_v14_1/01_v14_1_refined_contact_sheet_2880x1860.png`),
   - V14.1 Audit Reports (`08`, `09`, `10`, `11`) and `13_V15_FIRST_EXPANSION_COMPARISON_R05_VS_R03.md`.
3. **Established Narrative & Worldbuilding Concept Baseline (`docs/concept/`):**
   - `05-planetary-worldbuilding-bible.md`, `06-biome-encyclopedia-and-distribution.md`, `12-main-objective-missions-and-endings.md`, and `docs/concept/data/{biomes,fauna,progression}.json`.
4. **Immutable Historical V14.0 Archive (Read-Only — Never Silently Mutated):**
   - `docs/world-atlas-v140/00..07_*.md`, `docs/world-atlas-v140/oura_iv_world_atlas_data.json`, `docs/world-atlas-v140/maps/*.png`, and `tools/verdant-pixel-forge/src/v140_world_atlas/*`.
   - Retained verbatim as historical record; superseded strictly where listed in the **Formal V14.0 Canon Errata Addendum (§3)** below.

---

## 2. Formally Ratified & Locked Decisions (D1–D5)

### D1 — Outer Frontiers: **`APPROVED & RATIFIED`**
- All three outer frontier regions designed in V14 / refined in V14.1 are formally ratified as **canonical planetary geography**:
  - **`R12 — Kalyra (Singing Inland Sea)`** — Crescent-wing eastern basin continent enclosing alkaline `Lake Sela-Mirror`, ringed by travertine pools (`L20`) and petrified salt-organ choirs (`L21`).
  - **`R13 — Veshra (Geothermal Fjords)`** — Sub-polar southern volcanic arc incised by 7 glacial-volcanic fjords and active steaming basalt cliffs (`L22`), representing unblighted natural volcanic Choir ecology.
  - **`R14 — Drift-Kelp Gyre`** — Rotating western pelagic mega-kelp ring circling the submerged volcanic *Sela Seamount* (`L23`), seeded by equatorial kelp drift from Veridia's Mist Gulf.
- **Explicit Implementation Distinction Preserved:** In structured data (`oura_iv_world_atlas_data_v14_1_canon_lock.json`) and visual plates (`maps_v14_1/`), `R12–R14` carry status **`canonical_ratified_frontier` / `unbuilt_ratified_frontier`** (`HORIZON` lavender tags), clearly distinguished from currently implemented production regions **`R01 Broken Shore` & `R02 Singing Canopy`** (`implemented_production` / `PROD` coral tags) and unbuilt core canon regions **`R03–R11`, `R15`** (`unbuilt_core_canon` / `CANON` gold tags).

### D2 — Planetary Land/Ocean Surface Ratio & Area Scope: **`APPROVED & LOCKED`**
- **Canonical Surface Ratio:**
  - **`28.6%` Land** (`~98,682,120 km²` of Oura-IV's `345,042,378 km²` total surface area at `R = 5,240 km`, circumference `32,924 km`),
  - **`71.4%` Ocean** (including `0.35%` inland sea surface for `Lake Sela-Mirror`).
- **Surveyed Core Macro-Biome Area Definition:**
  - The documented **`23,325,000 km²` (`23.3M km²`)** sum across `R01–R15` is formally defined as the **surveyed area of the 15 named core playable macro-biomes**, **NOT** the planet's total land area.
  - The remaining `~75.36M km²` of planetary land comprises unmapped outer coastal shelves, polar pack-ice & glaciated margins, rugged abyssal volcanic rims, and uncharted archipelago chains.

### D3 — Planetary Meteorology: **`APPROVED & LOCKED`**
- Oura-IV's canonical atmospheric and oceanic circulation follows the **Dual-Regime Circulation Model**:
  1. **Mid-Latitude Temperate Westerlies (`West -> East`):** Dominant across `20°–55°` S/N, driving warm oceanic moisture from the Azure Sea across the Rimlands (`R01–R02`), Basin (`R03–R04`), and Basalt Steppe (`R05`) against the `4,820 m` Resonant Quartz Peaks (`R06`), producing the eastern orographic rain-shadow over `R07 Ochre Desert` and `R08 Blighted Caldera`.
  2. **Equatorial Westward Trade Drift (`East -> West`):** Dominant across `~12° S – 12° N`, peeling Mist Gulf alluvial outflow and buoyant mega-kelp mats westward from `R03 Vitreous Fen` along Route `tr_22` into the rotating pelagic ring of `R14 Drift-Kelp Gyre`.
- All geographic, climatic, and narrative traversal explanations remain synchronized consistently with this dual-regime model across Plate `01`, Plate `03`, and `oura_iv_world_atlas_data_v14_1_canon_lock.json`.

### D4 — Canonical Ending C Location, V14.0 Immutability & `tr_23` Route Kind: **`APPROVED & LOCKED`**
- **Canonical Ending C (`THE WITNESS`):** Locked unambiguously to **`L15 — Glass-Water Kelp Drop` in `R10 Bioluminescent Lagoon`**, matching `docs/concept/12-main-objective-missions-and-endings.md` (line 36) where Mara sinks the salvaged corporate transponder into the abyssal kelp drop.
- **Canonical `tr_23` Route Classification:** Route **`tr_23_glacier_kalyra` (*Borealis Pack-Ice Strait*, `R11 <-> R12`)** is formally locked as **`sea_crossing`** in authoritative V14.1 structured data (`v141CanonicalAtlasData.ts` / `oura_iv_world_atlas_data_v14_1_canon_lock.json`) and rendered accurately as a blue `Open Sea / Drift Crossing` arc on Plate `03` V14.1 (`maps_v14_1/03_geographic_connection_map_v14_1_1800x1080.png`).
- **Immutability Guarantee:** All original V14.0 plates, markdown docs (`00..07`), `oura_iv_world_atlas_data.json`, and `src/v140_world_atlas/*` remain **100% untouched** and cryptographically verified via SHA-256 tests.

### D5 — First V15 Expansion Region: **`DEFERRED`**
- Neither `R05 — Basalt Steppe` nor `R03 — Vitreous Fen` has been selected or started.
- A dedicated side-by-side comparative evaluation has been authored in **`docs/world-atlas-v140/13_V15_FIRST_EXPANSION_COMPARISON_R05_VS_R03.md`** so the user can make the final selection before any V15 authorization is issued.

---

## 3. Formal Historical V14.0 Canon Errata Addendum (Read-Only Archive Pointer)

Because historical V14.0 files are preserved immutable by design, consult this errata table whenever referencing any historical V14.0 document, JSON file, or plate:

| Errata ID | Decision | Immutable Historical V14.0 File(s) | Historical V14.0 Statement (Superseded) | Authoritative V14.1 Canon-Locked Truth |
| --- | --- | --- | --- | --- |
| **ERRATA-D1** | **D1** | `00..07_*.md`, `oura_iv_world_atlas_data.json`, `maps/*.png` | `R12`, `R13`, `R14` tagged `v14_proposed_frontier` (pending approval) | Ratified canonical outer frontiers (`canonical_ratified_frontier` / `unbuilt_ratified_frontier`, `HORIZON` badge), distinct from implemented production `R01`/`R02`. |
| **ERRATA-D2** | **D2** | `00_*.md`, `02_*.md`, `oura_iv_world_atlas_data.json`, `maps/01_*.png` | `62% Ocean / 38% Land`; unqualified `23.3M km²` area sum | **`71.4% Ocean / 28.6% Land`** (`~98.68M km²` total land); **`23,325,000 km²` (`23.3M km²`)** strictly defined as **surveyed area of the 15 named core playable macro-biomes**. |
| **ERRATA-D3** | **D3** | `maps/01_planetary_master_map_2048x1152.png` | Uniform West-to-East arrows at equatorial latitudes contradicting westward `tr_22` drift | **Dual-Regime Circulation Model:** Mid-Latitude Temperate Westerlies (`W -> E`) + Equatorial Westward Trade Drift (`E -> W`). |
| **ERRATA-D4A** | **D4** | `05_LANDMARK_CATALOGUE_AND_EXPLORATION.md`, `06_PLANETARY_ECOLOGY_AND_NARRATIVE_GEOGRAPHY.md`, `maps/05_*.png` | Ending C (*The Witness*) erroneously linked to `L19 Piezoelectric Geode Vaults (R15)` | **Ending C — THE WITNESS** canonically locked to **`L15 — Glass-Water Kelp Drop (R10 Bioluminescent Lagoon)`** per `docs/concept/12`. |
| **ERRATA-D4B** | **D4** | `oura_iv_world_atlas_data.json`, `src/v140_world_atlas/ouraPlanetaryAtlasData.ts` (`tr_23_glacier_kalyra`) | `kind: "coastal_tidal_route"` | **`kind: "sea_crossing"`** across the `~3,500 km` Borealis Pack-Ice Strait (`R11 <-> R12`), synchronized in `oura_iv_world_atlas_data_v14_1_canon_lock.json` and Plate `03` V14.1. |

---

## 4. Consistency Verification Summary

All four locked decisions (`D1–D4`) plus deferred status (`D5`) are cross-validated programmatically in `tools/verdant-pixel-forge/src/__tests__/v141AtlasAuditValidation.test.ts` across:
- `tools/verdant-pixel-forge/src/v141_atlas_audit/v141CanonicalAtlasData.ts`
- `docs/world-atlas-v140/oura_iv_world_atlas_data_v14_1_canon_lock.json`
- All 9 Canon-Locked plates (`docs/world-atlas-v140/maps_v14_1/*.png`) & contact sheet (`01_v14_1_refined_contact_sheet_2880x1860.png`)
- Exact cryptographic SHA-256 immutability of all 9 original V14.0 PNG plates, all 8 historical V14.0 markdown docs (`00..07`), historical V14.0 JSON, all 3 Mara `88×88` sprite sheets, and both `2304×1536` production floors.
