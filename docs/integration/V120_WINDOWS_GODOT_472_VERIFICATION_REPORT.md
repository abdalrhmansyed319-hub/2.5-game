# VERDANT SIGNAL V12.0 — Windows Godot 4.7.2 Live Verification Report

**Branch:** `arena/1d52d1b9-2-5-game` (PR #1 open — do NOT merge into `main`; V13 NOT authorized until this report is completed & signed off)  
**Target Runtime:** Godot Engine `v4.7.2.stable.official` (Windows x64)  
**Live Runtime Status:** **PENDING EXECUTION ON WINDOWS** (Static sandbox verification passed; zero Godot runtime errors are **NOT** claimed until every section below is executed in Godot 4.7.2 on Windows.)

---

## Pre-Execution Metadata (Fill In On Windows Machine)

| Field | Value |
|---|---|
| Date / Time (UTC) | `_YYYY-MM-DD HH:MM UTC_` |
| Tester | `_Name_` |
| Git Commit Checked Out | `_git rev-parse --short HEAD_` |
| Godot Version String (`--version`) | `_e.g. 4.7.2.stable.official..._` |
| Renderer Active (`Forward+` / `GL Compatibility`) | `_Record active renderer_` |
| OS / GPU Driver | `_Windows 10/11 + GPU Driver_` |

---

## Clear Separation: Sandbox Static Status vs. Windows Live Status

| Check Category | Sandbox Static / Offline Result | Windows Godot 4.7.2 Live Result |
|---|---|---|
| GDScript strict typing, `UNSAFE_CAST`, cross-script member audit (`23` `.gd`) | **PASSED** (`0` issues) | **PENDING** |
| Scene `.tscn` `load_steps` & `res://` reference integrity (`11` `.tscn`) | **PASSED** (`0` issues) | **PENDING** |
| TypeScript `tsc --noEmit` + Vitest (`48/48`) + `vite build` | **PASSED** | N/A (tooling) |
| Native `1×` Artisanal Sand Atlas & Large Panorama PNG Inspection | **PASSED** (Cycle 5 polish) | **PENDING** (in-engine viewport check) |
| 7 Vegetation Fixes Static Asset / JSON / Script Verification | **PASSED** (`0` bleed, `0` overlaps) | **PENDING** (live runtime motion check) |
| Active-Direction Lock Logic & Event-Sequence Mirror | **PASSED** (Vitest + `smoke_runner.gd`) | **PENDING** (live Godot physics + keyboard) |

---

## Section 1 — Actual Godot 4.7.2 Startup & Import Output

### Commands to Run (PowerShell from Repo Root)
```powershell
# 1. Fresh headless import + script parse check (captures all parser/compiler/import errors & warnings)
Godot_v4.7.2-stable_win64_console.exe --headless --path game --import --quit 2>&1 | Tee-Object -FilePath v120_win_import.log

# 2. Launch main scene briefly via console executable to inspect runtime startup logs
Godot_v4.7.2-stable_win64_console.exe --path game 2>&1 | Tee-Object -FilePath v120_win_startup.log
```

### Recorded Startup Results
- **Import Exit Code:** `_pending_`
- **Startup Errors Count:** `_pending_`
- **Startup Warnings Count:** `_pending_`
- **Exact Errors / Warnings Observed (paste verbatim or write `NONE`):**
```text
[PENDING WINDOWS GODOT 4.7.2 EXECUTION]
```

---

## Section 2 — Headless Smoke Runner (`res://tests/smoke_runner.tscn`) Results

### Command to Run
```powershell
Godot_v4.7.2-stable_win64_console.exe --headless --path game res://tests/smoke_runner.tscn 2>&1 | Tee-Object -FilePath v120_win_smoke.log
```

### Verification Checklist
| Smoke Check | Expected | Actual (PASS / FAIL) | Notes / Exact Output |
|---|---|---|---|
| `AssetPaths.verify_v120_artisanal_sand_assets()` (`14` paths) | All 14 present & valid | `_PENDING_` | |
| `_verify_four_direction_movement()` — 4 single directions | PASS | `_PENDING_` | |
| `_verify_four_direction_movement()` — all 8 Active-Direction Lock perpendicular press/hold/release pairs | PASS | `_PENDING_` | |
| `_verify_four_direction_movement()` — pending-key early release (active undisturbed) | PASS | `_PENDING_` | |
| `_verify_four_direction_movement()` — opposite cancels (`UP+DOWN`, `LEFT+RIGHT`) + 3-key/4-key promotion | PASS | `_PENDING_` | |
| `_verify_four_direction_movement()` — all 16 directional masks + animation-row lockstep (`get_animation_facing_row()`) | PASS | `_PENDING_` | |
| `_verify_four_direction_movement()` — post-slide cardinal velocity clamping (`clamp_velocity_to_cardinal`) & 180° turnaround | PASS | `_PENDING_` | |
| `sand_showcase_preview.tscn` instantiation & texture load | PASS | `_PENDING_` | |
| Unified world (`rimlands_prototype.tscn` — Broken Shore + Living Forest) boot & transition checks | PASS | `_PENDING_` | |
| Overall Smoke Runner Exit Code | `0` (`0` errors, `0` warnings) | `_PENDING_` | |

**Verbatim Smoke Runner Tail / Errors:**
```text
[PENDING WINDOWS GODOT 4.7.2 EXECUTION]
```

---

## Section 3 — Artisanal Sand Showcase (`sand_showcase_preview.tscn`) & World Terrain Visual Check

### Command to Run
```powershell
Godot_v4.7.2-stable_win64_console.exe --path game res://world/broken_shore/sand_showcase_preview.tscn 2>&1 | Tee-Object -FilePath v120_win_sand_showcase.log
```

### Inspection Checklist (At Native Pixel Scale & In-Game Camera Zoom)
| Visual Criterion | Status (PASS / FAIL) | Observations |
|---|---|---|
| All 10 sand categories render crisply (`NEAREST` pixel filtering, zero blur/magenta) | `_PENDING_` | |
| Seamless tiling across multi-tile flats (`sand_01_fine_natural`, `sand_03_warm_golden`, `sand_04_ochre_amber`) — no 32px beat, waffle grid, or diagonal ribs | `_PENDING_` | |
| Wind ripples (`sand_06`) & coastal drift swells (`sand_07`) blend organically with zero boxy edges | `_PENDING_` | |
| Broken Shore full world walk (Zones A–E): natural curved ochre headland, soft ripple fade-outs, seamless northern ecotone (`y=1344..1536`) | `_PENDING_` | |
| `coastal_ocean.gdshader` properly differentiates wet slate sand vs. animated ocean/tidepool water (no sand shimmering as ocean) | `_PENDING_` | |
| Console errors/warnings while showcase & Broken Shore run | `_PENDING_` | |

---

## Section 4 — Live Interactive Keyboard Movement Sequence Tests (Active-Direction Lock)

Run `Godot_v4.7.2-stable_win64_console.exe --path game` and manually execute each physical keyboard sequence on Mara inside Broken Shore and Living Forest:

| # | Physical Key Sequence | Expected Live Behavior (Movement + Animation) | Actual Result (PASS / FAIL) | Notes |
|---:|---|---|---|---|
| 1 | Press & hold `UP` (`W`/`↑`) | Moves strictly UP (`vx = 0, vy < 0`), plays UP walk/run row (`row 1`) | `_PENDING_` | |
| 2 | While holding `UP`, press & hold `RIGHT` (`D`/`→`) | **UP retains control**: continues moving UP & playing UP animation; zero diagonal drift | `_PENDING_` | |
| 3 | Release `UP` while still holding `RIGHT` | Immediately switches to moving RIGHT (`vx > 0, vy = 0`) & playing RIGHT animation (`row 2`) | `_PENDING_` | |
| 4 | Hold `UP`, press `LEFT`, release `UP` | Holds UP while both held -> switches cleanly to LEFT (`row 3`) on UP release | `_PENDING_` | |
| 5 | Hold `DOWN`, press `RIGHT` (and `LEFT`), release `DOWN` | Holds DOWN (`row 0`) while both held -> switches cleanly to `RIGHT` / `LEFT` on release | `_PENDING_` | |
| 6 | Hold `LEFT`, press `UP` (and `DOWN`), release `LEFT` | Holds LEFT (`row 3`) while both held -> switches cleanly to `UP` / `DOWN` on release | `_PENDING_` | |
| 7 | Hold `RIGHT`, press `UP` (and `DOWN`), release `RIGHT` | Holds RIGHT (`row 2`) while both held -> switches cleanly to `UP` / `DOWN` on release | `_PENDING_` | |
| 8 | Hold `UP`, tap & release `RIGHT` before releasing `UP` | UP movement and UP animation never flicker or interrupt | `_PENDING_` | |
| 9 | Hold `UP` + `DOWN` together (and `LEFT` + `RIGHT` together) | Immediate full stop (`velocity == (0,0)`), zero jitter, last facing preserved in idle | `_PENDING_` | |
| 10 | Hold `UP` -> hold `RIGHT` -> press `DOWN` (cancels UP) | Cleanly transitions to RIGHT movement & RIGHT animation without diagonal frame | `_PENDING_` | |
| 11 | Hold `UP` + `DOWN` + `LEFT` + `RIGHT` simultaneously | Immediate full stop, zero diagonal movement | `_PENDING_` | |
| 12 | Walk/run directly into diagonal rock/wreck/tree collision polygons | Slides or stops cleanly with **ZERO diagonal velocity** & facing/animation aligned | `_PENDING_` | |
| 13 | Rapid 180° reversal (`RIGHT` -> `LEFT`, `UP` -> `DOWN`) | Instant direction reversal with zero backward-sliding mismatch against facing animation | `_PENDING_` | |

---

## Section 5 — Live Vegetation Behavior Verification (All 7 Fixes)

Walk continuously across **The Broken Shore** (west basalt -> waking sand -> Meridian wreck -> eastern tidepools -> northern ecotone) and **Living Forest** (southern trail -> glades -> dense canopy):

| Vegetation Fix | Verification Test In-Game | Actual Result (PASS / FAIL) | Notes |
|---|---|---|---|
| 1. Physics interpolation streaking (`PHYSICS_INTERPOLATION_MODE_OFF`) | Fast run + camera pan across dense coastal & forest tufts — zero stretched/streaking grass frames | `_PENDING_` | |
| 2. Stable pool slot ownership & `roundf()` snapping | Slow and fast panning near camera edges — zero Y-sort popping or 1px shimmer | `_PENDING_` | |
| 3. Frustum pool headroom (`320` Broken Shore / `192` Living Forest) | Densest ecotone & forest glade views — zero vanishing tufts | `_PENDING_` | |
| 4. Wind & footstep lean mapping | Stand still (wind sway) and walk through tufts (parting + smooth upright recovery) | `_PENDING_` | |
| 5. Fauna / critter frame-0 positioning | Scene start & biome transition — zero `(0,0)` corner streak or flicker | `_PENDING_` | |
| 6. Zero cross-cell tuft atlas bleed (`96` cells) | Close visual inspection of grass tufts in motion — zero stray horizontal neighbor pixels | `_PENDING_` | |
| 7. Zero solid-collider / dry-tidepool tuft overlaps | Inspect around rocks, wreck hull, tree trunks, and all 5 tidepools (30 aquatic kelp intact, zero dry grass floating in water or inside rocks) | `_PENDING_` | |

---

## Section 6 — Remaining Runtime Warnings / Errors & Final V12.0 Sign-Off

### Consolidated Remaining Issues Found in Godot 4.7.2 (List Every Warning/Error or Write `NONE`)
```text
[PENDING WINDOWS GODOT 4.7.2 EXECUTION]
```

### Final Gate Decision
- [ ] **Section 1:** Zero Godot 4.7.2 startup/import errors & warnings
- [ ] **Section 2:** Headless Smoke Runner exits `0` with all checks passing
- [ ] **Section 3:** Artisanal Sand Showcase & Broken Shore floor visually approved at native scale
- [ ] **Section 4:** All 13 Active-Direction Lock keyboard & collision-slide tests passed
- [ ] **Section 5:** All 7 vegetation behaviors confirmed glitch-free in both biomes
- [ ] **V12.0 Live Runtime Sign-Off:** `_PENDING_` *(Only authorize V13 or merge PR #1 after all boxes above are checked with actual Windows Godot 4.7.2 results.)*
