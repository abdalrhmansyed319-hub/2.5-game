# VERDANT SIGNAL — Master Asset Library Index

> **Library Version:** 1.0 (Post-V14.1 Canon Lock / Pre-V15)  
> **Repository:** `abdalrhmansyed319-hub/2.5-game` (`arena/1d52d1b9-2-5-game`)  
> **Total Discovered Assets:** **1,332** (208.16 MB)  
> **Total Categorized:** **1,332** | **Unclassifiable:** **0**  
> **SHA-256 Archive Integrity Verified:** **1,332 / 1,332** (100% lossless byte-exact)

---

## 1. Executive Summary & Approval Status Breakdown

Every asset in the VERDANT SIGNAL repository has been audited against live `game/` runtime references (`AssetPaths`, scenes, scripts, shaders, audio) and historical milestone records. **No file was automatically marked approved merely for existing in the repository.**

| Approval Status | Asset Count | Meaning & Provenance |
| :--- | :---: | :--- |
| `PRODUCTION_APPROVED` | **216** | Actively loaded & verified in live Godot 4 production `game/` scenes, `AssetPaths` V8–V13 sets, production audio/shaders/UI, and their direct editable `.vpf.json` / generator sources. |
| `USER_APPROVED` | **524** | Explicitly approved user/canon assets: V14.1 Canon-Locked World Atlas plates & dataset, Mara's original raw source ZIP & 465 extracted frames, approved QA composites & V13.0 lighting review proofs. |
| `STUDY` | **409** | Dedicated art-direction, feasibility, resolution, palette, and visual craft studies (V3–V8.0 studies, V4/V5 benchmarks, pixel-art training, Creative Labs). |
| `EXPERIMENTAL` | **2** | Exploratory candidate VPF projects and manifests evaluated during production. |
| `SUPERSEDED` | **173** | Earlier iterations replaced by newer approved versions (M01 `AST-001` 16×24 Mara sheet replaced by unmodified 88×88 originals; immutable V14.0 World Atlas replaced by V14.1 Canon Lock; V7.3/V8.0 study sprite copies). |
| `DEPRECATED` | **8** | Explicit non-production temporary debug placeholders (`game/assets/debug_placeholders/`). |
| `UNVERIFIED` | **0** | Assets whose usage or approval status could not be verified. |

---

## 2. Category Breakdown (Google Drive Master Library Hierarchy)

| Master Folder | Cataloged Assets | Preview Contact Sheet |
| :--- | :---: | :--- |
| `01_CHARACTERS/` | **22** | `previews/01_preview_characters.png` |
| `02_ENVIRONMENTS/` | **15** | `previews/02_preview_environments_and_atlas.png` |
| `03_TERRAIN_AND_TILES/` | **31** | `previews/03_preview_terrain_tiles_and_sand.png` |
| `04_FLORA/` | **35** | `previews/04_preview_flora_and_trees.png` |
| `05_FAUNA/` | **3** | `previews/05_preview_fauna_and_wildlife.png` |
| `06_PROPS_AND_LANDMARKS/` | **12** | `previews/06_preview_props_and_landmarks.png` |
| `07_VISUAL_EFFECTS/` | **19** | `previews/07_preview_vfx_and_lighting.png` |
| `08_AUDIO/` | **13** | `previews/08_preview_audio_and_ui_card.png` |
| `09_UI_AND_INTERFACE/` | **3** | `previews/08_preview_audio_and_ui_card.png` |
| `10_EDITABLE_SOURCE_FILES/` | **615** | N/A (JSON / ZIP / Source Scripts) |
| `11_REFERENCE_AND_PRESENTATION/` | **44** | `previews/09_preview_reference_and_qa_proofs.png` |
| `12_ARCHIVE_AND_SUPERSEDED/` | **520** | `previews/10_preview_archive_and_historical_studies.png` |

---

## 3. Authoritative Production & Canon-Approved Asset Registry

Below is the complete itemized index of all **individual production runtime assets & V14.1 Canon-Locked plates** (for the exhaustive 1,300+ entry catalog including every `.vpf.json`, raw frame, historical study, and generator script, use `ASSET_LIBRARY_CATALOG.csv` or `ASSET_LIBRARY_CATALOG.json`).

| Asset ID | Asset Name | Drive Folder | Milestone | Status | Dimensions / Spec | Frames | Editable Source |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :---: |
| `VS-REF-0001` | `mara_lin_v1_vs_v2_comparison.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V3 | `STUDY` | 1072x1444 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0002` | `qa_ast001_biome_poses_3x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | M01 | `USER_APPROVED` | 720x384 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0003` | `scene_a_drop_pod_hero_spawn_480x270_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | M01 | `USER_APPROVED` | 480x270 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0004` | `scene_a_drop_pod_hero_spawn_960x540_2x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | M01 | `USER_APPROVED` | 960x540 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0005` | `scene_b_coast_ecotone_cutaway_480x270_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | M01 | `USER_APPROVED` | 480x270 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0006` | `scene_b_coast_ecotone_cutaway_960x540_2x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | M01 | `USER_APPROVED` | 960x540 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0007` | `scene_c_twilight_night_biolum_480x270_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | M01 | `USER_APPROVED` | 480x270 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0008` | `scene_c_twilight_night_biolum_960x540_2x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | M01 | `USER_APPROVED` | 960x540 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0009` | `v130_balanced_coastal_light_after_med_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0010` | `v130_balanced_coastal_light_before_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0011` | `v130_balanced_coastal_light_before_vs_after_1282x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V13.0 | `USER_APPROVED` | 1282x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0012` | `v130_dense_canopy_shade_after_med_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0013` | `v130_dense_canopy_shade_before_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0014` | `v130_dense_canopy_shade_before_vs_after_1282x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V13.0 | `USER_APPROVED` | 1282x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0015` | `v130_full_showcase_1152x720_1x.png` | `11_REFERENCE_AND_PRESENTATION/Approved Reference Images` | V13.0 | `USER_APPROVED` | 1152x720 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0016` | `v130_quality_high_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0017` | `v130_quality_low_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0018` | `v130_quality_low_med_high_1924x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/Asset Sheets` | V13.0 | `USER_APPROVED` | 1924x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0019` | `v130_quality_med_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0020` | `v130_sunlight_breaking_canopy_after_med_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0021` | `v130_sunlight_breaking_canopy_before_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0022` | `v130_sunlight_breaking_canopy_before_vs_after_1282x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V13.0 | `USER_APPROVED` | 1282x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0023` | `v130_warm_morning_sunlight_after_med_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0024` | `v130_warm_morning_sunlight_before_640x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V13.0 | `USER_APPROVED` | 640x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0025` | `v130_warm_morning_sunlight_before_vs_after_1282x360_1x.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V13.0 | `USER_APPROVED` | 1282x360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0026` | `biome_palette_master_sheet.png` | `11_REFERENCE_AND_PRESENTATION/Approved Reference Images` | Concept-M01 | `USER_APPROVED` | 968x882 px (RGB, 8-bit) | 1 (static) | Yes |
| `VS-REF-0027` | `chunk_distribution_proof.png` | `11_REFERENCE_AND_PRESENTATION/Approved Reference Images` | Concept-M01 | `USER_APPROVED` | 792x560 px (RGB, 8-bit) | 1 (static) | Yes |
| `VS-REF-0028` | `ecosystem_foodweb_graph.png` | `11_REFERENCE_AND_PRESENTATION/Approved Reference Images` | Concept-M01 | `USER_APPROVED` | 1140x720 px (RGB, 8-bit) | 1 (static) | Yes |
| `VS-REF-0029` | `world_biome_climate_map.png` | `11_REFERENCE_AND_PRESENTATION/Approved Reference Images` | Concept-M01 | `USER_APPROVED` | 1120x620 px (RGB, 8-bit) | 1 (static) | Yes |
| `VS-REF-0030` | `v110_in_context_placements_2x.png` | `11_REFERENCE_AND_PRESENTATION/QA Composites` | V11.0 | `USER_APPROVED` | 1672x264 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0031` | `v110_micro_sprites_pass2_4x.png` | `11_REFERENCE_AND_PRESENTATION/Asset Sheets` | V11.0 | `USER_APPROVED` | 464x144 px (RGB, 16-bit) | 1 (static) | Yes |
| `VS-ENV-0001` | `oura_iv_world_atlas_data_v14_1_canon_lock.json` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | Text/Data (101,319 B) | N/A | Yes |
| `VS-REF-0032` | `00_v14_0_original_contact_sheet_2880x1860.png` | `11_REFERENCE_AND_PRESENTATION/Asset Sheets` | V14.1 | `USER_APPROVED` | 2880x1860 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0033` | `01_v14_1_refined_contact_sheet_2880x1860.png` | `11_REFERENCE_AND_PRESENTATION/Asset Sheets` | V14.1 | `USER_APPROVED` | 2880x1860 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0034` | `compare_01_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0035` | `compare_02a_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0036` | `compare_02b_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0037` | `compare_02c_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0038` | `compare_02d_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0039` | `compare_03_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0040` | `compare_04_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0041` | `compare_05_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0042` | `compare_06_v14_0_vs_v14_1.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V14.1 | `USER_APPROVED` | 2400x960 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0006` | `01_planetary_master_map_2048x1152.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 2048x1152 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0007` | `02a_regional_atlas_western_veridia_1600x1080.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 1600x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0008` | `02b_regional_atlas_eastern_veridia_1600x1080.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 1600x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0009` | `02c_regional_atlas_maritime_polar_1600x1080.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 1600x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0010` | `02d_regional_atlas_frontiers_subterranean_1600x1080.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 1600x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0011` | `03_geographic_connection_map_1800x1080.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 1800x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0012` | `04_biome_identity_sheets_1920x1360.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 1920x1360 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0013` | `05_exploration_progression_map_1800x1080.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 1800x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0014` | `06_existing_world_integration_map_1800x1080.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | V14.0 | `SUPERSEDED` | 1800x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0002` | `01_planetary_master_map_v14_1_2048x1152.png` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | 2048x1152 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0003` | `02a_regional_atlas_western_veridia_v14_1_1600x1080.png` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | 1600x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0004` | `02b_regional_atlas_eastern_veridia_v14_1_1600x1080.png` | `02_ENVIRONMENTS/Basalt Steppe` | V14.1 | `USER_APPROVED` | 1600x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0005` | `02c_regional_atlas_maritime_polar_v14_1_1600x1080.png` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | 1600x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0006` | `02d_regional_atlas_frontiers_subterranean_v14_1_1600x1080.png` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | 1600x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0007` | `03_geographic_connection_map_v14_1_1800x1080.png` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | 1800x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0008` | `04_biome_identity_sheets_v14_1_1920x1500.png` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | 1920x1500 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0009` | `05_exploration_progression_map_v14_1_1800x1080.png` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | 1800x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0010` | `06_existing_world_integration_map_v14_1_1800x1080.png` | `02_ENVIRONMENTS/Other Approved Regions` | V14.1 | `USER_APPROVED` | 1800x1080 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-UI-0001` | `icon.svg` | `09_UI_AND_INTERFACE/Icons` | M01 | `PRODUCTION_APPROVED` | Vector SVG (954 B) | N/A | Yes |
| `AST-001` | `char_mara_lin_sheet.png` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | M01 | `SUPERSEDED` | 96x384 px (RGBA/Alpha, 8-bit) | 24 (4x6 grid, 16x24/frame) | Yes |
| `VS-CHAR-0001` | `mara_lin_concept_128x128.png` | `01_CHARACTERS/Character Variants` | V3 | `SUPERSEDED` | 128x128 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0002` | `mara_lin_concept_128x128_v2.png` | `01_CHARACTERS/Mara` | V3 | `STUDY` | 128x128 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0025` | `ast001_char_mara_lin_sheet.png` | `12_ARCHIVE_AND_SUPERSEDED/Experimental Assets` | M01 | `SUPERSEDED` | 96x384 px (RGBA/Alpha, 8-bit) | 24 (4x6 grid, 16x24/frame) | Yes |
| `VS-CHAR-0003` | `anim_crouch_walk_right_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 4 frames) | 4 | Yes |
| `VS-CHAR-0004` | `anim_idle_down_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 4 frames) | 4 | Yes |
| `VS-CHAR-0005` | `anim_lens_scan_left_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 2 frames) | 2 | Yes |
| `VS-CHAR-0006` | `anim_lens_scan_right_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 2 frames) | 2 | Yes |
| `VS-CHAR-0007` | `anim_walk_down_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 6 frames) | 6 | Yes |
| `VS-CHAR-0008` | `anim_walk_left_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 6 frames) | 6 | Yes |
| `VS-CHAR-0009` | `anim_walk_right_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 6 frames) | 6 | Yes |
| `VS-CHAR-0010` | `anim_walk_up_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 6 frames) | 6 | Yes |
| `VS-CHAR-0011` | `ast001_directions_and_states_8x.png` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 572x828 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0043` | `ast001_sheet_1x_and_3x_review.png` | `11_REFERENCE_AND_PRESENTATION/Asset Sheets` | M01 | `STUDY` | 432x1184 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0012` | `ast001_showcase_loop_4x.gif` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 64x96 px (GIF, 76 frames) | 76 | Yes |
| `VS-CHAR-0013` | `ast001_walk_cycles_6x.png` | `01_CHARACTERS/Character Animations` | M01 | `STUDY` | 632x744 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0014` | `mara_lin_proto_32x48.png` | `01_CHARACTERS/Character Variants` | V3 | `STUDY` | 32x48 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0015` | `mara_lin_proto_48x64.png` | `01_CHARACTERS/Character Variants` | V3 | `STUDY` | 48x64 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0016` | `mara_lin_proto_64x80.png` | `01_CHARACTERS/Character Variants` | V3 | `STUDY` | 64x80 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-REF-0044` | `ast001_resolution_comparison_1x_and_4x.png` | `11_REFERENCE_AND_PRESENTATION/Before and After` | V3 | `STUDY` | 844x560 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0017` | `mara_lin_proto_32x48_1x_and_4x.png` | `01_CHARACTERS/Character Variants` | V3 | `STUDY` | 440x270 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0018` | `mara_lin_proto_48x64_1x_and_4x.png` | `01_CHARACTERS/Character Variants` | V3 | `STUDY` | 504x334 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0019` | `mara_lin_proto_64x80_1x_and_4x.png` | `01_CHARACTERS/Character Variants` | V3 | `STUDY` | 632x398 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-CHAR-0020` | `char_idle_88x88_8x4.png` | `01_CHARACTERS/Mara` | V7.3-V8.0 | `PRODUCTION_APPROVED` | 704x352 px (RGBA/Alpha, 8-bit) | 32 (8x4 grid, 88x88/frame) | Yes |
| `VS-CHAR-0021` | `char_running_88x88_8x4.png` | `01_CHARACTERS/Mara` | V7.3-V8.0 | `PRODUCTION_APPROVED` | 704x352 px (RGBA/Alpha, 8-bit) | 32 (8x4 grid, 88x88/frame) | Yes |
| `VS-CHAR-0022` | `char_walking_88x88_8x4.png` | `01_CHARACTERS/Mara` | V7.3-V8.0 | `PRODUCTION_APPROVED` | 704x352 px (RGBA/Alpha, 8-bit) | 32 (8x4 grid, 88x88/frame) | Yes |
| `VS-ARC-0026` | `debug_placeholder_char_mara_lin_sheet.png` | `12_ARCHIVE_AND_SUPERSEDED/Deprecated Assets` | M01 | `DEPRECATED` | 96x384 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0027` | `debug_placeholder_env_amber_coast_ground_tileset.png` | `12_ARCHIVE_AND_SUPERSEDED/Deprecated Assets` | M01 | `DEPRECATED` | 192x128 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0028` | `debug_placeholder_env_singing_canopy_ground_tileset.png` | `12_ARCHIVE_AND_SUPERSEDED/Deprecated Assets` | M01 | `DEPRECATED` | 192x96 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0029` | `debug_placeholder_fx_shadows_ripples_lens_sheet.png` | `12_ARCHIVE_AND_SUPERSEDED/Deprecated Assets` | M01 | `DEPRECATED` | 128x96 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0030` | `debug_placeholder_prop_drop_pod_landmark_sheet.png` | `12_ARCHIVE_AND_SUPERSEDED/Deprecated Assets` | M01 | `DEPRECATED` | 96x64 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0031` | `debug_placeholder_prop_rimlands_flora_sheet.png` | `12_ARCHIVE_AND_SUPERSEDED/Deprecated Assets` | M01 | `DEPRECATED` | 64x128 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ARC-0032` | `debug_placeholder_prop_singing_reedwood_tree_sheet.png` | `12_ARCHIVE_AND_SUPERSEDED/Deprecated Assets` | M01 | `DEPRECATED` | 96x160 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `AST-007` | `fx_shadows_ripples_lens_sheet.png` | `07_VISUAL_EFFECTS/Particles` | M01 | `PRODUCTION_APPROVED` | 128x96 px (RGBA/Alpha, 8-bit) | 11 active cells (4x3 grid, 32x32/cell) | Yes |
| `VS-ENV-0011` | `broken_shore_asset_catalog.json` | `02_ENVIRONMENTS/Broken Shore` | V9.0 | `PRODUCTION_APPROVED` | Text/Data (25,445 B) | N/A | Yes |
| `VS-ENV-0012` | `broken_shore_ecosystem_data.json` | `02_ENVIRONMENTS/Broken Shore` | V9.0 | `PRODUCTION_APPROVED` | Text/Data (177,175 B) | N/A | Yes |
| `VS-ENV-0013` | `v90_broken_shore_floor_2304x1536.png` | `02_ENVIRONMENTS/Broken Shore` | V9.0 | `PRODUCTION_APPROVED` | 2304x1536 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0001` | `amber_tide_kelp_48x40_4f.png` | `04_FLORA/Plants` | V9.0 | `PRODUCTION_APPROVED` | 192x40 px (RGBA/Alpha, 4-bit) | 4 (48x40/frame) | Yes |
| `VS-FAU-0001` | `coastal_fauna_24x20_4x2.png` | `05_FAUNA/Creatures` | V9.0 | `PRODUCTION_APPROVED` | 96x40 px (RGBA/Alpha, 4-bit) | 8 (4x2 grid, 24x20/frame) | Yes |
| `VS-TER-0001` | `coastal_fx_decals_16x16_4x3.png` | `03_TERRAIN_AND_TILES/Water and Shorelines` | V9.0 | `PRODUCTION_APPROVED` | 64x48 px (RGBA/Alpha, 8-bit) | 12 (4x3 grid, 16x16/frame) | Yes |
| `VS-TER-0002` | `coastal_grass_tufts_24x24_6x8.png` | `03_TERRAIN_AND_TILES/Grass` | V9.0 | `PRODUCTION_APPROVED` | 144x192 px (RGBA/Alpha, 8-bit) | 48 (6x8 grid, 24x24/frame) | Yes |
| `VS-FAU-0002` | `coastal_spore_moths_16x16_4x2.png` | `05_FAUNA/Animation Sheets` | V10.0 | `PRODUCTION_APPROVED` | 64x32 px (RGBA/Alpha, 4-bit) | 8 (4x2 grid, 16x16/frame) | Yes |
| `VS-TER-0003` | `ocean_surf_foam_64x48_8f.png` | `03_TERRAIN_AND_TILES/Water and Shorelines` | V9.0 | `PRODUCTION_APPROVED` | 512x48 px (RGBA/Alpha, 8-bit) | 8 (64x48/frame) | Yes |
| `VS-TER-0004` | `sand_01_fine_natural_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 4-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0005` | `sand_02_coarse_grain_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 4-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0006` | `sand_03_warm_golden_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 4-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0007` | `sand_04_ochre_amber_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 4-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0008` | `sand_05_wet_coastal_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 4-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0009` | `sand_06_wind_ripples_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 4-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0010` | `sand_07_accumulations_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 4-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0011` | `sand_08_stones_pebbles_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 8-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0012` | `sand_09_eroded_washed_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 4-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0013` | `sand_10_transitions_256x32.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x32 px (Indexed, 8-bit) | 8 tiles (8x1 strip, 32x32/tile) | Yes |
| `VS-TER-0014` | `v120_artisanal_sand_catalog.json` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | Text/Data (12,349 B) | N/A | Yes |
| `VS-TER-0015` | `v120_artisanal_sand_master_atlas_256x320.png` | `03_TERRAIN_AND_TILES/Sand` | V12.0 | `PRODUCTION_APPROVED` | 256x320 px (Indexed, 8-bit) | 80 tiles (8x10 grid, 32x32/tile) | Yes |
| `VS-PRP-0001` | `ancient_waymarker_stone.png` | `06_PROPS_AND_LANDMARKS/Structures` | V10.0 | `PRODUCTION_APPROVED` | 72x92 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0016` | `basalt_cliff_monolith.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V9.0 | `PRODUCTION_APPROVED` | 160x154 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0017` | `basalt_sea_stack.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V9.0 | `PRODUCTION_APPROVED` | 120x150 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0018` | `basalt_sea_stack_med.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V9.0 | `PRODUCTION_APPROVED` | 86x107 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0019` | `coastal_biolum_coral.png` | `03_TERRAIN_AND_TILES/Water and Shorelines` | V10.0 | `PRODUCTION_APPROVED` | 48x42 px (RGBA/Alpha, 4-bit) | 1 (static) | Yes |
| `VS-TER-0020` | `coastal_boulder_cluster.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V9.0 | `PRODUCTION_APPROVED` | 110x71 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0021` | `coastal_boulder_sm.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V9.0 | `PRODUCTION_APPROVED` | 74x48 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0002` | `coastal_canopy_fern_clump.png` | `04_FLORA/Plants` | V10.0 | `PRODUCTION_APPROVED` | 64x50 px (RGBA/Alpha, 4-bit) | 1 (static) | Yes |
| `VS-FLR-0003` | `coastal_driftwood_log.png` | `04_FLORA/Other Vegetation` | V9.0 | `PRODUCTION_APPROVED` | 136x69 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0004` | `coastal_salt_shrub.png` | `04_FLORA/Plants` | V9.0 | `PRODUCTION_APPROVED` | 94x70 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0005` | `coastal_salt_shrub_sm.png` | `04_FLORA/Plants` | V9.0 | `PRODUCTION_APPROVED` | 66x49 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0006` | `coastal_succulent.png` | `04_FLORA/Plants` | V9.0 | `PRODUCTION_APPROVED` | 54x56 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0007` | `coastal_succulent_sm.png` | `04_FLORA/Plants` | V9.0 | `PRODUCTION_APPROVED` | 36x38 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0022` | `ecotone_moss_boulder.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V10.0 | `PRODUCTION_APPROVED` | 84x62 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-PRP-0002` | `meridian_cargo_crate.png` | `06_PROPS_AND_LANDMARKS/Wreckage` | V9.0 | `PRODUCTION_APPROVED` | 71x60 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-PRP-0003` | `meridian_debris_cowling.png` | `06_PROPS_AND_LANDMARKS/Wreckage` | V9.0 | `PRODUCTION_APPROVED` | 120x74 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-PRP-0004` | `meridian_field_relay.png` | `06_PROPS_AND_LANDMARKS/Equipment` | V10.0 | `PRODUCTION_APPROVED` | 64x76 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-PRP-0005` | `meridian_interior_bay.png` | `06_PROPS_AND_LANDMARKS/Wreckage` | V9.0 | `PRODUCTION_APPROVED` | 230x119 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-PRP-0006` | `meridian_rescue_beacon.png` | `06_PROPS_AND_LANDMARKS/Equipment` | V9.0 | `PRODUCTION_APPROVED` | 43x58 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-PRP-0007` | `meridian_specimen_pod.png` | `06_PROPS_AND_LANDMARKS/Equipment` | V10.0 | `PRODUCTION_APPROVED` | 56x44 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-PRP-0008` | `meridian_wreck_hull.png` | `06_PROPS_AND_LANDMARKS/Wreckage` | V9.0 | `PRODUCTION_APPROVED` | 358x184 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `AST-005` | `prop_rimlands_flora_sheet.png` | `04_FLORA/Flowers` | M01 | `PRODUCTION_APPROVED` | 64x128 px (RGBA/Alpha, 8-bit) | 16 cells (4x4 grid, 16x32/cell) | Yes |
| `VS-PRP-0009` | `metallic_blight_crust.png` | `06_PROPS_AND_LANDMARKS/Environmental Props` | V11.0 | `PRODUCTION_APPROVED` | 36x24 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0008` | `mycelial_luminous_seam.png` | `04_FLORA/Fungi` | V11.0 | `PRODUCTION_APPROVED` | 32x28 px (RGBA/Alpha, 4-bit) | 1 (static) | Yes |
| `VS-PRP-0010` | `surveyor01_peg.png` | `06_PROPS_AND_LANDMARKS/Equipment` | V11.0 | `PRODUCTION_APPROVED` | 24x28 px (RGBA/Alpha, 4-bit) | 1 (static) | Yes |
| `AST-006` | `prop_drop_pod_landmark_sheet.png` | `06_PROPS_AND_LANDMARKS/Structures` | M01 | `PRODUCTION_APPROVED` | 96x64 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0001` | `canopy_dapple_tile_256x256.png` | `07_VISUAL_EFFECTS/Lighting` | V13.0 | `PRODUCTION_APPROVED` | 256x256 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0002` | `canopy_shade_blob_192x128.png` | `07_VISUAL_EFFECTS/Lighting` | V13.0 | `PRODUCTION_APPROVED` | 192x128 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0003` | `sun_ground_pool_192x112.png` | `07_VISUAL_EFFECTS/Lighting` | V13.0 | `PRODUCTION_APPROVED` | 192x112 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0004` | `sun_mote_sprites_16x8.png` | `07_VISUAL_EFFECTS/Particles` | V13.0 | `PRODUCTION_APPROVED` | 16x8 px (RGBA/Alpha, 8-bit) | 2 (2x1 sprites, 8x8/frame) | Yes |
| `VS-VFX-0005` | `sun_shaft_mid_144x256.png` | `07_VISUAL_EFFECTS/Lighting` | V13.0 | `PRODUCTION_APPROVED` | 144x256 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0006` | `sun_shaft_slender_112x224.png` | `07_VISUAL_EFFECTS/Lighting` | V13.0 | `PRODUCTION_APPROVED` | 112x224 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0007` | `sun_shaft_wide_192x288.png` | `07_VISUAL_EFFECTS/Lighting` | V13.0 | `PRODUCTION_APPROVED` | 192x288 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0008` | `v130_lighting_showcase_data.json` | `07_VISUAL_EFFECTS/Lighting` | V13.0 | `PRODUCTION_APPROVED` | Text/Data (33,893 B) | N/A | Yes |
| `VS-TER-0023` | `v130_showcase_floor_1152x720.png` | `03_TERRAIN_AND_TILES/Soil and Ground` | V13.0 | `PRODUCTION_APPROVED` | 1152x720 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0009` | `v130_showcase_lightmap_288x180.png` | `07_VISUAL_EFFECTS/Lighting` | V13.0 | `PRODUCTION_APPROVED` | 288x180 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0014` | `living_ecosystem_data.json` | `02_ENVIRONMENTS/Living Forest` | V8.0 | `PRODUCTION_APPROVED` | Text/Data (74,731 B) | N/A | Yes |
| `VS-VFX-0010` | `biolum_halo_64x64.png` | `07_VISUAL_EFFECTS/Lighting` | V8.0 | `PRODUCTION_APPROVED` | 64x64 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0009` | `bush_fg_huge.png` | `04_FLORA/Plants` | V8.0 | `PRODUCTION_APPROVED` | 204x146 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0010` | `bush_fg_small_flip.png` | `04_FLORA/Plants` | V8.0 | `PRODUCTION_APPROVED` | 162x116 px (RGBA/Alpha, 4-bit) | 1 (static) | Yes |
| `VS-FLR-0011` | `bush_mid.png` | `04_FLORA/Plants` | V8.0 | `PRODUCTION_APPROVED` | 126x92 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0012` | `bush_mid_dark.png` | `04_FLORA/Plants` | V8.0 | `PRODUCTION_APPROVED` | 132x96 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0024` | `clearing_chime_outcrop.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V8.0 | `PRODUCTION_APPROVED` | 126x88 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0013` | `crown_dome_a.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 316x186 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0014` | `crown_wide_b.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 324x184 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0015` | `crown_wide_b_flip.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 324x184 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0016` | `fallen_hollow_log.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 248x142 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0017` | `fern_cluster.png` | `04_FLORA/Plants` | V8.0 | `PRODUCTION_APPROVED` | 78x60 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0018` | `fern_cluster_flip.png` | `04_FLORA/Plants` | V8.0 | `PRODUCTION_APPROVED` | 78x60 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0019` | `fern_cluster_small.png` | `04_FLORA/Plants` | V8.0 | `PRODUCTION_APPROVED` | 60x48 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0020` | `fern_cluster_small_flip.png` | `04_FLORA/Plants` | V8.0 | `PRODUCTION_APPROVED` | 60x48 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0021` | `full_tree_broad_base.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 292x248 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0022` | `full_tree_redwood.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 214x296 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0023` | `full_tree_redwood_flip.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 214x296 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0024` | `full_tree_rock.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 268x234 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0025` | `full_tree_rock_flip.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 268x234 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FAU-0003` | `living_critters_12x12_4x3.png` | `05_FAUNA/Wildlife` | V8.0 | `PRODUCTION_APPROVED` | 48x36 px (RGBA/Alpha, 4-bit) | 12 (4x3 grid, 12x12/frame) | Yes |
| `VS-TER-0025` | `living_grass_tufts_24x24_6x8.png` | `03_TERRAIN_AND_TILES/Grass` | V8.0 | `PRODUCTION_APPROVED` | 144x192 px (RGBA/Alpha, 8-bit) | 48 (6x8 grid, 24x24/frame) | Yes |
| `VS-TER-0026` | `mossy_boulder_cluster.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V8.0 | `PRODUCTION_APPROVED` | 152x112 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0027` | `mossy_boulder_cluster_flip.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V8.0 | `PRODUCTION_APPROVED` | 152x112 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0028` | `mossy_boulder_small.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V8.0 | `PRODUCTION_APPROVED` | 98x74 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-TER-0029` | `mossy_boulder_small_flip.png` | `03_TERRAIN_AND_TILES/Rocks and Cliffs` | V8.0 | `PRODUCTION_APPROVED` | 98x74 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0026` | `root_arch.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 216x132 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0027` | `root_arch_flip.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 216x132 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-VFX-0011` | `sunbeams_1152x768.png` | `07_VISUAL_EFFECTS/Lighting` | V8.0 | `PRODUCTION_APPROVED` | 1152x768 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0028` | `titan_buttress.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 246x312 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0029` | `titan_gnarled.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 224x300 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0030` | `titan_gnarled_flip.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 224x300 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0031` | `titan_moss_pillar.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 232x308 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0032` | `titan_split_arch.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 256x306 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-FLR-0033` | `titan_straight.png` | `04_FLORA/Trees` | V8.0 | `PRODUCTION_APPROVED` | 214x304 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-ENV-0015` | `v80_living_floor_2304x1536.png` | `02_ENVIRONMENTS/Living Forest` | V8.0 | `PRODUCTION_APPROVED` | 2304x1536 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-PRP-0011` | `waystone_landmark.png` | `06_PROPS_AND_LANDMARKS/Structures` | V8.0 | `PRODUCTION_APPROVED` | 108x148 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `AST-004` | `prop_singing_reedwood_tree_sheet.png` | `04_FLORA/Trees` | M01 | `PRODUCTION_APPROVED` | 96x160 px (RGBA/Alpha, 8-bit) | 2 split-layer regions (trunk+canopy) | Yes |
| `AST-002` | `env_amber_coast_ground_tileset.png` | `03_TERRAIN_AND_TILES/Soil and Ground` | M01 | `PRODUCTION_APPROVED` | 192x128 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `AST-003` | `env_singing_canopy_ground_tileset.png` | `03_TERRAIN_AND_TILES/Soil and Ground` | M01 | `PRODUCTION_APPROVED` | 192x96 px (RGBA/Alpha, 8-bit) | 1 (static) | Yes |
| `VS-AUD-0001` | `default_bus_layout.tres` | `08_AUDIO/Effects` | V10.0 | `PRODUCTION_APPROVED` | Text/Data (1,155 B) | N/A | Yes |
| `VS-AUD-0002` | `coastal_surf_breeze.wav` | `08_AUDIO/Ambient` | V10.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 4.00s (88200 frames) | N/A | Yes |
| `VS-AUD-0003` | `living_forest_canopy.wav` | `08_AUDIO/Ambient` | V10.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 4.00s (88200 frames) | N/A | Yes |
| `VS-AUD-0004` | `waymarker_resonance.wav` | `08_AUDIO/Ambient` | V11.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 2.00s (44100 frames) | N/A | Yes |
| `VS-AUD-0005` | `acoustic_lens_chime.wav` | `08_AUDIO/Effects` | V10.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 0.45s (9922 frames) | N/A | Yes |
| `VS-AUD-0006` | `blight_static.wav` | `08_AUDIO/Effects` | V11.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 0.38s (8379 frames) | N/A | Yes |
| `VS-AUD-0007` | `glider_mimic_call.wav` | `08_AUDIO/Wildlife` | V11.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 0.56s (12348 frames) | N/A | Yes |
| `VS-AUD-0008` | `insight_discovery.wav` | `08_AUDIO/Effects` | V11.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 1.25s (27562 frames) | N/A | Yes |
| `VS-AUD-0009` | `sample_confirm.wav` | `08_AUDIO/Effects` | V11.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 0.42s (9261 frames) | N/A | Yes |
| `VS-AUD-0010` | `step_grass.wav` | `08_AUDIO/Effects` | V10.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 0.10s (2205 frames) | N/A | Yes |
| `VS-AUD-0011` | `step_metal.wav` | `08_AUDIO/Effects` | V11.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 0.13s (2866 frames) | N/A | Yes |
| `VS-AUD-0012` | `step_sand.wav` | `08_AUDIO/Effects` | V10.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 0.11s (2425 frames) | N/A | Yes |
| `VS-AUD-0013` | `step_water.wav` | `08_AUDIO/Effects` | V10.0 | `PRODUCTION_APPROVED` | 22050 Hz, 16-bit Mono, 0.16s (3528 frames) | N/A | Yes |
| `VS-VFX-0012` | `coastal_ocean.gdshader` | `07_VISUAL_EFFECTS/Shaders` | V9.0 | `PRODUCTION_APPROVED` | Text/Data (3,829 B) | N/A | Yes |
| `VS-VFX-0013` | `foliage_sway.gdshader` | `07_VISUAL_EFFECTS/Shaders` | V8.0 | `PRODUCTION_APPROVED` | Text/Data (985 B) | N/A | Yes |
| `VS-VFX-0014` | `magical_canopy_shade.gdshader` | `07_VISUAL_EFFECTS/Shaders` | V13.0 | `PRODUCTION_APPROVED` | Text/Data (1,807 B) | N/A | Yes |
| `VS-VFX-0015` | `magical_sun_glow_and_depth.gdshader` | `07_VISUAL_EFFECTS/Shaders` | V13.0 | `PRODUCTION_APPROVED` | Text/Data (2,878 B) | N/A | Yes |
| `VS-VFX-0016` | `magical_sun_shaft.gdshader` | `07_VISUAL_EFFECTS/Shaders` | V13.0 | `PRODUCTION_APPROVED` | Text/Data (970 B) | N/A | Yes |
| `VS-VFX-0017` | `mara_natural_occlusion.gdshader` | `07_VISUAL_EFFECTS/Shaders` | V8.0 | `PRODUCTION_APPROVED` | Text/Data (457 B) | N/A | Yes |
| `VS-VFX-0018` | `puddle_ripples.gdshader` | `07_VISUAL_EFFECTS/Shaders` | V8.0 | `PRODUCTION_APPROVED` | Text/Data (2,053 B) | N/A | Yes |
| `VS-UI-0002` | `prototype_hud.gd` | `09_UI_AND_INTERFACE/HUD` | V11.0 | `PRODUCTION_APPROVED` | Text/Data (11,234 B) | N/A | Yes |
| `VS-UI-0003` | `prototype_hud.tscn` | `09_UI_AND_INTERFACE/HUD` | V11.0 | `PRODUCTION_APPROVED` | Text/Data (7,048 B) | N/A | Yes |

---

## 4. Editable Source Files & Packaged Historical Archives

### 4.1 Production `.vpf.json` Project Sources (`10_EDITABLE_SOURCE_FILES/VPF Sources/`)
- **58 individual `.vpf.json` files** preserved verbatim (`AST-001`..`AST-007`: 7, `broken_shore/`: 28, `immersion/`: 3, `v120_artisanal_sand/`: 11, `v130_lighting/`: 9).
- Original Mara raw artwork archive (`A_highly_detailed_full-body_pixel_121240.zip`, 465 raw frames + `metadata.json`) archived in `10_EDITABLE_SOURCE_FILES/Original Artwork Sources/`.

### 4.2 Packaged Lossless Study & Generator ZIP Archives (for clean Drive storage)

| Archive Filename | Drive Destination Folder | Files Contained | Size (MB) | SHA-256 (prefix) |
| :--- | :--- | :---: | :---: | :--- |
| `creative_labs_exercises_archive.zip` | `12_ARCHIVE_AND_SUPERSEDED/Experimental Assets` | 5 | 0.02 | `d7185c8761194b50...` |
| `high_res_upgrade_and_training_studies_archive.zip` | `12_ARCHIVE_AND_SUPERSEDED/Experimental Assets` | 35 | 0.38 | `14a05367e2163ccd...` |
| `v4_extreme_artistic_study_archive.zip` | `12_ARCHIVE_AND_SUPERSEDED/Experimental Assets` | 44 | 2.07 | `4cf1b87fee076e95...` |
| `v5_soul_of_pixel_art_study_archive.zip` | `12_ARCHIVE_AND_SUPERSEDED/Experimental Assets` | 91 | 3.79 | `63de9916aaf086ae...` |
| `v73_open_world_playability_study_archive.zip` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | 87 | 19.16 | `481a709a6c202e3f...` |
| `v7_v71_v72_forest_studies_archive.zip` | `12_ARCHIVE_AND_SUPERSEDED/Experimental Assets` | 148 | 14.97 | `837084b496bc9c7a...` |
| `v80_living_world_study_archive.zip` | `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | 92 | 23.49 | `fdedeab5c6838b70...` |
| `verdant_signal_generator_sources_v14_1.zip` | `10_EDITABLE_SOURCE_FILES/Generator Sources` | 82 | 0.69 | `86530351e008d2e3...` |

---

## 5. Companion Library Documents

- `ASSET_LIBRARY_CATALOG.csv` — Complete searchable spreadsheet catalog (all 13+ required metadata fields + SHA-256 + duplicate lineage).
- `ASSET_LIBRARY_CATALOG.json` — Structured machine-readable JSON catalog for tooling and automated QA validation.
- `ASSET_LIBRARY_STRUCTURE.md` — Exact Google Drive & archival directory tree, scope rules, and non-asset exclusion ledger.
- `ASSET_LIBRARY_INTEGRITY_REPORT.md` — SHA-256 verification audit, duplicate file inventory, missing editable source findings, and dependency checks.
- `ASSET_NAMING_CONVENTIONS_AND_VERSION_HISTORY.md` — Studio naming rules, ID conventions, and milestone evolution ledger (Pre-M01 through V14.1).
- `GOOGLE_DRIVE_UPLOAD_MANIFEST.json` — Live Google Drive folder IDs, file IDs, and direct web links.
