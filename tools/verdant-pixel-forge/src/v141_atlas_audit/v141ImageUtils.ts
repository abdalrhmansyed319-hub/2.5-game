/**
 * V14.1 Atlas Audit image compositing utilities:
 * - High-quality area-averaged downscaling for contact sheets & side-by-side comparisons
 * - SHA-256 verification and pixel difference analytics
 * - Clean cartographic framing headers & metadata footers
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { AtlasCanvas, hexToRgba, type RGBA } from '../v140_world_atlas/atlasCanvas';
import { loadPngRgba, type SpriteBitmap } from '../v90_broken_shore/v90PaletteAndExtractor';

export function sha256File(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

export function blitScaledArea(
  dst: AtlasCanvas,
  src: SpriteBitmap,
  dx: number,
  dy: number,
  dw: number,
  dh: number
): void {
  const scaleX = src.w / dw;
  const scaleY = src.h / dh;
  for (let y = 0; y < dh; y++) {
    const sy0 = y * scaleY;
    const sy1 = Math.min(src.h, (y + 1) * scaleY);
    const iy0 = Math.floor(sy0);
    const iy1 = Math.min(src.h - 1, Math.floor(sy1));
    for (let x = 0; x < dw; x++) {
      const sx0 = x * scaleX;
      const sx1 = Math.min(src.w, (x + 1) * scaleX);
      const ix0 = Math.floor(sx0);
      const ix1 = Math.min(src.w - 1, Math.floor(sx1));
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let cnt = 0;
      for (let sy = iy0; sy <= iy1; sy++) {
        for (let sx = ix0; sx <= ix1; sx++) {
          const i = (sy * src.w + sx) * 4;
          r += src.rgba[i]!;
          g += src.rgba[i + 1]!;
          b += src.rgba[i + 2]!;
          a += src.rgba[i + 3]!;
          cnt++;
        }
      }
      if (cnt > 0) {
        dst.setPixel(dx + x, dy + y, [
          Math.round(r / cnt),
          Math.round(g / cnt),
          Math.round(b / cnt),
          Math.round(a / cnt),
        ]);
      }
    }
  }
}

export interface ContactSheetPlateSpec {
  code: string;
  title: string;
  filePath: string;
}

export function buildContactSheet(
  plates: ContactSheetPlateSpec[],
  title: string,
  subtitle: string,
  badgeText: string,
  badgeColor: RGBA,
  outPath: string
): { width: number; height: number } {
  const W = 2880;
  const H = 1860;
  const c = new AtlasCanvas(W, H, hexToRgba('#0A1320'));

  // Header
  c.fillRect(0, 0, W, 96, hexToRgba('#0D1828'));
  c.drawLine(0, 96, W, 96, hexToRgba('#C8B488'), 2);
  c.fillRect(28, 22, 188, 38, badgeColor);
  c.drawText(badgeText, 122, 34, hexToRgba('#0B1422'), 2, 'center');
  c.drawText(title, 236, 18, hexToRgba('#F6E9CE'), 3, 'left');
  c.drawText(subtitle, 236, 58, hexToRgba('#A7BAC9'), 2, 'left');

  // 3x3 grid
  const cols = 3;
  const padX = 28;
  const padY = 22;
  const topY = 114;
  const cellW = Math.floor((W - padX * (cols + 1)) / cols);
  const cellH = Math.floor((H - topY - padY * 4) / 3);

  plates.forEach((p, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = padX + col * (cellW + padX);
    const cy = topY + row * (cellH + padY);
    c.fillRect(cx, cy, cellW, cellH, hexToRgba('#0E1B2B'));
    c.strokeRect(cx, cy, cellW, cellH, hexToRgba('#45617D'), 1);

    const img = loadPngRgba(p.filePath);
    const availW = cellW - 16;
    const availH = cellH - 44;
    const scale = Math.min(availW / img.w, availH / img.h);
    const drawW = Math.round(img.w * scale);
    const drawH = Math.round(img.h * scale);
    const ox = cx + Math.floor((cellW - drawW) / 2);
    const oy = cy + 36 + Math.floor((availH - drawH) / 2);

    c.fillRect(cx + 1, cy + 1, cellW - 2, 30, hexToRgba('#132438'));
    c.drawText(`${p.code}  ${p.title}`, cx + 10, cy + 11, hexToRgba('#F2E3C4'), 1, 'left');
    c.drawText(`${img.w}x${img.h}`, cx + cellW - 10, cy + 11, hexToRgba('#8EB0C8'), 1, 'right');

    blitScaledArea(c, img, ox, oy, drawW, drawH);
    c.strokeRect(ox - 1, oy - 1, drawW + 2, drawH + 2, hexToRgba('#7894AD'), 1);
  });

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}

export function buildBeforeAfterComparison(
  plateCode: string,
  plateTitle: string,
  beforePath: string,
  afterPath: string,
  keyImprovements: string[],
  outPath: string
): { width: number; height: number; meanAbsChannelDelta: number; changedPixelPct: number } {
  const before = loadPngRgba(beforePath);
  const after = loadPngRgba(afterPath);

  let meanAbsChannelDelta = 0;
  let changedPixelPct = 100;
  if (before.w === after.w && before.h === after.h) {
    let sumDelta = 0;
    let changed = 0;
    const n = before.w * before.h;
    for (let i = 0; i < n; i++) {
      const k = i * 4;
      const d =
        (Math.abs(before.rgba[k]! - after.rgba[k]!) +
          Math.abs(before.rgba[k + 1]! - after.rgba[k + 1]!) +
          Math.abs(before.rgba[k + 2]! - after.rgba[k + 2]!)) /
        3;
      sumDelta += d;
      if (d > 4) changed++;
    }
    meanAbsChannelDelta = Number((sumDelta / n).toFixed(2));
    changedPixelPct = Number(((changed / n) * 100).toFixed(1));
  }

  const W = 2400;
  const H = 960;
  const c = new AtlasCanvas(W, H, hexToRgba('#0A1320'));

  // Header
  c.fillRect(0, 0, W, 86, hexToRgba('#0E1A2B'));
  c.drawLine(0, 86, W, 86, hexToRgba('#C8B488'), 2);
  c.fillRect(24, 22, 186, 38, hexToRgba('#E8B464'));
  c.drawText('BEFORE / AFTER', 117, 34, hexToRgba('#0B1422'), 2, 'center');
  c.drawText(`${plateCode}: ${plateTitle}`, 228, 18, hexToRgba('#F5E8CC'), 3, 'left');
  c.drawText(
    `Left: Original V14.0 (${before.w}x${before.h}, Untouched)  |  Right: Refined V14.1 (${after.w}x${after.h})  |  Changed Pixels: ${changedPixelPct}%`,
    228,
    54,
    hexToRgba('#A7BAC9'),
    2,
    'left'
  );

  // Side-by-side panels
  const slotW = 1152;
  const slotH = 720;
  const slotY = 104;
  const leftX = 32;
  const rightX = 1216;

  const drawSlot = (img: SpriteBitmap, sx: number, label: string, accent: RGBA) => {
    c.fillRect(sx, slotY, slotW, slotH, hexToRgba('#0E1B2B'));
    c.strokeRect(sx, slotY, slotW, slotH, accent, 2);
    c.fillRect(sx + 2, slotY + 2, slotW - 4, 30, hexToRgba('#132438'));
    c.drawText(label, sx + 12, slotY + 10, accent, 2, 'left');

    const availW = slotW - 18;
    const availH = slotH - 42;
    const sc = Math.min(availW / img.w, availH / img.h);
    const dw = Math.round(img.w * sc);
    const dh = Math.round(img.h * sc);
    const ox = sx + Math.floor((slotW - dw) / 2);
    const oy = slotY + 36 + Math.floor((availH - dh) / 2);
    blitScaledArea(c, img, ox, oy, dw, dh);
    c.strokeRect(ox - 1, oy - 1, dw + 2, dh + 2, hexToRgba('#6C87A0'), 1);
  };

  drawSlot(before, leftX, `V14.0 ORIGINAL  (${before.w}x${before.h})`, hexToRgba('#D98E6B'));
  drawSlot(after, rightX, `V14.1 REFINED   (${after.w}x${after.h})`, hexToRgba('#6EE0B8'));

  // Improvement summary footer
  c.fillRect(32, 838, W - 64, 106, hexToRgba('#0F1D2E'));
  c.strokeRect(32, 838, W - 64, 106, hexToRgba('#496886'), 1);
  c.drawText('V14.1 DEFECT-DRIVEN CORRECTIONS APPLIED:', 48, 848, hexToRgba('#F0D49B'), 2, 'left');
  keyImprovements.slice(0, 4).forEach((line, i) => {
    c.drawText(`- ${line}`, 48, 874 + i * 16, hexToRgba('#D4E2EE'), 1, 'left');
  });

  c.savePng(outPath);
  return { width: c.w, height: c.h, meanAbsChannelDelta, changedPixelPct };
}
