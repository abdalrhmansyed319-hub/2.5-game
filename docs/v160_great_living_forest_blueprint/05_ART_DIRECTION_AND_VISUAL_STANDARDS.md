# DELIVERABLE 10 — ARTISTIC DIRECTION & VISUAL REFERENCE STANDARDS

> **Visual Quality Benchmark (Verified by Direct Inspection of Production Assets):**
> The artistic standard of The Great Living Forest is locked to the best handcrafted pixel art already in `game/assets/world/living_forest/sprites/` — specifically **`titan_buttress.png`**, **`root_arch.png`**, and **`waystone_landmark.png`** — while deliberately eliminating the geometric weaknesses exposed in **`v80_living_floor_2304x1536.png`** (rigid straight-line dirt trail polygons and ruler-straight perimeter tree rows).

---

## 10.1 Core Pixel-Art Craft Rules (Non-Negotiable Quality Standards)

1. **Strict Scale & Perspective Consistency (`640×360` Native, 3/4 Oblique Top-Down):**
   - **Anchor Reference:** Unmodified `88×88` Dr. Mara Lin (`~52 px` standing silhouette).
   - Standard woodland trees stand `210–296 px` tall (`4×–5.5×` Mara); **Colossal Elder-Grove Titans (`S05`)** use modular root-fin bases + soaring vertical trunk columns (`320–450 px` wide footprint!) so Mara literally walks *between* roots and *through* living chambers.
   - Fauna silhouette hierarchy is immediately readable at `1×` native resolution (`12–24 px` moths/darters → `32–40 px` runners/newts → `72–88 px` grazers/bulls → `96–112 px` Lurker/Dusk-Stalker → `128×96` Thorn-Back Alpha!).
2. **Intentional Pixel Clusters & Material Separation (Zero Noise / Zero Pillow Shading):**
   - **Bark (`Singing Reedwood`):** Warm cinnamon-russet sculpted vertical ridges (`#8F4A24 → #5E2C18 → #2A120D`) topped with thick pillowed emerald-chartreuse moss caps (`#A4E846 → #4FA836`) and selective cyan bioluminescent root drips (`#58E8E4`) inside dark hollows — matching `titan_buttress.png` directly!
   - **Stone (`Basalt / Limestone / Quartz`):** Cool blue-slate faceted planes (`#6B8596 → #3F5566 → #1E2B38`) with crisp upper-left sunlit rim bevels and mossy crevice lines — matching `waystone_landmark.png` directly!
   - **Water (`Reed-Chime River / Marsh / Pools`):** Clear layered depth separation: warm pebble/silt bed showing through shallow turquoise edge (`#58C6C8`) → rich deep jade-cerulean core (`#1E667A`) → crisp animated white-cyan waterfall foam ribbons (`#D8FAFF`) and specular wind glints.
   - **Foliage & Ground:** Never fill every pixel with noisy high-frequency speckles! Keep walkable ground calm, mid-low contrast, and softly clustered so foreground silhouettes, collectible flora, Mara, and lurking wildlife **pop effortlessly at a glance**.
3. **Organic Terrain & Path Grammar (Banishing V8.0's Geometric Dirt Loop!):**
   - **Zero straight-line dirt roads or ruler-aligned perimeter trees.**
   - Trails use gentle S-curves with feathered moss/pebble/leaf-litter edges, stepping-stone crossings at streams, exposed root ribs cutting naturally across paths, and staggered irregular tree/rock clusters framing natural sightlines.
   - Perimeter cliffs, deep river gorges, fallen colossal trunks, and dense briar walls form believable natural boundaries instead of flat rows of identical trees.

---

## 10.2 Subregion Palette, Silhouette & Lighting Identity Matrix

Every subregion must be **instantly recognizable in a 1-second unlabelled screenshot** through controlled color palette shifts, unique silhouettes, and tailored V13 lighting profiles:

| Subregion | Primary Ground Ramp | Accent / Biolum | Shadow Tint (V13 Mul) | Warm / Glow Lift (V13 Add) | Signature Visual Silhouette |
| --- | --- | --- | --- | --- | --- |
| **S01 Hollow Flute Sanctuary** *(Preserved)* | Rich Emerald Moss (`#4B7A4A → #2D5239`) | Warm Honey Gold (`#F2C66D`) + Cyan Waystone (`#54E8E0`) | Cool Jade-Indigo (`#466982`) | Golden Sun Shafts (`#F2C66D`) | Cinnamon buttress Reedwoods + curved root archways |
| **S02 Chime Meadows** | Sunlit Golden-Jade Turf (`#7FA858 → #557C44`) | Sun-Drop Amber (`#FFB838`) & Cream Blossoms | Warm Teal-Green (`#587A72`) | Bright Sunlit Gold (`#FFE088`) | Wide open meadows, leaning fluted trunks, grazing Grazer herds |
| **S03 Drowned Root Marsh** | Wet Tea-Peat & Verdigris Silt (`#3E5E52 → #263E3C`) | Bog-Lantern Emerald (`#6CF2B2`) + Blight Ash-Grey (`#7A828A`) | Deep Mist Teal (`#2A4A4C`) | Soft Lantern Mint (`#8CE8A8`) | Stilt-roots emerging from mirror water, floating root bridges, creeping mist |
| **S04 Reed-Chime Gorge** | Wet Slate Pebbles & Mossy Rock (`#4C6B6E → #2D4750`) | Sparkling Aqua Foam (`#A8F5FF`) + Mist-Berry Coral-Gold | Cool Spray Cerulean (`#3A6680`) | Crisp Sunlit Mist (`#BCEEF5`) | Multi-tier waterfalls, foam pools, fallen hollow log bridges |
| **S05 Colossal Elder-Grove** | Deep Russet Needle-Loam & Moss (`#385A42 → #213830`) | Amber Bracket Fungi (`#F09C38`) + Faint Cyan Root Sap | Cathedral Indigo-Jade (`#2E4A60`) | Narrow Laser-Gold Shafts (`#F5CC72`) | Massive `350+ px` multi-fin giant tree bases & hollow heartwood portals |
| **S06 Twilight Spore-Shadow** | Damp Violet-Moss Loam (`#3D3B56 → #26253A`) | Electric Cyan (`#4CE8E0`) + Violet-Gold Spore Glow (`#D892FF`) | Perpetual Plum-Indigo (`#2B2348`) | Glowing Under-Canopy Cyan (`#6DE0D6`) | Towering `Vesper Umbrella-Trees`, hanging gill-veils, glowing mushroom rings |
| **S07 High Root-Terraces** | Crisp Alpine Moss & Pale Quartz Rock (`#648468 → #4A5E62`) | Bright Sky Sunlight (`#FFF0C2`) + Quartz Glint (`#D4F0F8`) | Cool Mountain Slate (`#526E84`) | Clear Alpine Gold (`#F7DBA0`) | Stepped cliff terraces, sweeping aerial Canopy Sky-Bridges, distant peaks |
| **S08 Thorn-Briar Hunting** | Dark Basalt Scree & Dry Ochre Turf (`#5C5248 → #3B3232`) | Crimson-Russet Briars (`#B84434`) + Quartz Hum (`#7CE8E4`) | Charcoal-Slate (`#3C4252`) | Low Slanting Amber (`#E89852`) | Jagged briar-choked ravines, splintered trunks, glowing ground quartz scars |
| **S09 Root-Catacombs** | Wet Obsidian-Indigo Karst (`#2A3448 → #161C2B`) | Pulsing Choir Turquoise (`#5CF5E6`) + Velvet Indigo Moss | Pitch Cavern (`#0F1829`) | Travelling Root-Nerve Cyan (`#58F0E2`) | Cathedral dark arches stitched with pulsing glowing neural roots |

---

## 10.3 Mandatory Visual Reference & 3-Pass Art QC Process (Before Any Phase Ships!)
Learning directly from V12–V15.2's proven art pipeline:
1. **Master Style Sheet Gate (Before Bulk Production):** Forge a single `1×` reference diorama for each new subregion combining `88×88` Mara, existing `titan_buttress.png`, new terrain Wang tiles, new hero landmark, and new local fauna — verify palette harmony, silhouette contrast, and readable ground value before generating full chunk sets!
2. **Pass A → Pass B → Pass C Mandatory Inspection:** Every hero asset (fauna atlases, waterfalls, Colossal Elder trunks, Vesper Umbrella-Trees, Blight Weir) undergoes 3 documented visual inspection passes (`Pass A` silhouette & anatomy → `Pass B` pixel cluster polish, material separation, animation grounding → `Pass C` in-context native `640×360` world composition check).
3. **Zero Magenta Chroma Residue (`#FF00FF`) & Zero Cross-Cell Atlas Bleed:** Every exported PNG sprite sheet passes automated Vitest pixel-hygiene assertions (matching V12 & V15.2 standards).
4. **Editable `.vpf.json` Source Preservation:** Every newly forged sprite/tileset/atlas saves its editable source under `game/assets/_vpf_sources/v160_great_living_forest/` so future artists or tools can refine any asset non-destructively.
