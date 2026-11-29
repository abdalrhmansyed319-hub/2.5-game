import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import {
  type SpriteBitmap,
  bakeR05SpriteFromRaw,
  blitAlpha,
  createBitmap,
  hexToRgb,
  loadPngRgba,
  saveEditableVpfSource,
  savePngRgba,
} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
import {
  PRED_COLS,
  PRED_FRAME_H,
  PRED_FRAME_W,
  PRED_ROWS,
  PREDATOR_ANIM_STATES,
  buildApexPredatorAtlas,
  buildPredatorContactSheet,
  extractPredatorFrame,
} from './r05ApexPredatorBuilder';
import { buildAllR05ProductionAudio } from './buildR05ProductionAudio';
import {
  R05_APEX_PREDATORS,
  R05_PROD_HEIGHT,
  R05_PROD_WIDTH,
  R05_PROD_ZONES,
  R05_PRODUCTION_CODEX_ENTRIES,
  R05_RIFT_HOUNDS,
  R05_WORLD_ORIGIN_X,
  R05_WORLD_ORIGIN_Y,
  buildR05ProductionColliders,
  buildR05ProductionProps,
  buildR05ProductionWindGrass,
} from './r05ProductionWorldDef';

/**
 * VERDANT SIGNAL V15.2 — Master Production Builder for R05 Basalt Steppe
 *
 * Exports refined, approved, production-integrated R05 assets directly into `game/`:
 *   - game/assets/world/basalt_steppe/sprites/   (ZERO rejected drill pylon, ZERO lion-like beast!)
 *   - game/assets/world/basalt_steppe/data/      (production layout + inventory JSON)
 *   - game/assets/_vpf_sources/v152_basalt_steppe/ (editable .vpf.json sources)
 *   - game/audio/ambient/ & game/audio/sfx/      (11 production WAVs)
 *   - docs/r05_basalt_steppe_v152/captures/      (before/after plates + Pass C offline composites)
 */

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(THIS_DIR, '../../../..');
const GAME_ROOT = path.join(REPO_ROOT, 'game');
const STUDY_V150_ROOT = path.join(GAME_ROOT, 'studies', 'v150_r05_basalt_steppe');
const PROD_ASSETS_DIR = path.join(GAME_ROOT, 'assets', 'world', 'basalt_steppe');
const PROD_SPRITES_DIR = path.join(PROD_ASSETS_DIR, 'sprites');
const PROD_DATA_DIR = path.join(PROD_ASSETS_DIR, 'data');
const PROD_VPF_DIR = path.join(GAME_ROOT, 'assets', '_vpf_sources', 'v152_basalt_steppe');
const DOCS_DIR = path.join(REPO_ROOT, 'docs', 'r05_basalt_steppe_v152');
const CAPTURES_DIR = path.join(DOCS_DIR, 'captures');

const APPROVED_V150_SPRITES: readonly string[] = [
  'r05_basalt_boulder_strata.png',
  'r05_basalt_outcrop_windcarved.png',
  'r05_basalt_pillar_tall.png',
  'r05_cloud_shadow_band_512x256.png',
  'r05_ecotone_wind_reedwood.png',
  'r05_monolith_organ_arch.png',
  'r05_monolith_organ_grand.png',
  'r05_r06_horizon_strip_2048x180.png',
  'r05_rift_hound_anim_56x38_4x1.png',
  'r05_snap_burr_thistle_cluster.png',
  'r05_snap_burr_thistle_large.png',
  'r05_sundrop_steppe_bulb.png',
  'r05_thistle_sway_52x48_4x1.png',
  'r05_waystone_cairn_marker.png',
  'r05_wildlife_tracks_and_bones.png',
  'r05_wind_grain_grass_32x28_6x3.png',
  'r05_wind_streaks_and_motes_64x16.png',
];

const REJECTED_ASSET_TOKENS: readonly string[] = [
  'piezo_drill',
  'srv01_piezo',
  'horn_beast',
];

function hash2d(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 0xffffffff;
}

/**
 * Creates a seamless feathered western ecotone edge on r05_steppe_floor_2048x1280.png so
 * R05 blends organically directly onto live production v80_living_floor_2304x1536.png
 * at R05_WORLD_ORIGIN = (1880, -470) with ZERO straight seam line!
 */
function buildFeatheredSteppeFloor(srcFloorPath: string): SpriteBitmap {
  const floor = loadPngRgba(srcFloorPath);
  const w = floor.w;
  const h = floor.h;

  for (let y = 0; y < h; y++) {
    const worldY = R05_WORLD_ORIGIN_Y + y;
    const waveX = Math.sin(y * 0.035) * 26 + Math.sin(y * 0.091) * 12;
    for (let x = 0; x < w; x++) {
      const worldX = R05_WORLD_ORIGIN_X + x;
      let alphaFactor = 1.0;

      // Western ecotone feather ONLY where R05 overlaps Rimlands Living Forest (worldY >= -8, local x < 215)!
      if (worldY >= -8 && x < 215) {
        const edgeX = 76 + waveX;
        const fadeW = 124;
        const t = Math.max(0, Math.min(1, (x - edgeX) / fadeW));
        const smooth = t * t * (3 - 2 * t);
        const jitter = (hash2d(x >> 1, y >> 1) - 0.5) * 0.14;
        alphaFactor = Math.min(alphaFactor, Math.max(0, Math.min(1, smooth + jitter)));
      }

      // Soft southern overlap feather along Living Forest overlap region (worldX < 2280)
      if (worldX < 2280 && y > 1180) {
        const tBot = Math.max(0, Math.min(1, (h - 1 - y) / 96));
        alphaFactor = Math.min(alphaFactor, tBot * tBot * (3 - 2 * tBot));
      }

      const o = (y * w + x) * 4 + 3;
      floor.rgba[o] = Math.round(floor.rgba[o] * alphaFactor);
    }
  }
  return floor;
}

/**
 * Builds the 4-frame subtle natural mineral-resonance shimmer animation for The Resonance Scar
 * (gentle crystalline turquoise-cyan luminescence pulsing deep inside the volcanic fissure — ZERO tech!).
 */
function buildResonanceScarAnim(baseScar: SpriteBitmap): SpriteBitmap {
  const frames = 4;
  const sheet = createBitmap(baseScar.w * frames, baseScar.h);
  for (let f = 0; f < frames; f++) {
    const pulse = [0.0, 0.22, 0.38, 0.16][f];
    const copy = createBitmap(baseScar.w, baseScar.h);
    copy.rgba.set(baseScar.rgba);
    for (let y = 0; y < copy.h; y++) {
      for (let x = 0; x < copy.w; x++) {
        const o = (y * copy.w + x) * 4;
        if (copy.rgba[o + 3] === 0) continue;
        const r = copy.rgba[o];
        const g = copy.rgba[o + 1];
        const b = copy.rgba[o + 2];
        if (g > 110 && b > 100 && g + b > r * 1.95) {
          copy.rgba[o] = Math.min(255, Math.round(r + 42 * pulse));
          copy.rgba[o + 1] = Math.min(255, Math.round(g + 56 * pulse));
          copy.rgba[o + 2] = Math.min(255, Math.round(b + 48 * pulse));
        }
      }
    }
    blitAlpha(sheet, copy, f * baseScar.w, 0);
  }
  return sheet;
}

function flipHorizontal(src: SpriteBitmap): SpriteBitmap {
  const out = createBitmap(src.w, src.h);
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const si = (y * src.w + (src.w - 1 - x)) * 4;
      const di = (y * src.w + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

function nearestUpscale(src: SpriteBitmap, scale: number): SpriteBitmap {
  const out = createBitmap(src.w * scale, src.h * scale);
  for (let y = 0; y < out.h; y++) {
    for (let x = 0; x < out.w; x++) {
      const si = (Math.floor(y / scale) * src.w + Math.floor(x / scale)) * 4;
      const di = (y * out.w + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

function fillRectRgb(bmp: SpriteBitmap, x0: number, y0: number, w: number, h: number, hex: string): void {
  const c = hexToRgb(hex);
  for (let y = Math.max(0, y0); y < Math.min(bmp.h, y0 + h); y++) {
    for (let x = Math.max(0, x0); x < Math.min(bmp.w, x0 + w); x++) {
      const o = (y * bmp.w + x) * 4;
      bmp.rgba[o] = c.r;
      bmp.rgba[o + 1] = c.g;
      bmp.rgba[o + 2] = c.b;
      bmp.rgba[o + 3] = 255;
    }
  }
}

function drawGroundShadow(bmp: SpriteBitmap, cx: number, cy: number, rx: number, ry: number): void {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(bmp.w - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(bmp.h - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1.0) {
        const a = (1 - d) * 0.34;
        const o = (y * bmp.w + x) * 4;
        bmp.rgba[o] = Math.round(bmp.rgba[o] * (1 - a) + 28 * a);
        bmp.rgba[o + 1] = Math.round(bmp.rgba[o + 1] * (1 - a) + 18 * a);
        bmp.rgba[o + 2] = Math.round(bmp.rgba[o + 2] * (1 - a) + 34 * a);
      }
    }
  }
}

function cropBitmap(src: SpriteBitmap, sx: number, sy: number, cw: number, ch: number): SpriteBitmap {
  const out = createBitmap(cw, ch);
  for (let y = 0; y < ch; y++) {
    const yy = Math.max(0, Math.min(src.h - 1, sy + y));
    for (let x = 0; x < cw; x++) {
      const xx = Math.max(0, Math.min(src.w - 1, sx + x));
      const si = (yy * src.w + xx) * 4;
      const di = (y * cw + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

function downsample2x(src: SpriteBitmap): SpriteBitmap {
  const w = Math.floor(src.w / 2);
  const h = Math.floor(src.h / 2);
  const out = createBitmap(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y * 2 * src.w + x * 2) * 4;
      const di = (y * w + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = 255;
    }
  }
  return out;
}

function extractMaraFrame(row: number, col: number): SpriteBitmap {
  const sheet = loadPngRgba(
    path.join(GAME_ROOT, 'assets', 'characters', 'player', 'mara_original', 'char_idle_88x88_8x4.png')
  );
  return cropBitmap(sheet, col * 88, row * 88, 88, 88);
}

export function runV152ProductionBuild(): void {
  console.log('=== VERDANT SIGNAL V15.2 — R05 Production Asset & World Integration Builder ===');
  fs.mkdirSync(PROD_SPRITES_DIR, { recursive: true });
  fs.mkdirSync(PROD_DATA_DIR, { recursive: true });
  fs.mkdirSync(PROD_VPF_DIR, { recursive: true });
  fs.mkdirSync(CAPTURES_DIR, { recursive: true });

  // 1. Copy ONLY approved V15.0 sprites & .vpf.json sources (STRICTLY ZERO drill pylon / lion horn-beast!)
  const spritesMap = new Map<string, SpriteBitmap>();
  for (const filename of APPROVED_V150_SPRITES) {
    for (const banned of REJECTED_ASSET_TOKENS) {
      if (filename.includes(banned)) {
        throw new Error(`Rejected asset leaked into production copy list: ${filename}`);
      }
    }
    const src = path.join(STUDY_V150_ROOT, 'sprites', filename);
    const dst = path.join(PROD_SPRITES_DIR, filename);
    fs.copyFileSync(src, dst);
    const stem = filename.replace(/\.png$/, '');
    spritesMap.set(stem, loadPngRgba(dst));

    const vpfSrc = path.join(STUDY_V150_ROOT, 'vpf_sources', `${stem}.vpf.json`);
    if (fs.existsSync(vpfSrc)) {
      fs.copyFileSync(vpfSrc, path.join(PROD_VPF_DIR, `${stem}.vpf.json`));
    }
  }
  console.log(`Copied ${APPROVED_V150_SPRITES.length} approved R05 sprites into production.`);

  // 2. Build feathered seamless western-ecotone steppe floor (blends invisibly over live v80_living_floor!)
  const steppeFloor = buildFeatheredSteppeFloor(
    path.join(STUDY_V150_ROOT, 'sprites', 'r05_steppe_floor_2048x1280.png')
  );
  savePngRgba(path.join(PROD_SPRITES_DIR, 'r05_steppe_floor_2048x1280.png'), steppeFloor);
  console.log('Built seamless feathered r05_steppe_floor_2048x1280.png.');

  // 3. Bake NEW Natural Monument: The Resonance Scar (static + 4-frame mineral shimmer + .vpf.json)
  const rawScarPath = '/tmp/v152_raw/v152_resonance_scar.png';
  const scarStatic = bakeR05SpriteFromRaw(rawScarPath, 164, 156, { allowInteriorHoles: true });
  const scarAnim = buildResonanceScarAnim(scarStatic);
  savePngRgba(path.join(PROD_SPRITES_DIR, 'r05_resonance_scar.png'), scarStatic);
  savePngRgba(path.join(PROD_SPRITES_DIR, 'r05_resonance_scar_anim_164x156_4x1.png'), scarAnim);
  saveEditableVpfSource(path.join(PROD_VPF_DIR, 'r05_resonance_scar.vpf.json'), 'r05_resonance_scar', scarStatic, {
    milestone: 'V15.2',
    category: 'r05_natural_landmark',
    role: 'The Resonance Scar — ancient natural fractured hexagonal basalt fissure',
  });
  saveEditableVpfSource(
    path.join(PROD_VPF_DIR, 'r05_resonance_scar_anim_164x156_4x1.vpf.json'),
    'r05_resonance_scar_anim_164x156_4x1',
    scarAnim,
    { milestone: 'V15.2', frames: 4, frameWidth: 164, frameHeight: 156 }
  );
  spritesMap.set('r05_resonance_scar', scarStatic);
  spritesMap.set('r05_resonance_scar_anim_164x156_4x1', scarStatic);
  console.log('Baked The Resonance Scar (164x156 static + 4-frame mineral shimmer + VPF sources).');

  // 4. Build NEW Redesigned Horned Apex Predator: Korrax Basalt-Stalker (12 states, 63 frames, 128x96_6x12!)
  const predAtlas = buildApexPredatorAtlas();
  const predContact = buildPredatorContactSheet(predAtlas);
  const predIdleSingle = extractPredatorFrame(predAtlas, 0, 0);
  const predRoarSingle = extractPredatorFrame(predAtlas, 2, 5);
  savePngRgba(path.join(PROD_SPRITES_DIR, 'r05_apex_predator_128x96_6x12.png'), predAtlas);
  savePngRgba(path.join(PROD_SPRITES_DIR, 'r05_apex_predator_idle.png'), predIdleSingle);
  saveEditableVpfSource(
    path.join(PROD_VPF_DIR, 'r05_apex_predator_128x96_6x12.vpf.json'),
    'r05_apex_predator_128x96_6x12',
    predAtlas,
    {
      milestone: 'V15.2',
      species: 'Korrax Basalt-Stalker',
      frameWidth: PRED_FRAME_W,
      frameHeight: PRED_FRAME_H,
      columns: PRED_COLS,
      rows: PRED_ROWS,
      states: PREDATOR_ANIM_STATES.map((s) => s.name),
    }
  );
  saveEditableVpfSource(
    path.join(PROD_VPF_DIR, 'r05_apex_predator_idle.vpf.json'),
    'r05_apex_predator_idle',
    predIdleSingle,
    { milestone: 'V15.2', species: 'Korrax Basalt-Stalker', pose: 'idle_0' }
  );
  savePngRgba(path.join(CAPTURES_DIR, '01_predator_12state_contact_sheet.png'), predContact);
  console.log(
    `Built Korrax Basalt-Stalker atlas (${predAtlas.w}x${predAtlas.h}, ${PRED_ROWS} states, 63 frames) + editable VPF.`
  );

  // 5. Generate ALL 11 Production R05 Audio WAVs into game/audio/
  const audioWritten = buildAllR05ProductionAudio(GAME_ROOT);
  console.log(`Generated ${audioWritten.length} production R05 WAVs in game/audio/.`);

  // 6. Export Production Layout & Inventory JSONs (STRICTLY ZERO rejected tokens!)
  const prodProps = buildR05ProductionProps();
  const prodColliders = buildR05ProductionColliders();
  const prodWindGrass = buildR05ProductionWindGrass();

  const layoutJson = {
    version: 'V15.2',
    regionId: 'r05_basalt_steppe',
    displayName: 'Basalt Steppe (Steppe of Wind-Carved Basalt)',
    worldOrigin: [R05_WORLD_ORIGIN_X, R05_WORLD_ORIGIN_Y],
    size: [R05_PROD_WIDTH, R05_PROD_HEIGHT],
    rimlandsNeExitWorld: [1974, 466],
    r05EntryWorld: [R05_WORLD_ORIGIN_X + 208, R05_WORLD_ORIGIN_Y + 936],
    zones: R05_PROD_ZONES,
    props: prodProps,
    colliders: prodColliders,
    windGrass: prodWindGrass,
    apexPredators: R05_APEX_PREDATORS,
    riftHounds: R05_RIFT_HOUNDS,
    codexEntries: R05_PRODUCTION_CODEX_ENTRIES,
    predatorAnimationStates: PREDATOR_ANIM_STATES,
  };
  fs.writeFileSync(
    path.join(PROD_DATA_DIR, 'r05_production_layout.json'),
    JSON.stringify(layoutJson, null, 2) + '\n'
  );

  const prodFiles = fs.readdirSync(PROD_SPRITES_DIR).sort();
  const vpfFiles = fs.readdirSync(PROD_VPF_DIR).sort();
  const inventoryJson = {
    version: 'V15.2',
    regionId: 'r05_basalt_steppe',
    spriteDirectory: 'res://assets/world/basalt_steppe/sprites/',
    vpfDirectory: 'res://assets/_vpf_sources/v152_basalt_steppe/',
    spriteCount: prodFiles.length,
    sprites: prodFiles,
    vpfCount: vpfFiles.length,
    vpfSources: vpfFiles,
    audioFiles: audioWritten.map((p) => 'res://' + path.relative(GAME_ROOT, p).replace(/\\/g, '/')),
    predatorSheetSpec: {
      file: 'res://assets/world/basalt_steppe/sprites/r05_apex_predator_128x96_6x12.png',
      frameWidth: PRED_FRAME_W,
      frameHeight: PRED_FRAME_H,
      columns: PRED_COLS,
      rows: PRED_ROWS,
      totalActiveFrames: PREDATOR_ANIM_STATES.reduce((acc, s) => acc + s.frames, 0),
      states: PREDATOR_ANIM_STATES,
    },
  };
  fs.writeFileSync(
    path.join(PROD_DATA_DIR, 'r05_production_asset_inventory.json'),
    JSON.stringify(inventoryJson, null, 2) + '\n'
  );

  // 7. Render Before/After Comparisons & Offline Production Composite Renders for Pass C QA!
  const maraE = extractMaraFrame(2, 0);
  const maraN = extractMaraFrame(3, 0);

  // 7A. Before/After Predator Redesign (2x crisp zoom)
  {
    const oldLion = loadPngRgba(path.join(STUDY_V150_ROOT, 'sprites', 'r05_horn_beast_matriarch.png'));
    const panel = createBitmap(780, 140);
    fillRectRgb(panel, 0, 0, panel.w, panel.h, '#1f1526');
    fillRectRgb(panel, 8, 8, 128, 124, '#321c28');
    fillRectRgb(panel, 144, 8, 4, 124, '#d94d38');
    fillRectRgb(panel, 156, 8, 616, 124, '#242034');
    fillRectRgb(panel, 8, 116, 764, 2, '#7d6c54');
    blitAlpha(panel, oldLion, 24, 116 - oldLion.h + 4);
    blitAlpha(panel, maraE, 166, 116 - 78);
    blitAlpha(panel, extractPredatorFrame(predAtlas, 0, 0), 252, 116 - 88); // idle
    blitAlpha(panel, extractPredatorFrame(predAtlas, 2, 5), 382, 116 - 88); // roar
    blitAlpha(panel, extractPredatorFrame(predAtlas, 2, 6), 512, 116 - 88); // windup
    blitAlpha(panel, extractPredatorFrame(predAtlas, 1, 7), 642, 116 - 88); // strike
    savePngRgba(path.join(CAPTURES_DIR, '02_before_after_predator_redesign_2x.png'), nearestUpscale(panel, 2));
  }

  // 7B. Before/After Landmark Redesign (Rejected Drill Pylon -> Natural The Resonance Scar, 2x crisp zoom)
  {
    const oldDrill = loadPngRgba(path.join(STUDY_V150_ROOT, 'sprites', 'r05_srv01_piezo_drill.png'));
    const panel = createBitmap(380, 184);
    fillRectRgb(panel, 0, 0, panel.w, panel.h, '#1f1526');
    fillRectRgb(panel, 8, 8, 168, 168, '#321c28');
    fillRectRgb(panel, 184, 8, 4, 168, '#4cb8b0');
    fillRectRgb(panel, 196, 8, 176, 168, '#222634');
    fillRectRgb(panel, 8, 164, 364, 2, '#7d6c54');
    blitAlpha(panel, oldDrill, Math.round(92 - oldDrill.w / 2), 164 - oldDrill.h + 6);
    blitAlpha(panel, scarStatic, Math.round(284 - scarStatic.w / 2), 164 - scarStatic.h + 6);
    savePngRgba(path.join(CAPTURES_DIR, '03_before_after_landmark_redesign_2x.png'), nearestUpscale(panel, 2));
  }

  // 7C. Full Production R05 Composite Canvas (2048x1280) with ALL props, grass, predators, Rift-Hounds, & Resonance Scar!
  const fullFloorOpaque = loadPngRgba(path.join(STUDY_V150_ROOT, 'sprites', 'r05_steppe_floor_2048x1280.png'));
  const horizon = loadPngRgba(path.join(PROD_SPRITES_DIR, 'r05_r06_horizon_strip_2048x180.png'));
  blitAlpha(fullFloorOpaque, horizon, 0, 0);

  // Subtle wind-grain grass tufts
  const grassSheet = loadPngRgba(path.join(PROD_SPRITES_DIR, 'r05_wind_grain_grass_32x28_6x3.png'));
  for (const g of prodWindGrass) {
    const col = Math.floor(g.phase * 6) % 6;
    const tuft = cropBitmap(grassSheet, col * 32, g.row * 28, 32, 28);
    blitAlpha(fullFloorOpaque, tuft, Math.round(g.x - 16), Math.round(g.y - 24));
  }

  interface DrawItem {
    ySort: number;
    draw: (dst: SpriteBitmap) => void;
  }
  const drawList: DrawItem[] = [];

  for (const prop of prodProps) {
    const spr = spritesMap.get(prop.sprite);
    if (!spr) continue;
    const img = prop.flipX ? flipHorizontal(spr) : spr;
    drawList.push({
      ySort: prop.layer === 'ground_decal' ? prop.y - 400 : prop.y,
      draw: (dst) => {
        if (prop.colW >= 24) {
          drawGroundShadow(dst, prop.x, prop.y - 2, prop.colW * 0.65, Math.max(8, prop.colH * 0.45));
        }
        blitAlpha(dst, img, Math.round(prop.x - img.w / 2), Math.round(prop.y - img.h + 6));
      },
    });
  }

  // Place ALL 3 Redesigned Apex Predators in varied expressive poses!
  R05_APEX_PREDATORS.forEach((pred, idx) => {
    const poseFrame =
      idx === 0
        ? predRoarSingle
        : idx === 1
        ? extractPredatorFrame(predAtlas, 1, 2) // low stalking near Resonance Scar!
        : predIdleSingle;
    const img = pred.facingLeft ? poseFrame : flipHorizontal(poseFrame);
    drawList.push({
      ySort: pred.localHome[1],
      draw: (dst) => {
        drawGroundShadow(dst, pred.localHome[0], pred.localHome[1], 40, 12);
        blitAlpha(dst, img, Math.round(pred.localHome[0] - img.w / 2), Math.round(pred.localHome[1] - 88));
      },
    });
  });

  // Place ALL 3 Preserved Approved Rift-Hound Scouts (frame 0 of 56x38 strip)!
  const houndStrip = loadPngRgba(path.join(PROD_SPRITES_DIR, 'r05_rift_hound_anim_56x38_4x1.png'));
  const houndFrame = cropBitmap(houndStrip, 0, 0, 56, 38);
  for (const h of R05_RIFT_HOUNDS) {
    drawList.push({
      ySort: h.localHome[1],
      draw: (dst) => {
        drawGroundShadow(dst, h.localHome[0], h.localHome[1], 18, 6);
        blitAlpha(dst, houndFrame, Math.round(h.localHome[0] - 28), Math.round(h.localHome[1] - 33));
      },
    });
  }

  // Sort static/wildlife draw list cleanly (NO duplicate Maras on shared base canvas!)
  drawList.sort((a, b) => a.ySort - b.ySort);
  for (const item of drawList) item.draw(fullFloorOpaque);

  // Helper to stamp a SINGLE Mara cleanly into an isolated copy for each viewport capture!
  const renderWithSingleMara = (
    cropX: number,
    cropY: number,
    cropW: number,
    cropH: number,
    mx: number,
    my: number,
    mSpr: SpriteBitmap
  ): SpriteBitmap => {
    const view = cropBitmap(fullFloorOpaque, cropX, cropY, cropW, cropH);
    const lx = mx - cropX;
    const ly = my - cropY;
    drawGroundShadow(view, lx, ly, 16, 6);
    blitAlpha(view, mSpr, Math.round(lx - 44), Math.round(ly - 78));
    return view;
  };

  // Overview with single Mara at Waystone Ridge Entry (208, 936)
  const overviewCanvas = createBitmap(fullFloorOpaque.w, fullFloorOpaque.h);
  overviewCanvas.rgba.set(fullFloorOpaque.rgba);
  drawGroundShadow(overviewCanvas, 208, 936, 16, 6);
  blitAlpha(overviewCanvas, maraE, 208 - 44, 936 - 78);
  savePngRgba(path.join(CAPTURES_DIR, '05_r05_production_full_overview_1024x640.png'), downsample2x(overviewCanvas));

  savePngRgba(
    path.join(CAPTURES_DIR, '06_r05_l08_predator_encounter_640x360.png'),
    renderWithSingleMara(1085, 385, 640, 360, 1315, 622, maraE)
  );
  savePngRgba(
    path.join(CAPTURES_DIR, '07_r05_resonance_scar_vista_640x360.png'),
    renderWithSingleMara(1395, 495, 640, 360, 1590, 654, maraE)
  );
  savePngRgba(
    path.join(CAPTURES_DIR, '08_r05_r06_overlook_640x360.png'),
    renderWithSingleMara(1140, 56, 640, 360, 1475, 292, maraN)
  );

  // 7D. REAL SEAMLESS BRIDGE PROOF: Live Production v80_living_floor_2304x1536.png stitched to Feathered R05 Floor!
  {
    const livingFloor = loadPngRgba(
      path.join(GAME_ROOT, 'assets', 'world', 'living_forest', 'sprites', 'v80_living_floor_2304x1536.png')
    );
    const viewX = 1660;
    const viewY = 286;
    const bridge = createBitmap(640, 360);
    const lfSlice = cropBitmap(livingFloor, viewX, viewY, 640, 360);
    blitAlpha(bridge, lfSlice, 0, 0);

    const r05OffX = R05_WORLD_ORIGIN_X - viewX;
    const r05OffY = R05_WORLD_ORIGIN_Y - viewY;
    for (let y = 0; y < 360; y++) {
      const sy = y - r05OffY;
      if (sy < 0 || sy >= steppeFloor.h) continue;
      for (let x = 0; x < 640; x++) {
        const sx = x - r05OffX;
        if (sx < 0 || sx >= steppeFloor.w) continue;
        const si = (sy * steppeFloor.w + sx) * 4;
        const sa = steppeFloor.rgba[si + 3] / 255;
        if (sa <= 0.001) continue;
        const di = (y * 640 + x) * 4;
        bridge.rgba[di] = Math.round(steppeFloor.rgba[si] * sa + bridge.rgba[di] * (1 - sa));
        bridge.rgba[di + 1] = Math.round(steppeFloor.rgba[si + 1] * sa + bridge.rgba[di + 1] * (1 - sa));
        bridge.rgba[di + 2] = Math.round(steppeFloor.rgba[si + 2] * sa + bridge.rgba[di + 2] * (1 - sa));
        bridge.rgba[di + 3] = 255;
      }
    }

    // Add R05 wind grass tufts visible along bridge zone
    for (const g of prodWindGrass) {
      const wx = R05_WORLD_ORIGIN_X + g.x;
      const wy = R05_WORLD_ORIGIN_Y + g.y;
      if (wx < viewX - 24 || wx > viewX + 664 || wy < viewY - 24 || wy > viewY + 384) continue;
      const col = Math.floor(g.phase * 6) % 6;
      const tuft = cropBitmap(grassSheet, col * 32, g.row * 28, 32, 28);
      blitAlpha(bridge, tuft, Math.round(wx - viewX - 16), Math.round(wy - viewY - 24));
    }

    // Y-sort R05 ecotone props + Mara striding east right across Rimlands NE exit (1974, 466)!
    const bridgeItems: DrawItem[] = [];
    for (const prop of prodProps) {
      const wx = R05_WORLD_ORIGIN_X + prop.x;
      const wy = R05_WORLD_ORIGIN_Y + prop.y;
      if (wx < viewX - 96 || wx > viewX + 736 || wy < viewY - 96 || wy > viewY + 456) continue;
      const spr = spritesMap.get(prop.sprite);
      if (!spr) continue;
      const img = prop.flipX ? flipHorizontal(spr) : spr;
      bridgeItems.push({
        ySort: wy,
        draw: (dst) => {
          blitAlpha(dst, img, Math.round(wx - viewX - img.w / 2), Math.round(wy - viewY - img.h + 6));
        },
      });
    }
    bridgeItems.push({
      ySort: 466,
      draw: (dst) => {
        const mx = 1974 - viewX;
        const my = 466 - viewY;
        drawGroundShadow(dst, mx, my, 16, 6);
        blitAlpha(dst, maraE, mx - 44, my - 78);
      },
    });
    bridgeItems.sort((a, b) => a.ySort - b.ySort);
    for (const it of bridgeItems) it.draw(bridge);

    savePngRgba(path.join(CAPTURES_DIR, '04_seamless_rimlands_to_r05_bridge_640x360.png'), bridge);
  }

  console.log('=== V15.2 Production Assets, Audio, JSON & Captures Complete! ===');
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  runV152ProductionBuild();
}
