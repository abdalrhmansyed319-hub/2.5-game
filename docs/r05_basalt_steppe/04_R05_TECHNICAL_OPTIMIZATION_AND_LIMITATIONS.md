# VERDANT SIGNAL V15.0 — R05 Basalt Steppe: Technical Optimization, Continuity Proof & Honest Limitations

## 1. Target Hardware & Engine Configuration (`project.godot`)

| Setting | Value | Rationale for Intel HD Graphics 3000 (`1366×768`) |
| --- | --- | --- |
| **Engine Target** | Godot `4.7.2` | Matches production Verdant Signal engine baseline |
| **Rendering Method** | `gl_compatibility` (OpenGL 3.1 / ES3 fallback) | Required for legacy Sandy Bridge Intel HD Graphics 3000 GPUs |
| **Native Pixel Viewport** | `640 × 360` | Exact `2×` integer scale to `1280 × 720` window (clean crisp fit inside `1366 × 768` display with zero subpixel shimmer) |
| **Stretch / Filter** | `mode="viewport"`, `aspect="keep"`, `scale_mode="integer"`, `default_texture_filter=0` | Nearest-neighbor handcrafted pixel sharpness; zero bilinear blur |
| **MSAA / HDR 2D / Mipmaps** | `msaa_2d=0`, `hdr_2d=false`, mipmaps OFF | Eliminates framebuffer memory overhead and bandwidth stalls on HD 3000 |

---

## 2. Overdraw, Shader, VRAM & Particle Budgets

- **Zero `hint_screen_texture` / Zero `BackBufferCopy` / Zero `PointLight2D` Shadow Maps / Zero Full-Screen Blur:** Entire lighting pipeline uses V13-compatible tinting (`CanvasModulate`), grounded polygon shadows, tiny `16×16` local additive glows on Sun-Drop Bulbs & Waystone seams, and at most **one** single-fetch travelling cloud-shadow quad (`r05_cloud_shadow.gdshader`, 1 texture sample per pixel).
- **Total Uncompressed Texture VRAM:** `~15.1 MB` across all 22 R05 sprites + 3 unmodified Mara sheets (`2048×1280` terrain floor = `10.0 MB` single draw call; no 4K atlases).
- **Particle Cap:** `CPUParticles2D` strictly capped at **`14`** katabatic wind motes on **Medium** and **`5`** on **Low** (zero GPU compute shaders).
- **Stepped CPU Animation Throttle:** Wind-Grain Grass tufts (`290` total across the full `2048×1280` map, ~35–55 visible in a `640×360` camera viewport at once) update sprite frames on a stepped timer (`8 Hz` Medium / `4 Hz` Low) instead of per-frame vertex shaders, preserving CPU headroom on dual-core Sandy Bridge laptops.

---

## 3. Quality Presets (`F3` Live Toggle) & Safe Fallback Strategy

| Feature | **Medium (Balanced Default)** | **Low (HD 3000 Conservative)** | **Automatic Zero-Shader Fallback (`--no-shaders`)** |
| --- | --- | --- | --- |
| **Golden Directional Sunlight (`CanvasModulate`)** | Crisp warm lift `(1.03, 1.00, 0.94)` | Crisp neutral-warm `(1.01, 0.99, 0.95)` | Crisp neutral-warm `(1.01, 0.99, 0.95)` |
| **Travelling Cloud Shadow Shader Quad** | Enabled (`1` texture fetch, `opacity=0.22`) | **Disabled** (`0` fragment shader cost) | **Disabled** (`0` custom shaders loaded) |
| **Katabatic Wind Motes (`CPUParticles2D`)** | `14` particles | `5` particles | `5` particles |
| **Local Sun-Drop / Waystone Micro-Glows** | Enabled (`16×16` additive sprites) | Disabled | Disabled |
| **Wind-Grain Grass Animation Cadence** | `8 Hz` stepped | `4 Hz` stepped | `4 Hz` stepped |

- **Automatic Guard:** `R05LightingAndAtmosphere._detect_hardware_fallback()` inspects CLI flags (`--no-shaders` / `--fallback`) and legacy software renderer strings (`GDI Generic` / `Microsoft Basic Render`) to automatically drop to zero-shader `LOW` mode without crashing.
- **Visual Comparison Plate:** `game/studies/v150_r05_basalt_steppe/captures/06_r05_low_vs_medium_lighting_comparison_1284x360.png` (offline engine-equivalent render comparing Low left vs Medium right).

---

## 4. R05 Entrance vs. Existing Production Rimlands NE Boundary Comparison

- **Visual Comparison Plate:** `game/studies/v150_r05_basalt_steppe/captures/05_r05_vs_rimlands_ne_exit_comparison_1284x360.png`
  - **Left Panel (`640×360`):** Real production `v80_living_floor_2304x1536.png` cropped at the canonical NE Rimlands margin showing `L03 Waystone Spiral (1694, 466)`, unmodified V8.0 Singing Reedwoods, and Mara standing at canonical `WORLD_MAX_X = 1974.0`, `y = 466` facing East.
  - **Right Panel (`640×360`):** R05 Basalt Steppe Zone 1 Waystone Ridge Ecotone (`Mara` at `(208, 936)` facing East), feathering the exact emerald forest floor into dry silver-ochre Wind-Grain Grass, flanked on the far-west edge by unmodified V8.0 Singing Reedwoods, and immediately revealing the turquoise-inlaid Waystone Cairn, stepped basalt stair ramp, crimson Snap-Burr Thistle, and golden open steppe beyond.
- **Production Isolation Confirmed:** Zero edits were made to `game/project.godot`, `game/world/rimlands_prototype.*`, `game/world/living_forest/*`, `game/characters/player/*`, `game/assets/characters/player/mara_original/*`, or `game/systems/magical_world_lighting.gd`.

---

## 5. Honest Known Limitations & Next Verification Step

1. **Godot 4.7.2 Runtime Not Available in This Linux Sandbox:**
   - `godot`, `godot4`, `xvfb-run`, and hardware OpenGL drivers are NOT installed in this Linux container.
   - Therefore, **ALL images currently inside `game/studies/v150_r05_basalt_steppe/captures/` (`00..07`) are offline engine-equivalent pixel-exact renders** composited directly from the real exported PNG sprites, Mara sheets, layout JSON, and lighting math — **they are NOT live Godot 4.7.2 runtime screenshots**.
   - **No live Windows execution, Intel HD Graphics 3000 compatibility test, or measured live FPS is claimed.**
   - **How to Verify Live on Windows (Intel HD 3000 / Godot 4.7.2):**
     1. Run `game\studies\v150_r05_basalt_steppe\run_r05_windows.bat` to play interactively (`WASD`, `1..9,0`, `Q`, `E`, `F3`, `F4`, `F5`).
     2. Run `game\studies\v150_r05_basalt_steppe\run_r05_windows.bat --capture-proofs` to generate genuine live Godot 4.7.2 screenshots into `game\studies\v150_r05_basalt_steppe\captures\live_godot\`.
     3. Run `game\studies\v150_r05_basalt_steppe\run_r05_windows.bat --low` (or `--low --no-shaders`) to benchmark conservative Intel HD 3000 performance.
2. **Standalone Prototype Only (Not Yet Merged Into Production Rimlands):**
   - Per scope rules, R05 is completely isolated in `game/studies/v150_r05_basalt_steppe/` and will NOT be linked into production `game/world/rimlands_prototype.tscn` until explicit user review and approval.
3. **`R06 Resonant Quartz Peaks` Is Distant Horizon Only:**
   - The northern Piezo-Stair Overlook (`Zone 10`) is an intentional geographical boundary overlooking unbuilt `R06`; no R06 terrain or R03/V16 content exists in this build.
4. **Scoped Wildlife Behavior:**
   - Horn-Beast Matriarch & Juvenile calm grazing/harmonic lens reply and Rift-Hound cautious rim patrols are peaceful observational encounters (zero combat/survival mechanics or mandatory suit gates).
5. **10-Image Per-Turn Generation Limit:**
   - Ten hero sprites were cluster-baked from standalone generated chroma plates; smaller R05 sprites (`waystone_cairn`, `rift_hound`, `tracks_and_bones`, `wind_grain_grass`, VFX strips) were authored natively at `1×` pixel scale in TypeScript and polished across 3 visual passes.
