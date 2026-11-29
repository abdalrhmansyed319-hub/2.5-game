# Preservation review

At review start: branch `arena/1d52d1b9-2-5-game`, HEAD `5110135bddfdd8d9f0a594511b1576bc8c484172`; 117 untracked files, no staged or tracked changes. Full path-by-path status was inspected. The older `baseline_untracked_files.txt` records the prior audit's initial inventory; two later reports and hash file explain the later total.

| Category | Count | Decision |
|---|---:|---|
| Raw hero art under `tools/verdant-pixel-forge/src/v161_living_spine/raw/` | 10 | Preserve required reproducible input artwork. |
| Editable `game/assets/_vpf_sources/v161_living_spine/` | 18 | Preserve source representations. |
| Builder and asset tests | 7 | Preserve reproducible generation and validation sources. |
| `game/assets/world/great_living_forest/` | 57 | Preserve 18 sprite PNGs, 19 floor PNGs, 19 chunk JSONs and manifest; generated but intended project assets. |
| Four V16.1 WAVs | 4 | Preserve generated project audio. |
| Documentation, audit records and offline review images | 21 | Preserve reports and three-pass evidence; images are explicitly offline, not runtime captures. |

Total reviewed: 117 files, 38,527,717 bytes. SHA-256 comparison found no identical files within the untracked set. Largest individual item was approximately 2.4 MiB; raw inputs and review plates are intentional and not temporary downloads. No unrelated or disposable untracked files were identified. The new review document itself is also part of the preservation record. All 18 sprite PNGs matched `baseline_sprite_sha256.txt`; no rebuild, cleanup or destructive Git operation was performed.
