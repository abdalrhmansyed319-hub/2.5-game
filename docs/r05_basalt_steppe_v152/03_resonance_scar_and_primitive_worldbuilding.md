# VERDANT SIGNAL V15.2 — Primitive Worldbuilding & The Resonance Scar

## 1. Complete Removal of the Rejected Surveyor-01 Piezo-Extraction Drill Pylon
During V15.0 review, the **Surveyor-01 Piezo-Extraction Drill Pylon (`r05_srv01_piezo_drill`)** was rejected as inappropriate advanced industrial/sci-fi machinery that broke the raw, ancient planetary feeling of `R05 Basalt Steppe`.

### Active Production Removal Audit (Verified by Automated Vitest Suite)
The rejected drill pylon has been **completely excised** from every active production surface of R05:
- **Sprites (`game/assets/world/basalt_steppe/sprites/`):** Neither `r05_srv01_piezo_drill.png` nor `r05_srv01_piezo_drill_anim_80x104_4x1.png` exists in production.
- **Editable VPF Sources (`game/assets/_vpf_sources/v152_basalt_steppe/`):** Zero drill `.vpf.json` files exist.
- **Audio (`game/audio/`):** Zero mechanical drill hum WAVs exist in production; replaced with `r05_resonance_scar_hum.wav`, a purely natural crystalline geological chord.
- **Scene, Layout & Inventory (`r05_production_layout.json`, `r05_production_asset_inventory.json`, `verdant_basalt_steppe.gd`):** Zero references to `piezo_drill` or `srv01_piezo`; surrounding Zone 8 boulders, cairns, and thistles were updated cleanly to reference natural fractured basalt scree.
- **Field Codex (`r05_production_layout.json` → `FieldCodex`):** The old drill entry is replaced completely with **`r05_resonance_scar`** (*The Resonance Scar*).
- **Canon Separation Preserved:** The pre-existing, subtle Surveyor-01 narrative traces elsewhere in the Rimlands (e.g., the weathered titanium survey peg on `R01 Broken Shore`) remain untouched without forcing industrial towers or machines into R05.
- **Historical Prototype Reference:** The older standalone V15.0 prototype remains archived under `game/studies/v150_r05_basalt_steppe/` behind `game/studies/.gdignore`, strictly unreachable by production scenes.

---

## 2. Replacement Natural Planetary Monument: **The Resonance Scar**
Occupying Zone 8 (`local (1692, 626)`, `world (3572, 156)`) on the eastern basalt terrace, **The Resonance Scar** anchors the eastern horizon with unmistakable, ancient primitive geology — zero metal, zero wires, zero towers, zero flags:

- **Geological Silhouette (`164 × 156` px):** Two towering, leaning hexagonal basalt organ-pipe rock spires split apart down the center by an ancient tectonic fracture.
- **Natural Mineral & Acoustic Signature:** Deep inside the cleft, weathered stone gives way to exposed turquoise-cyan and warm copper-gold piezoelectric crystal veins (`r05_resonance_scar_anim_164x156_4x1.png`, 4-frame subtle mineral shimmer). Wind-carved narrow vertical slots along the basalt columns channel katabatic air into a low, resonant earth chord (`r05_resonance_scar_hum.wav`).
- **Ecological & Gameplay Composition:**
  - Sheltered warm hollows around the scree base nurture golden **Sun-Drop Bulbs (`fl_04`)** and hardy crimson **Snap-Burr Thistles (`fl_13`)**.
  - A hand-stacked primitive **Waystone Cairn** stands silently to the northwest, framing the sightline between `L08 Whispering Monoliths` and The Resonance Scar.
  - **`stalker_scar_prowler`** patrols the lower basalt plain directly south of Ramp 2C, making the approach to scan and sample The Resonance Scar a tense stealth/lure encounter!
