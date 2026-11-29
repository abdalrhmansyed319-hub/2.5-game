/**
 * VERDANT SIGNAL V13.0 — Pixel-Exact Native-1x Lighting Showcase Reference Renderer.
 *
 * Composites the REAL production PNG sprites (Living Forest, Broken Shore V12 sand,
 * unmodified 88x88 Mara, grass tufts, props, canopies) and executes the EXACT
 * GL Compatibility shader equations of V13.0's Magical World Lighting System at native
 * 640x360 (1x) resolution for genuine visual inspection & iterative artistic refinement.
 *
 * NOTE: Renders are explicitly documented as Offline Pixel-Exact Reference Renders —
 * live Godot 4.7.2 execution on Windows/Intel HD 3000 remains a separate verification gate.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  loadPngRgba,
  savePngRgba,
  type SpriteBitmap,
} from '../v90_broken_shore/v90PaletteAndExtractor';
import {
  LIGHTMAP_H,
  LIGHTMAP_W,
  SHOWCASE_H,
  SHOWCASE_W,
  type LightingQualityId,
  type ShowcaseAtmospherePreset,
  type V130GeneratedBundle,
} from './v130MagicalLightingAssets';

const VIEW_W = 640;
const VIEW_H = 360;

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

function bayer01(x: number, y: number): number {
  return BAYER_4X4[((y & 3) << 2) | (x & 3)] / 16.0 - 0.5;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampByte(v: number): number {
  return v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v);
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / Math.max(1e-6, e1 - e0));
  return t * t * (3 - 2 * t);
}

function hash1(i: number, seed: number): number {
  let h = (i * 374761393 + seed * 668265263) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Bilinear RGBA sample matching GL_LINEAR in Godot GL Compatibility */
function sampleBilinear(
  bmp: SpriteBitmap,
  u: number,
  v: number,
  repeat: boolean
): [number, number, number, number] {
  const fx = (repeat ? ((u % 1) + 1) % 1 : clamp01(u)) * bmp.w - 0.5;
  const fy = (repeat ? ((v % 1) + 1) % 1 : clamp01(v)) * bmp.h - 0.5;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;

  const idx = (ix: number, iy: number): number => {
    const cx = repeat ? ((ix % bmp.w) + bmp.w) % bmp.w : Math.max(0, Math.min(bmp.w - 1, ix));
    const cy = repeat ? ((iy % bmp.h) + bmp.h) % bmp.h : Math.max(0, Math.min(bmp.h - 1, iy));
    return (cy * bmp.w + cx) * 4;
  };
  const i00 = idx(x0, y0);
  const i10 = idx(x0 + 1, y0);
  const i01 = idx(x0, y0 + 1);
  const i11 = idx(x0 + 1, y0 + 1);

  const w00 = (1 - tx) * (1 - ty);
  const w10 = tx * (1 - ty);
  const w01 = (1 - tx) * ty;
  const w11 = tx * ty;

  return [
    (bmp.rgba[i00] * w00 + bmp.rgba[i10] * w10 + bmp.rgba[i01] * w01 + bmp.rgba[i11] * w11) / 255,
    (bmp.rgba[i00 + 1] * w00 + bmp.rgba[i10 + 1] * w10 + bmp.rgba[i01 + 1] * w01 + bmp.rgba[i11 + 1] * w11) / 255,
    (bmp.rgba[i00 + 2] * w00 + bmp.rgba[i10 + 2] * w10 + bmp.rgba[i01 + 2] * w01 + bmp.rgba[i11 + 2] * w11) / 255,
    (bmp.rgba[i00 + 3] * w00 + bmp.rgba[i10 + 3] * w10 + bmp.rgba[i01 + 3] * w01 + bmp.rgba[i11 + 3] * w11) / 255,
  ];
}

function blitAlphaSprite(
  dst: Float32Array,
  dstW: number,
  dstH: number,
  src: SpriteBitmap,
  dstX: number,
  dstY: number,
  tint: [number, number, number] = [1, 1, 1],
  srcRect?: [number, number, number, number]
): void {
  const sx0 = srcRect ? srcRect[0] : 0;
  const sy0 = srcRect ? srcRect[1] : 0;
  const sw = srcRect ? srcRect[2] : src.w;
  const sh = srcRect ? srcRect[3] : src.h;
  const ox = Math.round(dstX);
  const oy = Math.round(dstY);

  for (let y = 0; y < sh; y++) {
    const ty = oy + y;
    if (ty < 0 || ty >= dstH) continue;
    for (let x = 0; x < sw; x++) {
      const tx = ox + x;
      if (tx < 0 || tx >= dstW) continue;
      const so = ((sy0 + y) * src.w + (sx0 + x)) * 4;
      const a = src.rgba[so + 3] / 255;
      if (a <= 0.001) continue;
      const sr = (src.rgba[so] / 255) * tint[0];
      const sg = (src.rgba[so + 1] / 255) * tint[1];
      const sb = (src.rgba[so + 2] / 255) * tint[2];
      const dOff = (ty * dstW + tx) * 3;
      dst[dOff] = dst[dOff] * (1 - a) + sr * a;
      dst[dOff + 1] = dst[dOff + 1] * (1 - a) + sg * a;
      dst[dOff + 2] = dst[dOff + 2] * (1 - a) + sb * a;
    }
  }
}

function blitScaledBlended(
  dst: Float32Array,
  dstW: number,
  dstH: number,
  src: SpriteBitmap,
  centerX: number,
  centerY: number,
  scaleX: number,
  scaleY: number,
  mode: 'alpha' | 'add' | 'mul',
  tint: [number, number, number],
  alphaMul: number
): void {
  const drawW = Math.round(src.w * scaleX);
  const drawH = Math.round(src.h * scaleY);
  const x0 = Math.round(centerX - drawW * 0.5);
  const y0 = Math.round(centerY - drawH * 0.5);

  const minX = Math.max(0, x0);
  const maxX = Math.min(dstW - 1, x0 + drawW - 1);
  const minY = Math.max(0, y0);
  const maxY = Math.min(dstH - 1, y0 + drawH - 1);

  for (let ty = minY; ty <= maxY; ty++) {
    const v = (ty - y0 + 0.5) / drawH;
    for (let tx = minX; tx <= maxX; tx++) {
      const u = (tx - x0 + 0.5) / drawW;
      const [sr, sg, sb, sa] = sampleBilinear(src, u, v, false);
      const a = sa * alphaMul;
      if (a <= 0.001) continue;
      const dOff = (ty * dstW + tx) * 3;
      if (mode === 'add') {
        dst[dOff] += sr * tint[0] * a;
        dst[dOff + 1] += sg * tint[1] * a;
        dst[dOff + 2] += sb * tint[2] * a;
      } else if (mode === 'mul') {
        const mr = 1 - a + sr * tint[0] * a;
        const mg = 1 - a + sg * tint[1] * a;
        const mb = 1 - a + sb * tint[2] * a;
        dst[dOff] *= mr;
        dst[dOff + 1] *= mg;
        dst[dOff + 2] *= mb;
      } else {
        dst[dOff] = dst[dOff] * (1 - a) + sr * tint[0] * a;
        dst[dOff + 1] = dst[dOff + 1] * (1 - a) + sg * tint[1] * a;
        dst[dOff + 2] = dst[dOff + 2] * (1 - a) + sb * tint[2] * a;
      }
    }
  }
}

export interface RenderShowcaseOptions {
  lightingEnabled: boolean;
  quality: LightingQualityId;
  timeSec?: number;
  viewportW?: number;
  viewportH?: number;
  cameraCenter?: [number, number];
}

export class V130ShowcaseCompositor {
  private readonly repoRoot: string;
  private readonly bundle: V130GeneratedBundle;
  private readonly texCache = new Map<string, SpriteBitmap>();
  private readonly maraIdle: SpriteBitmap;
  private readonly forestTufts: SpriteBitmap;
  private readonly coastalTufts: SpriteBitmap;

  constructor(repoRoot: string, bundle: V130GeneratedBundle) {
    this.repoRoot = repoRoot;
    this.bundle = bundle;
    this.maraIdle = loadPngRgba(
      path.join(repoRoot, 'game/assets/characters/player/mara_original/char_idle_88x88_8x4.png')
    );
    this.forestTufts = loadPngRgba(
      path.join(repoRoot, 'game/assets/world/living_forest/sprites/living_grass_tufts_24x24_6x8.png')
    );
    this.coastalTufts = loadPngRgba(
      path.join(repoRoot, 'game/assets/world/broken_shore/animated/coastal_grass_tufts_24x24_6x8.png')
    );
  }

  private getAsset(relToGame: string): SpriteBitmap {
    let bmp = this.texCache.get(relToGame);
    if (!bmp) {
      bmp = loadPngRgba(path.join(this.repoRoot, 'game', relToGame));
      this.texCache.set(relToGame, bmp);
    }
    return bmp;
  }

  /** Evaluates exact world sunlight factor (0=deep shade .. 1=direct golden sun) at world (wx, wy) */
  public sampleSunlightAt(wx: number, wy: number, quality: LightingQualityId, timeSec: number): [number, number, number] {
    const [lmSun, lmWarm, lmCoast] = sampleBilinear(
      this.bundle.showcaseLightmap,
      wx / SHOWCASE_W,
      wy / SHOWCASE_H,
      false
    );
    if (quality === 'low') {
      return [lmSun, lmWarm, lmCoast];
    }
    const driftX = Math.sin(timeSec * 0.42) * 0.018;
    const driftY = Math.cos(timeSec * 0.31) * 0.014;
    const [dapR, dapG] = sampleBilinear(
      this.bundle.dappleTile,
      wx / 256 + driftX,
      wy / 256 + driftY,
      true
    );
    const dappleMod = (dapR * 0.68 + dapG * 0.32 - 0.5) * 0.38;
    // Dapple is richest in forest edges & under canopies (reduced on open beach & bright clearings)
    const canopyEdgeMask = smoothstep(0.05, 0.35, lmSun) * (1.0 - smoothstep(0.76, 0.98, lmSun));
    const midShadeMask = (1.0 - lmCoast * 0.72) * (0.28 + 0.72 * canopyEdgeMask);
    const sun = clamp01(lmSun + dappleMod * midShadeMask);
    return [sun, lmWarm, lmCoast];
  }

  public renderPresetView(
    preset: ShowcaseAtmospherePreset,
    opts: RenderShowcaseOptions
  ): SpriteBitmap {
    const vw = opts.viewportW ?? VIEW_W;
    const vh = opts.viewportH ?? VIEW_H;
    const camCenter = opts.cameraCenter ?? preset.cameraCenter;
    const camX = Math.round(Math.max(0, Math.min(SHOWCASE_W - vw, camCenter[0] - vw * 0.5)));
    const camY = Math.round(Math.max(0, Math.min(SHOWCASE_H - vh, camCenter[1] - vh * 0.5)));
    const timeSec = opts.timeSec ?? 2.4;
    const qualIdx = opts.quality === 'low' ? 0 : opts.quality === 'medium' ? 1 : 2;

    const fb = new Float32Array(vw * vh * 3);

    // 1. Base Ground Floor (1:1 crisp approved Living Forest + V12 Broken Shore Artisanal Sand)
    const floor = this.bundle.showcaseFloor;
    for (let y = 0; y < vh; y++) {
      const wy = camY + y;
      for (let x = 0; x < vw; x++) {
        const wx = camX + x;
        const so = (wy * floor.w + wx) * 4;
        const dOff = (y * vw + x) * 3;
        fb[dOff] = floor.rgba[so] / 255;
        fb[dOff + 1] = floor.rgba[so + 1] / 255;
        fb[dOff + 2] = floor.rgba[so + 2] / 255;
      }
    }

    // 2. Grounded Canopy Contact Shadows (under Y-sorted props/grass — grounds trees in cool jade shade)
    if (opts.lightingEnabled) {
      for (const p of this.bundle.manifest.props) {
        if (!p.shadowRx || !p.shadowRy || !p.shadowStrength) continue;
        const sx = p.x + (p.shadowOffX ?? 0) - camX;
        const sy = p.y + (p.shadowOffY ?? 0) - camY;
        const alpha = p.shadowStrength * (p.layer === 'canopy' ? 0.30 : 0.34);
        blitScaledBlended(
          fb,
          vw,
          vh,
          this.bundle.shadeBlob,
          sx,
          sy,
          (p.shadowRx * 2.0) / this.bundle.shadeBlob.w,
          (p.shadowRy * 2.0) / this.bundle.shadeBlob.h,
          'alpha',
          [1, 1, 1],
          alpha
        );
      }

      // 2b. Warm Sunlit Ground Bounce Pools beneath volumetric sun shafts (Medium & High)
      if (qualIdx >= 1) {
        for (const shaft of this.bundle.manifest.sunShafts) {
          if (shaft.minQuality > qualIdx) continue;
          const poolAlpha =
            preset.groundPoolStrength *
            (0.65 + 0.35 * (shaft.intensity / 0.38)) *
            (qualIdx === 2 ? 1.18 : 1.0);
          blitScaledBlended(
            fb,
            vw,
            vh,
            this.bundle.groundPool,
            shaft.groundPoolX - camX,
            shaft.groundPoolY - camY,
            shaft.groundPoolRx,
            shaft.groundPoolRy,
            'add',
            [1.0, 0.94, 0.72],
            poolAlpha
          );
        }
      }
    }

    // 3. Y-Sorted World Layer: Grass Tufts + Production Props + Unmodified 88x88 Mara Lin!
    interface Drawable {
      sortY: number;
      draw: () => void;
    }
    const drawables: Drawable[] = [];

    for (const t of this.bundle.manifest.tufts) {
      drawables.push({
        sortY: t.y,
        draw: () => {
          const sheet = t.biome === 'coastal' ? this.coastalTufts : this.forestTufts;
          blitAlphaSprite(
            fb,
            vw,
            vh,
            sheet,
            t.x - 12 - camX,
            t.y - 20 - camY,
            [1, 1, 1],
            [t.col * 24, t.row * 24, 24, 24]
          );
        },
      });
    }

    for (const p of this.bundle.manifest.props) {
      if (p.layer !== 'ysort') continue;
      const tex = this.getAsset(p.assetPath);
      drawables.push({
        sortY: p.y,
        draw: () => {
          blitAlphaSprite(
            fb,
            vw,
            vh,
            tex,
            p.x - tex.w * 0.5 - camX,
            p.y + p.offsetY - tex.h * 0.5 - camY
          );
        },
      });
    }

    // Player Character (Mara Lin — exact unmodified 88x88 idle sprite with dynamic sun/shade tint!)
    const [mx, my] = preset.maraPos;
    const [maraSun] = this.sampleSunlightAt(mx, my, opts.quality, timeSec);
    const maraTint: [number, number, number] = opts.lightingEnabled
      ? [
          preset.playerShadeTint[0] * (1 - maraSun) + preset.playerSunTint[0] * maraSun,
          preset.playerShadeTint[1] * (1 - maraSun) + preset.playerSunTint[1] * maraSun,
          preset.playerShadeTint[2] * (1 - maraSun) + preset.playerSunTint[2] * maraSun,
        ]
      : [1, 1, 1];
    drawables.push({
      sortY: my,
      draw: () => {
        blitAlphaSprite(
          fb,
          vw,
          vh,
          this.maraIdle,
          mx - 44 - camX,
          my - 31 - 44 - camY,
          maraTint,
          [0, preset.maraFacingRow * 88, 88, 88]
        );
      },
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (const d of drawables) d.draw();

    // 4. Overhead Canopy Crowns
    for (const p of this.bundle.manifest.props) {
      if (p.layer !== 'canopy') continue;
      const tex = this.getAsset(p.assetPath);
      blitAlphaSprite(
        fb,
        vw,
        vh,
        tex,
        p.x - tex.w * 0.5 - camX,
        p.y + p.offsetY - tex.h * 0.5 - camY
      );
    }

    if (opts.lightingEnabled) {
      // 5. PASS A + PASS B: World-Space Cool-Shadow / Warm-Sun Dapple + Subtle Atmospheric Depth!
      //    Exact match for magical_canopy_shade.gdshader (MUL) + magical_sun_glow_and_depth.gdshader (ADD)
      const driftX1 = Math.sin(timeSec * 0.42) * 0.018;
      const driftY1 = Math.cos(timeSec * 0.31) * 0.014;
      const driftX2 = -Math.sin(timeSec * 0.27) * 0.022;
      const driftY2 = Math.cos(timeSec * 0.23) * 0.016;

      for (let y = 0; y < vh; y++) {
        const wy = camY + y;
        const screenV = y / (vh - 1);
        // Subtle distance atmospheric separation: gentle warm-air lift toward upper distant canopy,
        // barely-there grounding depth at bottom foreground edge (ZERO blur, crisp 1:1 pixel art!)
        const topDepth = Math.pow(Math.max(0, 1.0 - screenV * 1.45), 1.65);
        const fgVignette = Math.pow(smoothstep(0.66, 1.0, screenV), 1.8) * 0.07;

        for (let x = 0; x < vw; x++) {
          const wx = camX + x;
          const [lmSun, lmWarm, lmCoast] = sampleBilinear(
            this.bundle.showcaseLightmap,
            wx / SHOWCASE_W,
            wy / SHOWCASE_H,
            false
          );

          let sunFactor = lmSun;
          let shimmerBoost = 0;
          if (qualIdx >= 1) {
            const [dapR, dapG, dapB] = sampleBilinear(
              this.bundle.dappleTile,
              wx / 256 + driftX1,
              wy / 256 + driftY1,
              true
            );
            let dappleSignal = dapR * 0.68 + dapG * 0.32 - 0.5;
            if (qualIdx >= 2) {
              const [dap2R] = sampleBilinear(
                this.bundle.dappleTile,
                wx / 320 + driftX2,
                wy / 320 + driftY2,
                true
              );
              dappleSignal = dappleSignal * 0.72 + (dap2R - 0.5) * 0.28;
              shimmerBoost = dapB * 0.055 * (1.0 - lmCoast * 0.75);
            }
            const canopyEdge = 0.32 + 0.68 * smoothstep(0.05, 0.38, lmSun) * (1.0 - smoothstep(0.78, 0.99, lmSun));
            sunFactor = clamp01(lmSun + dappleSignal * preset.dappleContrast * canopyEdge * (1.0 - lmCoast * 0.68));
          }

          // Pass A (MUL): Cool luminous teal-jade shade -> pure sunlit ivory
          const mulR = preset.shadowTint[0] * (1 - sunFactor) + preset.sunMulTint[0] * sunFactor;
          const mulG = preset.shadowTint[1] * (1 - sunFactor) + preset.sunMulTint[1] * sunFactor;
          const mulB = preset.shadowTint[2] * (1 - sunFactor) + preset.sunMulTint[2] * sunFactor;

          const dOff = (y * vw + x) * 3;
          let r = fb[dOff] * mulR;
          let g = fb[dOff + 1] * mulG;
          let b = fb[dOff + 2] * mulB;

          // Subtle foreground edge depth grounding (never crushes blacks!)
          if (qualIdx >= 1 && fgVignette > 0.001) {
            r *= 1.0 - fgVignette * 0.9;
            g *= 1.0 - fgVignette * 0.65;
            b *= 1.0 - fgVignette * 0.4;
          }

          // Pass B (ADD): Golden sunlight highlight lift ONLY inside sunlit areas + top atmospheric air depth
          const goldenMask = Math.pow(smoothstep(0.32, 0.96, sunFactor), 1.45) * (0.45 + 0.55 * lmWarm);
          const coastalTame = 1.0 - lmCoast * 0.36; // preserves natural coastal sand clarity!
          const liftGain = (goldenMask + shimmerBoost * sunFactor) * coastalTame * (qualIdx === 0 ? 0.72 : 1.0);
          const hazeGain = topDepth * preset.depthHazeStrength * (qualIdx === 0 ? 0.45 : 1.0);

          r += preset.sunWarmLift[0] * liftGain + preset.depthHazeColor[0] * hazeGain;
          g += preset.sunWarmLift[1] * liftGain + preset.depthHazeColor[1] * hazeGain;
          b += preset.sunWarmLift[2] * liftGain + preset.depthHazeColor[2] * hazeGain;

          // Preserve natural pixel-art highlights without harsh white clipping (soft shoulder above 0.92)
          const softClip = (c: number): number => (c <= 0.90 ? c : 0.90 + (1 - Math.exp(-(c - 0.90) * 6.5)) * 0.10);
          fb[dOff] = softClip(r);
          fb[dOff + 1] = softClip(g);
          fb[dOff + 2] = softClip(b);
        }
      }

      // 6. PASS C: Handcrafted Organic Multi-Filament Sun Shafts (world-anchored, localized additive!)
      for (const shaft of this.bundle.manifest.sunShafts) {
        if (shaft.minQuality > qualIdx) continue;
        const tex =
          shaft.texture === 'wide'
            ? this.bundle.shaftWide
            : shaft.texture === 'mid'
              ? this.bundle.shaftMid
              : this.bundle.shaftSlender;
        const breathe = qualIdx === 0 ? 1.0 : 0.90 + 0.10 * Math.sin(timeSec * 0.68 + shaft.phase);
        const alpha = shaft.intensity * preset.shaftStrength * breathe * (qualIdx === 0 ? 0.78 : qualIdx === 2 ? 1.08 : 1.0);
        blitScaledBlended(
          fb,
          vw,
          vh,
          tex,
          shaft.x - camX,
          shaft.y - camY,
          shaft.scaleX,
          shaft.scaleY,
          'add',
          [1.0, 0.96, 0.84],
          alpha
        );
      }

      // 7. PASS D: Sun-Caught Floating Pixel-Art Pollen Motes (bright in sunbeams, soft whisper in shade!)
      const moteCount = qualIdx === 0 ? 14 : qualIdx === 1 ? 34 : 64;
      const shafts = this.bundle.manifest.sunShafts;
      for (let i = 0; i < moteCount; i++) {
        // Place ~55% of restrained motes gently drifting around sun-shaft air corridors,
        // and ~45% evenly scattered across woodland & coastal clearings (zero dense swarm!)
        let baseX: number;
        let baseY: number;
        if (i % 9 < 5 && shafts.length > 0) {
          const s = shafts[i % shafts.length];
          baseX = s.x + (hash1(i, 5101) - 0.5) * 165;
          baseY = s.y + (hash1(i, 5107) - 0.35) * 190;
        } else {
          baseX = 48 + hash1(i, 5101) * (SHOWCASE_W - 96);
          baseY = 54 + hash1(i, 5107) * (SHOWCASE_H - 150);
        }
        const mxPos = baseX + Math.sin(timeSec * (0.35 + hash1(i, 5113) * 0.35) + i * 1.7) * 18;
        const myPos = baseY + Math.cos(timeSec * (0.28 + hash1(i, 5119) * 0.30) + i * 2.3) * 11;
        const sx = Math.round(mxPos - camX);
        const sy = Math.round(myPos - camY);
        if (sx < -4 || sx >= vw + 4 || sy < -4 || sy >= vh + 4) continue;

        const [mSun] = this.sampleSunlightAt(mxPos, myPos, opts.quality, timeSec);
        const twinkle = 0.72 + 0.28 * Math.sin(timeSec * (1.4 + hash1(i, 5147) * 1.4) + i * 3.1);
        // Subtle in shade (0.07), luminous golden sparkle when catching sunlight/beams (up to 0.96)!
        const sunCatch = smoothstep(0.28, 0.85, mSun);
        const alpha = clamp01((0.07 + sunCatch * 0.89) * twinkle * preset.moteBrightness);
        const variant = i & 3;

        for (let py = 0; py < 4; py++) {
          const ty = sy + py - 2;
          if (ty < 0 || ty >= vh) continue;
          for (let px = 0; px < 4; px++) {
            const tx = sx + px - 2;
            if (tx < 0 || tx >= vw) continue;
            const so = (py * this.bundle.moteSprites.w + (variant * 4 + px)) * 4;
            const sa = (this.bundle.moteSprites.rgba[so + 3] / 255) * alpha;
            if (sa <= 0.01) continue;
            const dOff = (ty * vw + tx) * 3;
            fb[dOff] = clamp01(fb[dOff] + (this.bundle.moteSprites.rgba[so] / 255) * sa);
            fb[dOff + 1] = clamp01(fb[dOff + 1] + (this.bundle.moteSprites.rgba[so + 1] / 255) * sa);
            fb[dOff + 2] = clamp01(fb[dOff + 2] + (this.bundle.moteSprites.rgba[so + 2] / 255) * sa);
          }
        }
      }
    }

    // Quantize cleanly to 8-bit PNG with subtle 4x4 Bayer dithering (zero shader banding!)
    const outRgba = new Uint8Array(vw * vh * 4);
    for (let y = 0; y < vh; y++) {
      for (let x = 0; x < vw; x++) {
        const dOff = (y * vw + x) * 3;
        const o = (y * vw + x) * 4;
        const d = bayer01(x, y) * 1.2;
        outRgba[o] = clampByte(clamp01(fb[dOff]) * 255 + d);
        outRgba[o + 1] = clampByte(clamp01(fb[dOff + 1]) * 255 + d);
        outRgba[o + 2] = clampByte(clamp01(fb[dOff + 2]) * 255 + d);
        outRgba[o + 3] = 255;
      }
    }
    return { w: vw, h: vh, rgba: outRgba };
  }
}

/** Stitch two equal-sized bitmaps side-by-side with a crisp 2px divider for Before/After comparison */
export function stitchSideBySide(left: SpriteBitmap, right: SpriteBitmap): SpriteBitmap {
  const gap = 2;
  const w = left.w + gap + right.w;
  const h = Math.max(left.h, right.h);
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < left.w; x++) {
      const s = (y * left.w + x) * 4;
      const d = (y * w + x) * 4;
      rgba[d] = left.rgba[s];
      rgba[d + 1] = left.rgba[s + 1];
      rgba[d + 2] = left.rgba[s + 2];
      rgba[d + 3] = 255;
    }
    for (let gx = 0; gx < gap; gx++) {
      const d = (y * w + left.w + gx) * 4;
      rgba[d] = 248;
      rgba[d + 1] = 228;
      rgba[d + 2] = 170;
      rgba[d + 3] = 255;
    }
    for (let x = 0; x < right.w; x++) {
      const s = (y * right.w + x) * 4;
      const d = (y * w + left.w + gap + x) * 4;
      rgba[d] = right.rgba[s];
      rgba[d + 1] = right.rgba[s + 1];
      rgba[d + 2] = right.rgba[s + 2];
      rgba[d + 3] = 255;
    }
  }
  return { w, h, rgba };
}

/** Stitch three equal-sized bitmaps (Low | Medium | High) into one native-1x comparison strip */
export function stitchThreeWay(a: SpriteBitmap, b: SpriteBitmap, c: SpriteBitmap): SpriteBitmap {
  const gap = 2;
  const w = a.w + b.w + c.w + gap * 2;
  const h = a.h;
  const rgba = new Uint8Array(w * h * 4);
  const copyAt = (src: SpriteBitmap, ox: number) => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < src.w; x++) {
        const s = (y * src.w + x) * 4;
        const d = (y * w + ox + x) * 4;
        rgba[d] = src.rgba[s];
        rgba[d + 1] = src.rgba[s + 1];
        rgba[d + 2] = src.rgba[s + 2];
        rgba[d + 3] = 255;
      }
    }
  };
  copyAt(a, 0);
  copyAt(b, a.w + gap);
  copyAt(c, a.w + b.w + gap * 2);
  for (let y = 0; y < h; y++) {
    for (const gx of [a.w, a.w + 1, a.w + gap + b.w, a.w + gap + b.w + 1]) {
      const d = (y * w + gx) * 4;
      rgba[d] = 232;
      rgba[d + 1] = 216;
      rgba[d + 2] = 164;
      rgba[d + 3] = 255;
    }
  }
  return { w, h, rgba };
}

export function exportV130ReviewGallery(
  repoRoot: string,
  bundle: V130GeneratedBundle,
  outDir: string,
  tag: string
): Record<string, { meanLuma: number; p95Luma: number; p05Luma: number; clippedPct: number }> {
  fs.mkdirSync(outDir, { recursive: true });
  const comp = new V130ShowcaseCompositor(repoRoot, bundle);
  const stats: Record<string, { meanLuma: number; p95Luma: number; p05Luma: number; clippedPct: number }> = {};

  const measure = (bmp: SpriteBitmap) => {
    const lumas: number[] = [];
    let clipped = 0;
    const n = bmp.w * bmp.h;
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      const r = bmp.rgba[o];
      const g = bmp.rgba[o + 1];
      const b = bmp.rgba[o + 2];
      lumas.push(0.299 * r + 0.587 * g + 0.114 * b);
      if (r >= 253 && g >= 253 && b >= 253) clipped++;
    }
    lumas.sort((a, b) => a - b);
    const mean = lumas.reduce((s, v) => s + v, 0) / n;
    return {
      meanLuma: Number(mean.toFixed(1)),
      p05Luma: Number(lumas[Math.floor(n * 0.05)].toFixed(1)),
      p95Luma: Number(lumas[Math.floor(n * 0.95)].toFixed(1)),
      clippedPct: Number(((clipped / n) * 100).toFixed(3)),
    };
  };

  for (const preset of bundle.manifest.presets) {
    const before = comp.renderPresetView(preset, { lightingEnabled: false, quality: 'medium' });
    const afterMed = comp.renderPresetView(preset, { lightingEnabled: true, quality: 'medium' });
    savePngRgba(path.join(outDir, `${tag}_${preset.id}_before_640x360_1x.png`), before);
    savePngRgba(path.join(outDir, `${tag}_${preset.id}_after_med_640x360_1x.png`), afterMed);
    savePngRgba(
      path.join(outDir, `${tag}_${preset.id}_before_vs_after_1282x360_1x.png`),
      stitchSideBySide(before, afterMed)
    );
    stats[`${preset.id}_before`] = measure(before);
    stats[`${preset.id}_after_med`] = measure(afterMed);
  }

  // Quality tier comparison (Low vs Medium vs High) on Hero View 3 (Sunlight Breaking Canopy)
  const heroPreset = bundle.manifest.presets[2];
  const qLow = comp.renderPresetView(heroPreset, { lightingEnabled: true, quality: 'low' });
  const qMed = comp.renderPresetView(heroPreset, { lightingEnabled: true, quality: 'medium' });
  const qHigh = comp.renderPresetView(heroPreset, { lightingEnabled: true, quality: 'high' });
  savePngRgba(path.join(outDir, `${tag}_quality_low_640x360_1x.png`), qLow);
  savePngRgba(path.join(outDir, `${tag}_quality_med_640x360_1x.png`), qMed);
  savePngRgba(path.join(outDir, `${tag}_quality_high_640x360_1x.png`), qHigh);
  savePngRgba(
    path.join(outDir, `${tag}_quality_low_med_high_1924x360_1x.png`),
    stitchThreeWay(qLow, qMed, qHigh)
  );
  stats['quality_low'] = measure(qLow);
  stats['quality_med'] = measure(qMed);
  stats['quality_high'] = measure(qHigh);

  // Full 1152x720 showcase panorama (Medium quality)
  const fullOverview = comp.renderPresetView(bundle.manifest.presets[0], {
    lightingEnabled: true,
    quality: 'medium',
    viewportW: SHOWCASE_W,
    viewportH: SHOWCASE_H,
    cameraCenter: [SHOWCASE_W / 2, SHOWCASE_H / 2],
  });
  savePngRgba(path.join(outDir, `${tag}_full_showcase_1152x720_1x.png`), fullOverview);
  stats['full_overview'] = measure(fullOverview);

  return stats;
}
