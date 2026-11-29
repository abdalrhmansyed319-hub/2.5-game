# V16.1.1 recovery — work in progress, not accepted

Baseline: V16.1 production wiring commit `3445c682d84cf35aa75855438ed2ded9d795b3be`. This recovery is an unverified experiment, not proof of seamless performance. No Godot executable, Windows, graphics device, or Intel HD 3000 was available in this environment. There are **no measured before/after frame times, gameplay screenshots or hardware results**.

## Findings and changes

Source inspection identifies synchronous construction of the 3×3 ring, repeated JSON/resource loads, and synchronous tile erasures as plausible costs, not established causes of the reported pauses. The former owner-chunk lifetime can also remove large sprites near the view edge. The experiment adds an authored-forest radius-2 halo, queued one whole chunk per frame, loads new core chunks before discarding old ones, caches JSON/textures, and avoids TileMap erasure for GLF chunks. Core loads, whole-halo-chunk creation and unloads can still hitch; queued frees may temporarily overlap collisions. Floor textures remain cached for the session, so resident memory may rise substantially (19 512×512 RGBA floors alone are about 19 MiB uncompressed, not a GPU measurement). The halo may increase node and draw costs; verify on target hardware before adopting it as a fix. A failed GLF resource load can still leave a coordinate marked loaded; this must be fixed and exercised in Godot. No timing budgets or optimization claims are established.

A source alpha inspection found the V80 `full_tree_broad_base.png` has 197 opaque pixels at its top edge. S01 uses a separate crown; three GLF uses now get an S01-style paired crown. `broad_base_crown_offline.png` illustrates the original asset and a proposed composition at native asset scale; it is an offline ImageMagick composite, **not a live screenshot**, and does not prove correct placement, Y-sort, shadows, occlusion or gameplay. The other S01/S02/lower-S04 assets and atlas frame boundaries remain to be reviewed in-game. Some atlas edges and the terrace touch their source image boundaries; this alone does not establish visible clipping. No complete corrected-defect list can yet be asserted.

The existing production smoke assertion now checks each of the nine core coordinates and permits the optional halo (at most 25 coordinates); it has only been parsed, not run in Godot. This checks bookkeeping, not successful resource creation or collision uniqueness.

## Coordinate-bound map (not a walkability measurement)

- Authored new floors: full 512×512 chunks `cx=-1..3, cy=-3..-1`, nominal extent x `-512..2048`, y `-1536..0`; S01 apron chunks `cx=0..3, cy=0`, x `0..2048`, y `0..512`. Feathered apron is not necessarily fully usable ground.
- Northern clamp branch: when input y < 290 and x < 1880, x is clamped to `-426..1806`, y to `-1370..290`. Nominal rectangle 2232×1660 = 3,705,120 square units, **not** collision-verified walkable area; its negative-x section below y=0 has no authored GLF apron. At the branch boundaries clamping and camera limits change abruptly; inspect for snaps, gaps and blocked traversal.
- Existing S01/Broken Shore and R05 branches have separate limits, corridors and collision geometry; do not add their bounding rectangles as if they were reachable. The approved 5120×4608 vision is 23,592,960 square units and is not implemented. No new connected explorable subregions were added in this recovery. A collision-tested reachable-area map remains outstanding.

## Windows reproduction and profiling

Use the same Godot 4.7.2 console executable, project settings, display resolution, VSync, power mode and route for baseline and recovery. Use separate clean worktrees or copies of the two commits; do not replace preserved assets. Import each project first. In PowerShell, from each checkout root (replace executable path):

```powershell
$godot = 'C:\path\to\Godot_v4.7.2-stable_win64_console.exe'
& $godot --headless --editor --path game --import
& $godot --headless --path game res://tests/smoke_runner.tscn
& $godot --path game res://world/rimlands_prototype.tscn -- --v161-profile
```

The baseline does not implement `--v161-profile`; use the same external frame-time capture tool for both builds for comparable median, p95, p99, maximum and hitch counts, and record GPU/driver, memory and settings. On recovery the flag additionally logs 600-frame delta summaries and individual GLF load durations; these are diagnostic only and do not isolate GPU timing, unload cost or provide directly comparable baseline values. Save console output, profiler traces and continuous video. Cold-start and repeat warm traversals separately.

Start at the S01 entrance near `(1106,350)`, walk north through the crossroads `(1024,-92)`, toward the amphitheater `(1180,-542)`, west toward the hollow-log bridge `(-103,-680)`, then north to the falls approach `(250,-1082)` and return continuously. Coordinates are intended checkpoints, not a verified clear route; record blockers, gaps, visible snaps, collisions, shadow/Y-sort faults and every chunk boundary. F8 cycles to these viewpoints for inspection only; do not use warps as evidence of continuous traversal. Run `game/tools/run_v161_vertical_slice_verification.bat` for import, smoke and actual-render captures; review at game resolution/display scale and explicitly distinguish those images from offline prototypes.

## Acceptance still open

Real continuous traversal, actual geography expansion, full three-pass visual audit with live before/after images, clipping/culling correction, collision and camera verification, Windows measurements and target Intel HD 3000 results remain pending. Legacy narrative compatibility remains deferred as documented in `NARRATIVE_COMPATIBILITY_AUDIT.md`. No V16.2 work is authorized.
