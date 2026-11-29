import * as fs from 'fs';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import {
  loadPngRgba,
  verifyZeroMagentaResidue,
} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
import {
  PRED_COLS,
  PRED_FRAME_H,
  PRED_FRAME_W,
  PRED_ROWS,
  PREDATOR_ANIM_STATES,
} from '../v152_r05_production/r05ApexPredatorBuilder';

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const GAME_ROOT = path.join(REPO_ROOT, 'game');
const PROD_R05_ASSETS = path.join(GAME_ROOT, 'assets', 'world', 'basalt_steppe');
const PROD_R05_SPRITES = path.join(PROD_R05_ASSETS, 'sprites');
const PROD_R05_DATA = path.join(PROD_R05_ASSETS, 'data');
const PROD_R05_VPF = path.join(GAME_ROOT, 'assets', '_vpf_sources', 'v152_basalt_steppe');
const PROD_R05_WORLD = path.join(GAME_ROOT, 'world', 'basalt_steppe');
const DOCS_V152 = path.join(REPO_ROOT, 'docs', 'r05_basalt_steppe_v152');

const BANNED_REJECTED_TOKENS = [
  'piezo_drill',
  'srv01_piezo',
  'horn_beast',
  'extraction drill',
];

describe('V15.2 R05 Basalt Steppe — Production Integration, Predator Rework & Primitive Worldbuilding', () => {
  it('completely removes rejected drill pylon & lion-like horn-beast from active production assets, scripts, and data', () => {
    const spriteFiles = fs.readdirSync(PROD_R05_SPRITES);
    const vpfFiles = fs.readdirSync(PROD_R05_VPF);
    const worldFiles = fs.readdirSync(PROD_R05_WORLD);
    const dataFiles = fs.readdirSync(PROD_R05_DATA);

    for (const file of [...spriteFiles, ...vpfFiles, ...worldFiles, ...dataFiles]) {
      const lower = file.toLowerCase();
      for (const banned of BANNED_REJECTED_TOKENS) {
        expect(lower, `Rejected token "${banned}" found in production filename "${file}"`).not.toContain(banned);
      }
    }

    // Verify JSON & GDScript files contain zero references to rejected drill or lion horn-beast
    const textTargets = [
      path.join(PROD_R05_DATA, 'r05_production_layout.json'),
      path.join(PROD_R05_DATA, 'r05_production_asset_inventory.json'),
      path.join(PROD_R05_WORLD, 'verdant_basalt_steppe.gd'),
      path.join(PROD_R05_WORLD, 'verdant_basalt_steppe.tscn'),
      path.join(PROD_R05_WORLD, 'basalt_apex_predator.gd'),
      path.join(PROD_R05_WORLD, 'basalt_rift_hound.gd'),
    ];
    for (const p of textTargets) {
      expect(fs.existsSync(p), `Missing production R05 file: ${p}`).toBe(true);
      const raw = fs.readFileSync(p, 'utf8').toLowerCase();
      for (const banned of BANNED_REJECTED_TOKENS) {
        expect(raw, `Rejected token "${banned}" leaked into active production file ${p}`).not.toContain(banned);
      }
    }
  });

  it('delivers the redesigned Korrax Basalt-Stalker 12-state (63-frame) animation atlas & editable VPF source', () => {
    const atlasPath = path.join(PROD_R05_SPRITES, 'r05_apex_predator_128x96_6x12.png');
    const vpfPath = path.join(PROD_R05_VPF, 'r05_apex_predator_128x96_6x12.vpf.json');
    expect(fs.existsSync(atlasPath)).toBe(true);
    expect(fs.existsSync(vpfPath)).toBe(true);

    const atlas = loadPngRgba(atlasPath);
    expect(atlas.w).toBe(PRED_FRAME_W * PRED_COLS);
    expect(atlas.h).toBe(PRED_FRAME_H * PRED_ROWS);
    expect(verifyZeroMagentaResidue(atlas)).toBe(0);

    // Confirm every single one of the 12 animation states has substantive painted pixels in every active frame!
    expect(PREDATOR_ANIM_STATES.length).toBe(12);
    let totalFrames = 0;
    for (const st of PREDATOR_ANIM_STATES) {
      totalFrames += st.frames;
      for (let c = 0; c < st.frames; c++) {
        let opaqueCount = 0;
        const x0 = c * PRED_FRAME_W;
        const y0 = st.row * PRED_FRAME_H;
        for (let y = 0; y < PRED_FRAME_H; y++) {
          for (let x = 0; x < PRED_FRAME_W; x++) {
            const a = atlas.rgba[((y0 + y) * atlas.w + (x0 + x)) * 4 + 3];
            if (a >= 128) opaqueCount++;
          }
        }
        expect(opaqueCount, `Predator state "${st.name}" frame ${c} appears empty`).toBeGreaterThan(800);
      }
    }
    expect(totalFrames).toBe(63);
  });

  it('replaces the drill with natural volcanic landmark The Resonance Scar (static + 4-frame mineral shimmer + VPF)', () => {
    const scarPath = path.join(PROD_R05_SPRITES, 'r05_resonance_scar.png');
    const scarAnimPath = path.join(PROD_R05_SPRITES, 'r05_resonance_scar_anim_164x156_4x1.png');
    const scarVpfPath = path.join(PROD_R05_VPF, 'r05_resonance_scar.vpf.json');
    expect(fs.existsSync(scarPath)).toBe(true);
    expect(fs.existsSync(scarAnimPath)).toBe(true);
    expect(fs.existsSync(scarVpfPath)).toBe(true);

    const scar = loadPngRgba(scarPath);
    expect(scar.w).toBe(164);
    expect(scar.h).toBe(156);
    expect(verifyZeroMagentaResidue(scar)).toBe(0);

    const anim = loadPngRgba(scarAnimPath);
    expect(anim.w).toBe(164 * 4);
    expect(anim.h).toBe(156);
    expect(verifyZeroMagentaResidue(anim)).toBe(0);

    // Verify layout & codex cleanly feature The Resonance Scar in Zone 8
    const layout = JSON.parse(fs.readFileSync(path.join(PROD_R05_DATA, 'r05_production_layout.json'), 'utf8'));
    const hasScarProp = layout.props.some((p: { id: string }) => p.id === 'l08_resonance_scar');
    const hasScarCodex = layout.codexEntries.some((c: { id: string }) => c.id === 'r05_resonance_scar');
    expect(hasScarProp).toBe(true);
    expect(hasScarCodex).toBe(true);
  });

  it('implements full state-based predator AI & Rift-Hound predator avoidance cleanly in production GDScript', () => {
    const predGd = fs.readFileSync(path.join(PROD_R05_WORLD, 'basalt_apex_predator.gd'), 'utf8');
    const requiredStates = [
      'IDLE',
      'PATROL',
      'SUSPICIOUS',
      'ALERT',
      'ROAR_WARNING',
      'STALK',
      'CHASE',
      'ATTACK_WINDUP',
      'ATTACK_STRIKE',
      'ATTACK_RECOVERY',
      'SEARCHING',
      'RETURN_TO_TERRITORY',
      'STAGGERED',
      'RETREAT',
      'DEAD',
    ];
    for (const st of requiredStates) {
      expect(predGd, `Missing predator AI state ${st}`).toContain(st);
    }
    // Verify true obstacle raycast occlusion, sound/lure stimuli, and sonic counterplay
    expect(predGd).toContain('PhysicsRayQueryParameters2D');
    expect(predGd).toContain('notify_sound_stimulus');
    expect(predGd).toContain('apply_sonic_deterrent');

    // Verify approved Rift-Hounds keep approved sprite & implement predator avoidance
    const houndGd = fs.readFileSync(path.join(PROD_R05_WORLD, 'basalt_rift_hound.gd'), 'utf8');
    expect(houndGd).toContain('r05_rift_hound_anim_56x38_4x1.png');
    expect(houndGd).toContain('WARY_WATCH');
    expect(houndGd).toContain('FLEE_PREDATOR');
    expect(houndGd).toContain('predator_extra_danger');
  });

  it('integrates R05 continuously into RimlandsPrototype without duplicating autoloads or breaking world alignment', () => {
    const protoTscn = fs.readFileSync(path.join(GAME_ROOT, 'world', 'rimlands_prototype.tscn'), 'utf8');
    const protoGd = fs.readFileSync(path.join(GAME_ROOT, 'world', 'rimlands_prototype.gd'), 'utf8');
    const projectGodot = fs.readFileSync(path.join(GAME_ROOT, 'project.godot'), 'utf8');
    const layout = JSON.parse(fs.readFileSync(path.join(PROD_R05_DATA, 'r05_production_layout.json'), 'utf8'));

    // Continuous world-stitching math: R05 Entry Cairn aligns on EXACT y = 466 east of Rimlands NE Exit (1974, 466)!
    expect(layout.worldOrigin).toEqual([1880, -470]);
    expect(layout.rimlandsNeExitWorld).toEqual([1974, 466]);
    expect(layout.r05EntryWorld).toEqual([2088, 466]);

    // Feathered steppe floor has soft western alpha ecotone for invisible moss-to-steppe blend
    const floor = loadPngRgba(path.join(PROD_R05_SPRITES, 'r05_steppe_floor_2048x1280.png'));
    expect(floor.w).toBe(2048);
    expect(floor.h).toBe(1280);
    // Check far-west overlap pixel at y=936 (world y=466) has transparent feathered alpha while deep east is opaque!
    const westEdgeAlpha = floor.rgba[(936 * floor.w + 10) * 4 + 3];
    const eastCenterAlpha = floor.rgba[(936 * floor.w + 500) * 4 + 3];
    expect(westEdgeAlpha).toBeLessThan(40);
    expect(eastCenterAlpha).toBe(255);

    // Unified RimlandsPrototype mounts VerdantBasaltSteppe & reuses existing tools [F]/[R]
    expect(protoTscn).toContain('res://world/basalt_steppe/verdant_basalt_steppe.tscn');
    expect(protoGd).toContain('open_rimlands_ne_corridor');
    expect(protoGd).toContain('_clamp_player_to_unified_world');
    expect(protoGd).toContain('use_tool_primary');
    expect(protoGd).toContain('use_tool_secondary');

    // Zero new autoloads added to project.godot (strictly preserves GameState & AudioDirector)
    const autoloadSection = projectGodot.split('[autoload]')[1]?.split('[')[0] ?? '';
    const autoloadEntries = autoloadSection
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.includes('="*res://'));
    expect(autoloadEntries.length).toBe(2);
  });

  it('ships all 11 production R05 WAV audio files, Windows verification launcher, docs & visual comparison plates', () => {
    const requiredAudio = [
      'audio/ambient/r05_katabatic_wind_loop.wav',
      'audio/ambient/r05_wind_flute_cliff_loop.wav',
      'audio/ambient/r05_resonance_scar_hum.wav',
      'audio/sfx/r05_step_basalt.wav',
      'audio/sfx/r05_step_steppe_grass.wav',
      'audio/sfx/r05_predator_alert.wav',
      'audio/sfx/r05_predator_roar.wav',
      'audio/sfx/r05_predator_attack.wav',
      'audio/sfx/r05_predator_stagger.wav',
      'audio/sfx/r05_pebble_lure.wav',
      'audio/sfx/r05_sonic_deterrent.wav',
    ];
    for (const rel of requiredAudio) {
      const p = path.join(GAME_ROOT, rel);
      expect(fs.existsSync(p), `Missing production R05 audio: ${rel}`).toBe(true);
      expect(fs.statSync(p).size).toBeGreaterThan(1000);
    }

    const batLauncher = path.join(GAME_ROOT, 'tools', 'run_production_v152_verification.bat');
    expect(fs.existsSync(batLauncher)).toBe(true);

    const requiredDocs = [
      '01_production_integration_and_dependency_report.md',
      '02_predator_redesign_animation_and_ai_spec.md',
      '03_resonance_scar_and_primitive_worldbuilding.md',
      '04_art_qc_passes_and_honest_verification_report.md',
    ];
    for (const d of requiredDocs) {
      const p = path.join(DOCS_V152, d);
      expect(fs.existsSync(p), `Missing V15.2 doc: ${d}`).toBe(true);
      expect(fs.statSync(p).size).toBeGreaterThan(1200);
    }

    const requiredCaptures = [
      '01_predator_12state_contact_sheet.png',
      '02_before_after_predator_redesign_2x.png',
      '03_before_after_landmark_redesign_2x.png',
      '04_seamless_rimlands_to_r05_bridge_640x360.png',
      '05_r05_production_full_overview_1024x640.png',
      '06_r05_l08_predator_encounter_640x360.png',
      '07_r05_resonance_scar_vista_640x360.png',
      '08_r05_r06_overlook_640x360.png',
    ];
    for (const c of requiredCaptures) {
      const p = path.join(DOCS_V152, 'captures', c);
      expect(fs.existsSync(p), `Missing V15.2 capture: ${c}`).toBe(true);
      expect(fs.statSync(p).size).toBeGreaterThan(5000);
    }
  });
});
