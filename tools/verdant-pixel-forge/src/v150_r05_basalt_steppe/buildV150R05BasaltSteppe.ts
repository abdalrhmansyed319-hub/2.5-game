/**
 * VERDANT SIGNAL V15.0 — R05 BASALT STEPPE Master Asset & Reference Capture Builder
 *
 * Generates all handcrafted R05 pixel-art sprites, editable .vpf.json sources,
 * 2048x1280 stepped basalt terrain, 6 environmental PCM WAV audio tracks,
 * authoritative JSON world layout/inventory, and engine-equivalent visual review captures
 * strictly inside the isolated prototype folder:
 *   game/studies/v150_r05_basalt_steppe/
 *
 * ZERO modifications to production game/, Mara's original sprites, V12, V13, V14.0, or V14.1!
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  type SpriteBitmap,
  bakeR05SpriteFromRaw,
  blitAlpha,
  createBitmap,
  flipSpriteHorizontal,
  hexToRgb,
  loadPngRgba,
  saveEditableVpfSource,
  savePngRgba,
  upscaleNearest,
  verifyZeroMagentaResidue,
} from './r05PaletteAndBaker';
import {
  buildCloudShadowMask,
  buildEcotoneWindReedwoodSprite,
  buildHornBeastAnimFromHero,
  buildR06HorizonPanorama,
  buildRiftHoundAnimSheet,
  buildSrv01DrillAnimFromHero,
  buildThistleAnimFromHero,
  buildWaystoneCairnSprite,
  buildWildlifeTracksSprite,
  buildWindGrainGrassSheet,
  buildWindStreaksAndMotes,
} from './r05HandcraftedSprites';
import { buildR05SteppeTerrain } from './r05SteppeTerrain';
import {
  RIMLANDS_NE_EXIT_CANON,
  RIMLANDS_WAYSTONE_NODE1_CANON,
  R05_DISCOVERY_SITES,
  R05_HORIZON_BAND_H,
  R05_PLAYABLE_BOUNDS,
  R05_SPAWN_POS,
  R05_WILDLIFE,
  R05_WORLD_H,
  R05_WORLD_W,
  R05_ZONES,
  buildR05TerrainColliders,
  buildR05WindGrassPlacements,
  getR05ElevationM,
  getR05Props,
} from './r05WorldDef';
import { generateAllR05Audio } from './buildR05Audio';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');

const RAW_DIR = '/tmp/r05_raw';
const STUDY_ROOT = path.join(REPO_ROOT, 'game/studies/v150_r05_basalt_steppe');
const SPRITES_DIR = path.join(STUDY_ROOT, 'sprites');
const MARA_DEST_DIR = path.join(SPRITES_DIR, 'mara');
const VPF_DIR = path.join(STUDY_ROOT, 'vpf_sources');
const AUDIO_DIR = path.join(STUDY_ROOT, 'audio');
const DATA_DIR = path.join(STUDY_ROOT, 'data');
const CAPTURES_DIR = path.join(STUDY_ROOT, 'captures');

const PROD_MARA_DIR = path.join(REPO_ROOT, 'game/assets/characters/player/mara_original');
const PROD_V80_FLOOR = path.join(REPO_ROOT, 'game/assets/world/living_forest/sprites/v80_living_floor_2304x1536.png');
const PROD_V80_SPRITES = path.join(REPO_ROOT, 'game/assets/world/living_forest/sprites');

interface AssetRecord {
  id: string;
  name: string;
  file: string;
  vpfSource: string | null;
  category: string;
  width: number;
  height: number;
  frames: number;
  frameWidth: number;
  frameHeight: number;
  magentaResiduePx: number;
  sha256: string;
  role: string;
}

function sha256File(p: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

function extractFrame(sheet: SpriteBitmap, col: number, row: number, fw: number, fh: number): SpriteBitmap {
  const out = createBitmap(fw, fh);
  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) {
      const si = ((row * fh + y) * sheet.w + (col * fw + x)) * 4;
      const di = (y * fw + x) * 4;
      out.rgba[di] = sheet.rgba[si];
      out.rgba[di + 1] = sheet.rgba[si + 1];
      out.rgba[di + 2] = sheet.rgba[si + 2];
      out.rgba[di + 3] = sheet.rgba[si + 3];
    }
  }
  return out;
}

function scaleNearestFloat(src: SpriteBitmap, scale: number): SpriteBitmap {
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

/** Paints a grounded oblique cool plum-brown shadow ellipse southeast of a sprite base */
function paintCastShadow(dst: SpriteBitmap, cx: number, cy: number, rx: number, ry: number, alpha = 0.36): void {
  const shd = hexToRgb('#24182a');
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(dst.w - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(dst.h - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) continue;
      const a = alpha * (1 - d2 * 0.55);
      const o = (y * dst.w + x) * 4;
      dst.rgba[o] = Math.round(dst.rgba[o] * (1 - a) + shd.r * a);
      dst.rgba[o + 1] = Math.round(dst.rgba[o + 1] * (1 - a) + shd.g * a);
      dst.rgba[o + 2] = Math.round(dst.rgba[o + 2] * (1 - a) + shd.b * a);
    }
  }
}

/** Applies our V13-compatible R05 golden directional sunlight + travelling cloud-shadow pass */
function applyR05V13LightingPass(
  scene: SpriteBitmap,
  cloudMask: SpriteBitmap,
  quality: 'low' | 'medium',
  cloudOffsetX = 95,
  cloudOffsetY = 40
): SpriteBitmap {
  const out = createBitmap(scene.w, scene.h);
  out.rgba.set(scene.rgba);

  for (let y = 0; y < out.h; y++) {
    // Keep northern R06 alpine horizon clear & crisp with subtle warm-silver aerial haze
    const isHorizon = y < R05_HORIZON_BAND_H - 12;
    for (let x = 0; x < out.w; x++) {
      const o = (y * out.w + x) * 4;
      let r = out.rgba[o];
      let g = out.rgba[o + 1];
      let b = out.rgba[o + 2];

      if (isHorizon) {
        // Gentle golden-silver distant highland glow on horizon
        r = Math.min(255, Math.round(r * 1.02 + 3));
        g = Math.min(255, Math.round(g * 1.01 + 2));
        b = Math.min(255, Math.round(b * 1.02 + 2));
      } else {
        // Monumental travelling diagonal cloud shadow bands (broad drifting highland cloud banks!)
        let cloudShd = 0;
        if (quality === 'medium') {
          const cx = ((Math.floor(x * 0.21) + cloudOffsetX) % cloudMask.w + cloudMask.w) % cloudMask.w;
          const cy = ((Math.floor(y * 0.21) + cloudOffsetY) % cloudMask.h + cloudMask.h) % cloudMask.h;
          cloudShd = cloudMask.rgba[(cy * cloudMask.w + cx) * 4] / 255;
        } else {
          // Ultra-lean Low tier: zero cloud texture fetch — crisp warm golden sunlight + cool lower vignette
          cloudShd = 0.08;
        }

        // Cool plum-slate cloud shadow multiply vs crisp golden raking steppe sunlight!
        const shdMulR = 1.04 - cloudShd * 0.28;
        const shdMulG = 1.00 - cloudShd * 0.23;
        const shdMulB = 0.93 - cloudShd * 0.08;

        // Restrained V13 warm golden lift strictly in sunlit pockets (never washed out!)
        const sunPocket = Math.max(0, 1 - cloudShd * 1.35);
        const warmLiftR = sunPocket * (quality === 'medium' ? 11 : 6);
        const warmLiftG = sunPocket * (quality === 'medium' ? 8 : 4);
        const warmLiftB = sunPocket * (quality === 'medium' ? 2 : 1);

        r = Math.max(0, Math.min(255, Math.round(r * shdMulR + warmLiftR)));
        g = Math.max(0, Math.min(255, Math.round(g * shdMulG + warmLiftG)));
        b = Math.max(0, Math.min(255, Math.round(b * shdMulB + warmLiftB)));
      }

      out.rgba[o] = r;
      out.rgba[o + 1] = g;
      out.rgba[o + 2] = b;
    }
  }
  return out;
}

function cropBitmap(src: SpriteBitmap, x0: number, y0: number, w: number, h: number): SpriteBitmap {
  const out = createBitmap(w, h);
  const cx0 = Math.max(0, Math.min(src.w - w, Math.round(x0)));
  const cy0 = Math.max(0, Math.min(src.h - h, Math.round(y0)));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = ((cy0 + y) * src.w + (cx0 + x)) * 4;
      const di = (y * w + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

function downsampleHalf(src: SpriteBitmap): SpriteBitmap {
  const nw = Math.floor(src.w / 2);
  const nh = Math.floor(src.h / 2);
  const out = createBitmap(nw, nh);
  for (let y = 0; y < nh; y++) {
    for (let x = 0; x < nw; x++) {
      let r = 0, g = 0, b = 0;
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const si = ((y * 2 + dy) * src.w + (x * 2 + dx)) * 4;
          r += src.rgba[si];
          g += src.rgba[si + 1];
          b += src.rgba[si + 2];
        }
      }
      const di = (y * nw + x) * 4;
      out.rgba[di] = r >> 2;
      out.rgba[di + 1] = g >> 2;
      out.rgba[di + 2] = b >> 2;
      out.rgba[di + 3] = 255;
    }
  }
  return out;
}

function main(): void {
  fs.mkdirSync(SPRITES_DIR, { recursive: true });
  fs.mkdirSync(MARA_DEST_DIR, { recursive: true });
  fs.mkdirSync(VPF_DIR, { recursive: true });
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(CAPTURES_DIR, { recursive: true });

  const inventory: AssetRecord[] = [];
  const spriteBank = new Map<string, SpriteBitmap>();

  const registerSprite = (
    id: string,
    fileName: string,
    bmp: SpriteBitmap,
    category: string,
    frames: number,
    fw: number,
    fh: number,
    role: string,
    saveVpf = true
  ) => {
    const pngPath = path.join(SPRITES_DIR, fileName);
    savePngRgba(pngPath, bmp);
    const mag = verifyZeroMagentaResidue(bmp);
    if (mag > 0) {
      throw new Error(`Magenta chroma residue detected in ${fileName}: ${mag} px`);
    }
    let vpfRel: string | null = null;
    if (saveVpf) {
      const vpfName = fileName.replace(/\.png$/, '.vpf.json');
      const vpfPath = path.join(VPF_DIR, vpfName);
      saveEditableVpfSource(vpfPath, id, bmp, { category, frames, frameWidth: fw, frameHeight: fh, role });
      vpfRel = `vpf_sources/${vpfName}`;
    }
    spriteBank.set(id, bmp);
    inventory.push({
      id,
      name: fileName,
      file: `sprites/${fileName}`,
      vpfSource: vpfRel,
      category,
      width: bmp.w,
      height: bmp.h,
      frames,
      frameWidth: fw,
      frameHeight: fh,
      magentaResiduePx: mag,
      sha256: sha256File(pngPath),
      role,
    });
  };

  console.log('1. Baking 10 handcrafted R05 hero sprites from clean chroma sources...');
  const rawSpecs: Array<{
    id: string;
    raw: string;
    out: string;
    w: number;
    h: number;
    cat: string;
    role: string;
    holes?: boolean;
  }> = [
    { id: 'r05_monolith_organ_grand', raw: 'r05_monolith_organ_grand.png', out: 'r05_monolith_organ_grand.png', w: 184, h: 196, cat: 'landmark', role: 'L08 Whispering Monoliths grand wind-slit hexagonal organ-pipe cathedral' },
    { id: 'r05_monolith_organ_arch', raw: 'r05_monolith_organ_arch.png', out: 'r05_monolith_organ_arch.png', w: 156, h: 112, cat: 'landmark', role: 'Leaning fractured hexagonal basalt natural wind-portal arch overlooking R06' },
    { id: 'r05_basalt_pillar_tall', raw: 'r05_basalt_pillar_tall.png', out: 'r05_basalt_pillar_tall.png', w: 78, h: 132, cat: 'geology', role: 'Slender hollow broken hexagonal basalt organ column spire' },
    { id: 'r05_basalt_boulder_strata', raw: 'r05_basalt_boulder_strata.png', out: 'r05_basalt_boulder_strata.png', w: 116, h: 74, cat: 'geology', role: 'Stepped hexagonal flood-basalt terrace boulder formation' },
    { id: 'r05_basalt_outcrop_windcarved', raw: 'r05_basalt_outcrop_windcarved.png', out: 'r05_basalt_outcrop_windcarved.png', w: 96, h: 52, cat: 'geology', role: 'Horizontal wind-eroded basalt yardang outcrop fin' },
    { id: 'r05_srv01_piezo_drill', raw: 'r05_srv01_piezo_drill.png', out: 'r05_srv01_piezo_drill.png', w: 80, h: 104, cat: 'landmark', role: 'Abandoned Surveyor-01 piezo-extraction tripod drill pylon (L08 story discovery)', holes: true },
    { id: 'r05_snap_burr_thistle_large', raw: 'r05_snap_burr_thistle_large.png', out: 'r05_snap_burr_thistle_large.png', w: 52, h: 48, cat: 'flora', role: 'Hero Snap-Burr Thistle (fl_13) with spiny silver-sage leaves & crimson burrs', holes: true },
    { id: 'r05_snap_burr_thistle_cluster', raw: 'r05_snap_burr_thistle_cluster.png', out: 'r05_snap_burr_thistle_cluster.png', w: 40, h: 36, cat: 'flora', role: 'Secondary low highland Snap-Burr Thistle cluster (fl_13)', holes: true },
    { id: 'r05_sundrop_steppe_bulb', raw: 'r05_sundrop_steppe_bulb.png', out: 'r05_sundrop_steppe_bulb.png', w: 32, h: 30, cat: 'flora', role: 'Hardy basalt-crack Sun-Drop Bulb (fl_04) with honey-gold nectar dome', holes: true },
    { id: 'r05_horn_beast_matriarch', raw: 'r05_horn_beast_matriarch.png', out: 'r05_horn_beast_matriarch.png', w: 120, h: 96, cat: 'fauna', role: 'Keystone Resonant Horn-Beast Matriarch (fa_11) with fluted basalt acoustic horns', holes: true },
  ];

  for (const sp of rawSpecs) {
    const bmp = bakeR05SpriteFromRaw(path.join(RAW_DIR, sp.raw), sp.w, sp.h, {
      allowInteriorHoles: sp.holes ?? true,
    });
    registerSprite(sp.id, sp.out, bmp, sp.cat, 1, sp.w, sp.h, sp.role, true);
  }

  console.log('2. Building handcrafted 1x native pixel sprites, animations & R06 horizon panorama...');
  const cairn = buildWaystoneCairnSprite();
  registerSprite('r05_waystone_cairn_marker', 'r05_waystone_cairn_marker.png', cairn, 'landmark', 1, cairn.w, cairn.h, 'Ancient hexagonal basalt waymarker cairn inlaid with turquoise spiral quartz (Relay Node 1 bearing)');

  const riftHound = buildRiftHoundAnimSheet();
  registerSprite('r05_rift_hound_anim', 'r05_rift_hound_anim_56x38_4x1.png', riftHound, 'fauna', 4, 56, 38, '4-frame animated Rift-Hound pack scout (fa_12) with volcanic slate dorsal plates');

  const tracks = buildWildlifeTracksSprite();
  registerSprite('r05_wildlife_tracks_and_bones', 'r05_wildlife_tracks_and_bones.png', tracks, 'environmental_storytelling', 1, tracks.w, tracks.h, 'Weathered shed Horn-Beast horn segment & Rift-Hound claw-scraped basalt slab');

  // Zone 1 Rimlands NE exit continuity: use the authentic unmodified V8.0 Singing Reedwood on the far-west forest rim
  // (guarantees seamless visual handoff from R02 Singing Canopy; ZERO forest flora exists anywhere inside R05!)
  const v80RedwoodPath = path.join(REPO_ROOT, 'game/assets/world/living_forest/sprites/full_tree_redwood.png');
  const reedwood = fs.existsSync(v80RedwoodPath)
    ? loadPngRgba(v80RedwoodPath)
    : buildEcotoneWindReedwoodSprite();
  registerSprite('r05_ecotone_wind_reedwood', 'r05_ecotone_wind_reedwood.png', reedwood, 'ecotone', 1, reedwood.w, reedwood.h, 'Authentic unmodified V8.0 R02 Singing Reedwood anchoring ONLY the far-west Rimlands NE exit rim', false);

  const grassSheet = buildWindGrainGrassSheet();
  registerSprite('r05_wind_grain_grass', 'r05_wind_grain_grass_32x28_6x3.png', grassSheet, 'flora', 18, 32, 28, '6-frame katabatic wave x 3 tuft classes of silver-ochre Wind-Grain Grass (fl_12)');

  const hornAnim = buildHornBeastAnimFromHero(spriteBank.get('r05_horn_beast_matriarch')!);
  registerSprite('r05_horn_beast_anim', 'r05_horn_beast_anim_120x96_4x1.png', hornAnim, 'fauna', 4, 120, 96, '4-frame breathing & fluted horn harmonic shimmer sheet for Resonant Horn-Beast');

  const drillAnim = buildSrv01DrillAnimFromHero(spriteBank.get('r05_srv01_piezo_drill')!);
  registerSprite('r05_srv01_piezo_drill_anim', 'r05_srv01_piezo_drill_anim_80x104_4x1.png', drillAnim, 'landmark', 4, 80, 104, '4-frame wind pennant flutter & turquoise piezo-seam pulse for abandoned SRV-01 Drill');

  const thistleAnim = buildThistleAnimFromHero(spriteBank.get('r05_snap_burr_thistle_large')!);
  registerSprite('r05_thistle_sway', 'r05_thistle_sway_52x48_4x1.png', thistleAnim, 'flora', 4, 52, 48, '4-frame katabatic wind sway for Hero Snap-Burr Thistle (fl_13)');

  const horizon = buildR06HorizonPanorama();
  registerSprite('r05_r06_horizon_strip', 'r05_r06_horizon_strip_2048x180.png', horizon, 'horizon', 1, horizon.w, horizon.h, 'Distant unbuilt R06 Resonant Quartz Peaks (4,820 m) alpine skyline & L09 quartz spires', false);

  const cloudMask = buildCloudShadowMask();
  registerSprite('r05_cloud_shadow_band', 'r05_cloud_shadow_band_512x256.png', cloudMask, 'vfx', 1, cloudMask.w, cloudMask.h, 'Seamless tileable travelling cloud-shadow mask for V13 steppe lighting', false);

  const windMotes = buildWindStreaksAndMotes();
  registerSprite('r05_wind_streaks_and_motes', 'r05_wind_streaks_and_motes_64x16.png', windMotes, 'vfx', 2, 32, 16, 'Delicate katabatic wind-dust filaments & golden sunlit steppe motes', true);

  console.log('3. Painting handcrafted 2048x1280 stepped flood-basalt steppe terrain...');
  const terrain = buildR05SteppeTerrain(horizon, PROD_V80_FLOOR);
  registerSprite('r05_steppe_floor', 'r05_steppe_floor_2048x1280.png', terrain, 'terrain', 1, terrain.w, terrain.h, 'Handcrafted 2048x1280 R05 Basalt Steppe terrain with 4 stepped terraces, ravine bridge, NE ecotone & R06 horizon', false);

  console.log('4. Copying bit-for-bit unmodified Mara 88x88 sheets into isolated R05 study...');
  const maraFiles = ['char_idle_88x88_8x4.png', 'char_walking_88x88_8x4.png', 'char_running_88x88_8x4.png'];
  for (const mf of maraFiles) {
    const src = path.join(PROD_MARA_DIR, mf);
    const dst = path.join(MARA_DEST_DIR, mf);
    fs.copyFileSync(src, dst);
    const s1 = sha256File(src);
    const s2 = sha256File(dst);
    if (s1 !== s2) throw new Error(`Mara copy SHA mismatch for ${mf}`);
  }

  console.log('5. Synthesizing 6 R05-specific 16-bit 22050 Hz PCM WAV environmental audio files...');
  const audioManifest = generateAllR05Audio(AUDIO_DIR);

  console.log('6. Exporting authoritative world layout & asset inventory JSON...');
  const props = getR05Props();
  const terrainColliders = buildR05TerrainColliders();
  const windGrass = buildR05WindGrassPlacements();

  const worldLayout = {
    schema: 'verdant-signal-r05-layout/v1',
    milestone: 'V15.0_R05_BASALT_STEPPE',
    regionId: 'r05_basalt_steppe',
    regionName: 'Steppe of Wind-Carved Basalt',
    canonSource: 'V14.1 Official Canon Lock',
    worldSize: { width: R05_WORLD_W, height: R05_WORLD_H },
    horizonBandHeight: R05_HORIZON_BAND_H,
    elevationRangeM: [240, 1150],
    rimlandsNeExitCanon: RIMLANDS_NE_EXIT_CANON,
    rimlandsWaystoneNode1Canon: RIMLANDS_WAYSTONE_NODE1_CANON,
    spawnPos: R05_SPAWN_POS,
    playableBounds: R05_PLAYABLE_BOUNDS,
    zones: R05_ZONES,
    discoveries: R05_DISCOVERY_SITES,
    props,
    wildlife: R05_WILDLIFE,
    terrainColliders,
    windGrass,
  };
  fs.writeFileSync(path.join(DATA_DIR, 'r05_world_layout.json'), JSON.stringify(worldLayout, null, 2), 'utf8');

  const assetInventoryDoc = {
    milestone: 'V15.0_R05_BASALT_STEPPE',
    totalVisualAssets: inventory.length,
    totalAudioAssets: audioManifest.length,
    maraUnmodifiedSheetsCopied: maraFiles.map((mf) => ({
      file: `sprites/mara/${mf}`,
      sha256: sha256File(path.join(MARA_DEST_DIR, mf)),
      verifiedIdenticalToProduction: true,
    })),
    visualAssets: inventory,
    audioAssets: audioManifest,
  };
  fs.writeFileSync(path.join(DATA_DIR, 'r05_asset_inventory.json'), JSON.stringify(assetInventoryDoc, null, 2), 'utf8');

  console.log('7. Rendering engine-equivalent pixel-exact scene captures (NOT live Godot runtime captures) for artistic QA...');
  const maraIdleSheet = loadPngRgba(path.join(MARA_DEST_DIR, 'char_idle_88x88_8x4.png'));
  const maraEast = extractFrame(maraIdleSheet, 0, 2, 88, 88); // Row 2 = East
  const maraNorth = extractFrame(maraIdleSheet, 0, 1, 88, 88); // Row 1 = North

  const composeFullScene = (
    maraPos: { x: number; y: number },
    maraFrame: SpriteBitmap,
    quality: 'low' | 'medium',
    showColliders = false
  ): SpriteBitmap => {
    const canvas = createBitmap(R05_WORLD_W, R05_WORLD_H);
    blitAlpha(canvas, terrain, 0, 0);

    // 1. Ground decals first
    for (const p of props) {
      if (p.layer !== 'ground_decal') continue;
      let sp = spriteBank.get(p.sprite)!;
      if (p.flipX) sp = flipSpriteHorizontal(sp);
      blitAlpha(canvas, sp, p.x - sp.w / 2, p.y - sp.h * 0.6);
    }

    // 2. Grounded cool plum-brown cast shadows under every Y-sorted landmark, rock, fauna & Mara!
    for (const p of props) {
      if (p.layer === 'ground_decal') continue;
      const sp = spriteBank.get(p.sprite === 'r05_srv01_piezo_drill_anim' ? 'r05_srv01_piezo_drill' : p.sprite)!;
      const rx = Math.max(12, sp.w * 0.38);
      const ry = Math.max(6, rx * 0.34);
      paintCastShadow(canvas, p.x + 10, p.y - 2, rx, ry, 0.34);
    }
    for (const w of R05_WILDLIFE) {
      paintCastShadow(canvas, w.x + 8, w.y - 2, w.colW * 0.65, w.colH * 0.52, 0.36);
    }
    paintCastShadow(canvas, maraPos.x + 4, maraPos.y - 1, 14, 6, 0.38);

    // 3. Collect all Y-sorted renderables (Wind-Grain Grass tufts, Props, Wildlife, Mara)
    type DrawItem = { sortY: number; bmp: SpriteBitmap; dx: number; dy: number };
    const queue: DrawItem[] = [];

    for (const g of windGrass) {
      const fCol = Math.floor(((g.phase / (Math.PI * 2)) * 6) % 6);
      const fr = extractFrame(grassSheet, fCol, g.row, 32, 28);
      queue.push({ sortY: g.y, bmp: fr, dx: g.x - 16, dy: g.y - 26 });
    }

    for (const p of props) {
      if (p.layer === 'ground_decal') continue;
      const key = p.sprite === 'r05_srv01_piezo_drill_anim' ? 'r05_srv01_piezo_drill' : p.sprite;
      let sp = spriteBank.get(key)!;
      if (p.flipX) sp = flipSpriteHorizontal(sp);
      queue.push({ sortY: p.y, bmp: sp, dx: p.x - sp.w / 2, dy: p.y - sp.h });
    }

    for (const wl of R05_WILDLIFE) {
      const sheet = spriteBank.get(wl.sprite)!;
      const fw = wl.sprite === 'r05_horn_beast_anim' ? 120 : 56;
      const fh = wl.sprite === 'r05_horn_beast_anim' ? 96 : 38;
      let sp = extractFrame(sheet, 1, 0, fw, fh);
      if (wl.scale !== 1.0) sp = scaleNearestFloat(sp, wl.scale);
      if (wl.flipX) sp = flipSpriteHorizontal(sp);
      queue.push({ sortY: wl.y, bmp: sp, dx: wl.x - sp.w / 2, dy: wl.y - sp.h + 4 });
    }

    // Mara bottom-center foot anchor sits at y = 70 inside 88x88 sheet
    queue.push({ sortY: maraPos.y, bmp: maraFrame, dx: maraPos.x - 44, dy: maraPos.y - 70 });

    queue.sort((a, b) => a.sortY - b.sortY);
    for (const item of queue) {
      blitAlpha(canvas, item.bmp, item.dx, item.dy);
    }

    const lit = applyR05V13LightingPass(canvas, cloudMask, quality);

    if (showColliders) {
      const drawRect = (cx: number, cy: number, rw: number, rh: number, hex: string) => {
        const col = hexToRgb(hex);
        const x0 = Math.max(0, Math.round(cx - rw / 2));
        const x1 = Math.min(lit.w - 1, Math.round(cx + rw / 2));
        const y0 = Math.max(0, Math.round(cy - rh / 2));
        const y1 = Math.min(lit.h - 1, Math.round(cy + rh / 2));
        for (let x = x0; x <= x1; x++) {
          for (const y of [y0, y1]) {
            const o = (y * lit.w + x) * 4;
            lit.rgba[o] = col.r; lit.rgba[o + 1] = col.g; lit.rgba[o + 2] = col.b;
          }
        }
        for (let y = y0; y <= y1; y++) {
          for (const x of [x0, x1]) {
            const o = (y * lit.w + x) * 4;
            lit.rgba[o] = col.r; lit.rgba[o + 1] = col.g; lit.rgba[o + 2] = col.b;
          }
        }
      };
      for (const c of terrainColliders) {
        drawRect(c.x, c.y, c.w, c.h, c.kind === 'r06_boundary' ? '#e64a2e' : c.kind === 'ravine_chasm' ? '#aee2e6' : '#f4dc9e');
      }
      for (const p of props) {
        if (p.colW > 0) drawRect(p.x, p.y - p.colH / 2 + (p.colOffsetY ?? 0), p.colW, p.colH, '#79ab5b');
      }
    }

    return lit;
  };

  // Full overview at half scale (1024x640) + Collision verification overview
  const fullSceneSpawn = composeFullScene(R05_SPAWN_POS, maraEast, 'medium', false);
  savePngRgba(path.join(CAPTURES_DIR, '00_r05_full_map_overview_1024x640.png'), downsampleHalf(fullSceneSpawn));

  const fullSceneCol = composeFullScene(R05_SPAWN_POS, maraEast, 'medium', true);
  savePngRgba(path.join(CAPTURES_DIR, '00b_r05_collision_debug_overview_1024x640.png'), downsampleHalf(fullSceneCol));

  // View 1: Entrance Transition & First Panoramic Reveal (640x360 native + 1280x720 2x integer)
  const v1 = cropBitmap(fullSceneSpawn, 60, 680, 640, 360);
  savePngRgba(path.join(CAPTURES_DIR, '01_r05_entrance_and_panoramic_reveal_640x360.png'), v1);
  savePngRgba(path.join(CAPTURES_DIR, '01_r05_entrance_and_panoramic_reveal_1280x720_2x.png'), upscaleNearest(v1, 2));

  // View 2: L08 Whispering Monoliths + Keystone Horn-Beast Matriarch + Abandoned SRV-01 Drill!
  const fullL08 = composeFullScene({ x: 1388, y: 586 }, maraEast, 'medium', false);
  const v2 = cropBitmap(fullL08, 1185, 345, 640, 360);
  savePngRgba(path.join(CAPTURES_DIR, '02_r05_whispering_monoliths_and_horn_beast_640x360.png'), v2);
  savePngRgba(path.join(CAPTURES_DIR, '02_r05_whispering_monoliths_and_horn_beast_1280x720_2x.png'), upscaleNearest(v2, 2));

  // View 3: Snap-Burr Thistle Grove + Wind-Flute Ravine Basalt Bridge + Rift-Hound Rim!
  const fullRavine = composeFullScene({ x: 1148, y: 954 }, maraEast, 'medium', false);
  const v3 = cropBitmap(fullRavine, 710, 815, 640, 360);
  savePngRgba(path.join(CAPTURES_DIR, '03_r05_thistle_grove_and_wind_flute_ravine_640x360.png'), v3);

  // View 4: 1,150 m Piezo-Stair Overlook & Unbuilt R06 Resonant Quartz Peaks Boundary!
  const fullR06 = composeFullScene({ x: 1525, y: 288 }, maraNorth, 'medium', false);
  const v4 = cropBitmap(fullR06, 1205, 0, 640, 360);
  savePngRgba(path.join(CAPTURES_DIR, '04_r05_piezo_stair_overlook_r06_boundary_640x360.png'), v4);
  savePngRgba(path.join(CAPTURES_DIR, '04_r05_piezo_stair_overlook_r06_boundary_1280x720_2x.png'), upscaleNearest(v4, 2));

  // View 5: Side-by-Side Continuity Comparison — Existing Production Rimlands NE Exit (1974, 466) vs R05 Entrance!
  const v80Floor = loadPngRgba(PROD_V80_FLOOR);
  const v80Waystone = loadPngRgba(path.join(PROD_V80_SPRITES, 'waystone_landmark.png'));
  const v80Tree = loadPngRgba(path.join(PROD_V80_SPRITES, 'full_tree_redwood.png'));
  const rimCrop = cropBitmap(v80Floor, 1520, 290, 640, 360);
  // Composite Waystone Spiral (1694, 466) + eastern forest margin trees + Mara at NE exit (1974, 466) onto real v80 floor!
  blitAlpha(rimCrop, v80Waystone, 1694 - 1520 - v80Waystone.w / 2, 466 - 290 - v80Waystone.h + 12);
  blitAlpha(rimCrop, v80Tree, 1595 - 1520 - v80Tree.w / 2, 430 - 290 - v80Tree.h + 16);
  blitAlpha(rimCrop, v80Tree, 1840 - 1520 - v80Tree.w / 2, 370 - 290 - v80Tree.h + 16);
  paintCastShadow(rimCrop, 1974 - 1520 + 4, 466 - 290, 14, 6, 0.35);
  blitAlpha(rimCrop, maraEast, 1974 - 1520 - 44, 466 - 290 - 70);

  const compNe = createBitmap(1284, 360);
  blitAlpha(compNe, rimCrop, 0, 0);
  // 4-px crisp golden divider
  const divCol = hexToRgb('#e6bf7a');
  for (let y = 0; y < 360; y++) {
    for (let x = 640; x < 644; x++) {
      const o = (y * 1284 + x) * 4;
      compNe.rgba[o] = divCol.r; compNe.rgba[o + 1] = divCol.g; compNe.rgba[o + 2] = divCol.b; compNe.rgba[o + 3] = 255;
    }
  }
  blitAlpha(compNe, v1, 644, 0);
  savePngRgba(path.join(CAPTURES_DIR, '05_r05_vs_rimlands_ne_exit_comparison_1284x360.png'), compNe);

  // View 6: Intel HD 3000 Low Preset vs Medium Balanced Lighting Comparison
  const fullL08Low = composeFullScene({ x: 1388, y: 586 }, maraEast, 'low', false);
  const v2Low = cropBitmap(fullL08Low, 1185, 345, 640, 360);
  const compLight = createBitmap(1284, 360);
  blitAlpha(compLight, v2Low, 0, 0);
  for (let y = 0; y < 360; y++) {
    for (let x = 640; x < 644; x++) {
      const o = (y * 1284 + x) * 4;
      compLight.rgba[o] = divCol.r; compLight.rgba[o + 1] = divCol.g; compLight.rgba[o + 2] = divCol.b; compLight.rgba[o + 3] = 255;
    }
  }
  blitAlpha(compLight, v2, 644, 0);
  savePngRgba(path.join(CAPTURES_DIR, '06_r05_low_vs_medium_lighting_comparison_1284x360.png'), compLight);

  // View 7: Crisp Handcrafted R05 Asset Showcase Sheet (1x scale with Mara reference!)
  const showcase = createBitmap(760, 420);
  const bg = hexToRgb('#24182a');
  for (let i = 0; i < showcase.w * showcase.h; i++) {
    showcase.rgba[i * 4] = bg.r;
    showcase.rgba[i * 4 + 1] = bg.g;
    showcase.rgba[i * 4 + 2] = bg.b;
    showcase.rgba[i * 4 + 3] = 255;
  }
  const placements: Array<[SpriteBitmap, number, number]> = [
    [maraEast, 18, 128],
    [spriteBank.get('r05_monolith_organ_grand')!, 110, 14],
    [spriteBank.get('r05_monolith_organ_arch')!, 310, 96],
    [spriteBank.get('r05_basalt_pillar_tall')!, 484, 78],
    [spriteBank.get('r05_srv01_piezo_drill')!, 578, 106],
    [spriteBank.get('r05_waystone_cairn_marker')!, 680, 142],
    [spriteBank.get('r05_horn_beast_matriarch')!, 24, 248],
    [extractFrame(riftHound, 0, 0, 56, 38), 166, 296],
    [spriteBank.get('r05_snap_burr_thistle_large')!, 244, 286],
    [spriteBank.get('r05_snap_burr_thistle_cluster')!, 314, 298],
    [spriteBank.get('r05_sundrop_steppe_bulb')!, 372, 304],
    [spriteBank.get('r05_basalt_boulder_strata')!, 420, 268],
    [spriteBank.get('r05_basalt_outcrop_windcarved')!, 554, 288],
    [spriteBank.get('r05_wildlife_tracks_and_bones')!, 668, 298],
    [spriteBank.get('r05_ecotone_wind_reedwood')!, 24, 344 - 110], // placed bottom-right? move cleanly
  ];
  // Redo clean non-overlapping showcase layout:
  for (let i = 0; i < showcase.w * showcase.h; i++) {
    showcase.rgba[i * 4] = bg.r; showcase.rgba[i * 4 + 1] = bg.g; showcase.rgba[i * 4 + 2] = bg.b; showcase.rgba[i * 4 + 3] = 255;
  }
  const cleanPlacements: Array<[SpriteBitmap, number, number]> = [
    [maraEast, 18, 126],
    [spriteBank.get('r05_monolith_organ_grand')!, 114, 12],
    [spriteBank.get('r05_monolith_organ_arch')!, 312, 96],
    [spriteBank.get('r05_basalt_pillar_tall')!, 484, 76],
    [spriteBank.get('r05_srv01_piezo_drill')!, 578, 104],
    [spriteBank.get('r05_waystone_cairn_marker')!, 682, 140],

    [spriteBank.get('r05_horn_beast_matriarch')!, 22, 248],
    [extractFrame(riftHound, 1, 0, 56, 38), 162, 298],
    [spriteBank.get('r05_snap_burr_thistle_large')!, 238, 288],
    [spriteBank.get('r05_snap_burr_thistle_cluster')!, 306, 300],
    [spriteBank.get('r05_sundrop_steppe_bulb')!, 362, 306],
    [spriteBank.get('r05_basalt_boulder_strata')!, 412, 268],
    [spriteBank.get('r05_basalt_outcrop_windcarved')!, 546, 290],
    [spriteBank.get('r05_wildlife_tracks_and_bones')!, 664, 302],
    [grassSheet, 20, 344 - 10], // bottom strip showing Wind-Grain Grass 6-frame sheet
  ];
  // Place grass strip cleanly in bottom band y=332
  void placements;
  for (let i = 0; i < cleanPlacements.length - 1; i++) {
    const [sp, x, y] = cleanPlacements[i];
    blitAlpha(showcase, sp, x, y);
  }
  blitAlpha(showcase, extractFrame(grassSheet, 0, 0, 32, 28), 24, 366);
  blitAlpha(showcase, extractFrame(grassSheet, 2, 0, 32, 28), 64, 366);
  blitAlpha(showcase, extractFrame(grassSheet, 4, 0, 32, 28), 104, 366);
  blitAlpha(showcase, extractFrame(grassSheet, 1, 1, 32, 28), 148, 366);
  blitAlpha(showcase, extractFrame(grassSheet, 3, 2, 32, 28), 188, 366);
  savePngRgba(path.join(CAPTURES_DIR, '07_r05_asset_showcase_sheet_1520x840_2x.png'), upscaleNearest(showcase, 2));

  console.log(`\nDONE! Built ${inventory.length} R05 visual assets (${inventory.filter((x) => x.vpfSource).length} with .vpf.json), ${audioManifest.length} WAVs, ${props.length} placed props, ${terrainColliders.length} terrain colliders, ${windGrass.length} wind-grass tufts!`);
  console.log(`Sample elevations: Entrance=${getR05ElevationM(R05_SPAWN_POS.x, R05_SPAWN_POS.y)}m | L08=${getR05ElevationM(1410, 560)}m | R06 Overlook=${getR05ElevationM(1525, 255)}m`);
}

main();
