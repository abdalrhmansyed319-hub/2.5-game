# VERDANT SIGNAL V15.0 — R05 Basalt Steppe: Asset Inventory & Editable Sources

All V15.0 assets are stored strictly inside `game/studies/v150_r05_basalt_steppe/` and generated deterministically by `tools/verdant-pixel-forge/src/v150_r05_basalt_steppe/buildV150R05BasaltSteppe.ts`.

- **Total Visual Assets:** `22` bespoke / region-scoped PNG textures (`0` magenta `#FF00FF` chroma residue verified across every pixel of every asset).
- **Editable `.vpf.json` Pixel Sources:** `18` RLE-compressed palette-indexed `.vpf.json` files inside `game/studies/v150_r05_basalt_steppe/vpf_sources/`.
- **Total Bespoke Audio Assets:** `6` deterministic 16-bit mono `22050 Hz` PCM WAV files inside `game/studies/v150_r05_basalt_steppe/audio/`.
- **Unmodified Mara Reference Copies:** `3` bit-for-bit identical copies of Mara's approved `88×88` sheets verified by SHA-256 against `game/assets/characters/player/mara_original/`.

> **Pipeline Transparency Note (10-Image Turn Cap):** Ten hero R05 sprites were generated as standalone `#FF00FF` pixel-art plates and cluster-baked to the curated 72-color R05 Master Palette (`r05PaletteAndBaker.ts`). Because the workspace image-generation tool caps at 10 generations per turn, the remaining smaller bespoke R05 sprites (`r05_waystone_cairn_marker`, `r05_rift_hound_anim_56x38_4x1`, `r05_wildlife_tracks_and_bones`, `r05_wind_grain_grass_32x28_6x3`, and VFX strips) were authored natively at `1×` pixel scale in TypeScript (`r05HandcraftedSprites.ts`) and iterated through Pass 1 -> Pass 2 -> Pass 3 visual QC. For the far-west Rimlands NE exit rim (`x = 56..108`) ONLY, the authentic unmodified V8.0 Singing Reedwood (`full_tree_redwood.png`) anchors continuity with `R02 Singing Canopy` — **zero** forest or coastal flora appears inside R05 itself.

---

## 1. Visual Asset Inventory (22 Assets)

| # | Asset File (`sprites/`) | Dimensions | Frames | Category | Editable `.vpf.json` | Uncompressed VRAM | Role |
| :-: | --- | :---: | :---: | --- | :---: | :---: | --- |
| 1 | `r05_monolith_organ_grand.png` | `184 × 196` | 1 | Landmark | Yes | `141 KB` | `L08` Whispering Monoliths wind-slit hexagonal basalt cathedral |
| 2 | `r05_monolith_organ_arch.png` | `156 × 112` | 1 | Landmark | Yes | `68 KB` | Natural leaning basalt wind-portal arch framing `R06` Quartz Peaks |
| 3 | `r05_basalt_pillar_tall.png` | `78 × 132` | 1 | Geology | Yes | `40 KB` | Tall fractured hollow wind-flute hexagonal basalt column |
| 4 | `r05_basalt_boulder_strata.png` | `116 × 74` | 1 | Geology | Yes | `34 KB` | Stepped hexagonal flood-basalt terrace boulder mass |
| 5 | `r05_basalt_outcrop_windcarved.png` | `96 × 52` | 1 | Geology | Yes | `20 KB` | Horizontal wind-scoured basalt yardang outcrop fin |
| 6 | `r05_srv01_piezo_drill.png` | `80 × 104` | 1 | Landmark | Yes | `33 KB` | Abandoned Surveyor-01 piezo-extraction drill pylon (base plate) |
| 7 | `r05_srv01_piezo_drill_anim_80x104_4x1.png` | `320 × 104` | 4 | Landmark | Yes | `130 KB` | 4-frame pennant wind-flutter & turquoise piezo-seam shimmer |
| 8 | `r05_waystone_cairn_marker.png` | `48 × 68` | 1 | Landmark | Yes | `13 KB` | Fractured basalt Waystone Cairn with turquoise Relay Node 1 spiral |
| 9 | `r05_snap_burr_thistle_large.png` | `52 × 48` | 1 | Flora | Yes | `10 KB` | Hero Snap-Burr Thistle (`fl_13`) base plate |
| 10 | `r05_thistle_sway_52x48_4x1.png` | `208 × 48` | 4 | Flora | Yes | `39 KB` | 4-frame katabatic wind sway for Hero Snap-Burr Thistle |
| 11 | `r05_snap_burr_thistle_cluster.png` | `40 × 36` | 1 | Flora | Yes | `6 KB` | Secondary low crimson-burred Snap-Burr Thistle rosette (`fl_13`) |
| 12 | `r05_sundrop_steppe_bulb.png` | `32 × 30` | 1 | Flora | Yes | `4 KB` | Hardy honey-gold Sun-Drop Bulb (`fl_04`) nestled in basalt lee |
| 13 | `r05_wind_grain_grass_32x28_6x3.png` | `192 × 84` | 18 (`6×3`) | Flora | Yes | `63 KB` | 6-frame katabatic wave × 3 tuft classes of silver-ochre Wind-Grain Grass (`fl_12`) |
| 14 | `r05_horn_beast_matriarch.png` | `120 × 96` | 1 | Fauna | Yes | `45 KB` | Keystone Resonant Horn-Beast Matriarch (`fa_11`) base plate |
| 15 | `r05_horn_beast_anim_120x96_4x1.png` | `480 × 96` | 4 | Fauna | Yes | `180 KB` | 4-frame calm breathing & fluted acoustic horn shimmer |
| 16 | `r05_rift_hound_anim_56x38_4x1.png` | `224 × 38` | 4 | Fauna | Yes | `33 KB` | 4-frame prowling Rift-Hound scout (`fa_12`) with basalt dorsal plates |
| 17 | `r05_wildlife_tracks_and_bones.png` | `64 × 40` | 1 | Storytelling | Yes | `10 KB` | Shed Horn-Beast horn plate & Rift-Hound claw-scraped basalt slab |
| 18 | `r05_ecotone_wind_reedwood.png` | `214 × 296` | 1 | Ecotone | N/A (R02 copy) | `247 KB` | Unmodified V8.0 Singing Reedwood on western Rimlands NE rim ONLY |
| 19 | `r05_r06_horizon_strip_2048x180.png` | `2048 × 180` | 1 | Horizon | N/A (Composited) | `1.41 MB` | Distant unbuilt `R06` Resonant Quartz Peaks & `L09` crystal spires |
| 20 | `r05_cloud_shadow_band_512x256.png` | `512 × 256` | 1 | VFX | N/A (Tile mask) | `512 KB` | Seamless tileable highland travelling cloud-shadow mask |
| 21 | `r05_wind_streaks_and_motes_64x16.png` | `64 × 16` | 2 | VFX | Yes | `4 KB` | Katabatic wind-dust filaments & golden highland motes |
| 22 | `r05_steppe_floor_2048x1280.png` | `2048 × 1280` | 1 | Terrain | N/A (Composite) | `10.0 MB` | Handcrafted `2048×1280` stepped flood-basalt steppe terrain + R06 horizon |

**Total R05 Runtime Texture Footprint (incl. 3 Mara sheets `~2.1 MB`):** **`~15.1 MB` uncompressed RGBA8 VRAM** (well within Intel HD Graphics 3000 conservative shared-memory headroom; zero 4K textures, zero mipmap bloat).

---

## 2. Unmodified Mara `88×88` Sheet Integrity Lock (SHA-256 Verified)

| Local Isolated Copy (`sprites/mara/`) | Production Reference (`game/assets/characters/player/mara_original/`) | SHA-256 | Match |
| --- | --- | --- | :---: |
| `char_idle_88x88_8x4.png` | `char_idle_88x88_8x4.png` | `3f1af2382e43545db215ff24265297dace44170308a672d17cadc07f9a1839ac` | **EXACT** |
| `char_walking_88x88_8x4.png` | `char_walking_88x88_8x4.png` | `202c20c0826f64c9ac5a9b83c835b74f406a835a90a7db31f36380b49deedcff` | **EXACT** |
| `char_running_88x88_8x4.png` | `char_running_88x88_8x4.png` | `a08a8bfd95f044a5d835fff9877a7ad1284627bd37101e3d407168f0c0431da2` | **EXACT** |

---

## 3. Bespoke R05 Environmental Audio Inventory (`audio/`, 6 WAVs)

All 6 files are deterministic 16-bit mono `22050 Hz` PCM WAV files synthesized by `tools/verdant-pixel-forge/src/v150_r05_basalt_steppe/buildR05Audio.ts`:

| Audio File (`audio/`) | Duration | Loop | Spatial Role |
| --- | :---: | :---: | --- |
| `r05_katabatic_wind_loop.wav` | `5.0 s` | Seamless | Elevation-modulated katabatic highland crosswind & dry Wind-Grain Grass wash |
| `r05_wind_flute_cliff_loop.wav` | `4.0 s` | Seamless | Spatial open-fifth volcanic organ-pipe whistles rising near Wind-Flute Ravine & `L08` |
| `r05_horn_beast_call.wav` | `1.8 s` | One-shot | Deep warm resonant reply from the Keystone Horn-Beast Matriarch to Mara's approach / `Q` Lens |
| `r05_step_basalt.wav` | `0.12 s` | One-shot | Crisp dry fractured flood-basalt stone footstep (amphitheater, stone bridge, upper ridge) |
| `r05_step_steppe_grass.wav` | `0.12 s` | One-shot | Brisk dry silver-ochre Wind-Grain steppe grass footstep |
| `r05_piezo_drill_hum.wav` | `3.0 s` | Seamless | Localized subtle weathered piezo-coil hum near abandoned Surveyor-01 Drill Pylon |
