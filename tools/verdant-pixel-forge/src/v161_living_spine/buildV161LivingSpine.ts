import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import {
  type SpriteBitmap,
  blitAlpha,
  createBitmap,
  hexToRgb,
  loadPngRgba,
  saveEditableVpfSource,
  savePngRgba,
} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
import { buildAllV161Audio } from './buildV161Audio';
import { buildAllV161Sprites } from './v161HandcraftedSprites';
import { buildV161HandcraftedTerrain, chunkKey } from './v161TerrainPainter';
import {
  type V161PropPlacement,
  V161_ACTIVE_CHUNKS,
  V161_CANVAS_H,
  V161_CANVAS_W,
  V161_CHUNK_PX,
  V161_ORIGIN_X,
  V161_ORIGIN_Y,
  V161_PLAYABLE_MAX_X_NORTH,
  V161_PLAYABLE_MIN_X,
  V161_PLAYABLE_MIN_Y,
  V161_REGIONAL_CODEX_ENTRIES,
  V161_SHOWCASE_WARPS,
  buildV161Colliders,
  buildV161Props,
  buildV161WaterZones,
} from './v161WorldDef';

/**
 * VERDANT SIGNAL V16.1 — Master Asset, Chunk & Offline Visual Review Builder
 * ==========================================================================
 * Produces strictly V16.1 assets:
 *   - game/assets/world/great_living_forest/sprites/      (18 bespoke handcrafted PNGs)
 *   - game/assets/world/great_living_forest/chunks/       (17 seamless 512x512 chunk PNGs + JSONs)
 *   - game/assets/world/great_living_forest/data/         (master layout manifest JSON)
 *   - game/assets/_vpf_sources/v161_living_spine/         (editable .vpf.json sources)
 *   - game/audio/{ambient,sfx}/glf_*.wav                  (4 spatial audio files)
 *   - docs/v161_living_spine/captures/                    (Pass 1/2/3 offline visual review plates)
 */

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(THIS_DIR, '../../../..');
const GAME_ROOT = path.join(REPO_ROOT, 'game');
const GLF_ASSETS_DIR = path.join(GAME_ROOT, 'assets', 'world', 'great_living_forest');
const GLF_SPRITES_DIR = path.join(GLF_ASSETS_DIR, 'sprites');
const GLF_CHUNKS_DIR = path.join(GLF_ASSETS_DIR, 'chunks');
const GLF_DATA_DIR = path.join(GLF_ASSETS_DIR, 'data');
const VPF_DIR = path.join(GAME_ROOT, 'assets', '_vpf_sources', 'v161_living_spine');
const V80_SPRITES_DIR = path.join(GAME_ROOT, 'assets', 'world', 'living_forest', 'sprites');
const MARA_IDLE_PATH = path.join(GAME_ROOT, 'assets', 'characters', 'player', 'mara_original', 'char_idle_88x88_8x4.png');
const DOCS_DIR = path.join(REPO_ROOT, 'docs', 'v161_living_spine');
const CAPTURES_DIR = path.join(DOCS_DIR, 'captures');

function flipBitmapH(src: SpriteBitmap): SpriteBitmap {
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

function cropFirstFrame(src: SpriteBitmap, frames: number): SpriteBitmap {
  if (frames <= 1) return src;
  const fw = Math.floor(src.w / frames);
  const out = createBitmap(fw, src.h);
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < fw; x++) {
      const si = (y * src.w + x) * 4;
      const di = (y * fw + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

function scaleNearest(src: SpriteBitmap, scale: number): SpriteBitmap {
  if (Math.abs(scale - 1) < 0.01) return src;
  const nw = Math.max(1, Math.round(src.w * scale));
  const nh = Math.max(1, Math.round(src.h * scale));
  const out = createBitmap(nw, nh);
  for (let y = 0; y < nh; y++) {
    const sy = Math.min(src.h - 1, Math.floor(y / scale));
    for (let x = 0; x < nw; x++) {
      const sx = Math.min(src.w - 1, Math.floor(x / scale));
      const si = (sy * src.w + sx) * 4;
      const di = (y * nw + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

function cropRegion(src: SpriteBitmap, x0: number, y0: number, w: number, h: number): SpriteBitmap {
  const out = createBitmap(w, h);
  for (let y = 0; y < h; y++) {
    const sy = y0 + y;
    if (sy < 0 || sy >= src.h) continue;
    for (let x = 0; x < w; x++) {
      const sx = x0 + x;
      if (sx < 0 || sx >= src.w) continue;
      const si = (sy * src.w + sx) * 4;
      const di = (y * w + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

function renderOfflineComposites(
  fullTerrain: SpriteBitmap,
  v161Sprites: Record<string, SpriteBitmap>,
  props: readonly V161PropPlacement[],
  passTag: string,
): void {
  fs.mkdirSync(CAPTURES_DIR, { recursive: true });

  // Compose continuous V16.1 + S01 northern strip (x = -512..2048, y = -1536..+640 = 2560x2176)
  const compW = V161_CANVAS_W;
  const compH = 2176;
  const comp = createBitmap(compW, compH);

  // Fill deep canopy base
  const bg = hexToRgb('#10261e');
  for (let i = 0; i < comp.rgba.length; i += 4) {
    comp.rgba[i] = bg.r;
    comp.rgba[i + 1] = bg.g;
    comp.rgba[i + 2] = bg.b;
    comp.rgba[i + 3] = 255;
  }

  // Blit real S01 v80_living_floor_2304x1536.png at exact world origin (0, 0) so we inspect the REAL S01->S02 seam!
  const s01FloorPath = path.join(V80_SPRITES_DIR, 'v80_living_floor_2304x1536.png');
  if (fs.existsSync(s01FloorPath)) {
    const s01Floor = loadPngRgba(s01FloorPath);
    blitAlpha(comp, s01Floor, 0 - V161_ORIGIN_X, 0 - V161_ORIGIN_Y);
  }

  // Overlay our V16.1 continuous painterly terrain (feathered seamlessly over S01 y = 205..336!)
  blitAlpha(comp, fullTerrain, 0, 0);

  // Load V80 reused sprites on demand
  const v80Cache: Record<string, SpriteBitmap> = {};
  const loadSprite = (p: V161PropPlacement): SpriteBitmap | null => {
    let raw: SpriteBitmap | undefined = v161Sprites[p.sprite];
    if (!raw && p.source === 'v80') {
      if (!v80Cache[p.sprite]) {
        const fp = path.join(V80_SPRITES_DIR, p.sprite);
        if (fs.existsSync(fp)) v80Cache[p.sprite] = loadPngRgba(fp);
      }
      raw = v80Cache[p.sprite];
    }
    if (!raw) return null;
    let bmp = cropFirstFrame(raw, p.animFrames ?? 1);
    if (p.flipH) bmp = flipBitmapH(bmp);
    if (p.scale && Math.abs(p.scale - 1) > 0.01) bmp = scaleNearest(bmp, p.scale);
    return bmp;
  };

  // Draw ground overlays & animated water layers first
  for (const p of props) {
    if (p.layer !== 'water_anim' && p.layer !== 'ground_overlay') continue;
    const sp = loadSprite(p);
    if (!sp) continue;
    blitAlpha(comp, sp, Math.round(p.x - V161_ORIGIN_X - sp.w * 0.5), Math.round(p.y - V161_ORIGIN_Y - sp.h * 0.5));
  }

  // Draw S01's preserved L04 Exposed Root Archway (1118, 472), L03 Waystone (1694, 466) & capped arch redwood for real seam context!
  const ysortItems: Array<{ y: number; bmp: SpriteBitmap; x: number }> = [];
  const canopyItems: Array<{ y: number; bmp: SpriteBitmap; x: number }> = [];
  for (const [fname, wx, wy] of [
    ['root_arch.png', 1118, 472],
    ['waystone_landmark.png', 1694, 466],
    ['titan_buttress.png', 926, 386],
  ] as Array<[string, number, number]>) {
    const fp = path.join(V80_SPRITES_DIR, fname);
    if (fs.existsSync(fp)) {
      ysortItems.push({ y: wy, x: wx, bmp: loadPngRgba(fp) });
    }
  }
  const archCrownPath = path.join(V80_SPRITES_DIR, 'crown_dome_a.png');
  if (fs.existsSync(archCrownPath)) {
    canopyItems.push({ y: 386 - 216, x: 932, bmp: loadPngRgba(archCrownPath) });
  }

  // Add authentic untouched 88x88 Mara idle frame at each showcase spot to inspect exact in-game scale & readability!
  let maraFrame: SpriteBitmap | null = null;
  if (fs.existsSync(MARA_IDLE_PATH)) {
    const maraSheet = loadPngRgba(MARA_IDLE_PATH);
    maraFrame = cropRegion(maraSheet, 0, 0, 88, 88); // Row 0 (front/south-facing clarity)
  }

  for (const p of props) {
    const sp = loadSprite(p);
    if (!sp) continue;
    if (p.layer === 'ysort') {
      ysortItems.push({ y: p.y, x: p.x, bmp: sp });
    } else if (p.layer === 'canopy') {
      canopyItems.push({ y: p.y, x: p.x, bmp: sp });
    }
  }
  if (maraFrame) {
    for (const w of V161_SHOWCASE_WARPS) {
      ysortItems.push({ y: w.y, x: w.x, bmp: maraFrame });
    }
  }

  ysortItems.sort((a, b) => a.y - b.y);
  for (const item of ysortItems) {
    const dx = Math.round(item.x - V161_ORIGIN_X - item.bmp.w * 0.5);
    const dy = Math.round(item.y - V161_ORIGIN_Y - item.bmp.h + 14);
    blitAlpha(comp, item.bmp, dx, dy);
  }
  // Draw overhead paired tree crowns cleanly ABOVE trunks (matches Godot CanopyLayer!)
  for (const cItem of canopyItems) {
    const dx = Math.round(cItem.x - V161_ORIGIN_X - cItem.bmp.w * 0.5);
    const dy = Math.round(cItem.y - V161_ORIGIN_Y - cItem.bmp.h * 0.5);
    blitAlpha(comp, cItem.bmp, dx, dy);
  }

  // Save downscaled half-res full-world overview (1280x1088) for Pass composition check
  const overview = scaleNearest(comp, 0.5);
  savePngRgba(path.join(CAPTURES_DIR, `${passTag}_00_full_world_overview_offline.png`), overview);

  // Save 4 native 640x360 viewport crops (scaled 2x -> 1280x720 nearest-neighbor crisp inspection!)
  const viewports: Array<{ name: string; cx: number; cy: number }> = [
    { name: '01_s01_to_s02_archway_gateway', cx: 1112, cy: 230 },
    { name: '02_s02_resonance_amphitheater', cx: 1180, cy: -650 },
    { name: '03_s04_hollow_log_river_bridge', cx: -70, cy: -680 },
    { name: '04_s04_chime_falls_plunge_basin', cx: 8, cy: -1150 },
  ];
  for (const vp of viewports) {
    const x0 = Math.round(vp.cx - V161_ORIGIN_X - 320);
    const y0 = Math.round(vp.cy - V161_ORIGIN_Y - 180);
    const nativeShot = cropRegion(comp, x0, y0, 640, 360);
    const crisp2x = scaleNearest(nativeShot, 2.0);
    savePngRgba(path.join(CAPTURES_DIR, `${passTag}_${vp.name}_offline_2x.png`), crisp2x);
  }

  // On Pass 3, automatically assemble a crisp side-by-side Pass 1 vs Pass 3 Before/After Progression Plate!
  if (passTag === 'pass3') {
    const pairs: Array<string> = [
      '01_s01_to_s02_archway_gateway_offline_2x.png',
      '02_s02_resonance_amphitheater_offline_2x.png',
      '03_s04_hollow_log_river_bridge_offline_2x.png',
      '04_s04_chime_falls_plunge_basin_offline_2x.png',
    ];
    const tileW = 640;
    const tileH = 360;
    const gap = 12;
    const boardW = tileW * 2 + gap * 3;
    const boardH = tileH * pairs.length + gap * (pairs.length + 1);
    const board = createBitmap(boardW, boardH);
    for (let i = 0; i < board.rgba.length; i += 4) {
      board.rgba[i] = 16;
      board.rgba[i + 1] = 26;
      board.rgba[i + 2] = 22;
      board.rgba[i + 3] = 255;
    }
    for (let idx = 0; idx < pairs.length; idx++) {
      const p1Path = path.join(CAPTURES_DIR, `pass1_${pairs[idx]}`);
      const p3Path = path.join(CAPTURES_DIR, `pass3_${pairs[idx]}`);
      if (!fs.existsSync(p1Path) || !fs.existsSync(p3Path)) continue;
      const p1Half = scaleNearest(loadPngRgba(p1Path), 0.5);
      const p3Half = scaleNearest(loadPngRgba(p3Path), 0.5);
      const rowY = gap + idx * (tileH + gap);
      blitAlpha(board, p1Half, gap, rowY);
      blitAlpha(board, p3Half, gap * 2 + tileW, rowY);
    }
    savePngRgba(path.join(CAPTURES_DIR, 'comparison_pass1_vs_pass3_offline.png'), board);
  }
}

export function runV161Build(passTag = 'pass1'): void {
  fs.mkdirSync(GLF_SPRITES_DIR, { recursive: true });
  fs.mkdirSync(GLF_CHUNKS_DIR, { recursive: true });
  fs.mkdirSync(GLF_DATA_DIR, { recursive: true });
  fs.mkdirSync(VPF_DIR, { recursive: true });

  console.log(`[V16.1] Building handcrafted V16.1 Living Spine sprites...`);
  const sprites = buildAllV161Sprites();
  const spriteNames = Object.keys(sprites).sort();
  let totalSpriteVramBytes = 0;
  for (const fname of spriteNames) {
    const bmp = sprites[fname];
    savePngRgba(path.join(GLF_SPRITES_DIR, fname), bmp);
    saveEditableVpfSource(
      path.join(VPF_DIR, fname.replace(/\.png$/, '.vpf.json')),
      fname.replace(/\.png$/, ''),
      bmp,
      { tags: ['v16.1', 'great_living_forest', 'handcrafted'] },
    );
    totalSpriteVramBytes += bmp.w * bmp.h * 4;
  }

  console.log(`[V16.1] Painting continuous handcrafted S02 + Lower S04 terrain & river field...`);
  const props = buildV161Props();
  const colliders = buildV161Colliders();
  const waterZones = buildV161WaterZones();
  const terrain = buildV161HandcraftedTerrain(props);

  // Assign each prop & collider cleanly to its owning 512x512 chunk (zero duplication!)
  const chunkPropMap: Record<string, V161PropPlacement[]> = {};
  for (const ch of V161_ACTIVE_CHUNKS) chunkPropMap[chunkKey(ch)] = [];

  for (const prop of props) {
    // A separately placed crown must share its trunk's lifetime even when the
    // canopy anchor lies across a chunk boundary.
    const base = prop.id.endsWith('_crown') ? props.find(candidate => candidate.id === prop.id.slice(0, -6)) : undefined;
    const owner = base ?? prop;
    const cx = Math.floor(owner.x / V161_CHUNK_PX);
    const cy = Math.floor(owner.y / V161_CHUNK_PX);
    const key = `${cx}_${cy}`;
    if (chunkPropMap[key]) {
      chunkPropMap[key].push(prop);
    } else {
      // Snap edge props cleanly into closest active chunk
      let bestKey = chunkKey(V161_ACTIVE_CHUNKS[0]);
      let bestD = Infinity;
      for (const ch of V161_ACTIVE_CHUNKS) {
        const d = Math.hypot(prop.x - (ch.cx + 0.5) * V161_CHUNK_PX, prop.y - (ch.cy + 0.5) * V161_CHUNK_PX);
        if (d < bestD) {
          bestD = d;
          bestKey = chunkKey(ch);
        }
      }
      chunkPropMap[bestKey].push(prop);
    }
  }

  let totalTufts = 0;
  const chunkSummaries: Array<Record<string, unknown>> = [];
  for (const ch of V161_ACTIVE_CHUNKS) {
    const key = chunkKey(ch);
    const plate = terrain.chunkPlates[key];
    const plateFile = `chunk_${key}.png`;
    savePngRgba(path.join(GLF_CHUNKS_DIR, plateFile), plate);

    const chProps = chunkPropMap[key] ?? [];
    const chTufts = terrain.chunkTufts[key] ?? [];
    totalTufts += chTufts.length;

    const chunkPayload = {
      version: 'v16.1',
      cx: ch.cx,
      cy: ch.cy,
      worldOrigin: [ch.cx * V161_CHUNK_PX, ch.cy * V161_CHUNK_PX],
      chunkPx: V161_CHUNK_PX,
      subregion: ch.subregion,
      featheredGateway: Boolean(ch.featheredGateway),
      floorTexture: `res://assets/world/great_living_forest/chunks/${plateFile}`,
      props: chProps,
      tufts: chTufts,
    };
    fs.writeFileSync(path.join(GLF_CHUNKS_DIR, `chunk_${key}.json`), JSON.stringify(chunkPayload, null, 2));
    chunkSummaries.push({
      key,
      cx: ch.cx,
      cy: ch.cy,
      subregion: ch.subregion,
      featheredGateway: Boolean(ch.featheredGateway),
      propCount: chProps.length,
      tuftCount: chTufts.length,
    });
  }

  // Write master V16.1 manifest
  const manifest = {
    version: 'v16.1',
    milestone: 'The Living Spine Foundation (S01 Gateway + S02 Chime Meadows + Lower S04 Reed-Chime Gorge)',
    chunkPx: V161_CHUNK_PX,
    bounds: {
      originX: V161_ORIGIN_X,
      originY: V161_ORIGIN_Y,
      playableMinX: V161_PLAYABLE_MIN_X,
      playableMaxXNorth: V161_PLAYABLE_MAX_X_NORTH,
      playableMinY: V161_PLAYABLE_MIN_Y,
    },
    activeChunks: chunkSummaries,
    colliders,
    waterZones,
    codexEntries: V161_REGIONAL_CODEX_ENTRIES,
    showcaseWarps: V161_SHOWCASE_WARPS,
    stats: {
      chunkCount: V161_ACTIVE_CHUNKS.length,
      spriteCount: spriteNames.length,
      propCount: props.length,
      tuftCount: totalTufts,
      spriteAtlasVramMB: Number((totalSpriteVramBytes / (1024 * 1024)).toFixed(2)),
      max3x3FloorVramMB: Number(((9 * V161_CHUNK_PX * V161_CHUNK_PX * 4) / (1024 * 1024)).toFixed(2)),
    },
  };
  fs.writeFileSync(path.join(GLF_DATA_DIR, 'v161_living_spine_manifest.json'), JSON.stringify(manifest, null, 2));

  console.log(`[V16.1] Synthesizing spatial meadow, cascade & amphitheater audio...`);
  const audioFiles = buildAllV161Audio(GAME_ROOT);

  console.log(`[V16.1] Rendering ${passTag} offline visual inspection plates...`);
  renderOfflineComposites(terrain.fullCanvas, sprites, props, passTag);

  console.log(
    `[V16.1] BUILD COMPLETE (${passTag})! Sprites=${spriteNames.length} (${manifest.stats.spriteAtlasVramMB} MB), ` +
      `Chunks=${V161_ACTIVE_CHUNKS.length} (3x3 peak floor=${manifest.stats.max3x3FloorVramMB} MB), ` +
      `Props=${props.length}, Tufts=${totalTufts}, Audio=${audioFiles.length}`,
  );
}

const cliPass = process.argv[2] || 'pass1';
runV161Build(cliPass);
