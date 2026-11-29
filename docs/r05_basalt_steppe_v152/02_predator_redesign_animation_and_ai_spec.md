# VERDANT SIGNAL V15.2 — Korrax Basalt-Stalker Redesign, Animation Atlas & Predator AI Specification

## 1. Visual Redesign: Eliminating the Earth-Lion Prototype
The V15.0 prototype `r05_horn_beast_matriarch` was rejected for reading like a passive Earth lion/goat with only a 4-frame idle loop. V15.2 replaces it completely with an authentic native Oura-IV alien apex predator: the **Korrax Basalt-Stalker (`r05_apex_predator`)**.

### Locked Alien Anatomical Identity
- **Skull-Fused Obsidian War Horns:** Thick, S-curved, serrated obsidian-basalt cranial horns erupt seamlessly from the heavy supraorbital ridge of a pale volcanic bone skull — never floating or ornamental.
- **Articulated Split-Fanged Jaw & Bioluminescent Threat Cues:** Deep-set glowing molten-amber eyes under the bony brow, separate articulated lower fanged jaw, and dual crimson-orange acoustic throat resonance sacs that flare brightly during `ALERT`, `ROAR_WARNING`, and `ATTACK_WINDUP`.
- **Hexagonal Basalt Shoulder Mantle:** A towering arched shoulder carapace (`~60 px` tall vs Mara's `52 px` figure) plated in interlocking cool slate hexagonal osteoderms with etched `#1E0C1C` mineral seams, golden-ochre upper-left bevel rims, and bristling dorsal spines.
- **Heavyweight Articulated Limbs & Counterbalancing Tail:** Two-segment IK-solved digitigrade limbs with armored basalt forelimb vambraces, 3 curved obsidian talons planted solidly on `feetY = 88`, and an 8-segment plated whip-tail tipped with a curved slate bone-blade.

---

## 2. Complete 12-State Frame-by-Frame Animation Atlas
- **Asset Path:** `res://assets/world/basalt_steppe/sprites/r05_apex_predator_128x96_6x12.png` (`768 × 1152` px, single GL Compatibility texture bind, `~3.5 MB` VRAM)
- **Editable Source:** `res://assets/_vpf_sources/v152_basalt_steppe/r05_apex_predator_128x96_6x12.vpf.json`
- **Total Active Frames:** **63** sculpted frames across **12** distinct motion rows (ground contact anchored at `y = 88` inside every `128×96` cell to prevent foot sliding or volume loss):

| Row | State | Frames | FPS | Loop | Key Anatomical Motion |
| :-: | --- | :-: | :-: | :-: | --- |
| `0` | `idle` | 6 | 5.5 | Yes | Deep armored chest breathing swell, wary skull bob, slow bladed tail curl |
| `1` | `walk` | 6 | 7.5 | Yes | Heavy 4-beat predatory stride with alternating grounded talon plants |
| `2` | `stalk` | 6 | 6.5 | Yes | Low compressed spine (`+10 px` drop), skull thrust forward, flat counterbalancing tail |
| `3` | `charge` | 6 | 12.5 | Yes | Explosive bounding gallop, lowered battering horn-crown, kicked basalt dust |
| `4` | `alert` | 4 | 9.0 | No | Sudden taut chest lift & head snap, bristled dorsal spines, poised forepaw |
| `5` | `roar` | 6 | 9.0 | No | Towering reared warning display, gaping bone jaws, pulsing crimson-amber throat sacs |
| `6` | `attack_windup` | 4 | 8.5 | No | Unmistakable coiled-back haunch crouch, crackling amber horn veins, high cocked claw |
| `7` | `attack_strike` | 5 | 13.5 | No | Explosive forward lunge extension, snapping jaws & triple-claw crimson-gold slash arc |
| `8` | `attack_recovery` | 4 | 7.5 | No | Heavy braking skid on planted claws, kicking basalt dust, open punish/escape window |
| `9` | `hit_stagger` | 4 | 10.0 | No | Violent cranial recoil backward, bright kinetic rim glint, stumbling forepaws |
| `10` | `retreat` | 6 | 8.5 | Yes | Cautious defensive backing disengagement keeping horned brow facing player |
| `11` | `death` | 6 | 7.0 | No | Sequential heavy collapse: buckling limbs → carapace slam → skull limp → eye dims |

---

## 3. State-Based Predator AI (`BasaltApexPredator`)
Three Korrax Basalt-Stalkers guard distinct ecological territories across R05 (never camping Mara's Waystone Ridge entry cairn):
1. **`stalker_l08_warden`** — `L08` Whispering Monoliths amphitheater (`home world (3315, 122)`, `r = 310 px`)
2. **`stalker_scar_prowler`** — Southern approach plain below The Resonance Scar (`home world (3588, 352)`, `r = 295 px`)
3. **`stalker_high_ridge`** — Western Waystone Harmonic Ridge toward the R06 Overlook (`home world (2750, -25)`, `r = 290 px`)

### Complete 15-State Transition Graph
`IDLE` ⇄ `PATROL` → `SUSPICIOUS` (heard footstep / Snap-Burr / `[R]` Pebble Lure) → `ALERT` → `ROAR_WARNING` → `STALK` → `CHASE` → `ATTACK_WINDUP` (`0.48 s` fair telegraph + glowing ground lunge cone) → `ATTACK_STRIKE` (`0.38 s` lunge) → `ATTACK_RECOVERY` (`0.62 s` fair escape/counter window) → `CHASE` / `SEARCHING` (investigates last-known position for `3.8 s`) → `RETURN_TO_TERRITORY`.
- Interrupt states: `STAGGERED` (on `[F]` Sonic Deterrent hit) → `RETREAT` (when wounded to 1 poise) → `DEAD` (neutralized at 0 poise).

### Perception & Obstacle Occlusion
- **Vision Cone + Line-of-Sight Raycast:** Wide forward cone (`210–225 px`), shortened rear proximity sense (`44%`). Crouching (`[C]`) cuts visual detection range by `46%`. Every vision check fires a live `PhysicsRayQueryParameters2D` ray against Layer 1 (`world_solid`), so hiding behind monoliths, pillars, and boulders genuinely breaks line of sight.
- **Acoustic Perception:** Sprinting (`Shift`) radiates `175 px`, walking `84 px`, crouching is silent. Thrown **Basalt Pebble Lures (`[R]`)** emit a `245 px` high-priority distraction stimulus pulling patrolling/stalking predators toward the landing point.

### Meaningful Player Tactical Choices (Using Existing Production Inputs)
1. **Sneak & Hide (`[C]`):** Quiet movement + halved detection radius + rock cover occlusion.
2. **Distract (`[R]` — `use_tool_secondary`):** Toss a basalt pebble `138 px` ahead to pull a predator out of a bottleneck and slip past.
3. **Evade & Escape (`[Shift]`):** Sprint perpendicular to the telegraphed `ATTACK_WINDUP` cone or break line-of-sight beyond territory bounds.
4. **Acoustic Counter / Neutralize (`[F]` — `use_tool_primary`):** Fire Mara's xenobiology field transceiver at harmonic overload (`122 px` radius, `2.0 s` cooldown) — staggers predators, deals double poise disruption during `ATTACK_WINDUP`/`ATTACK_RECOVERY`, drives wounded predators into `RETREAT`, and neutralizes after sustained overload.
5. **Suit Integrity Safety Loop:** Mara absorbs `3` predator hits with knockback, brief i-frames, and calm out-of-combat regeneration; depletion triggers an emergency Suit Stabilizer fallback to Waystone Ridge Entry Cairn with restored integrity (zero soft-locks).

---

## 4. Preserved Small Fauna: Rift-Hound Predator Avoidance (`BasaltRiftHound`)
All three approved **Rift-Hound Scouts (`fa_12`)** retain their exact approved `r05_rift_hound_anim_56x38_4x1.png` art and foraging role while adding four clean behavioral states:
- **`FORAGE`:** Calm hopping & scavenging when predators are distant (`> 190 px`).
- **`WARY_WATCH`:** Pauses cleanly, faces an approaching predator (`142..195 px` + extra radius when predator is roaring/charging), and shows a crisp amber sentinel pip — acting as a natural living early-warning cue for Mara!
- **`FLEE_PREDATOR`:** Decisively sprints directly away (`112 px/s`) with boundary steering whenever a predator enters danger range (`<= 142 px` or `<= 184 px` during threat states) — never freezing inside attack range and never jittering erratically.
- **`YIELD_TO_MARA`:** Steps politely aside if Mara sprints too close, while remaining calm for crouched observation and `[Q]`/`[E]` field scanning.
