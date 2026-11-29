/**
 * VERDANT SIGNAL — Master Asset Library Preview Contact Sheet Generator
 *
 * Reads ASSET_LIBRARY_CATALOG.json (read-only) and renders crisp visual preview contact sheets
 * for every major asset category into docs/asset-library/previews/ AND mirrors them into
 * /tmp/VERDANT_SIGNAL_MASTER_ASSET_LIBRARY/00_MASTER_INDEX/previews/.
 *
 * - Small pixel-art sprites are upscaled via exact nearest-neighbor over a dark transparency grid
 *   (preserving crisp pixel edges and alpha readability).
 * - Large floors, atlas plates, and QA proofs are area-averaged downscaled.
 * - Audio waveforms are rendered from real 16-bit PCM WAV samples read directly from game/audio/.
 * - ZERO original files are modified, converted, compressed, or altered.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AtlasCanvas, hexToRgba, type RGBA } from '../v140_world_atlas/atlasCanvas';
import { loadPngRgba, type SpriteBitmap } from '../v90_broken_shore/v90PaletteAndExtractor';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const CATALOG_PATH = path.join(REPO_ROOT, 'docs/asset-library/ASSET_LIBRARY_CATALOG.json');
const PREVIEWS_OUT = path.join(REPO_ROOT, 'docs/asset-library/previews');
const STAGING_PREVIEWS = '/tmp/VERDANT_SIGNAL_MASTER_ASSET_LIBRARY/00_MASTER_INDEX/previews';

interface CatalogAsset {
  asset_id: string;
  asset_name: string;
  category: string;
  drive_folder: string;
  original_file_path: string;
  file_format: string;
  dimensions_resolution: string;
  animation_frame_count: string;
  associated_milestone: string;
  approval_status: string;
  size_bytes: number;
}

const BG_DARK: RGBA = hexToRgba('#0D1419');
const PANEL_BG: RGBA = hexToRgba('#141E26');
const CHECK_A: RGBA = hexToRgba('#18242E');
const CHECK_B: RGBA = hexToRgba('#1E2D39');
const BORDER_SUB: RGBA = hexToRgba('#2D4250');
const BORDER_GOLD: RGBA = hexToRgba('#B89B5E');
const TEXT_MAIN: RGBA = hexToRgba('#EBF2F5');
const TEXT_MUTED: RGBA = hexToRgba('#93AABB');
const TEXT_GOLD: RGBA = hexToRgba('#E6CA82');

const STATUS_COLORS: Record<string, RGBA> = {
  PRODUCTION_APPROVED: hexToRgba('#2D9D6A'),
  USER_APPROVED: hexToRgba('#2E8BC0'),
  STUDY: hexToRgba('#8E6BBF'),
  EXPERIMENTAL: hexToRgba('#C98838'),
  SUPERSEDED: hexToRgba('#788692'),
  DEPRECATED: hexToRgba('#B84A4A'),
  UNVERIFIED: hexToRgba('#555555'),
};

function drawChecker(c: AtlasCanvas, x0: number, y0: number, w: number, h: number, cell = 8): void {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const parity = ((Math.floor(x / cell) + Math.floor(y / cell)) & 1) === 0;
      c.setPixel(x0 + x, y0 + y, parity ? CHECK_A : CHECK_B);
    }
  }
}

function alphaBlendPixel(c: AtlasCanvas, x: number, y: number, src: RGBA): void {
  if (x < 0 || y < 0 || x >= c.w || y >= c.h || src[3] === 0) return;
  const idx = (y * c.w + x) * 4;
  if (src[3] === 255) {
    c.rgba[idx] = src[0];
    c.rgba[idx + 1] = src[1];
    c.rgba[idx + 2] = src[2];
    c.rgba[idx + 3] = 255;
    return;
  }
  const a = src[3] / 255;
  const ia = 1 - a;
  c.rgba[idx] = Math.round(src[0] * a + c.rgba[idx]! * ia);
  c.rgba[idx + 1] = Math.round(src[1] * a + c.rgba[idx + 1]! * ia);
  c.rgba[idx + 2] = Math.round(src[2] * a + c.rgba[idx + 2]! * ia);
  c.rgba[idx + 3] = 255;
}

function blitFitSprite(
  dst: AtlasCanvas,
  src: SpriteBitmap,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
): void {
  const pad = 6;
  const maxW = Math.max(8, boxW - pad * 2);
  const maxH = Math.max(8, boxH - pad * 2);
  const ratio = Math.min(maxW / src.w, maxH / src.h);

  // Use crisp integer nearest-neighbor scaling when upscaling pixel art
  if (ratio >= 1.0) {
    const scale = Math.max(1, Math.min(8, Math.floor(ratio)));
    const dw = src.w * scale;
    const dh = src.h * scale;
    const ox = boxX + Math.floor((boxW - dw) / 2);
    const oy = boxY + Math.floor((boxH - dh) / 2);
    for (let sy = 0; sy < src.h; sy++) {
      for (let sx = 0; sx < src.w; sx++) {
        const i = (sy * src.w + sx) * 4;
        const a = src.rgba[i + 3]!;
        if (a === 0) continue;
        const px: RGBA = [src.rgba[i]!, src.rgba[i + 1]!, src.rgba[i + 2]!, a];
        for (let ky = 0; ky < scale; ky++) {
          for (let kx = 0; kx < scale; kx++) {
            alphaBlendPixel(dst, ox + sx * scale + kx, oy + sy * scale + ky, px);
          }
        }
      }
    }
    return;
  }

  // Area-averaged alpha-premultiplied downscale for large sheets / floors / maps
  const dw = Math.max(1, Math.round(src.w * ratio));
  const dh = Math.max(1, Math.round(src.h * ratio));
  const ox = boxX + Math.floor((boxW - dw) / 2);
  const oy = boxY + Math.floor((boxH - dh) / 2);
  const scaleX = src.w / dw;
  const scaleY = src.h / dh;

  for (let y = 0; y < dh; y++) {
    const iy0 = Math.floor(y * scaleY);
    const iy1 = Math.min(src.h - 1, Math.floor((y + 1) * scaleY));
    for (let x = 0; x < dw; x++) {
      const ix0 = Math.floor(x * scaleX);
      const ix1 = Math.min(src.w - 1, Math.floor((x + 1) * scaleX));
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let aSum = 0;
      let cnt = 0;
      for (let sy = iy0; sy <= iy1; sy++) {
        for (let sx = ix0; sx <= ix1; sx++) {
          const i = (sy * src.w + sx) * 4;
          const a = src.rgba[i + 3]!;
          rSum += src.rgba[i]! * (a / 255);
          gSum += src.rgba[i + 1]! * (a / 255);
          bSum += src.rgba[i + 2]! * (a / 255);
          aSum += a;
          cnt++;
        }
      }
      if (cnt > 0 && aSum > 0) {
        const avgA = aSum / cnt;
        const aNorm = avgA / 255;
        const px: RGBA = [
          Math.min(255, Math.round(rSum / cnt / Math.max(0.01, aNorm))),
          Math.min(255, Math.round(gSum / cnt / Math.max(0.01, aNorm))),
          Math.min(255, Math.round(bSum / cnt / Math.max(0.01, aNorm))),
          Math.round(avgA),
        ];
        alphaBlendPixel(dst, ox + x, oy + y, px);
      }
    }
  }
}

function truncText(s: string, maxChars: number): string {
  return s.length <= maxChars ? s : s.slice(0, maxChars - 2) + '..';
}

function renderSpriteGridSheet(
  outName: string,
  title: string,
  subtitle: string,
  items: CatalogAsset[],
  cols: number,
  cellW: number,
  cellH: number
): void {
  const headerH = 82;
  const footerH = 34;
  const margin = 20;
  const gap = 14;
  const rows = Math.max(1, Math.ceil(items.length / cols));
  const width = margin * 2 + cols * cellW + (cols - 1) * gap;
  const height = headerH + margin + rows * cellH + (rows - 1) * gap + footerH + 10;

  const c = new AtlasCanvas(width, height, BG_DARK);

  // Header bar
  c.fillRect(0, 0, width, headerH, hexToRgba('#101A22'));
  c.fillRect(0, headerH - 2, width, 2, BORDER_GOLD);
  c.drawText(title, margin, 16, TEXT_GOLD, 2);
  c.drawText(subtitle, margin, 48, TEXT_MUTED, 1);
  const countBadge = `${items.length} ASSETS SHOWN`;
  c.drawText(countBadge, width - margin - countBadge.length * 6 - 12, 24, TEXT_MAIN, 1);

  const imgAreaH = cellH - 58;
  const maxLabelChars = Math.max(18, Math.floor((cellW - 14) / 6));

  items.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x0 = margin + col * (cellW + gap);
    const y0 = headerH + margin + row * (cellH + gap);

    // Card shell
    c.fillRect(x0, y0, cellW, cellH, PANEL_BG);
    c.strokeRect(x0, y0, cellW, cellH, BORDER_SUB, 1);

    // Transparency checker preview box
    drawChecker(c, x0 + 4, y0 + 4, cellW - 8, imgAreaH - 4, 8);

    const fullPath = path.join(REPO_ROOT, item.original_file_path);
    if (fs.existsSync(fullPath) && item.original_file_path.endsWith('.png')) {
      try {
        const bmp = loadPngRgba(fullPath);
        blitFitSprite(c, bmp, x0 + 4, y0 + 4, cellW - 8, imgAreaH - 4);
      } catch {
        c.drawText('PNG LOAD ERR', x0 + 12, y0 + 20, hexToRgba('#E05A5A'), 1);
      }
    }

    // Status pill top-right
    const stCol = STATUS_COLORS[item.approval_status] ?? hexToRgba('#555555');
    const stShort =
      item.approval_status === 'PRODUCTION_APPROVED'
        ? 'PROD'
        : item.approval_status === 'USER_APPROVED'
          ? 'USER'
          : item.approval_status.slice(0, 6);
    const pillW = stShort.length * 6 + 10;
    c.fillRect(x0 + cellW - pillW - 6, y0 + 6, pillW, 14, stCol);
    c.drawText(stShort, x0 + cellW - pillW - 1, y0 + 9, TEXT_MAIN, 1);

    // Caption area
    const capY = y0 + imgAreaH + 4;
    c.fillRect(x0 + 1, capY - 2, cellW - 2, 1, BORDER_SUB);
    c.drawText(truncText(item.asset_name, maxLabelChars), x0 + 7, capY + 4, TEXT_MAIN, 1);
    const dimShort = item.dimensions_resolution.split('(')[0]?.trim() ?? item.dimensions_resolution;
    const meta1 = `${item.asset_id} | ${item.associated_milestone} | ${dimShort}`;
    c.drawText(truncText(meta1, maxLabelChars), x0 + 7, capY + 19, TEXT_GOLD, 1);
    const meta2 = `${item.category.split('/').pop()?.trim() ?? ''} | ${item.animation_frame_count}`;
    c.drawText(truncText(meta2, maxLabelChars), x0 + 7, capY + 34, TEXT_MUTED, 1);
  });

  // Footer
  c.fillRect(0, height - footerH, width, footerH, hexToRgba('#101A22'));
  c.fillRect(0, height - footerH, width, 1, BORDER_SUB);
  c.drawText(
    'VERDANT SIGNAL MASTER ASSET LIBRARY v1.0 | PREVIEW CONTACT SHEET (ORIGINALS PRESERVED FULL-RES SEPARATELY)',
    margin,
    height - footerH + 12,
    TEXT_MUTED,
    1
  );

  saveSheet(c, outName);
}

function readWavSamples(wavPath: string): { sampleRate: number; channels: number; bits: number; samples: Float32Array } | null {
  const buf = fs.readFileSync(wavPath);
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF') return null;
  const channels = buf.readUInt16LE(22);
  const sampleRate = buf.readUInt32LE(24);
  const bits = buf.readUInt16LE(34);
  // Find 'data' chunk
  let off = 12;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    const sz = buf.readUInt32LE(off + 4);
    if (id === 'data') {
      const start = off + 8;
      const bytesPerSample = Math.max(1, bits / 8);
      const count = Math.floor(Math.min(sz, buf.length - start) / bytesPerSample);
      const samples = new Float32Array(count);
      if (bits === 16) {
        for (let i = 0; i < count; i++) {
          samples[i] = buf.readInt16LE(start + i * 2) / 32768;
        }
      }
      return { sampleRate, channels, bits, samples };
    }
    off += 8 + sz;
  }
  return null;
}

function renderAudioAndUiCard(
  audioAssets: CatalogAsset[],
  shaderAssets: CatalogAsset[],
  uiAssets: CatalogAsset[]
): void {
  const wavs = audioAssets.filter((a) => a.file_format === '.wav');
  const width = 1600;
  const rowH = 56;
  const headerH = 82;
  const audioSectionH = 44 + wavs.length * rowH + 16;
  const bottomH = 270;
  const height = headerH + audioSectionH + bottomH + 40;

  const c = new AtlasCanvas(width, height, BG_DARK);
  c.fillRect(0, 0, width, headerH, hexToRgba('#101A22'));
  c.fillRect(0, headerH - 2, width, 2, BORDER_GOLD);
  c.drawText('08 AUDIO WAVEFORMS, 07 SHADERS & 09 UI INVENTORY', 24, 16, TEXT_GOLD, 2);
  c.drawText(
    'Real PCM waveforms decoded directly from lossless production .wav files + live Godot 4 shader & UI index',
    24,
    48,
    TEXT_MUTED,
    1
  );

  // Audio section
  const secY = headerH + 16;
  c.drawText(`PRODUCTION AUDIO TRACKS (${wavs.length} WAV FILES + BUS LAYOUT)`, 24, secY, TEXT_MAIN, 1);

  const waveX = 480;
  const waveW = 720;
  wavs.forEach((wav, idx) => {
    const y = secY + 24 + idx * rowH;
    c.fillRect(24, y, width - 48, rowH - 6, PANEL_BG);
    c.strokeRect(24, y, width - 48, rowH - 6, BORDER_SUB, 1);

    const isAmb = wav.drive_folder.includes('Ambient');
    const isWild = wav.drive_folder.includes('Wildlife');
    const col: RGBA = isAmb ? hexToRgba('#38A89D') : isWild ? hexToRgba('#D9A441') : hexToRgba('#5B9BD5');

    c.fillRect(24, y, 6, rowH - 6, col);
    c.drawText(`${wav.asset_id}  ${wav.asset_name}`, 40, y + 10, TEXT_MAIN, 1);
    c.drawText(`${wav.drive_folder}  |  ${wav.associated_milestone}`, 40, y + 28, TEXT_MUTED, 1);

    // Waveform box
    const wy = y + 6;
    const wh = rowH - 18;
    c.fillRect(waveX, wy, waveW, wh, hexToRgba('#0B1217'));
    c.strokeRect(waveX, wy, waveW, wh, BORDER_SUB, 1);
    const midY = wy + Math.floor(wh / 2);
    c.fillRect(waveX + 1, midY, waveW - 2, 1, hexToRgba('#233542'));

    const fullPath = path.join(REPO_ROOT, wav.original_file_path);
    const decoded = readWavSamples(fullPath);
    if (decoded && decoded.samples.length > 0) {
      const binSize = Math.max(1, Math.floor(decoded.samples.length / (waveW - 4)));
      for (let bx = 0; bx < waveW - 4; bx++) {
        const s0 = bx * binSize;
        const s1 = Math.min(decoded.samples.length, s0 + binSize);
        let peak = 0;
        for (let k = s0; k < s1; k++) {
          const v = Math.abs(decoded.samples[k]!);
          if (v > peak) peak = v;
        }
        const barH = Math.max(1, Math.round(peak * (wh / 2 - 2)));
        c.fillRect(waveX + 2 + bx, midY - barH, 1, barH * 2 + 1, col);
      }
    }

    // Spec column
    c.drawText(truncText(wav.dimensions_resolution, 54), waveX + waveW + 16, y + 12, TEXT_GOLD, 1);
    c.drawText(`SIZE: ${(wav.size_bytes / 1024).toFixed(1)} KB  |  STATUS: ${wav.approval_status}`, waveX + waveW + 16, y + 29, TEXT_MUTED, 1);
  });

  // Bottom twin cards: Shaders & UI
  const botY = headerH + audioSectionH + 14;
  const halfW = Math.floor((width - 64) / 2);

  // Shaders panel
  c.fillRect(24, botY, halfW, bottomH, PANEL_BG);
  c.strokeRect(24, botY, halfW, bottomH, BORDER_GOLD, 1);
  c.drawText(`PRODUCTION GODOT 4 SHADERS (${shaderAssets.length} .GDSHADER FILES)`, 38, botY + 14, TEXT_GOLD, 1);
  shaderAssets.forEach((sh, i) => {
    const sy = botY + 40 + i * 28;
    c.fillRect(38, sy, 6, 16, hexToRgba('#2D9D6A'));
    c.drawText(`${sh.asset_id}  ${sh.asset_name}`, 52, sy + 2, TEXT_MAIN, 1);
    c.drawText(`${sh.associated_milestone} | ${(sh.size_bytes / 1024).toFixed(1)} KB`, 52, sy + 14, TEXT_MUTED, 1);
  });

  // UI + Bus layout panel
  const rx = 24 + halfW + 16;
  c.fillRect(rx, botY, halfW, bottomH, PANEL_BG);
  c.strokeRect(rx, botY, halfW, bottomH, BORDER_GOLD, 1);
  c.drawText(`UI / HUD & AUDIO BUS CONFIGURATION (${uiAssets.length + 1} FILES)`, rx + 14, botY + 14, TEXT_GOLD, 1);
  const uiList = [...uiAssets, ...audioAssets.filter((a) => a.file_format === '.tres')];
  uiList.forEach((u, i) => {
    const uy = botY + 40 + i * 42;
    c.fillRect(rx + 14, uy, 6, 26, hexToRgba('#2E8BC0'));
    c.drawText(`${u.asset_id}  ${u.asset_name} (${u.file_format})`, rx + 28, uy + 2, TEXT_MAIN, 1);
    c.drawText(`${u.drive_folder} | ${u.associated_milestone} | ${u.approval_status}`, rx + 28, uy + 16, TEXT_MUTED, 1);
  });

  c.drawText(
    'NOTE: Music, Weather-dedicated audio beds, and Raster UI Menu Atlases are not yet authored as of V14.1.',
    rx + 14,
    botY + bottomH - 26,
    TEXT_GOLD,
    1
  );

  saveSheet(c, '08_preview_audio_and_ui_card.png');
}

function saveSheet(c: AtlasCanvas, filename: string): void {
  fs.mkdirSync(PREVIEWS_OUT, { recursive: true });
  fs.mkdirSync(STAGING_PREVIEWS, { recursive: true });
  const repoOut = path.join(PREVIEWS_OUT, filename);
  c.savePng(repoOut);
  fs.copyFileSync(repoOut, path.join(STAGING_PREVIEWS, filename));
  const sz = fs.statSync(repoOut).size;
  console.log(`  Rendered preview sheet: ${filename} (${c.w}x${c.h}, ${(sz / 1024).toFixed(1)} KB)`);
}

function main(): void {
  console.log('=== RENDERING MASTER ASSET LIBRARY PREVIEW CONTACT SHEETS ===');
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8')) as { assets: CatalogAsset[] };
  const pngs = catalog.assets.filter((a) => a.file_format === '.png');

  // 01. Characters
  renderSpriteGridSheet(
    '01_preview_characters.png',
    '01 CHARACTERS — MARA LIN PRODUCTION SHEETS & STUDIES',
    'Unmodified 88x88 Hero Sprite Sheets (Protected) + 128x128 Concepts & Resolution Feasibility Prototypes',
    pngs.filter((a) => a.drive_folder.startsWith('01_CHARACTERS/')),
    4,
    360,
    270
  );

  // 02. Environments & V14.1 Canon World Atlas
  renderSpriteGridSheet(
    '02_preview_environments_and_atlas.png',
    '02 ENVIRONMENTS — BIOME FLOORS & V14.1 CANON WORLD ATLAS',
    'Broken Shore (R01) + Living Forest (R02) Production Floors + All 9 Authoritative V14.1 World Atlas Plates',
    pngs.filter((a) => a.drive_folder.startsWith('02_ENVIRONMENTS/')),
    3,
    520,
    360
  );

  // 03. Terrain, Tiles & V12.0 Artisanal Sand
  renderSpriteGridSheet(
    '03_preview_terrain_tiles_and_sand.png',
    '03 TERRAIN & TILES — ARTISANAL SAND, TILESETS, ROCKS & SHORELINES',
    'V12.0 10-Variety Artisanal Sand + M01 Wang Tilesets + Grass Tufts + Basalt Cliffs/Boulders + Surf & Coral',
    pngs.filter((a) => a.drive_folder.startsWith('03_TERRAIN_AND_TILES/')),
    5,
    310,
    220
  );

  // 04. Flora & Trees
  renderSpriteGridSheet(
    '04_preview_flora_and_trees.png',
    '04 FLORA — TREES, CANOPY TITANS, PLANTS, FLOWERS & FUNGI',
    'Living Forest Trees/Titans/Ferns/Bushes + Broken Shore Coastal Kelp/Shrubs + M01 Reedwood/Flora + V11 Mycelium',
    pngs.filter((a) => a.drive_folder.startsWith('04_FLORA/')),
    6,
    260,
    225
  );

  // 05. Fauna & Wildlife
  renderSpriteGridSheet(
    '05_preview_fauna_and_wildlife.png',
    '05 FAUNA — CREATURES, WILDLIFE & ANIMATION SHEETS',
    'Crisp Upscaled Multi-Frame Pixel-Art Wildlife Sheets (Living Forest Critters, Coastal Fauna & Spore Moths)',
    pngs.filter((a) => a.drive_folder.startsWith('05_FAUNA/')),
    3,
    460,
    310
  );

  // 06. Props & Landmarks
  renderSpriteGridSheet(
    '06_preview_props_and_landmarks.png',
    '06 PROPS & LANDMARKS — WRECKAGE, EQUIPMENT & STRUCTURES',
    'UNV Meridian Hull/Interior/Debris + Survey Equipment + Ancient Waymarkers + Drop-Pod Clearing + Blight Traces',
    pngs.filter((a) => a.drive_folder.startsWith('06_PROPS_AND_LANDMARKS/')),
    4,
    350,
    255
  );

  // 07. Visual Effects & Lighting
  renderSpriteGridSheet(
    '07_preview_vfx_and_lighting.png',
    '07 VISUAL EFFECTS — V13.0 MAGICAL LIGHTING, PARTICLES & VFX',
    'V13.0 Sun Shafts, Canopy Dapple, Lightmaps & Sun Motes + V8.0 Sunbeams/Biolum Halo + AST-007 Rings/Shadows',
    pngs.filter((a) => a.drive_folder.startsWith('07_VISUAL_EFFECTS/')),
    4,
    360,
    260
  );

  // 08. Audio Waveforms + Shaders + UI
  renderAudioAndUiCard(
    catalog.assets.filter((a) => a.drive_folder.startsWith('08_AUDIO/')),
    catalog.assets.filter((a) => a.drive_folder === '07_VISUAL_EFFECTS/Shaders'),
    catalog.assets.filter((a) => a.drive_folder.startsWith('09_UI_AND_INTERFACE/'))
  );

  // 09. Reference, Before/After & QA Composites (curated top 20 key sheets so layout stays ultra-legible)
  const refAll = pngs.filter((a) => a.drive_folder.startsWith('11_REFERENCE_AND_PRESENTATION/'));
  const refCurated = refAll.filter(
    (a) =>
      a.drive_folder.includes('Approved Reference') ||
      a.drive_folder.includes('Asset Sheets') ||
      a.asset_name.includes('before_vs_after') ||
      a.asset_name.includes('v1_vs_v2') ||
      a.asset_name.includes('compare_01') ||
      a.asset_name.includes('compare_02b') ||
      a.asset_name.includes('compare_04') ||
      a.asset_name.includes('scene_a_drop_pod_hero_spawn_480x270') ||
      a.asset_name.includes('scene_c_twilight_night_biolum_480x270') ||
      a.asset_name.includes('v110_in_context')
  );
  renderSpriteGridSheet(
    '09_preview_reference_and_qa_proofs.png',
    '11 REFERENCE & PRESENTATION — PALETTES, CONTACT SHEETS & BEFORE/AFTER',
    `Selected Key Boards (${refCurated.length} of ${refAll.length} Reference/QA PNGs — All ${refAll.length} Archived Full-Res in Folder 11)`,
    refCurated,
    4,
    400,
    280
  );

  // 10. Archive, Superseded, Deprecated & Historical Studies Showcase
  const arcCandidates = [
    'game/assets/characters/player/char_mara_lin_sheet.png',
    'docs/world-atlas-v140/maps/01_planetary_master_map_2048x1152.png',
    'docs/world-atlas-v140/maps/04_biome_identity_sheets_1920x1360.png',
    'game/assets/debug_placeholders/debug_placeholder_char_mara_lin_sheet.png',
    'game/assets/debug_placeholders/debug_placeholder_env_amber_coast_ground_tileset.png',
    'game/assets/debug_placeholders/debug_placeholder_prop_singing_reedwood_tree_sheet.png',
    'game/assets/extreme_artistic_study_v4/02_amber_coast_ocean/amber_coast_hero_scene_480x270_1x.png',
    'game/assets/soul_of_pixel_art_v5/B_the_ocean_amber_coast/amber_coast_v5_480x270_1x.png',
    'game/assets/soul_of_pixel_art_v5/C_the_living_world_forest/singing_canopy_v5_480x270_1x.png',
    'game/assets/v7_immersive_world_study/v7_immersive_world_master_scene_1x.png',
    'game/assets/v71_forest_recomposition_study/v71_forest_recomposition_master_1x.png',
    'game/assets/v72_forest_refinement_study/v72_forest_refinement_master_1x.png',
    'game/assets/v73_open_world_playability_study/v73_open_world_preview_1x.png',
    'game/assets/v80_living_world_study/v80_living_world_overview_1x.png',
    'game/assets/high_res_upgrade_study/previews/highres_comparison_board.png',
    'creative-labs/exercise_f_art_direction/five_band_palette_master.png',
  ];
  const byPath = new Map(pngs.map((a) => [a.original_file_path, a]));
  const arcItems: CatalogAsset[] = [];
  for (const p of arcCandidates) {
    const found = byPath.get(p);
    if (found) arcItems.push(found);
  }
  // Fill any missing historical study preview by pattern fallback
  for (const prefix of [
    'game/assets/extreme_artistic_study_v4/',
    'game/assets/v7_immersive_world_study/',
    'game/assets/v71_forest_recomposition_study/',
    'game/assets/v72_forest_refinement_study/',
    'game/assets/v73_open_world_playability_study/',
    'game/assets/v80_living_world_study/',
    'game/assets/high_res_upgrade_study/',
    'creative-labs/',
  ]) {
    if (!arcItems.some((x) => x.original_file_path.startsWith(prefix))) {
      const pick = pngs.find(
        (a) =>
          a.original_file_path.startsWith(prefix) &&
          (a.asset_name.includes('comparison') ||
            a.asset_name.includes('master') ||
            a.asset_name.includes('board') ||
            a.asset_name.includes('scene') ||
            a.asset_name.includes('overview') ||
            a.asset_name.includes('preview') ||
            a.asset_name.includes('tileset'))
      ) ?? pngs.find((a) => a.original_file_path.startsWith(prefix));
      if (pick) arcItems.push(pick);
    }
  }
  renderSpriteGridSheet(
    '10_preview_archive_and_historical_studies.png',
    '12 ARCHIVE & SUPERSEDED — PREVIOUS VERSIONS, PLACEHOLDERS & STUDIES',
    'Representative Plates from V14.0 Archive, M01 Placeholders, V4/V5 Benchmarks, V7-V8.0 Studies & Creative Labs',
    arcItems,
    4,
    380,
    270
  );
}

main();
