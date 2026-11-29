# VERDANT SIGNAL — Master Asset Library Folder Structure

This document defines the exact folder architecture of **`VERDANT SIGNAL — MASTER ASSET LIBRARY`** in Google Drive and in the local lossless archival mirror. **Zero production assets inside `game/` were moved, renamed, converted, or altered.**

## 1. Complete 13-Folder Hierarchy (61 Total Folders Including Root)

```text
VERDANT SIGNAL — MASTER ASSET LIBRARY/
├── 00_MASTER_INDEX/   (Master Index, Catalogs & Contact Sheets)
├── 01_CHARACTERS/   (22 cataloged assets)
│   ├── Mara/   (4 cataloged assets)
│   ├── Character Animations/   (11 cataloged assets)
│   └── Character Variants/   (7 cataloged assets)
├── 02_ENVIRONMENTS/   (15 cataloged assets)
│   ├── Broken Shore/   (3 cataloged assets)
│   ├── Living Forest/   (2 cataloged assets)
│   ├── Basalt Steppe/   (1 cataloged assets) [Status README included]
│   └── Other Approved Regions/   (9 cataloged assets)
├── 03_TERRAIN_AND_TILES/   (31 cataloged assets)
│   ├── Sand/   (12 cataloged assets)
│   ├── Grass/   (2 cataloged assets)
│   ├── Soil and Ground/   (3 cataloged assets)
│   ├── Rocks and Cliffs/   (11 cataloged assets)
│   └── Water and Shorelines/   (3 cataloged assets)
├── 04_FLORA/   (35 cataloged assets)
│   ├── Trees/   (18 cataloged assets)
│   ├── Plants/   (14 cataloged assets)
│   ├── Flowers/   (1 cataloged assets)
│   ├── Fungi/   (1 cataloged assets)
│   └── Other Vegetation/   (1 cataloged assets)
├── 05_FAUNA/   (3 cataloged assets)
│   ├── Creatures/   (1 cataloged assets)
│   ├── Wildlife/   (1 cataloged assets)
│   └── Animation Sheets/   (1 cataloged assets)
├── 06_PROPS_AND_LANDMARKS/   (12 cataloged assets)
│   ├── Structures/   (3 cataloged assets)
│   ├── Equipment/   (4 cataloged assets)
│   ├── Wreckage/   (4 cataloged assets)
│   └── Environmental Props/   (1 cataloged assets)
├── 07_VISUAL_EFFECTS/   (19 cataloged assets)
│   ├── Particles/   (2 cataloged assets)
│   ├── Lighting/   (10 cataloged assets)
│   ├── Weather/   (0 cataloged assets) [Status README included]
│   └── Shaders/   (7 cataloged assets)
├── 08_AUDIO/   (13 cataloged assets)
│   ├── Ambient/   (3 cataloged assets)
│   ├── Wildlife/   (1 cataloged assets)
│   ├── Weather/   (0 cataloged assets) [Status README included]
│   ├── Effects/   (9 cataloged assets)
│   └── Music/   (0 cataloged assets) [Status README included]
├── 09_UI_AND_INTERFACE/   (3 cataloged assets)
│   ├── HUD/   (2 cataloged assets)
│   ├── Icons/   (1 cataloged assets)
│   ├── Menus/   (0 cataloged assets) [Status README included]
│   └── Interface Elements/   (0 cataloged assets) [Status README included]
├── 10_EDITABLE_SOURCE_FILES/   (615 cataloged assets)
│   ├── VPF Sources/   (58 cataloged assets)
│   ├── Original Artwork Sources/   (472 cataloged assets)
│   ├── Generator Sources/   (82 cataloged assets)
│   └── Other Editable Sources/   (3 cataloged assets)
├── 11_REFERENCE_AND_PRESENTATION/   (44 cataloged assets)
│   ├── Approved Reference Images/   (5 cataloged assets)
│   ├── Asset Sheets/   (5 cataloged assets)
│   ├── Before and After/   (15 cataloged assets)
│   └── QA Composites/   (19 cataloged assets)
├── 12_ARCHIVE_AND_SUPERSEDED/   (520 cataloged assets)
│   ├── Previous Versions/   (189 cataloged assets)
│   ├── Deprecated Assets/   (7 cataloged assets)
│   ├── Experimental Assets/   (324 cataloged assets)
│   └── Rejected Candidates/   (0 cataloged assets) [Status README included]
```

## 2. Asset Scope vs. Excluded Non-Asset Repository Files

Of **1,692** total workspace files scanned (excluding `.git/`, `node_modules/`, `dist/`, `.godot/`, `__pycache__/`):
- **1,332 files** were identified and archived as VERDANT SIGNAL creative, audio, shader, UI, reference, editable-source, study, or generator assets.
- **360 files** were intentionally excluded as non-asset engine scripts, Markdown design documents, Vitest test suites, Godot `.tscn` level scenes, web-app editor UI code, or project configuration files:

| Repository Directory | Excluded Non-Asset File Count | Reason for Exclusion |
| :--- | :---: | :--- |
| `creative-labs` | 13 | Exercise README Markdown and GDScript sandbox scripts. |
| `docs` | 158 | Design docs, specifications, errata, and milestone Markdown reports (not media/artwork assets). |
| `game` | 87 | Core GDScript gameplay logic, Godot scene definitions, smoke tests, and project config. |
| `labs` | 48 | Non-asset project scaffolding / configuration. |
| `root` | 3 | Repository README, `.gitignore`, project guidelines. |
| `tools` | 51 | Vitest test suites, Verdant Pixel Forge web editor React UI scaffolding, diagnostics scripts, package configs. |

## 3. Repository Integration Policy

- **Production Paths Unchanged:** All 121 active `res://` asset references in `game/` remain at their exact canonical paths.
- **No Git Bloat:** Only lightweight catalogs (`CSV`, `JSON`, `MD`), preview contact sheets (`docs/asset-library/previews/*.png`), the Drive manifest, and builder/validation scripts are tracked in Git. Full duplicated binary copies and master ZIP archives remain in Google Drive and local archival staging outside Git.

## 4. Verified Google Drive Folder Links & Live Upload Status

- **Google Drive Root Folder:** [`VERDANT SIGNAL — MASTER ASSET LIBRARY`](https://drive.google.com/drive/folders/1FOnPJDncmSGT0NJLEJqpdi-Wb68pgvRQ)
- **Folders Created:** **64 / 64** (1 root + 13 top-level folders + 48 subfolders, including `00_MASTER_INDEX/Preview Contact Sheets`; 0 errors)
- **Files Uploaded & MD5-Verified:** **38** files (all 6 Master Index docs/catalogs, all 10 category visual preview contact sheets, and 22 Reference/QA/Before-and-After assets)
- **Files Staged & Pending Upload (Rate-Limited by Merge Connector):** **60** compact payloads (21 individual full-res hero assets + 32 lossless CRC-verified subfolder ZIPs + 7 status notes — covering 100% of remaining 1,310 assets; see `GOOGLE_DRIVE_UPLOAD_MANIFEST.json` for exact queue)
- **Complete Local Master ZIP Archive:** `/tmp/VERDANT_SIGNAL_MASTER_ASSET_LIBRARY_COMPLETE_v1.zip` (1,355 files, 127.78 MB, CRC-verified, SHA-256 `b43ec0821c47da8e90e0fb8c1fb2a4b5f61fc0707b4c93e02723813118a339b5`)

| Library Folder Path | Google Drive Folder ID | Direct Google Drive Link |
| :--- | :--- | :--- |
| VERDANT SIGNAL — MASTER ASSET LIBRARY (ROOT) | `1FOnPJDncmSGT0NJLEJqpdi-Wb68pgvRQ` | [Open Folder](https://drive.google.com/drive/folders/1FOnPJDncmSGT0NJLEJqpdi-Wb68pgvRQ) |
| `00_MASTER_INDEX` | `1nXQLh0itYlfhiOGbYdWu1a-T45mTJa7w` | [Open Folder](https://drive.google.com/drive/folders/1nXQLh0itYlfhiOGbYdWu1a-T45mTJa7w) |
| `00_MASTER_INDEX/Preview Contact Sheets` | `175VTh25k4WQX7ovpC_txLdk3Yghk5p0f` | [Open Folder](https://drive.google.com/drive/folders/175VTh25k4WQX7ovpC_txLdk3Yghk5p0f) |
| `01_CHARACTERS` | `1QPP5FOaCpq3gzCbia-U0Ic3TtsfPxKIX` | [Open Folder](https://drive.google.com/drive/folders/1QPP5FOaCpq3gzCbia-U0Ic3TtsfPxKIX) |
| `01_CHARACTERS/Mara` | `1l3x5AbnLztmVnH9nhCiV3QuxrZdGU2vS` | [Open Folder](https://drive.google.com/drive/folders/1l3x5AbnLztmVnH9nhCiV3QuxrZdGU2vS) |
| `01_CHARACTERS/Character Animations` | `19xEB5cFEhUO-O_e3hlByV_hepwR01AU5` | [Open Folder](https://drive.google.com/drive/folders/19xEB5cFEhUO-O_e3hlByV_hepwR01AU5) |
| `01_CHARACTERS/Character Variants` | `1swjuDmZEZk6Zh8PBEtXG4rFAE4As8TYO` | [Open Folder](https://drive.google.com/drive/folders/1swjuDmZEZk6Zh8PBEtXG4rFAE4As8TYO) |
| `02_ENVIRONMENTS` | `19cbmrEai_6I0CbaCfhVA4BikC13QJD88` | [Open Folder](https://drive.google.com/drive/folders/19cbmrEai_6I0CbaCfhVA4BikC13QJD88) |
| `02_ENVIRONMENTS/Broken Shore` | `1Q9zgIssHa2BYcRpunfPQF7GmMQWy3Ksp` | [Open Folder](https://drive.google.com/drive/folders/1Q9zgIssHa2BYcRpunfPQF7GmMQWy3Ksp) |
| `02_ENVIRONMENTS/Living Forest` | `10G8MmfUhpDR-LuprzvVZQkWLiZcBWx5e` | [Open Folder](https://drive.google.com/drive/folders/10G8MmfUhpDR-LuprzvVZQkWLiZcBWx5e) |
| `02_ENVIRONMENTS/Basalt Steppe` | `1oNd5DBmKaygEqJOxjhGioJtXYFo6tu4D` | [Open Folder](https://drive.google.com/drive/folders/1oNd5DBmKaygEqJOxjhGioJtXYFo6tu4D) |
| `02_ENVIRONMENTS/Other Approved Regions` | `1_KD90fT9h4QaGbAO27SkgYOTE-2gwd1W` | [Open Folder](https://drive.google.com/drive/folders/1_KD90fT9h4QaGbAO27SkgYOTE-2gwd1W) |
| `03_TERRAIN_AND_TILES` | `1z2KeTv_ePR2iafnm_f7zS0aiGYSvl0L6` | [Open Folder](https://drive.google.com/drive/folders/1z2KeTv_ePR2iafnm_f7zS0aiGYSvl0L6) |
| `03_TERRAIN_AND_TILES/Sand` | `1-ECQxFrBb0LVJTvMTurSqZBc6nFj-QDU` | [Open Folder](https://drive.google.com/drive/folders/1-ECQxFrBb0LVJTvMTurSqZBc6nFj-QDU) |
| `03_TERRAIN_AND_TILES/Grass` | `1RU5deXZFEVctbt3AsCeuS7onpe14zHQ3` | [Open Folder](https://drive.google.com/drive/folders/1RU5deXZFEVctbt3AsCeuS7onpe14zHQ3) |
| `03_TERRAIN_AND_TILES/Soil and Ground` | `1luhl2F0ZDz32iS1ve0_NH7NHIttq4xET` | [Open Folder](https://drive.google.com/drive/folders/1luhl2F0ZDz32iS1ve0_NH7NHIttq4xET) |
| `03_TERRAIN_AND_TILES/Rocks and Cliffs` | `1sTJ0fkVo4YQl7Anc_U5WJ_NbhahP5ioE` | [Open Folder](https://drive.google.com/drive/folders/1sTJ0fkVo4YQl7Anc_U5WJ_NbhahP5ioE) |
| `03_TERRAIN_AND_TILES/Water and Shorelines` | `1xfHhUmGdu-wQfaMK6TV9arrudfZEFJkr` | [Open Folder](https://drive.google.com/drive/folders/1xfHhUmGdu-wQfaMK6TV9arrudfZEFJkr) |
| `04_FLORA` | `1b5cfEEZ1VyHXWoHLDKhVswvnQaNR9OWI` | [Open Folder](https://drive.google.com/drive/folders/1b5cfEEZ1VyHXWoHLDKhVswvnQaNR9OWI) |
| `04_FLORA/Trees` | `1RMsgRmG3b_bPR21P852lIpslug0GGRm9` | [Open Folder](https://drive.google.com/drive/folders/1RMsgRmG3b_bPR21P852lIpslug0GGRm9) |
| `04_FLORA/Plants` | `1vjX4cy8Iq2mii1lkbSrOeGS4txMH4tOC` | [Open Folder](https://drive.google.com/drive/folders/1vjX4cy8Iq2mii1lkbSrOeGS4txMH4tOC) |
| `04_FLORA/Flowers` | `1JuVL5DA2B6947_kGMhw03CdjmRG9haFG` | [Open Folder](https://drive.google.com/drive/folders/1JuVL5DA2B6947_kGMhw03CdjmRG9haFG) |
| `04_FLORA/Fungi` | `1nmcc1mRG48vWv4oeEArqpqih-waGWFw0` | [Open Folder](https://drive.google.com/drive/folders/1nmcc1mRG48vWv4oeEArqpqih-waGWFw0) |
| `04_FLORA/Other Vegetation` | `1NUjwKd2f8sm8mPrxlQ9Q_JTOy91Lb57n` | [Open Folder](https://drive.google.com/drive/folders/1NUjwKd2f8sm8mPrxlQ9Q_JTOy91Lb57n) |
| `05_FAUNA` | `1rQNn9T2WoOu2DpH5QTreL_PWdD9vrftq` | [Open Folder](https://drive.google.com/drive/folders/1rQNn9T2WoOu2DpH5QTreL_PWdD9vrftq) |
| `05_FAUNA/Creatures` | `15Z3xb-XV76oW2RoRP0LaUBvN1dWHIBuu` | [Open Folder](https://drive.google.com/drive/folders/15Z3xb-XV76oW2RoRP0LaUBvN1dWHIBuu) |
| `05_FAUNA/Wildlife` | `10vJx-nY45ZLEM0xJyNpSuMQA5wzAZjSB` | [Open Folder](https://drive.google.com/drive/folders/10vJx-nY45ZLEM0xJyNpSuMQA5wzAZjSB) |
| `05_FAUNA/Animation Sheets` | `1HL2tYxOiIkUXEMCRQif8oMLdvVumRXvy` | [Open Folder](https://drive.google.com/drive/folders/1HL2tYxOiIkUXEMCRQif8oMLdvVumRXvy) |
| `06_PROPS_AND_LANDMARKS` | `14I7iAlHSiayRSJmMuqIW0SvAh8qlU-eE` | [Open Folder](https://drive.google.com/drive/folders/14I7iAlHSiayRSJmMuqIW0SvAh8qlU-eE) |
| `06_PROPS_AND_LANDMARKS/Structures` | `19GV3r1slsQjpQIHXsnMG7og_H1Zd79BK` | [Open Folder](https://drive.google.com/drive/folders/19GV3r1slsQjpQIHXsnMG7og_H1Zd79BK) |
| `06_PROPS_AND_LANDMARKS/Equipment` | `1vKBggdSJmgWjWzEyuQju1SK0KNJAdRLv` | [Open Folder](https://drive.google.com/drive/folders/1vKBggdSJmgWjWzEyuQju1SK0KNJAdRLv) |
| `06_PROPS_AND_LANDMARKS/Wreckage` | `1Fyy78nlLXcn1QKlkJdUX1lE9oO7Nx48c` | [Open Folder](https://drive.google.com/drive/folders/1Fyy78nlLXcn1QKlkJdUX1lE9oO7Nx48c) |
| `06_PROPS_AND_LANDMARKS/Environmental Props` | `1qOo4dGmqDlMyP3rE70rvbNY-LbgaSYly` | [Open Folder](https://drive.google.com/drive/folders/1qOo4dGmqDlMyP3rE70rvbNY-LbgaSYly) |
| `07_VISUAL_EFFECTS` | `1T6-tUQdSDJ15qXrDwNSDwM7--BaHJ64P` | [Open Folder](https://drive.google.com/drive/folders/1T6-tUQdSDJ15qXrDwNSDwM7--BaHJ64P) |
| `07_VISUAL_EFFECTS/Particles` | `1utbCowwBu_CQiKUYHlt0V2yJNGeB7uT1` | [Open Folder](https://drive.google.com/drive/folders/1utbCowwBu_CQiKUYHlt0V2yJNGeB7uT1) |
| `07_VISUAL_EFFECTS/Lighting` | `1D1QpzWS2T72JY5zpA9tQc0yiAd1nWEXR` | [Open Folder](https://drive.google.com/drive/folders/1D1QpzWS2T72JY5zpA9tQc0yiAd1nWEXR) |
| `07_VISUAL_EFFECTS/Weather` | `1aOKOe-h5zWynyVfuDdENQNgdvpMLhG5F` | [Open Folder](https://drive.google.com/drive/folders/1aOKOe-h5zWynyVfuDdENQNgdvpMLhG5F) |
| `07_VISUAL_EFFECTS/Shaders` | `1eU7hzI50qzRvio05K2_0kK_d6LvY6QHi` | [Open Folder](https://drive.google.com/drive/folders/1eU7hzI50qzRvio05K2_0kK_d6LvY6QHi) |
| `08_AUDIO` | `16xzpJbdf-aVdMa7xv5NLFLbHF8w8DE6p` | [Open Folder](https://drive.google.com/drive/folders/16xzpJbdf-aVdMa7xv5NLFLbHF8w8DE6p) |
| `08_AUDIO/Ambient` | `1ey1TIoz3xf3oNDamtn-0JWC-5GRlOyNN` | [Open Folder](https://drive.google.com/drive/folders/1ey1TIoz3xf3oNDamtn-0JWC-5GRlOyNN) |
| `08_AUDIO/Wildlife` | `1XC8rztFV_WjDfeKScUMjZqvlBzVTEpOI` | [Open Folder](https://drive.google.com/drive/folders/1XC8rztFV_WjDfeKScUMjZqvlBzVTEpOI) |
| `08_AUDIO/Weather` | `1TKYrGQdxtxJM5rFF_BazH001YHPNSQT6` | [Open Folder](https://drive.google.com/drive/folders/1TKYrGQdxtxJM5rFF_BazH001YHPNSQT6) |
| `08_AUDIO/Effects` | `1w3ZP9OrZE9m3O1zgdYD5FMfJ_ZkNI06i` | [Open Folder](https://drive.google.com/drive/folders/1w3ZP9OrZE9m3O1zgdYD5FMfJ_ZkNI06i) |
| `08_AUDIO/Music` | `1DukHQheTINV-zMmoQ_bE8eYnm5Lk-x3U` | [Open Folder](https://drive.google.com/drive/folders/1DukHQheTINV-zMmoQ_bE8eYnm5Lk-x3U) |
| `09_UI_AND_INTERFACE` | `1DdlztPGzDafDiNPULb_VzM0VRH6AzlSb` | [Open Folder](https://drive.google.com/drive/folders/1DdlztPGzDafDiNPULb_VzM0VRH6AzlSb) |
| `09_UI_AND_INTERFACE/HUD` | `12LvBRvmIe8QmSvegpMsnbfTZMa8zVSkZ` | [Open Folder](https://drive.google.com/drive/folders/12LvBRvmIe8QmSvegpMsnbfTZMa8zVSkZ) |
| `09_UI_AND_INTERFACE/Icons` | `1JHQR9ml473MQqj4r15Iv9PxkyapPSy_x` | [Open Folder](https://drive.google.com/drive/folders/1JHQR9ml473MQqj4r15Iv9PxkyapPSy_x) |
| `09_UI_AND_INTERFACE/Menus` | `13O7YW3sdUgIzHoJbpvsVE6SfLIsiL1bu` | [Open Folder](https://drive.google.com/drive/folders/13O7YW3sdUgIzHoJbpvsVE6SfLIsiL1bu) |
| `09_UI_AND_INTERFACE/Interface Elements` | `173ZfZm5-tLiZeUFczOjaLM0wqJpxWhPt` | [Open Folder](https://drive.google.com/drive/folders/173ZfZm5-tLiZeUFczOjaLM0wqJpxWhPt) |
| `10_EDITABLE_SOURCE_FILES` | `1FctL61gu7UjUsoXdEkaotHcfPvYV7rz8` | [Open Folder](https://drive.google.com/drive/folders/1FctL61gu7UjUsoXdEkaotHcfPvYV7rz8) |
| `10_EDITABLE_SOURCE_FILES/VPF Sources` | `1a9ogaFqwdCqsxsaoevmINIHjXsz8Y3dV` | [Open Folder](https://drive.google.com/drive/folders/1a9ogaFqwdCqsxsaoevmINIHjXsz8Y3dV) |
| `10_EDITABLE_SOURCE_FILES/Original Artwork Sources` | `17Z0OU1iVJFyDPq-dBhoSqb6W_mK-UMF_` | [Open Folder](https://drive.google.com/drive/folders/17Z0OU1iVJFyDPq-dBhoSqb6W_mK-UMF_) |
| `10_EDITABLE_SOURCE_FILES/Generator Sources` | `1ZgopZ9LGD4KRYlgKTn1hXjPB6o4WEA1I` | [Open Folder](https://drive.google.com/drive/folders/1ZgopZ9LGD4KRYlgKTn1hXjPB6o4WEA1I) |
| `10_EDITABLE_SOURCE_FILES/Other Editable Sources` | `1kMMGZ-BAUUeHShlegLoNw0CX3XDkIYph` | [Open Folder](https://drive.google.com/drive/folders/1kMMGZ-BAUUeHShlegLoNw0CX3XDkIYph) |
| `11_REFERENCE_AND_PRESENTATION` | `1U9TQaoaL-ABOD6RpYtAkIr5HmPKJDiIb` | [Open Folder](https://drive.google.com/drive/folders/1U9TQaoaL-ABOD6RpYtAkIr5HmPKJDiIb) |
| `11_REFERENCE_AND_PRESENTATION/Approved Reference Images` | `1CUB4m71YZT-hUejZ1pnbxnmY8o-XXbB3` | [Open Folder](https://drive.google.com/drive/folders/1CUB4m71YZT-hUejZ1pnbxnmY8o-XXbB3) |
| `11_REFERENCE_AND_PRESENTATION/Asset Sheets` | `1Nx0L37-Md1KvhZPZTJ3jIUqMKVTYYe1M` | [Open Folder](https://drive.google.com/drive/folders/1Nx0L37-Md1KvhZPZTJ3jIUqMKVTYYe1M) |
| `11_REFERENCE_AND_PRESENTATION/Before and After` | `1uM_rYt6veSM6To5QCIYoYoAaG5GVTzNy` | [Open Folder](https://drive.google.com/drive/folders/1uM_rYt6veSM6To5QCIYoYoAaG5GVTzNy) |
| `11_REFERENCE_AND_PRESENTATION/QA Composites` | `12Yxx1nraMUITlwo9gSG5uMrixTKfLdmB` | [Open Folder](https://drive.google.com/drive/folders/12Yxx1nraMUITlwo9gSG5uMrixTKfLdmB) |
| `12_ARCHIVE_AND_SUPERSEDED` | `1Kyl6iAVDhnCOWaAzWZ0QPAGfMxErkSE9` | [Open Folder](https://drive.google.com/drive/folders/1Kyl6iAVDhnCOWaAzWZ0QPAGfMxErkSE9) |
| `12_ARCHIVE_AND_SUPERSEDED/Previous Versions` | `1npLcYG4tmk96TQ12VECn_mJ8S50u3u3E` | [Open Folder](https://drive.google.com/drive/folders/1npLcYG4tmk96TQ12VECn_mJ8S50u3u3E) |
| `12_ARCHIVE_AND_SUPERSEDED/Deprecated Assets` | `1DjzH16wLxb-hKcPgT4uVo48woJcgSQ2C` | [Open Folder](https://drive.google.com/drive/folders/1DjzH16wLxb-hKcPgT4uVo48woJcgSQ2C) |
| `12_ARCHIVE_AND_SUPERSEDED/Experimental Assets` | `1MiCfqjcVxCCc82mXTk0qkXLxYAz3exxN` | [Open Folder](https://drive.google.com/drive/folders/1MiCfqjcVxCCc82mXTk0qkXLxYAz3exxN) |
| `12_ARCHIVE_AND_SUPERSEDED/Rejected Candidates` | `1bgllamD26vdcdHOrtoT1J4dT4wGl9RCW` | [Open Folder](https://drive.google.com/drive/folders/1bgllamD26vdcdHOrtoT1J4dT4wGl9RCW) |
