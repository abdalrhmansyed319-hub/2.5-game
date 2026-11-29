# V16.1 narrative compatibility audit

## Decision and scope

The user's approved working direction supersedes incompatible assumptions in earlier material: the protagonist is a married father with children, knows the mission's true purpose from the outset, and believes its sacrifice is necessary. The mission, potential endings and trust-building direction are as described by the user; a detailed story bible and civilization designs are not yet approved. This audit does not add canon or migrate existing content.

## A — narrative-neutral work, safe to continue

| Element | Current status | Qualification |
|---|---|---|
| 19 floor chunks, terrain, river, ford, waterfall, vegetation and natural landmarks | Offline assets and placement data only | Maintain art; the architecture-looking basin and standing stones need future cultural interpretation review, not removal. |
| Streaming, rendering, shared materials, water physics, navigation and collision | Planned, not integrated | May proceed without story exposition; test preservation of S01, R01 and R05. |
| Lighting, natural ambient audio and ecological animation | Assets/design prepared, runtime integration pending | Avoid attributing phenomena to any civilization or hidden mission. |
| Player movement, camera and existing assets | Existing production systems, unchanged | Visual/player identity is not a statement of new protagonist canon; asset replacement requires a separately approved migration. |
| World-space positions and warps | Provisional asset data | Gameplay/debug tools only; do not treat names or placement as finalized narrative geography. |

## B — defer, preserve and review

- **Existing protagonist identity:** `game/autoload/game_state.gd` defines `Dr. Mara Lin`; `game/ui/prototype_hud.tscn`, `game/ui/prototype_hud.gd`, and `game/world/rimlands_prototype.gd` display or mention Mara. The current art and movement controller must not be replaced silently. Whether that identity is compatible with the new father protagonist is **unresolved**, not automatically resolved by a rename.
- **Rescue framing:** `game/systems/field_codex.gd` contains `rescue_beacon_shore` and `meridian_nav_console` links; `game/world/broken_shore/verdant_broken_shore.gd` and its scene retain the beacon and visual effects. Their existence alone is not necessarily incompatible, but any rescue objective or implied mission framing requires review. Preserve them.
- **Knowledge and mission assumptions:** `surveyor01_peg` says the briefing promised an untouched first landing; `FieldCodex.get_working_hypothesis()` and the four insights frame an older investigation. These may imply an outdated view of the mission or of the protagonist's knowledge. Do not present them as confirmed new canon, change, or remove them without a migration plan. Preserve all 27 core entries and four insights.
- **V16.1 regional entries:** all six proposed entries in `tools/verdant-pixel-forge/src/v161_living_spine/v161WorldDef.ts` and the generated manifest remain **unregistered**. Although primarily ecological, claims including an organic barometer, species safety, natural origin, centuries-old timber, and links to old `waystone_spiral` and `sw_blight_trace` may constrain future canon. Defer activation and claims until reviewed; do not delete them.
- **Blueprint and prior story plans:** `docs/v160_great_living_forest_blueprint/` is a historical design record, not authorization to implement future story, subterranean lore, settlements, objectives, civilizations, or V16.2+. Environmental landmarks can remain physical locations without assigning their cultural origin.
- **Dialogue, story-specific audio, quests and mission network:** no new implementation authorized. Existing narrative audio and text remain as-is pending explicit migration. The four V16.1 generated sounds are environmental/interaction audio, not proof of approved story significance.

## Migration boundary

Review affected content against the eventual story bible, distinguish intentional player knowledge from character knowledge, resolve protagonist identity, and approve any edits before applying them. Existing legacy text is still present in the current game and may be seen by players; deferring migration does **not** make the current build narratively compatible. Do not infer that the protagonist is unaware of the mission. Do not design or implement native societies or settlements in V16.1.
