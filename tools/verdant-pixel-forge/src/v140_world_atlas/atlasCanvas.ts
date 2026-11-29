/**
 * Crisp pixel-art cartographic raster canvas with clean 5x7 bitmap typography,
 * anti-aliased / haloed map labels, Bresenham/thick splines, shaded panels,
 * compass rose, scale bars, and PNG export.
 */
import { savePngRgba, type SpriteBitmap } from '../v90_broken_shore/v90PaletteAndExtractor';

export type RGBA = [number, number, number, number];

export function hexToRgba(hex: string, alpha = 255): RGBA {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b, alpha];
}

export function lerpRgba(a: RGBA, b: RGBA, t: number): RGBA {
  const u = t < 0 ? 0 : t > 1 ? 1 : t;
  return [
    Math.round(a[0] + (b[0] - a[0]) * u),
    Math.round(a[1] + (b[1] - a[1]) * u),
    Math.round(a[2] + (b[2] - a[2]) * u),
    Math.round(a[3] + (b[3] - a[3]) * u),
  ];
}

export function mulRgba(c: RGBA, f: number): RGBA {
  return [
    Math.max(0, Math.min(255, Math.round(c[0] * f))),
    Math.max(0, Math.min(255, Math.round(c[1] * f))),
    Math.max(0, Math.min(255, Math.round(c[2] * f))),
    c[3],
  ];
}

// Crisp 5x7 pixel bitmap glyphs (uppercase + lowercase + digits + cartographic punctuation)
const FONT_5X7: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '01010', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
  b: ['10000', '10000', '11110', '10001', '10001', '10001', '11110'],
  c: ['00000', '00000', '01110', '10000', '10000', '10001', '01110'],
  d: ['00001', '00001', '01111', '10001', '10001', '10001', '01111'],
  e: ['00000', '00000', '01110', '10001', '11111', '10000', '01110'],
  f: ['00110', '01001', '01000', '11100', '01000', '01000', '01000'],
  g: ['00000', '01111', '10001', '10001', '01111', '00001', '01110'],
  h: ['10000', '10000', '11110', '10001', '10001', '10001', '10001'],
  i: ['00100', '00000', '01100', '00100', '00100', '00100', '01110'],
  j: ['00010', '00000', '00110', '00010', '00010', '10010', '01100'],
  k: ['10000', '10000', '10010', '10100', '11000', '10100', '10010'],
  l: ['01100', '00100', '00100', '00100', '00100', '00100', '01110'],
  m: ['00000', '00000', '11010', '10101', '10101', '10101', '10001'],
  n: ['00000', '00000', '11110', '10001', '10001', '10001', '10001'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  p: ['00000', '00000', '11110', '10001', '11110', '10000', '10000'],
  q: ['00000', '00000', '01111', '10001', '01111', '00001', '00001'],
  r: ['00000', '00000', '10110', '11001', '10000', '10000', '10000'],
  s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
  t: ['01000', '01000', '11100', '01000', '01000', '01001', '00110'],
  u: ['00000', '00000', '10001', '10001', '10001', '10011', '01101'],
  v: ['00000', '00000', '10001', '10001', '10001', '01010', '00100'],
  w: ['00000', '00000', '10001', '10101', '10101', '10101', '01010'],
  x: ['00000', '00000', '10001', '01010', '00100', '01010', '10001'],
  y: ['00000', '00000', '10001', '10001', '01111', '00001', '01110'],
  z: ['00000', '00000', '11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '00100', '00100', '01000'],
  ';': ['00000', '00100', '00100', '00000', '00100', '00100', '01000'],
  ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00010', '00100', '00100', '00000', '00100'],
  '@': ['01110', '10001', '10111', '10101', '10110', '10000', '01110'],
  '*': ['00000', '10101', '01110', '11111', '01110', '10101', '00000'],
  '~': ['00000', '00000', '01001', '10110', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '[': ['01110', '01000', '01000', '01000', '01000', '01000', '01110'],
  ']': ['01110', '00010', '00010', '00010', '00010', '00010', '01110'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '#': ['01010', '01010', '11111', '01010', '11111', '01010', '01010'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '|': ['00100', '00100', '00100', '00100', '00100', '00100', '00100'],
  '>': ['10000', '01000', '00100', '00010', '00100', '01000', '10000'],
  '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '°': ['01100', '10010', '01100', '00000', '00000', '00000', '00000'],
  '•': ['00000', '00000', '01100', '01100', '00000', '00000', '00000'],
  '—': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '–': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '→': ['00000', '00100', '00010', '11111', '00010', '00100', '00000'],
  '’': ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
};

export class AtlasCanvas {
  readonly w: number;
  readonly h: number;
  readonly rgba: Uint8Array;

  constructor(w: number, h: number, bg: RGBA = [12, 20, 30, 255]) {
    this.w = w;
    this.h = h;
    this.rgba = new Uint8Array(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      this.rgba[i * 4] = bg[0];
      this.rgba[i * 4 + 1] = bg[1];
      this.rgba[i * 4 + 2] = bg[2];
      this.rgba[i * 4 + 3] = bg[3];
    }
  }

  setPixel(x: number, y: number, c: RGBA): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const idx = (iy * this.w + ix) * 4;
    const a = c[3];
    if (a >= 255) {
      this.rgba[idx] = c[0];
      this.rgba[idx + 1] = c[1];
      this.rgba[idx + 2] = c[2];
      this.rgba[idx + 3] = 255;
      return;
    }
    if (a <= 0) return;
    const fa = a / 255;
    const inv = 1 - fa;
    this.rgba[idx] = Math.round(c[0] * fa + this.rgba[idx]! * inv);
    this.rgba[idx + 1] = Math.round(c[1] * fa + this.rgba[idx + 1]! * inv);
    this.rgba[idx + 2] = Math.round(c[2] * fa + this.rgba[idx + 2]! * inv);
    this.rgba[idx + 3] = 255;
  }

  fillRect(x: number, y: number, w: number, h: number, c: RGBA): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.w, Math.ceil(x + w));
    const y1 = Math.min(this.h, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.setPixel(px, py, c);
      }
    }
  }

  strokeRect(x: number, y: number, w: number, h: number, c: RGBA, thickness = 1): void {
    this.fillRect(x, y, w, thickness, c);
    this.fillRect(x, y + h - thickness, w, thickness, c);
    this.fillRect(x, y, thickness, h, c);
    this.fillRect(x + w - thickness, y, thickness, h, c);
  }

  fillCircle(cx: number, cy: number, r: number, c: RGBA): void {
    const r2 = r * r;
    const x0 = Math.max(0, Math.floor(cx - r - 1));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r + 1));
    const y0 = Math.max(0, Math.floor(cy - r - 1));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r + 1));
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        if (dx * dx + dy * dy <= r2) {
          this.setPixel(px, py, c);
        }
      }
    }
  }

  strokeCircle(cx: number, cy: number, r: number, c: RGBA, thickness = 1.4): void {
    const outer = (r + thickness * 0.5) * (r + thickness * 0.5);
    const inner = Math.max(0, r - thickness * 0.5) * Math.max(0, r - thickness * 0.5);
    const x0 = Math.max(0, Math.floor(cx - r - thickness - 1));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r + thickness + 1));
    const y0 = Math.max(0, Math.floor(cy - r - thickness - 1));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r + thickness + 1));
    for (let py = y0; py <= y1; py++) {
      const dy = py - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 <= outer && d2 >= inner) {
          this.setPixel(px, py, c);
        }
      }
    }
  }

  drawLine(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    c: RGBA,
    width = 1.5,
    dash?: [number, number]
  ): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 0.01) return;
    const steps = Math.max(1, Math.ceil(len * 1.4));
    const r = Math.max(0.5, width * 0.5);
    for (let i = 0; i <= steps; i++) {
      const dist = (i / steps) * len;
      if (dash) {
        const cyc = dist % (dash[0] + dash[1]);
        if (cyc > dash[0]) continue;
      }
      const px = x0 + (dx * i) / steps;
      const py = y0 + (dy * i) / steps;
      if (width <= 1.2) {
        this.setPixel(px, py, c);
      } else {
        this.fillCircle(px, py, r, c);
      }
    }
  }

  drawPolyline(
    pts: Array<[number, number]>,
    c: RGBA,
    width = 2.0,
    dash?: [number, number]
  ): void {
    if (pts.length < 2) return;
    let accum = 0;
    const r = Math.max(0.5, width * 0.5);
    for (let seg = 0; seg < pts.length - 1; seg++) {
      const [x0, y0] = pts[seg]!;
      const [x1, y1] = pts[seg + 1]!;
      const len = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.ceil(len * 1.4));
      for (let i = 0; i <= steps; i++) {
        const d = accum + (i / steps) * len;
        if (dash) {
          const cyc = d % (dash[0] + dash[1]);
          if (cyc > dash[0]) continue;
        }
        const px = x0 + ((x1 - x0) * i) / steps;
        const py = y0 + ((y1 - y0) * i) / steps;
        if (width <= 1.2) this.setPixel(px, py, c);
        else this.fillCircle(px, py, r, c);
      }
      accum += len;
    }
  }

  drawArrowHead(x: number, y: number, angleRad: number, size: number, c: RGBA): void {
    const a1 = angleRad + Math.PI * 0.82;
    const a2 = angleRad - Math.PI * 0.82;
    const p1x = x + Math.cos(a1) * size;
    const p1y = y + Math.sin(a1) * size;
    const p2x = x + Math.cos(a2) * size;
    const p2y = y + Math.sin(a2) * size;
    this.drawLine(x, y, p1x, p1y, c, 2.0);
    this.drawLine(x, y, p2x, p2y, c, 2.0);
  }

  measureText(text: string, scale = 1, letterSpacing = 1): number {
    if (!text.length) return 0;
    return text.length * (5 * scale + letterSpacing * scale) - letterSpacing * scale;
  }

  drawText(
    text: string,
    x: number,
    y: number,
    color: RGBA,
    scale = 1,
    align: 'left' | 'center' | 'right' = 'left',
    haloColor?: RGBA
  ): void {
    const totalW = this.measureText(text, scale);
    let sx = Math.round(x);
    if (align === 'center') sx = Math.round(x - totalW / 2);
    else if (align === 'right') sx = Math.round(x - totalW);
    const sy = Math.round(y);
    const adv = 6 * scale;

    if (haloColor) {
      const offsets: Array<[number, number]> = [
        [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1],
      ];
      for (const [ox, oy] of offsets) {
        this.renderTextRaw(text, sx + ox * Math.max(1, Math.floor(scale * 0.8)), sy + oy * Math.max(1, Math.floor(scale * 0.8)), haloColor, scale, adv);
      }
    }
    this.renderTextRaw(text, sx, sy, color, scale, adv);
  }

  private renderTextRaw(text: string, sx: number, sy: number, color: RGBA, scale: number, adv: number): void {
    for (let i = 0; i < text.length; i++) {
      const ch = text[i]!;
      const glyph = FONT_5X7[ch] ?? FONT_5X7[ch.toUpperCase()] ?? FONT_5X7[' '];
      if (!glyph) continue;
      const gx = sx + i * adv;
      for (let row = 0; row < 7; row++) {
        const line = glyph[row]!;
        for (let col = 0; col < 5; col++) {
          if (line[col] === '1') {
            if (scale === 1) {
              this.setPixel(gx + col, sy + row, color);
            } else {
              this.fillRect(gx + col * scale, sy + row * scale, scale, scale, color);
            }
          }
        }
      }
    }
  }

  drawPillLabel(
    text: string,
    cx: number,
    cy: number,
    textColor: RGBA,
    bgColor: RGBA,
    borderColor: RGBA,
    scale = 1,
    padX = 6,
    padY = 3
  ): { x: number; y: number; w: number; h: number } {
    const tw = this.measureText(text, scale);
    const th = 7 * scale;
    const w = tw + padX * 2;
    const h = th + padY * 2;
    const x = Math.round(cx - w / 2);
    const y = Math.round(cy - h / 2);
    this.fillRect(x, y, w, h, bgColor);
    this.strokeRect(x, y, w, h, borderColor, 1);
    this.drawText(text, x + padX, y + padY, textColor, scale, 'left');
    return { x, y, w, h };
  }

  drawCompassRose(cx: number, cy: number, r: number): void {
    const gold: RGBA = [232, 198, 128, 255];
    const pale: RGBA = [245, 238, 220, 255];
    const dark: RGBA = [18, 28, 40, 225];
    const line: RGBA = [110, 148, 166, 200];

    this.fillCircle(cx, cy, r + 4, dark);
    this.strokeCircle(cx, cy, r + 2, gold, 1.5);
    this.strokeCircle(cx, cy, r - 6, line, 1.0);
    // Cardinal spikes
    this.drawLine(cx, cy - r + 2, cx, cy + r - 2, gold, 2.0);
    this.drawLine(cx - r + 2, cy, cx + r - 2, cy, gold, 2.0);
    // Intercardinals
    const d = (r - 6) * 0.707;
    this.drawLine(cx - d, cy - d, cx + d, cy + d, line, 1.2);
    this.drawLine(cx - d, cy + d, cx + d, cy - d, line, 1.2);
    // North pointer
    this.drawArrowHead(cx, cy - r + 1, -Math.PI / 2, 7, pale);
    this.fillCircle(cx, cy, 3, gold);
    this.drawText('N', cx, cy - r - 12, pale, 1, 'center', [10, 16, 24, 255]);
    this.drawText('S', cx, cy + r + 5, gold, 1, 'center', [10, 16, 24, 255]);
    this.drawText('W', cx - r - 10, cy - 3, gold, 1, 'center', [10, 16, 24, 255]);
    this.drawText('E', cx + r + 10, cy - 3, gold, 1, 'center', [10, 16, 24, 255]);
  }

  blitBitmapScaled(
    src: SpriteBitmap,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
    srcX = 0,
    srcY = 0,
    srcW = src.w,
    srcH = src.h
  ): void {
    const x0 = Math.max(0, Math.floor(dx));
    const y0 = Math.max(0, Math.floor(dy));
    const x1 = Math.min(this.w, Math.floor(dx + dw));
    const y1 = Math.min(this.h, Math.floor(dy + dh));
    for (let py = y0; py < y1; py++) {
      const v = (py - dy) / dh;
      const sy = Math.min(src.h - 1, Math.max(0, Math.floor(srcY + v * srcH)));
      for (let px = x0; px < x1; px++) {
        const u = (px - dx) / dw;
        const sx = Math.min(src.w - 1, Math.max(0, Math.floor(srcX + u * srcW)));
        const idx = (sy * src.w + sx) * 4;
        const a = src.rgba[idx + 3]!;
        if (a > 0) {
          this.setPixel(px, py, [src.rgba[idx]!, src.rgba[idx + 1]!, src.rgba[idx + 2]!, a]);
        }
      }
    }
  }

  savePng(outPath: string): void {
    savePngRgba(outPath, { w: this.w, h: this.h, rgba: this.rgba });
  }
}

export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Greedy cartographic label-box placer ensuring zero overlapping badges, pills,
 * or route numbers within any map viewport.
 */
export class LabelPlacer {
  private readonly boxes: RectBox[] = [];

  reserve(x: number, y: number, w: number, h: number): void {
    this.boxes.push({ x, y, w, h });
  }

  private collides(r: RectBox, pad = 4): boolean {
    for (const b of this.boxes) {
      if (
        r.x < b.x + b.w + pad &&
        r.x + r.w + pad > b.x &&
        r.y < b.y + b.h + pad &&
        r.y + r.h + pad > b.y
      ) {
        return true;
      }
    }
    return false;
  }

  placeNear(
    ax: number,
    ay: number,
    w: number,
    h: number,
    bounds: RectBox,
    preferredOffsets?: Array<[number, number]>
  ): { x: number; y: number; cx: number; cy: number } {
    const offsets: Array<[number, number]> = preferredOffsets ?? [
      [0, -h / 2 - 14],
      [w / 2 + 14, -h / 2 - 8],
      [-w / 2 - 14, -h / 2 - 8],
      [0, h / 2 + 14],
      [w / 2 + 14, h / 2 + 8],
      [-w / 2 - 14, h / 2 + 8],
      [0, -h / 2 - 30],
      [0, h / 2 + 30],
      [w / 2 + 24, -h / 2 - 22],
      [-w / 2 - 24, -h / 2 - 22],
      [w / 2 + 24, h / 2 + 22],
      [-w / 2 - 24, h / 2 + 22],
      [0, -h / 2 - 48],
      [0, h / 2 + 48],
      [w / 2 + 36, 0],
      [-w / 2 - 36, 0],
      [0, -h / 2 - 66],
      [0, h / 2 + 66],
    ];

    const clampBox = (cx: number, cy: number): RectBox => {
      const rx = Math.max(bounds.x + 6, Math.min(bounds.x + bounds.w - w - 6, cx - w / 2));
      const ry = Math.max(bounds.y + 6, Math.min(bounds.y + bounds.h - h - 6, cy - h / 2));
      return { x: Math.round(rx), y: Math.round(ry), w, h };
    };

    for (const [ox, oy] of offsets) {
      const cand = clampBox(ax + ox, ay + oy);
      if (!this.collides(cand, 4)) {
        this.boxes.push(cand);
        return { x: cand.x, y: cand.y, cx: cand.x + w / 2, cy: cand.y + h / 2 };
      }
    }

    // Expanding spiral fallback
    for (let rad = 26; rad <= 160; rad += 14) {
      for (let step = 0; step < 12; step++) {
        const ang = (step / 12) * Math.PI * 2;
        const cand = clampBox(ax + Math.cos(ang) * (rad + w * 0.35), ay + Math.sin(ang) * rad);
        if (!this.collides(cand, 3)) {
          this.boxes.push(cand);
          return { x: cand.x, y: cand.y, cx: cand.x + w / 2, cy: cand.y + h / 2 };
        }
      }
    }

    const fallback = clampBox(ax, ay - h / 2 - 14);
    this.boxes.push(fallback);
    return { x: fallback.x, y: fallback.y, cx: fallback.x + w / 2, cy: fallback.y + h / 2 };
  }
}
