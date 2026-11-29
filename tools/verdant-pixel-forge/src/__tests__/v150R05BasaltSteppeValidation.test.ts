import { describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  loadPngRgba,
  verifyZeroMagentaResidue,
} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
import {
  RIMLANDS_NE_EXIT_CANON,
  RIMLANDS_WAYSTONE_NODE1_CANON,
  R05_DISCOVERY_SITES,
  R05_SPAWN_POS,
  R05_WORLD_H,
  R05_WORLD_W,
  R05_ZONES,
  buildR05TerrainColliders,
  getR05ElevationM,
  getR05Props,
  isInRavineChasm,
  isOnRavineBridge,
} from '../v150_r05_basalt_steppe/r05WorldDef';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const R05_DIR = path.join(REPO_ROOT, 'game/studies/v150_r05_basalt_steppe');
const PROD_MARA_DIR = path.join(REPO_ROOT, 'game/assets/characters/player/mara_original');

function sha256(p: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

describe('VERDANT SIGNAL V15.0 — R05 Basalt Steppe Standalone Prototype Integrity', () => {
  it('preserves canonical V14.1 Rimlands NE exit link, elevation range (240..1150m), and 10 zones/discoveries', () => {
    expect(RIMLANDS_NE_EXIT_CANON).toEqual({ x: 1974, y: 466 });
    expect(RIMLANDS_WAYSTONE_NODE1_CANON).toEqual({ x: 1694, y: 466 });
    expect(R05_WORLD_W).toBe(2048);
    expect(R05_WORLD_H).toBe(1280);
    expect(R05_ZONES.length).toBe(10);
    expect(R05_DISCOVERY_SITES.length).toBe(10);

    const elevEntry = getR05ElevationM(R05_SPAWN_POS.x, R05_SPAWN_POS.y);
    const elevL08 = getR05ElevationM(1410, 560);
    const elevR06 = getR05ElevationM(1525, 255);
    expect(elevEntry).toBeGreaterThanOrEqual(240);
    expect(elevEntry).toBeLessThan(elevL08);
    expect(elevL08).toBeLessThan(elevR06);
    expect(elevR06).toBeLessThanOrEqual(1150);
  });

  it('keeps Wind-Flute Ravine natural basalt bridge unobstructed while blocking adjacent chasm drops', () => {
    expect(isOnRavineBridge(1150, 1005)).toBe(true);
    expect(isInRavineChasm(1150, 1005)).toBe(false);
    expect(isInRavineChasm(1040, 1005)).toBe(true);
    expect(isInRavineChasm(1270, 1005)).toBe(true);

    const cols = buildR05TerrainColliders();
    const bridgeBlocked = cols.some(
      (c) => c.kind === 'ravine_chasm' && c.x >= 1094 && c.x <= 1206
    );
    expect(bridgeBlocked).toBe(false);
    // Split open portal arch colliders flank x=1525 cleanly so Mara can walk into R06 Overlook portal
    expect(cols.some((c) => c.id === 'col_r06_arch_l')).toBe(true);
    expect(cols.some((c) => c.id === 'col_r06_arch_r')).toBe(true);
    expect(getR05Props().find((p) => p.id === 'r06_arch_portal')?.colW).toBe(0);
  });

  it('validates all 22 exported R05 sprites exist, have zero #FF00FF magenta residue, and match inventory JSON', () => {
    const invPath = path.join(R05_DIR, 'data/r05_asset_inventory.json');
    expect(fs.existsSync(invPath)).toBe(true);
    const inv = JSON.parse(fs.readFileSync(invPath, 'utf8'));
    expect(inv.totalVisualAssets).toBe(22);
    expect(inv.totalAudioAssets).toBe(6);

    for (const a of inv.visualAssets) {
      const fullPath = path.join(R05_DIR, a.file);
      expect(fs.existsSync(fullPath), `Missing sprite: ${a.file}`).toBe(true);
      const bmp = loadPngRgba(fullPath);
      expect(bmp.w).toBe(a.width);
      expect(bmp.h).toBe(a.height);
      expect(verifyZeroMagentaResidue(bmp), `Magenta residue in ${a.file}`).toBe(0);
      if (a.vpfSource) {
        expect(fs.existsSync(path.join(R05_DIR, a.vpfSource)), `Missing .vpf.json: ${a.vpfSource}`).toBe(true);
      }
    }
  });

  it('verifies all 6 R05 WAV audio files have valid 16-bit mono 22050 Hz RIFF/WAVE headers', () => {
    const inv = JSON.parse(fs.readFileSync(path.join(R05_DIR, 'data/r05_asset_inventory.json'), 'utf8'));
    for (const a of inv.audioAssets) {
      const wavPath = path.join(R05_DIR, a.file);
      expect(fs.existsSync(wavPath), `Missing WAV: ${a.file}`).toBe(true);
      const buf = fs.readFileSync(wavPath);
      expect(buf.toString('ascii', 0, 4)).toBe('RIFF');
      expect(buf.toString('ascii', 8, 12)).toBe('WAVE');
      expect(buf.readUInt16LE(22)).toBe(1); // mono
      expect(buf.readUInt32LE(24)).toBe(22050); // 22050 Hz
      expect(buf.readUInt16LE(34)).toBe(16); // 16-bit PCM
    }
  });

  it('verifies Mara 88x88 sprite copies in R05 study are bit-for-bit identical (SHA-256) to protected production originals', () => {
    const expectedLocks: Record<string, string> = {
      'char_idle_88x88_8x4.png': '3f1af2382e43545db215ff24265297dace44170308a672d17cadc07f9a1839ac',
      'char_walking_88x88_8x4.png': '202c20c0826f64c9ac5a9b83c835b74f406a835a90a7db31f36380b49deedcff',
      'char_running_88x88_8x4.png': 'a08a8bfd95f044a5d835fff9877a7ad1284627bd37101e3d407168f0c0431da2',
    };
    for (const [file, lockedHash] of Object.entries(expectedLocks)) {
      const prodHash = sha256(path.join(PROD_MARA_DIR, file));
      const copyHash = sha256(path.join(R05_DIR, 'sprites/mara', file));
      expect(prodHash).toBe(lockedHash);
      expect(copyHash).toBe(lockedHash);
    }
  });

  it('validates standalone Godot 4.7.2 project config, zero hint_screen_texture shaders, and every res:// path exists on disk', () => {
    const projPath = path.join(R05_DIR, 'project.godot');
    expect(fs.existsSync(projPath)).toBe(true);
    const projTxt = fs.readFileSync(projPath, 'utf8');
    expect(projTxt).toContain('viewport_width=640');
    expect(projTxt).toContain('viewport_height=360');
    expect(projTxt).toContain('renderer/rendering_method="gl_compatibility"');
    expect(projTxt).toContain('default_texture_filter=0');
    expect(projTxt).toContain('msaa_2d=0');

    // Verify zero hint_screen_texture in any R05 shader (Intel HD 3000 safe)
    const shaderDir = path.join(R05_DIR, 'shaders');
    for (const sf of fs.readdirSync(shaderDir).filter((f) => f.endsWith('.gdshader'))) {
      const code = fs.readFileSync(path.join(shaderDir, sf), 'utf8');
      expect(code).not.toContain('hint_screen_texture');
    }

    // Verify EVERY single res:// file reference in project.godot, .tscn, and .gd scripts exists on disk!
    const filesToScan = [
      projPath,
      path.join(R05_DIR, 'scenes/r05_basalt_steppe.tscn'),
      path.join(R05_DIR, 'scripts/r05_mara_controller.gd'),
      path.join(R05_DIR, 'scripts/r05_lighting_and_atmosphere.gd'),
      path.join(R05_DIR, 'scripts/r05_basalt_steppe_world.gd'),
    ];
    const resRegex = /res:\/\/([A-Za-z0-9_./-]+\.[A-Za-z0-9]+)/g;
    let checkedCount = 0;
    for (const f of filesToScan) {
      const content = fs.readFileSync(f, 'utf8');
      let m: RegExpExecArray | null;
      while ((m = resRegex.exec(content)) !== null) {
        const rel = m[1];
        const target = path.join(R05_DIR, rel);
        expect(fs.existsSync(target), `Broken res:// reference in ${path.basename(f)}: res://${rel}`).toBe(true);
        checkedCount++;
      }
    }
    expect(checkedCount).toBeGreaterThanOrEqual(25);
    expect(fs.existsSync(path.join(R05_DIR, 'run_r05_windows.bat'))).toBe(true);
  });

  it('verifies all required offline QA capture plates and R05 documentation files exist', () => {
    const requiredCaptures = [
      '00_r05_full_map_overview_1024x640.png',
      '00b_r05_collision_debug_overview_1024x640.png',
      '01_r05_entrance_and_panoramic_reveal_640x360.png',
      '01_r05_entrance_and_panoramic_reveal_1280x720_2x.png',
      '02_r05_whispering_monoliths_and_horn_beast_640x360.png',
      '02_r05_whispering_monoliths_and_horn_beast_1280x720_2x.png',
      '03_r05_thistle_grove_and_wind_flute_ravine_640x360.png',
      '04_r05_piezo_stair_overlook_r06_boundary_640x360.png',
      '04_r05_piezo_stair_overlook_r06_boundary_1280x720_2x.png',
      '05_r05_vs_rimlands_ne_exit_comparison_1284x360.png',
      '06_r05_low_vs_medium_lighting_comparison_1284x360.png',
      '07_r05_asset_showcase_sheet_1520x840_2x.png',
    ];
    for (const c of requiredCaptures) {
      expect(fs.existsSync(path.join(R05_DIR, 'captures', c)), `Missing capture: ${c}`).toBe(true);
    }

    const requiredDocs = [
      'docs/r05_basalt_steppe/01_R05_REGIONAL_LAYOUT_AND_COORDINATES.md',
      'docs/r05_basalt_steppe/02_R05_ASSET_INVENTORY_AND_SOURCES.md',
      'docs/r05_basalt_steppe/03_R05_ECOLOGY_LANDMARKS_AND_ART_PASSES.md',
      'docs/r05_basalt_steppe/04_R05_TECHNICAL_OPTIMIZATION_AND_LIMITATIONS.md',
    ];
    for (const d of requiredDocs) {
      expect(fs.existsSync(path.join(REPO_ROOT, d)), `Missing doc: ${d}`).toBe(true);
    }
  });
});
