# VERDANT SIGNAL — Asset Naming Conventions, Provenance & Version History

## 1. Asset ID Conventions

| Prefix | Domain | Example |
| :--- | :--- | :--- |
| `AST-001`..`AST-007` | Legacy M01 Production Registry IDs (preserved verbatim) | `AST-004` (`prop_singing_reedwood_tree_sheet.png`) |
| `VS-CHAR-####` | Characters, Mara hero sheets, animations, variants | `VS-CHAR-0001` (`char_idle_88x88_8x4.png`) |
| `VS-ENV-####` | Biome floors, ecosystem data, V14.1 Canon World Atlas | `VS-ENV-0001` (`v90_broken_shore_floor_2304x1536.png`) |
| `VS-TER-####` | Terrain tiles, artisanal sand, grass, rocks, shoreline VFX | `VS-TER-0001` (`sand_01_fine_natural_256x32.png`) |
| `VS-FLR-####` | Trees, bushes, ferns, flowers, fungi, driftwood | `VS-FLR-0001` (`full_tree_redwood.png`) |
| `VS-FAU-####` | Wildlife, critters, coastal fauna, spore moths | `VS-FAU-0001` (`living_critters_12x12_4x3.png`) |
| `VS-PRP-####` | Landmarks, waymarkers, Meridian equipment & wreckage | `VS-PRP-0001` (`meridian_wreck_hull.png`) |
| `VS-VFX-####` | Particles, V13.0 lighting textures, shaders | `VS-VFX-0001` (`sun_shaft_wide_192x288.png`) |
| `VS-AUD-####` | Ambient soundscapes, wildlife calls, SFX, bus layouts | `VS-AUD-0001` (`coastal_surf_breeze.wav`) |
| `VS-UI-####` | HUD scenes, controllers, vector icons | `VS-UI-0001` (`icon.svg`) |
| `VS-SRC-####` | `.vpf.json`, `.source.json`, raw ZIPs, generator scripts | `VS-SRC-0001` (`meridian_wreck_hull.vpf.json`) |
| `VS-REF-####` | Approved reference maps, contact sheets, before/after, QA | `VS-REF-0001` (`01_v14_1_refined_contact_sheet_2880x1860.png`) |
| `VS-ARC-####` | Superseded versions, deprecated placeholders, studies | `VS-ARC-0001` (`01_planetary_master_map_2048x1152.png`) |

## 2. File Naming Standards

- **Lowercase snake_case** for all production game assets: `<domain>_<subject>_<WxH>[_<cols>x<rows>|<N>f].<ext>`
- **Sheet Grid Suffixes:** `_88x88_8x4.png` = 88×88 px frames arranged 8 columns × 4 rows (32 frames); `_48x40_4f.png` = 48×40 px frames × 4 horizontal frames.
- **No Overwriting:** Original approved filenames and Mara's `mara_original/` sheets are never renamed or mutated.

## 3. Approval Status Definitions (Strict 7-Label Taxonomy)

1. `PRODUCTION_APPROVED` — Verified live in `game/` production runtime or direct editable source of a live production asset.
2. `USER_APPROVED` — Explicitly approved user-provided artwork, V14.1 Canon Lock plates/data, and approved QA/showcase deliverables.
3. `STUDY` — Visual exploration, art-direction, feasibility, or craft calibration studies.
4. `EXPERIMENTAL` — Exploratory candidate projects/manifests.
5. `SUPERSEDED` — Replaced by a newer approved milestone version (preserved intact in archive).
6. `DEPRECATED` — Explicit temporary debug placeholders.
7. `UNVERIFIED` — Assets awaiting formal provenance classification.

## 4. Milestone Version History (Pre-M01 -> V14.1)

| Milestone | Scope | Key Asset Deliverables |
| :--- | :--- | :--- |
| **Pre-M01 / Concept** | Art direction & pixel craft labs | Biome palette master sheet, climate map, foodweb, Creative Labs tileset/palette studies, pixel-art training sheets. |
| **M01** | Core Rimlands vertical slice | `AST-001`..`AST-007` sheets + `.vpf.json` sources, QA composites, temporary debug placeholders (`DEPRECATED`). |
| **V3–V5** | High-res & Soul of Pixel Art studies | Mara 128×128 concepts, multi-resolution feasibility study, V4/V5 hero/ocean/forest benchmarks (`STUDY`). |
| **V7.0–V7.3** | Forest recomposition & open-world playability | Layered forest studies, introduction of unmodified 88×88 user-provided Mara sprite sheets & raw source ZIP. |
| **V8.0** | Living Forest (`R02`) production | `v80_living_floor_2304x1536.png`, 36 Living Forest sprites, critters, grass tufts, occlusion/sway/ripple shaders. |
| **V9.0** | Broken Shore (`R01`) production | `v90_broken_shore_floor_2304x1536.png`, UNV Meridian wreckage, basalt cliffs, animated surf/kelp/fauna, ocean shader. |
| **V10.0** | The World That Never Stops Living | 7 handcrafted V10.0 sprites (waymarker, field relay, coral, spore moths) + first 6 production WAV audio tracks. |
| **V11.0** | Art of Immersion | 3 immersion micro-sprites (`surveyor01_peg`, `metallic_blight_crust`, `mycelial_luminous_seam`), 6 WAVs, Immersion-First HUD. |
| **V12.0** | Artisanal Sand Overhaul | 10 bespoke hand-crafted sand strips (`sand_01..10`) + `v120_artisanal_sand_master_atlas_256x320.png` + 11 `.vpf.json` sources. |
| **V13.0** | Magical World Lighting | 9 lighting textures/lightmaps/showcase assets + 3 magical lighting `.gdshader`s + 17 lighting review proofs. |
| **V14.0** | Planetary World Atlas (Baseline) | Immutable 9-plate Oura-IV cartographic atlas (`maps/*.png`) + `oura_iv_world_atlas_data.json` (`SUPERSEDED` by V14.1). |
| **V14.1** | Official World Atlas Audit & Canon Lock | Authoritative 9-plate V14.1 World Atlas (`maps_v14_1/*.png`), 11 audit contact sheets/comparisons, Canon Lock JSON (`USER_APPROVED`). |
| **Asset Library (Current)** | Complete Archival & Google Drive Organization | **1,332** assets cataloged, verified byte-exact, contact-sheeted, and organized into `VERDANT SIGNAL — MASTER ASSET LIBRARY`. |
