import {
  type RGB,
  type SpriteBitmap,
  blitAlpha,
  createBitmap,
  hexToRgb,
} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';

/**
 * VERDANT SIGNAL V15.2 — PASS B Refined Oura-IV Horned Apex Predator
 * Species: Korrax Basalt-Stalker (r05_apex_predator)
 *
 * Frame size: 128x96 px (6 cols x 12 rows = 768x1152 single GL Compatibility atlas).
 * Ground contact plane: feetY = 88 inside each 128x96 frame.
 *
 * Pass B Visual Overhaul Fixes (driven by Pass A inspection):
 *  1. Corrected torso pitch sign for left-facing anatomy (+pitch lifts chest/head for ROAR/ALERT!)
 *  2. Towering apex-predator proportions (~60 px hunched shoulder height vs Mara 52 px)
 *  3. Sculpted thick S-curved skull-fused serrated obsidian horns (zero thin sticks!)
 *  4. Unified massive domed basalt shoulder carapace with etched hex seams & sunlit golden crown
 *  5. Proper heavyweight upright front limbs + true digitigrade muscled haunches (zero flat-lizard crouch!)
 *  6. Sweeping triple-claw crimson-gold slash arc positioned directly at foreclaw/jaw strike zone
 *  7. Refined hit-stagger rim impact flash (no flat yellow armor overwrite)
 */

export const PRED_FRAME_W = 128;
export const PRED_FRAME_H = 96;
export const PRED_COLS = 6;
export const PRED_ROWS = 12;
export const PRED_FEET_Y = 88;

export interface PredatorStateSpec {
  row: number;
  name: string;
  frames: number;
  fps: number;
  loop: boolean;
  summary: string;
}

export const PREDATOR_ANIM_STATES: readonly PredatorStateSpec[] = [
  { row: 0, name: 'idle', frames: 6, fps: 5.5, loop: true, summary: 'Tense heavyweight breathing, subtle skull/horn bob, sweeping bladed tail sway' },
  { row: 1, name: 'walk', frames: 6, fps: 7.5, loop: true, summary: 'Heavy 4-beat predatory stalk-walk with grounded alternating talon plants' },
  { row: 2, name: 'stalk', frames: 6, fps: 6.5, loop: true, summary: 'Low compressed crouched spine, skull thrust forward, silent creeping paws, flat tail' },
  { row: 3, name: 'charge', frames: 6, fps: 12.5, loop: true, summary: 'Explosive bounding gallop with lowered battering horn-crown & kicked basalt dust' },
  { row: 4, name: 'alert', frames: 4, fps: 9.0, loop: false, summary: 'Sudden taut chest lift & head snap, bristled dorsal ridge, poised foreclaw' },
  { row: 5, name: 'roar', frames: 6, fps: 9.0, loop: false, summary: 'Imposing reared chest warning display, gaping bone jaws, pulsing crimson-amber throat' },
  { row: 6, name: 'attack_windup', frames: 4, fps: 8.5, loop: false, summary: 'Unmistakable coiled-back haunch crouch, crackling amber horn ridges, raised claw' },
  { row: 7, name: 'attack_strike', frames: 5, fps: 13.5, loop: false, summary: 'Explosive forward lunge, snapping jaws & triple-claw crimson-gold swipe arc' },
  { row: 8, name: 'attack_recovery', frames: 4, fps: 7.5, loop: false, summary: 'Heavy braking skid on planted claws, dust cloud, chest heaving into balance' },
  { row: 9, name: 'hit_stagger', frames: 4, fps: 10.0, loop: false, summary: 'Violent cranial recoil backward, bright kinetic rim glint, stumbling forepaws' },
  { row: 10, name: 'retreat', frames: 6, fps: 8.5, loop: true, summary: 'Cautious defensive backing stride keeping armored horned brow facing threat' },
  { row: 11, name: 'death', frames: 6, fps: 7.0, loop: false, summary: 'Heavy sequential collapse: buckling limbs -> carapace slam -> skull limp -> eye dims' },
] as const;

const P = {
  ink: hexToRgb('#1e0c1c'),
  carVoid: hexToRgb('#1c1424'),
  carDeep: hexToRgb('#282034'),
  carDark: hexToRgb('#39344a'),
  carMid: hexToRgb('#505870'),
  carLit: hexToRgb('#717c96'),
  carHi: hexToRgb('#9ba6be'),
  goldDark: hexToRgb('#946840'),
  goldMid: hexToRgb('#c89858'),
  goldLit: hexToRgb('#e6bf7a'),
  goldHi: hexToRgb('#f6e2a8'),
  boneShadow: hexToRgb('#5e5344'),
  boneDeep: hexToRgb('#7c705c'),
  boneMid: hexToRgb('#a89b80'),
  boneLit: hexToRgb('#d0c4a4'),
  boneHi: hexToRgb('#efe6ca'),
  hideVoid: hexToRgb('#3d2a1c'),
  hideDeep: hexToRgb('#563d28'),
  hideDark: hexToRgb('#745538'),
  hideMid: hexToRgb('#9a764d'),
  hideLit: hexToRgb('#bd9868'),
  hideHi: hexToRgb('#dbb984'),
  glowDeep: hexToRgb('#8e1e18'),
  glowMid: hexToRgb('#dd3c20'),
  glowLit: hexToRgb('#f77e28'),
  glowHi: hexToRgb('#ffdc64'),
  glowCore: hexToRgb('#fff8d6'),
  dustDark: hexToRgb('#786a52'),
  dustLit: hexToRgb('#cbbd9a'),
};

interface PoseParams {
  bodyX: number;
  bodyY: number;
  // Positive pitch = head/chest RAISED (rearing/alert/roar); Negative pitch = head LOWERED (stalk/charge)
  rearPitch: number;
  chestScaleY: number;
  headOffX: number;
  headOffY: number;
  headRaiseAngle: number; // positive = muzzle lifted upward
  jawOpen: number; // 0..1
  spineFlare: number; // 0..1
  throatGlow: number; // 0..1
  hornGlow: number; // 0..1
  eyeIntensity: number; // 0..1
  impactRim: boolean;
  flFoot: [number, number];
  fnFoot: [number, number];
  hlFoot: [number, number];
  hnFoot: [number, number];
  fnClawSpread: number;
  tailAngles: [number, number, number, number];
  slashArcPhase: number;
  dustPuffs: Array<{ x: number; y: number; r: number }>;
}

function setPx(bmp: SpriteBitmap, x: number, y: number, c: RGB): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= bmp.w || iy < 0 || iy >= bmp.h) return;
  const o = (iy * bmp.w + ix) * 4;
  bmp.rgba[o] = c.r;
  bmp.rgba[o + 1] = c.g;
  bmp.rgba[o + 2] = c.b;
  bmp.rgba[o + 3] = 255;
}

function fillCircle(bmp: SpriteBitmap, cx: number, cy: number, r: number, c: RGB): void {
  const x0 = Math.max(0, Math.floor(cx - r));
  const x1 = Math.min(bmp.w - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r));
  const y1 = Math.min(bmp.h - 1, Math.ceil(cy + r));
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) setPx(bmp, x, y, c);
    }
  }
}

function fillEllipseRot(
  bmp: SpriteBitmap,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  ang: number,
  c: RGB
): void {
  const cos = Math.cos(-ang);
  const sin = Math.sin(-ang);
  const bound = Math.ceil(Math.max(rx, ry)) + 1;
  const x0 = Math.max(0, Math.floor(cx - bound));
  const x1 = Math.min(bmp.w - 1, Math.ceil(cx + bound));
  const y0 = Math.max(0, Math.floor(cy - bound));
  const y1 = Math.min(bmp.h - 1, Math.ceil(cy + bound));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      if ((lx * lx) / (rx * rx) + (ly * ly) / (ry * ry) <= 1.0) setPx(bmp, x, y, c);
    }
  }
}

function drawCapsule(
  bmp: SpriteBitmap,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r0: number,
  r1: number,
  c: RGB
): void {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist * 1.6));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    fillCircle(bmp, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t, c);
  }
}

function drawLine(bmp: SpriteBitmap, x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    setPx(bmp, ix0, iy0, c);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = err * 2;
    if (e2 > -dy) { err -= dy; ix0 += sx; }
    if (e2 < dx) { err += dx; iy0 += sy; }
  }
}

function fillPoly(bmp: SpriteBitmap, pts: Array<[number, number]>, c: RGB): void {
  let minY = bmp.h;
  let maxY = 0;
  for (const [, y] of pts) {
    if (y < minY) minY = Math.floor(y);
    if (y > maxY) maxY = Math.ceil(y);
  }
  minY = Math.max(0, minY);
  maxY = Math.min(bmp.h - 1, maxY);
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [x1, y1] = pts[j];
      const [x2, y2] = pts[i];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xStart = Math.max(0, Math.ceil(xs[k]));
      const xEnd = Math.min(bmp.w - 1, Math.floor(xs[k + 1]));
      for (let x = xStart; x <= xEnd; x++) setPx(bmp, x, y, c);
    }
  }
}

function addCrispOutline(bmp: SpriteBitmap, outline: RGB): void {
  const copy = new Uint8Array(bmp.rgba);
  const w = bmp.w;
  const h = bmp.h;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (copy[(y * w + x) * 4 + 3] > 0) continue;
      if (
        copy[((y - 1) * w + x) * 4 + 3] > 0 ||
        copy[((y + 1) * w + x) * 4 + 3] > 0 ||
        copy[(y * w + (x - 1)) * 4 + 3] > 0 ||
        copy[(y * w + (x + 1)) * 4 + 3] > 0
      ) {
        setPx(bmp, x, y, outline);
      }
    }
  }
}

function solve2BoneIK(
  rootX: number,
  rootY: number,
  footX: number,
  footY: number,
  len1: number,
  len2: number,
  bendBack: boolean
): [number, number] {
  const dx = footX - rootX;
  const dy = footY - rootY;
  const rawD = Math.hypot(dx, dy);
  const maxD = len1 + len2 - 0.6;
  const minD = Math.abs(len1 - len2) + 1.4;
  const d = Math.max(minD, Math.min(maxD, rawD));
  const baseAng = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d)));
  const a = Math.acos(cosA);
  // bendBack=true bends joint toward +X (right/back for a left-facing creature);
  // For downward vector (+Y, baseAng ~ +PI/2), subtracting 'a' tilts toward +X (0 rad)!
  const jointAng = bendBack ? baseAng - a : baseAng + a;
  return [rootX + Math.cos(jointAng) * len1, rootY + Math.sin(jointAng) * len1];
}

/** Transforms torso-local (lx, ly) into frame coordinates where positive rearPitch LIFTS front (-X)! */
function torsoToWorld(p: PoseParams, lx: number, ly: number): [number, number] {
  // Using angle = rearPitch:
  // x' = lx*cos - ly*sin, y' = lx*sin + ly*cos
  // When rearPitch > 0 and lx < 0 (front!), lx*sin < 0 => y' moves UPWARD!
  // Wait: what about +lx (hindquarters)? When rearPitch > 0, +lx*sin > 0 => hips drop slightly down!
  // Let's pivot around the hind-mid spine (pivotX = +10) so rearing lifts the whole front chest & head dramatically!
  const px = lx - 10;
  const py = ly * p.chestScaleY;
  const cos = Math.cos(p.rearPitch);
  const sin = Math.sin(p.rearPitch);
  return [p.bodyX + 10 + px * cos - py * sin, p.bodyY + px * sin + py * cos];
}

/** Heavyweight muscular apex-predator limb with upright front stance & true digitigrade hind hock */
function drawPredatorLimb(
  bmp: SpriteBitmap,
  rootX: number,
  rootY: number,
  footX: number,
  footY: number,
  isFront: boolean,
  isNear: boolean,
  clawSpread: number
): void {
  // Generous upright limb lengths so the predator towers powerfully over Mara!
  const len1 = isFront ? 18.5 : 18.0;
  const len2 = isFront ? 19.5 : 19.5;
  // Front elbow bends slightly BACK (+X); Hind knee/hock bends BACK (+X) for predatory digitigrade haunch
  const [jx, jy] = solve2BoneIK(rootX, rootY, footX, footY, len1, len2, true);

  const cVoid = isNear ? P.hideVoid : P.carVoid;
  const cDark = isNear ? P.hideDark : P.hideVoid;
  const cBase = isNear ? P.hideMid : P.hideDeep;
  const cLit = isNear ? P.hideLit : P.hideDark;
  const cHi = isNear ? P.hideHi : P.hideMid;

  // Massive muscular upper arm / thigh
  drawCapsule(bmp, rootX, rootY, jx, jy, isFront ? 7.2 : 8.2, isFront ? 4.8 : 5.0, cVoid);
  drawCapsule(bmp, rootX - 0.8, rootY - 0.6, jx - 0.8, jy - 0.4, isFront ? 6.0 : 6.8, isFront ? 3.8 : 4.0, cDark);
  drawCapsule(bmp, rootX - 1.5, rootY - 1.0, jx - 1.2, jy - 0.6, isFront ? 4.8 : 5.4, isFront ? 3.0 : 3.2, cBase);
  if (isNear) {
    drawLine(bmp, rootX - 3.5, rootY, jx - 2.6, jy - 1, cLit);
    drawLine(bmp, rootX - 4.2, rootY + 1, (rootX + jx) * 0.5 - 3.2, (rootY + jy) * 0.5, cHi);
  }

  // Lower forearm / taut metatarsal shin
  drawCapsule(bmp, jx, jy, footX, footY - 2.5, isFront ? 4.6 : 4.4, 3.0, cDark);
  drawCapsule(bmp, jx - 0.8, jy - 0.4, footX - 0.8, footY - 2.5, isFront ? 3.5 : 3.3, 2.2, cBase);
  if (isNear) drawLine(bmp, jx - 2.0, jy, footX - 1.8, footY - 3, cLit);

  // Sharp elbow / hock obsidian spur!
  fillPoly(bmp, [[jx + 1, jy - 3], [jx + 7, jy + 0.5], [jx + 1, jy + 3.5]], isNear ? P.carMid : P.carDeep);
  if (isNear) drawLine(bmp, jx + 1, jy - 2.5, jx + 6, jy + 0.5, P.carHi);

  // Heavy articulated basalt vambrace on near front forearm (matches approved strike reference!)
  if (isFront && isNear) {
    const mx = jx + (footX - jx) * 0.62;
    const my = jy + (footY - jy) * 0.62;
    drawCapsule(bmp, jx + 0.5, jy + 1.5, mx, my, 4.4, 3.8, P.carDeep);
    drawCapsule(bmp, jx - 0.4, jy + 1.0, mx - 0.6, my - 0.4, 3.4, 2.9, P.carDark);
    drawLine(bmp, jx - 1.8, jy + 1, mx - 2.0, my, P.carLit);
    setPx(bmp, jx - 1.5, jy + 2.5, P.goldLit);
    setPx(bmp, (jx + mx) * 0.5, (jy + my) * 0.5, P.carHi);
  }

  // Heavy taloned paw + 3 wicked curved obsidian claws facing LEFT
  fillEllipseRot(bmp, footX - 2.5, footY - 1.8, 5.2, 2.8, 0, cBase);
  if (isNear) drawLine(bmp, footX - 5.5, footY - 3.6, footX - 0.5, footY - 3.6, cLit);

  const sp = clawSpread * 5.2;
  const claws: Array<[number, number, number, number]> = [
    [-5.0, -3.0 - sp * 0.8, -10.8 - sp, -0.5 - sp],
    [-3.5, -1.2, -9.8 - sp * 0.6, 1.5],
    [-1.2, 0.2 + sp * 0.25, -6.2, 2.2 + sp * 0.35],
  ];
  for (const [cx0, cy0, cx1, cy1] of claws) {
    drawCapsule(bmp, footX + cx0, footY + cy0, footX + cx1, footY + cy1, 1.25, 0.5, P.ink);
    drawLine(bmp, footX + cx0, footY + cy0 - 0.8, footX + cx1, footY + cy1 - 0.8, isNear ? P.carHi : P.carMid);
  }
}

/** Long sweeping 8-segment armored whip-tail ending in a razor obsidian bone-blade */
function drawPredatorTail(
  bmp: SpriteBitmap,
  baseX: number,
  baseY: number,
  angles: [number, number, number, number]
): void {
  const segLen = 7.6;
  let cx = baseX;
  let cy = baseY;
  const pts: Array<[number, number]> = [[cx, cy]];
  for (let i = 0; i < 6; i++) {
    const aIdx = Math.min(3, Math.floor((i / 6) * 4));
    const ang = angles[aIdx];
    cx += Math.cos(ang) * segLen;
    cy += Math.sin(ang) * segLen;
    pts.push([cx, cy]);
  }

  for (let i = 0; i < pts.length - 1; i++) {
    const r0 = 4.6 - i * 0.48;
    const r1 = 4.6 - (i + 1) * 0.48;
    drawCapsule(bmp, pts[i][0], pts[i][1] + 0.8, pts[i + 1][0], pts[i + 1][1] + 0.8, r0, r1, P.hideVoid);
    drawCapsule(bmp, pts[i][0], pts[i][1] + 0.3, pts[i + 1][0], pts[i + 1][1] + 0.3, r0 * 0.78, r1 * 0.78, P.hideMid);
  }

  // Interlocking serrated obsidian dorsal plates along full tail length!
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const nx = Math.sin(ang);
    const ny = -Math.cos(ang);
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;
    const h = 4.2 - i * 0.32;
    fillPoly(
      bmp,
      [[x0 + nx * 1.5, y0 + ny * 1.5], [mx + nx * h, my + ny * h], [x1 + nx * 1.2, y1 + ny * 1.2], [mx, my]],
      P.carDark
    );
    drawLine(bmp, x0 + nx * 1.5, y0 + ny * 1.5, mx + nx * h, my + ny * h, i < 3 ? P.goldLit : P.carHi);
  }

  // Wicked curved crescent obsidian blade at tail tip!
  const [tx, ty] = pts[pts.length - 1];
  const lastA = angles[3];
  const tipX = tx + Math.cos(lastA - 0.25) * 14.0;
  const tipY = ty + Math.sin(lastA - 0.25) * 14.0;
  const barbX = tx + Math.cos(lastA - 1.35) * 5.2;
  const barbY = ty + Math.sin(lastA - 1.35) * 5.2;
  const heelX = tx + Math.cos(lastA + 0.35) * 6.0;
  const heelY = ty + Math.sin(lastA + 0.35) * 6.0;
  fillPoly(bmp, [[tx, ty], [barbX, barbY], [tipX, tipY], [heelX, heelY]], P.carDark);
  drawLine(bmp, barbX, barbY, tipX, tipY, P.carHi);
  drawLine(bmp, tx, ty, tipX, tipY, P.carLit);
}

/** Massive unified hunched basalt carapace mantle with crisp etched hex seams & golden sunlit arch */
function drawPredatorTorsoAndCarapace(bmp: SpriteBitmap, p: PoseParams): void {
  const tw = (lx: number, ly: number): [number, number] => torsoToWorld(p, lx, ly);

  const [shX, shY] = tw(-12, -2);
  const [midX, midY] = tw(6, 2);
  const [hipX, hipY] = tw(22, 3);

  // 1. Deep muscular ribcage, taut waist & powerhouse haunches
  drawCapsule(bmp, shX, shY + 6, midX, midY + 5, 14.2, 10.2, P.hideVoid);
  drawCapsule(bmp, shX - 1, shY + 4, midX, midY + 3.5, 12.8, 9.2, P.hideDark);
  drawCapsule(bmp, midX, midY + 3, hipX, hipY + 3.5, 9.6, 11.4, P.hideDark);
  drawCapsule(bmp, shX - 1.5, shY + 2.5, hipX, hipY + 2, 11.2, 9.8, P.hideMid);
  fillEllipseRot(bmp, midX + 5, midY + 2, 15, 7.2, p.rearPitch, P.hideLit);
  // Sculpted oblique rib sinew & flank muscle striations
  for (let r = 0; r < 4; r++) {
    const [rx, ry] = tw(-1 + r * 4.2, 2.5);
    drawLine(bmp, rx, ry - 3, rx - 1.5, ry + 6.5, P.hideDark);
    drawLine(bmp, rx + 1.2, ry - 2.5, rx - 0.3, ry + 5.5, P.hideHi);
  }

  // 2. Heavy armored throat & glowing crimson-amber acoustic resonance cleft!
  const [neckX, neckY] = tw(-24, 1);
  drawCapsule(bmp, neckX, neckY + 3, shX - 2, shY + 6, 8.8, 11.2, P.hideDark);
  drawCapsule(bmp, neckX, neckY + 1.5, shX - 3, shY + 4, 7.2, 9.2, P.hideMid);
  // Armored obsidian sternum chest plates
  fillPoly(bmp, [tw(-23, 5), tw(-14, 12), tw(-5, 11), tw(-11, 3)], P.carDeep);
  fillPoly(bmp, [tw(-21, 5.5), tw(-14, 10.5), tw(-7, 9.5), tw(-12, 4)], P.carDark);
  drawLine(bmp, tw(-21, 5.5)[0], tw(-21, 5.5)[1], tw(-14, 10.5)[0], tw(-14, 10.5)[1], P.carLit);

  if (p.throatGlow > 0.06) {
    // Dual glowing bioluminescent throat resonance sacs (exact match to approved ROAR hero plate!)
    const gr = 4.6 + p.throatGlow * 3.4;
    const [g1x, g1y] = tw(-22, 4.5);
    const [g2x, g2y] = tw(-16, 7.5);
    for (const [gx, gy, sc] of [[g1x, g1y, 1.0], [g2x, g2y, 0.85]] as Array<[number, number, number]>) {
      fillCircle(bmp, gx, gy, gr * sc, P.glowDeep);
      fillCircle(bmp, gx - 0.5, gy - 0.4, gr * 0.78 * sc, P.glowMid);
      fillCircle(bmp, gx - 0.8, gy - 0.7, gr * 0.52 * sc, P.glowLit);
      if (p.throatGlow > 0.5) {
        fillCircle(bmp, gx - 1.0, gy - 1.0, gr * 0.28 * sc, P.glowHi);
        setPx(bmp, gx - 1.0, gy - 1.0, P.glowCore);
      }
    }
  }

  // 3. Bristling dorsal basalt crest spines behind carapace crown (flare dramatically on ALERT/ROAR!)
  const flare = p.spineFlare * 8.5;
  for (let s = 0; s < 5; s++) {
    const [bx, by] = tw(-15 + s * 7.8, -14 + s * 1.6);
    const sh = (7.5 - s * 0.9) + flare * (1 - s * 0.14);
    const tip = tw(-9 + s * 7.8, -14 + s * 1.6 - sh);
    fillPoly(bmp, [[bx - 3.5, by + 4], tip, [bx + 5.5, by + 5]], P.carDeep);
    fillPoly(bmp, [[bx - 2, by + 3], tip, [bx + 3, by + 4]], P.carDark);
    drawLine(bmp, bx - 2.5, by + 2, tip[0], tip[1], p.impactRim ? P.glowCore : P.goldLit);
  }

  // 4. UNIFIED MASSIVE HUNCHED BASALT SHOULDER MANTLE (smooth arched armored shell with etched hex seams!)
  const mantleOuter: Array<[number, number]> = [
    tw(-24, -1), tw(-21, -11), tw(-12, -18), tw(-1, -19), tw(11, -15),
    tw(23, -8), tw(27, -2), tw(18, -1), tw(7, 2), tw(-4, 7), tw(-16, 7), tw(-24, 4),
  ];
  fillPoly(bmp, mantleOuter, P.carVoid);

  const mantleBody: Array<[number, number]> = [
    tw(-22.5, -0.5), tw(-19.5, -10), tw(-11.5, -16.5), tw(-1, -17.5), tw(10.5, -13.5),
    tw(21.5, -7), tw(24.5, -2.5), tw(17, -2), tw(6.5, 0.8), tw(-4.5, 5.5), tw(-15, 5.5), tw(-22, 3),
  ];
  fillPoly(bmp, mantleBody, P.carDark);

  // Upper-left sunlit directional shading across the top dome of the carapace
  const mantleLit: Array<[number, number]> = [
    tw(-21, -2), tw(-19, -10), tw(-11.5, -16.5), tw(-1, -17.5), tw(10, -13.5),
    tw(17, -9), tw(6, -6), tw(-8, -5), tw(-17, -1),
  ];
  fillPoly(bmp, mantleLit, P.carMid);

  // Massive domed hexagonal shoulder pauldron overlapping foreleg socket!
  const [pauX, pauY] = tw(-10, -1);
  const pauldronHex: Array<[number, number]> = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + p.rearPitch;
    pauldronHex.push([pauX + Math.cos(a) * 11.5, pauY + Math.sin(a) * 10.0]);
  }
  fillPoly(bmp, pauldronHex, P.carVoid);
  const pauIn: Array<[number, number]> = pauldronHex.map(([hx, hy]) => [
    pauX + (hx - pauX) * 0.88,
    pauY + (hy - pauY) * 0.88,
  ]);
  fillPoly(bmp, pauIn, P.carDark);
  // Crisp sunlit top-left facets of the shoulder dome
  fillPoly(bmp, [pauIn[3], pauIn[4], pauIn[5], [pauX, pauY]], P.carMid);
  fillPoly(bmp, [pauIn[3], pauIn[4], [pauX - 2, pauY - 2]], P.carLit);

  // Crisp etched dark hexagonal mineral seams INSIDE the unified basalt dome!
  const seamPairs: Array<[[number, number], [number, number]]> = [
    [tw(-15, -14), tw(-12, -8)], [tw(-12, -8), tw(-4, -9)], [tw(-4, -9), tw(-2, -16)],
    [tw(-4, -9), tw(3, -5)], [tw(3, -5), tw(9, -12)], [tw(3, -5), tw(12, -4)],
    [tw(12, -4), tw(18, -8)], [tw(-18, -7), tw(-12, -8)], [tw(-15, -1), tw(-9, -4)],
    [tw(-9, -4), tw(-4, 2)], [tw(-9, -4), tw(-10, -10)], [tw(-16, 4), tw(-9, 1)],
  ];
  for (const [a, b] of seamPairs) {
    drawLine(bmp, a[0], a[1], b[0], b[1], P.carVoid);
    drawLine(bmp, a[0] - 0.8, a[1] - 0.8, b[0] - 0.8, b[1] - 0.8, P.carLit);
  }

  // Iconic thick golden-ochre sunlit rim framing the top crown & lower mantle border!
  const topRim: Array<[number, number]> = [
    tw(-21, -10), tw(-12, -17), tw(-1, -18), tw(11, -14), tw(22, -7.5),
  ];
  for (let i = 0; i < topRim.length - 1; i++) {
    drawCapsule(bmp, topRim[i][0], topRim[i][1], topRim[i + 1][0], topRim[i + 1][1], 1.25, 1.1, p.impactRim ? P.glowCore : P.goldLit);
    drawLine(bmp, topRim[i][0], topRim[i][1] - 1, topRim[i + 1][0], topRim[i + 1][1] - 1, p.impactRim ? P.glowCore : P.goldHi);
  }
  const botRim: Array<[number, number]> = [
    tw(-22, 3), tw(-14, 6), tw(-4, 6), tw(7, 1.5), tw(18, -1.5),
  ];
  for (let i = 0; i < botRim.length - 1; i++) {
    drawLine(bmp, botRim[i][0], botRim[i][1], botRim[i + 1][0], botRim[i + 1][1], P.goldMid);
  }
}

/** Draws a thick, muscularly sculpted S-curved serrated obsidian horn fused out of the skull brow! */
function drawCurvedObsidianHorn(
  bmp: SpriteBitmap,
  pt: (lx: number, ly: number) => [number, number],
  offsetX: number,
  offsetY: number,
  isNear: boolean,
  hornGlow: number
): void {
  // Smooth tapering S-curve spine points from fused skull brow socket -> sweeping up & back -> wicked tip!
  const spine: Array<[number, number, number]> = [
    [-2 + offsetX, -6 + offsetY, 3.6],
    [1 + offsetX, -11 + offsetY, 3.2],
    [6 + offsetX, -17 + offsetY, 2.6],
    [12 + offsetX, -22 + offsetY, 2.0],
    [19 + offsetX, -25 + offsetY, 1.3],
    [25 + offsetX, -27 + offsetY, 0.55],
  ];

  const cBase = isNear ? P.carDark : P.carVoid;
  const cMid = isNear ? P.carMid : P.carDeep;
  const cRim = hornGlow > 0.25 ? P.glowHi : (isNear ? P.carHi : P.carMid);

  for (let i = 0; i < spine.length - 1; i++) {
    const p0 = pt(spine[i][0], spine[i][1]);
    const p1 = pt(spine[i + 1][0], spine[i + 1][1]);
    drawCapsule(bmp, p0[0], p0[1], p1[0], p1[1], spine[i][2], spine[i + 1][2], P.carVoid);
    drawCapsule(bmp, p0[0] - 0.5, p0[1] - 0.5, p1[0] - 0.5, p1[1] - 0.5, spine[i][2] * 0.78, spine[i + 1][2] * 0.78, cBase);
    // Sunlit upper-left bevel facet
    drawLine(bmp, p0[0] - 1.2, p0[1] - 1.0, p1[0] - 1.0, p1[1] - 0.8, cMid);
    drawLine(bmp, p0[0] - 1.5, p0[1] - 1.5, p1[0] - 1.2, p1[1] - 1.2, cRim);
  }
  // Ridged serration notches along the horn curve!
  if (isNear) {
    for (let i = 1; i <= 3; i++) {
      const n = pt(spine[i][0], spine[i][1]);
      drawLine(bmp, n[0] - 1.5, n[1] - 1.5, n[0] + 1.5, n[1] + 1.2, P.carVoid);
    }
    if (hornGlow > 0.25) {
      // Unmistakable crackling molten-amber warning lightning along cranial horns!
      for (let i = 0; i < spine.length - 2; i++) {
        const a = pt(spine[i][0], spine[i][1]);
        const b = pt(spine[i + 1][0], spine[i + 1][1]);
        drawLine(bmp, a[0], a[1], b[0], b[1], P.glowLit);
        setPx(bmp, (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, P.glowCore);
      }
    }
  }
}

/** Terrifying Pale Bone-Skull + Thick Curved Obsidian Horns + Articulated Fanged Lower Jaw */
function drawPredatorSkullAndHorns(bmp: SpriteBitmap, p: PoseParams): void {
  const [baseHX, baseHY] = torsoToWorld(p, -29, -5);
  const hx = baseHX + p.headOffX;
  const hy = baseHY + p.headOffY;

  // Positive headRaiseAngle lifts the left-facing muzzle UPWARD!
  const ang = p.headRaiseAngle;
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  const pt = (lx: number, ly: number): [number, number] => [
    hx + lx * cos - ly * sin,
    hy + lx * sin + ly * cos,
  ];

  // 1. Far Curved Obsidian Cranial Horn
  drawCurvedObsidianHorn(bmp, pt, -6, -1, false, p.hornGlow);

  // 2. Articulated Lower Fanged Bone Jaw (rotates cleanly open downward!)
  const jawAng = ang - p.jawOpen * 0.72;
  const jCos = Math.cos(jawAng);
  const jSin = Math.sin(jawAng);
  const [jpX, jpY] = pt(2, 4);
  const jPt = (lx: number, ly: number): [number, number] => [
    jpX + lx * jCos - ly * jSin,
    jpY + lx * jSin + ly * jCos,
  ];

  // Glowing crimson gaping gullet when jaws snap open!
  if (p.jawOpen > 0.14) {
    fillPoly(bmp, [pt(-15, 2), pt(-1, 1), jPt(-1, 3), jPt(-15, 3)], P.glowDeep);
    if (p.throatGlow > 0.25 || p.jawOpen > 0.5) {
      fillPoly(bmp, [pt(-11, 2.2), pt(-2, 1.5), jPt(-2, 3), jPt(-11, 2.8)], P.glowLit);
      const midG = [(pt(-6, 2)[0] + jPt(-6, 2)[0]) * 0.5, (pt(-6, 2)[1] + jPt(-6, 2)[1]) * 0.5];
      fillCircle(bmp, midG[0], midG[1], 2.5, P.glowHi);
    }
  }
  fillPoly(bmp, [jPt(1, 1), jPt(-16, 2), jPt(-18, 6), jPt(-11, 8), jPt(2, 6)], P.boneShadow);
  fillPoly(bmp, [jPt(0, 2), jPt(-15, 2.8), jPt(-12, 6.2), jPt(1, 5.2)], P.boneMid);
  for (const fx of [-16, -11.5, -7.5]) {
    const [fx0, fy0] = jPt(fx, 2.4);
    const [fx1, fy1] = jPt(fx - 1, -2.0);
    drawLine(bmp, fx0, fy0, fx1, fy1, P.boneHi);
  }

  // 3. Sculpted Pale Volcanic Bone Cranium & Heavy Supraorbital Brow
  fillPoly(
    bmp,
    [pt(7, -6), pt(0, -9.5), pt(-10, -7.5), pt(-19, -1.5), pt(-20, 3.5), pt(-14, 5.5), pt(-3, 4.5), pt(7, 4.5), pt(9, -1)],
    P.boneDeep
  );
  fillPoly(
    bmp,
    [pt(6, -6), pt(0, -9), pt(-10, -7), pt(-18, -1), pt(-15, 3), pt(5, 1.5)],
    P.boneLit
  );
  drawLine(bmp, pt(0, -8.5)[0], pt(0, -8.5)[1], pt(-17, -1)[0], pt(-17, -1)[1], P.boneHi);
  // Dark nasal cavity & sculpted bone cheekbone shadow
  fillCircle(bmp, pt(-16.5, 0.5)[0], pt(-16.5, 0.5)[1], 1.5, P.ink);
  drawLine(bmp, pt(-6, 2)[0], pt(-6, 2)[1], pt(4, 1)[0], pt(4, 1)[1], P.boneShadow);

  // Wicked curved upper bone-fangs!
  for (const [fx, flen] of [[-18, 5.0], [-14, 4.0], [-10, 3.4], [-6.5, 2.8]] as Array<[number, number]>) {
    const [fx0, fy0] = pt(fx, 3.5);
    const [fx1, fy1] = pt(fx - 0.7, 3.5 + flen);
    drawLine(bmp, fx0, fy0, fx1, fy1, P.boneHi);
    setPx(bmp, fx0 + 1, fy0 + 1, P.boneMid);
  }

  // 4. Recessed Glowing Molten-Amber Predator Eye Socket!
  fillPoly(bmp, [pt(-11.5, -3.5), pt(-5.5, -5.2), pt(-3, -1.2), pt(-9, 0.2)], P.ink);
  const [ex, ey] = pt(-7.2, -2.3);
  if (p.eyeIntensity > 0.1) {
    setPx(bmp, ex - 1.2, ey, P.glowMid);
    setPx(bmp, ex, ey, P.glowLit);
    setPx(bmp, ex + 1.0, ey - 0.6, P.glowHi);
    if (p.eyeIntensity > 0.75) setPx(bmp, ex, ey - 0.6, P.glowCore);
  } else {
    setPx(bmp, ex, ey, P.carMid);
  }

  // 5. Near Thick Sculpted S-Curved Obsidian Cranial Horn + Fused Bone Collar
  drawCurvedObsidianHorn(bmp, pt, 1, 1, true, p.hornGlow);
  drawLine(bmp, pt(-3, -4)[0], pt(-3, -4)[1], pt(5, -3)[0], pt(5, -3)[1], P.boneHi);
  // Armored obsidian cheek flange anchoring horn base into jaw hinge
  fillPoly(bmp, [pt(1, -2), pt(9, -2.5), pt(11, 2.5), pt(3, 3.5)], P.carDark);
  drawLine(bmp, pt(2, -2)[0], pt(2, -2)[1], pt(9, -2.2)[0], pt(9, -2.2)[1], P.carHi);
}

/** Devastating forward triple-claw slash arc + kicked basalt dust puffs */
function drawActionEffects(bmp: SpriteBitmap, p: PoseParams): void {
  for (const d of p.dustPuffs) {
    fillCircle(bmp, d.x, d.y, d.r, P.dustDark);
    fillCircle(bmp, d.x - 0.8, d.y - 0.8, d.r * 0.65, P.dustLit);
  }

  // Triple-claw crimson-gold vertical swipe sweeping cleanly IN FRONT OF lunging foreclaw & jaws!
  if (p.slashArcPhase > 0) {
    const cx = 24;
    const cy = 58;
    const colOut = p.slashArcPhase === 1 ? P.glowLit : P.glowMid;
    const colIn = p.slashArcPhase === 1 ? P.glowCore : P.glowHi;
    // 3 parallel curved talon rakes sweeping cleanly ahead of the extended paw (x = 2..22)!
    const radii = [21, 16, 11];
    for (let k = 0; k < radii.length; k++) {
      const r = radii[k];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const a = Math.PI - 1.05 + t * 2.15;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * (r * 1.24);
        const w = Math.sin(t * Math.PI) * (p.slashArcPhase === 1 ? 2.1 - k * 0.3 : 1.2 - k * 0.2);
        if (w > 0.5) {
          fillCircle(bmp, px, py, w, colOut);
          if (w > 1.1) fillCircle(bmp, px - 0.6, py, w * 0.48, colIn);
        }
      }
    }
  }
}

function renderPredatorFrame(p: PoseParams): SpriteBitmap {
  const bmp = createBitmap(PRED_FRAME_W, PRED_FRAME_H);

  const [fShX, fShY] = torsoToWorld(p, -13, 4);
  const [hHipX, hHipY] = torsoToWorld(p, 21, 3);
  const [tailX, tailY] = torsoToWorld(p, 28, -2);

  // Layer 1: Far limbs + long bladed whip-tail
  drawPredatorLimb(bmp, fShX - 4, fShY + 2, p.flFoot[0], p.flFoot[1], true, false, 0);
  drawPredatorLimb(bmp, hHipX - 3, hHipY + 2, p.hlFoot[0], p.hlFoot[1], false, false, 0);
  drawPredatorTail(bmp, tailX, tailY, p.tailAngles);

  // Layer 2: Muscular torso, glowing throat resonance & massive unified basalt carapace
  drawPredatorTorsoAndCarapace(bmp, p);

  // Layer 3: Near limbs
  drawPredatorLimb(bmp, hHipX + 1, hHipY + 3, p.hnFoot[0], p.hnFoot[1], false, true, 0);
  drawPredatorLimb(bmp, fShX + 2, fShY + 2, p.fnFoot[0], p.fnFoot[1], true, true, p.fnClawSpread);

  // Layer 4: Pale bone-skull, curved fused obsidian horns & articulated jaw
  drawPredatorSkullAndHorns(bmp, p);

  // Crisp 1px unified dark plum silhouette outline
  addCrispOutline(bmp, P.ink);

  // Layer 5: Slash trails & dust kicks
  drawActionEffects(bmp, p);

  return bmp;
}

function buildPoseForStateFrame(row: number, f: number): PoseParams {
  const gY = PRED_FEET_Y; // 88
  // Tall, imposing apex predator neutral stance (~60 px tall shoulder crown!)
  const base: PoseParams = {
    bodyX: 62,
    bodyY: 50,
    rearPitch: 0.04,
    chestScaleY: 1.0,
    headOffX: 0,
    headOffY: 0,
    headRaiseAngle: 0.02,
    jawOpen: 0.08,
    spineFlare: 0.2,
    throatGlow: 0.0,
    hornGlow: 0.0,
    eyeIntensity: 0.92,
    impactRim: false,
    flFoot: [38, gY - 3],
    fnFoot: [51, gY],
    hlFoot: [76, gY - 3],
    hnFoot: [89, gY],
    fnClawSpread: 0.0,
    tailAngles: [0.35, -0.05, -0.75, -1.45],
    slashArcPhase: 0,
    dustPuffs: [],
  };

  if (row === 0) {
    // 0: IDLE — commanding breathing swell, subtle predator gaze, slow sweeping tail
    const ph = (f / 6) * Math.PI * 2;
    const br = Math.sin(ph);
    const tw = Math.cos(ph);
    return {
      ...base,
      bodyY: 50 + br * 1.4,
      chestScaleY: 1.0 + br * 0.04,
      headOffY: br * 1.5,
      headRaiseAngle: 0.02 - br * 0.04,
      jawOpen: 0.08 + (br > 0 ? br * 0.12 : 0),
      tailAngles: [0.32, -0.05 + tw * 0.16, -0.75 + tw * 0.25, -1.45 + tw * 0.28],
    };
  }

  if (row === 1) {
    // 1: WALK — heavy 4-beat predatory stride with exact alternating ground plants!
    const wf: Array<Partial<PoseParams>> = [
      { bodyY: 49, rearPitch: 0.05, flFoot: [34, gY - 3], fnFoot: [54, gY], hlFoot: [84, gY - 3], hnFoot: [80, gY - 6] },
      { bodyY: 51, rearPitch: 0.02, flFoot: [42, gY - 3], fnFoot: [48, gY - 6], hlFoot: [89, gY - 3], hnFoot: [74, gY] },
      { bodyY: 50, rearPitch: 0.04, flFoot: [49, gY - 3], fnFoot: [40, gY - 5], hlFoot: [81, gY - 7], hnFoot: [81, gY] },
      { bodyY: 49, rearPitch: 0.06, flFoot: [54, gY - 3], fnFoot: [35, gY], hlFoot: [74, gY - 3], hnFoot: [88, gY] },
      { bodyY: 51, rearPitch: 0.03, flFoot: [48, gY - 7], fnFoot: [43, gY], hlFoot: [78, gY - 3], hnFoot: [91, gY - 5] },
      { bodyY: 50, rearPitch: 0.04, flFoot: [39, gY - 6], fnFoot: [50, gY], hlFoot: [82, gY - 3], hnFoot: [86, gY - 6] },
    ];
    const w = wf[f % 6];
    const tw = Math.sin((f / 6) * Math.PI * 2);
    return {
      ...base,
      ...w,
      headOffY: (w.bodyY! - 50) * 0.7,
      tailAngles: [0.28, 0.02 + tw * 0.14, -0.45 + tw * 0.18, -1.05 + tw * 0.22],
    };
  }

  if (row === 2) {
    // 2: STALK — compressed low stealth prowl (negative rearPitch lowers shoulders & skull horizontally!)
    const sf: Array<Partial<PoseParams>> = [
      { bodyY: 60, flFoot: [30, gY - 3], fnFoot: [54, gY], hlFoot: [85, gY - 3], hnFoot: [80, gY - 4] },
      { bodyY: 61, flFoot: [38, gY - 3], fnFoot: [46, gY - 5], hlFoot: [90, gY - 3], hnFoot: [76, gY] },
      { bodyY: 60, flFoot: [46, gY - 3], fnFoot: [38, gY - 4], hlFoot: [83, gY - 5], hnFoot: [82, gY] },
      { bodyY: 60, flFoot: [52, gY - 3], fnFoot: [33, gY], hlFoot: [76, gY - 3], hnFoot: [89, gY] },
      { bodyY: 61, flFoot: [45, gY - 5], fnFoot: [41, gY], hlFoot: [80, gY - 3], hnFoot: [93, gY - 4] },
      { bodyY: 60, flFoot: [36, gY - 4], fnFoot: [48, gY], hlFoot: [84, gY - 3], hnFoot: [87, gY - 4] },
    ];
    const tw = Math.sin((f / 6) * Math.PI * 2);
    return {
      ...base,
      ...sf[f % 6],
      bodyX: 60,
      rearPitch: -0.10,
      headOffX: -4,
      headOffY: 3,
      headRaiseAngle: 0.06,
      jawOpen: 0.18,
      spineFlare: 0.4,
      eyeIntensity: 1.0,
      tailAngles: [0.14, 0.06 + tw * 0.06, -0.02 - tw * 0.06, -0.18 + tw * 0.08],
    };
  }

  if (row === 3) {
    // 3: CHARGE — explosive galloping bound with lowered battering horn-crown & kicked dust!
    const cf: Array<Partial<PoseParams>> = [
      {
        bodyX: 57, bodyY: 48, rearPitch: -0.10, headOffX: -5, headOffY: 4, headRaiseAngle: -0.16,
        flFoot: [24, 77], fnFoot: [31, 79], hlFoot: [96, 77], hnFoot: [103, 81],
        dustPuffs: [{ x: 104, y: 86, r: 3.8 }, { x: 111, y: 83, r: 2.5 }],
      },
      {
        bodyX: 59, bodyY: 53, rearPitch: -0.14, headOffX: -4, headOffY: 5, headRaiseAngle: -0.20,
        flFoot: [32, gY - 3], fnFoot: [39, gY], hlFoot: [89, 78], hnFoot: [96, 82],
        dustPuffs: [{ x: 40, y: 89, r: 3.5 }],
      },
      {
        bodyX: 62, bodyY: 55, rearPitch: -0.04, headOffX: -2, headOffY: 3, headRaiseAngle: -0.14,
        flFoot: [46, gY - 3], fnFoot: [54, gY], hlFoot: [72, 82], hnFoot: [78, gY],
        dustPuffs: [{ x: 54, y: 89, r: 2.8 }],
      },
      {
        bodyX: 61, bodyY: 49, rearPitch: 0.10, headOffX: -3, headOffY: 1, headRaiseAngle: -0.12,
        flFoot: [42, 74], fnFoot: [47, 72], hlFoot: [78, gY - 3], hnFoot: [86, gY],
        dustPuffs: [{ x: 88, y: 89, r: 4.2 }, { x: 96, y: 85, r: 2.8 }],
      },
      {
        bodyX: 58, bodyY: 46, rearPitch: -0.02, headOffX: -5, headOffY: 2, headRaiseAngle: -0.16,
        flFoot: [29, 73], fnFoot: [36, 75], hlFoot: [90, gY - 3], hnFoot: [98, 84],
        dustPuffs: [{ x: 100, y: 88, r: 3.2 }],
      },
      {
        bodyX: 57, bodyY: 49, rearPitch: -0.10, headOffX: -5, headOffY: 4, headRaiseAngle: -0.18,
        flFoot: [26, 82], fnFoot: [34, 85], hlFoot: [94, 78], hnFoot: [101, 80],
        dustPuffs: [{ x: 105, y: 85, r: 2.4 }],
      },
    ];
    return {
      ...base,
      ...cf[f % 6],
      jawOpen: 0.45,
      spineFlare: 0.7,
      throatGlow: 0.4,
      hornGlow: 0.35,
      eyeIntensity: 1.0,
      tailAngles: [0.04, -0.04, -0.10, -0.18],
    };
  }

  if (row === 4) {
    // 4: ALERT — sudden towering upright head snap, dorsal crest flared, front paw poised!
    const af: Array<Partial<PoseParams>> = [
      { bodyY: 50, rearPitch: 0.08, headOffY: -1, headRaiseAngle: 0.06, spineFlare: 0.4, fnFoot: [50, gY], throatGlow: 0.12 },
      { bodyY: 49, rearPitch: 0.24, headOffX: -1, headOffY: -3, headRaiseAngle: 0.22, spineFlare: 0.9, fnFoot: [46, 79], throatGlow: 0.45, jawOpen: 0.24 },
      { bodyY: 48, rearPitch: 0.28, headOffX: -2, headOffY: -4, headRaiseAngle: 0.26, spineFlare: 1.0, fnFoot: [44, 76], throatGlow: 0.6, jawOpen: 0.30 },
      { bodyY: 49, rearPitch: 0.20, headOffX: -1, headOffY: -2, headRaiseAngle: 0.18, spineFlare: 0.85, fnFoot: [46, 82], throatGlow: 0.4, jawOpen: 0.20 },
    ];
    return {
      ...base,
      ...af[Math.min(3, f)],
      eyeIntensity: 1.0,
      tailAngles: [0.22, -0.25, -0.95, -1.75],
    };
  }

  if (row === 5) {
    // 5: ROAR — terrifying TOWERING reared warning display, gaping bone jaws, pulsing crimson throat!
    const rf: Array<Partial<PoseParams>> = [
      { bodyY: 52, rearPitch: 0.06, jawOpen: 0.25, throatGlow: 0.3, spineFlare: 0.5, tailAngles: [0.3, -0.1, -0.75, -1.4] },
      { bodyY: 50, rearPitch: 0.34, headOffX: 0, headOffY: -3, headRaiseAngle: 0.28, jawOpen: 0.88, throatGlow: 0.88, spineFlare: 0.95, fnFoot: [45, 76], flFoot: [36, 78], tailAngles: [0.18, -0.42, -1.25, -2.05] },
      { bodyY: 49, rearPitch: 0.40, headOffX: 1, headOffY: -4, headRaiseAngle: 0.34, jawOpen: 1.0, throatGlow: 1.0, spineFlare: 1.0, fnFoot: [43, 72], flFoot: [34, 75], hornGlow: 0.55, tailAngles: [0.12, -0.55, -1.42, -2.2] },
      { bodyY: 50, rearPitch: 0.36, headOffX: 0, headOffY: -3, headRaiseAngle: 0.30, jawOpen: 0.94, throatGlow: 0.96, spineFlare: 1.0, fnFoot: [44, 74], flFoot: [35, 77], hornGlow: 0.48, tailAngles: [0.16, -0.48, -1.32, -2.1] },
      { bodyY: 50, rearPitch: 0.22, headOffY: -1, headRaiseAngle: 0.16, jawOpen: 0.58, throatGlow: 0.6, spineFlare: 0.78, fnFoot: [48, 83], tailAngles: [0.25, -0.25, -0.95, -1.65] },
      { bodyY: 50, rearPitch: 0.06, headRaiseAngle: 0.04, jawOpen: 0.20, throatGlow: 0.22, spineFlare: 0.4, fnFoot: [51, gY], tailAngles: [0.32, -0.08, -0.72, -1.4] },
    ];
    return {
      ...base,
      ...rf[f % 6],
      eyeIntensity: 1.0,
      fnClawSpread: f >= 1 && f <= 3 ? 0.6 : 0.0,
    };
  }

  if (row === 6) {
    // 6: ATTACK WINDUP — unmistakable coiled-back telegraph onto haunches, glowing horns, HIGH cocked foreclaw!
    const wf: Array<Partial<PoseParams>> = [
      { bodyX: 67, bodyY: 53, rearPitch: 0.12, headOffX: 2, headOffY: 0, headRaiseAngle: -0.02, fnFoot: [44, 72], flFoot: [43, gY - 3], hnFoot: [92, gY], hornGlow: 0.45, throatGlow: 0.5, jawOpen: 0.42 },
      { bodyX: 71, bodyY: 56, rearPitch: 0.22, headOffX: 3, headOffY: 0, headRaiseAngle: -0.04, fnFoot: [36, 58], flFoot: [47, gY - 3], hnFoot: [95, gY], fnClawSpread: 0.85, hornGlow: 0.85, throatGlow: 0.82, jawOpen: 0.65 },
      { bodyX: 73, bodyY: 57, rearPitch: 0.26, headOffX: 4, headOffY: 0, headRaiseAngle: -0.06, fnFoot: [34, 52], flFoot: [49, gY - 3], hnFoot: [96, gY], fnClawSpread: 1.0, hornGlow: 1.0, throatGlow: 1.0, jawOpen: 0.82, dustPuffs: [{ x: 96, y: 89, r: 3.4 }] },
      { bodyX: 72, bodyY: 56, rearPitch: 0.24, headOffX: 3, headOffY: 1, headRaiseAngle: -0.08, fnFoot: [31, 54], flFoot: [48, gY - 3], hnFoot: [96, gY], fnClawSpread: 1.0, hornGlow: 1.0, throatGlow: 1.0, jawOpen: 0.88, dustPuffs: [{ x: 97, y: 88, r: 4.0 }] },
    ];
    return {
      ...base,
      ...wf[Math.min(3, f)],
      spineFlare: 0.95,
      eyeIntensity: 1.0,
      tailAngles: [0.45, 0.10, -0.65, -1.5],
    };
  }

  if (row === 7) {
    // 7: ATTACK STRIKE — explosive forward lunge, outstretched foreclaw sweeping CLEANLY through front slash arc!
    const sf: Array<Partial<PoseParams>> = [
      {
        bodyX: 60, bodyY: 49, rearPitch: 0.04, headOffX: -2, headOffY: 0, headRaiseAngle: 0.04,
        flFoot: [34, 72], fnFoot: [22, 54], hlFoot: [86, gY - 3], hnFoot: [94, gY],
        fnClawSpread: 1.0, jawOpen: 0.96, throatGlow: 0.92, hornGlow: 0.9, slashArcPhase: 0,
        dustPuffs: [{ x: 96, y: 88, r: 4.2 }],
      },
      {
        bodyX: 54, bodyY: 49, rearPitch: -0.08, headOffX: -3, headOffY: 2, headRaiseAngle: -0.04,
        flFoot: [26, 68], fnFoot: [14, 68], hlFoot: [85, 78], hnFoot: [94, 82],
        fnClawSpread: 1.0, jawOpen: 1.0, throatGlow: 1.0, hornGlow: 0.85, slashArcPhase: 1,
        dustPuffs: [{ x: 95, y: 87, r: 4.6 }, { x: 103, y: 84, r: 3.0 }],
      },
      {
        bodyX: 52, bodyY: 53, rearPitch: -0.14, headOffX: -4, headOffY: 4, headRaiseAngle: -0.08,
        flFoot: [28, 82], fnFoot: [16, 84], hlFoot: [83, 82], hnFoot: [92, 85],
        fnClawSpread: 0.85, jawOpen: 0.55, throatGlow: 0.65, hornGlow: 0.5, slashArcPhase: 2,
        dustPuffs: [{ x: 20, y: 89, r: 4.0 }, { x: 92, y: 88, r: 3.2 }],
      },
      {
        bodyX: 54, bodyY: 55, rearPitch: -0.08, headOffX: -3, headOffY: 4, headRaiseAngle: -0.06,
        flFoot: [32, gY - 3], fnFoot: [34, gY], hlFoot: [79, gY - 3], hnFoot: [88, gY],
        fnClawSpread: 0.3, jawOpen: 0.25, throatGlow: 0.3, hornGlow: 0.2, slashArcPhase: 0,
        dustPuffs: [{ x: 29, y: 89, r: 4.0 }, { x: 38, y: 88, r: 2.8 }],
      },
      {
        bodyX: 57, bodyY: 53, rearPitch: -0.02, headOffX: -2, headOffY: 2, headRaiseAngle: 0.0,
        flFoot: [35, gY - 3], fnFoot: [43, gY], hlFoot: [78, gY - 3], hnFoot: [88, gY],
        jawOpen: 0.15, throatGlow: 0.15, slashArcPhase: 0,
        dustPuffs: [{ x: 37, y: 89, r: 2.6 }],
      },
    ];
    return {
      ...base,
      ...sf[Math.min(4, f)],
      spineFlare: 0.9,
      eyeIntensity: 1.0,
      tailAngles: [0.02, -0.18, -0.58, -1.05],
    };
  }

  if (row === 8) {
    // 8: ATTACK RECOVERY — heavy braking skid, panting jaw, open punish window!
    const rf: Array<Partial<PoseParams>> = [
      { bodyX: 56, bodyY: 56, rearPitch: -0.08, headOffX: -2, headOffY: 4, jawOpen: 0.48, flFoot: [34, gY - 3], fnFoot: [42, gY], dustPuffs: [{ x: 36, y: 89, r: 3.6 }, { x: 44, y: 88, r: 2.6 }] },
      { bodyX: 59, bodyY: 54, rearPitch: -0.04, headOffX: -1, headOffY: 3, jawOpen: 0.35, flFoot: [36, gY - 3], fnFoot: [46, gY], dustPuffs: [{ x: 41, y: 89, r: 2.4 }] },
      { bodyX: 61, bodyY: 52, rearPitch: 0.0, headOffX: 0, headOffY: 1, jawOpen: 0.22, flFoot: [37, gY - 3], fnFoot: [49, gY] },
      { bodyX: 62, bodyY: 50, rearPitch: 0.04, headOffX: 0, headOffY: 0, jawOpen: 0.12, flFoot: [38, gY - 3], fnFoot: [51, gY] },
    ];
    return {
      ...base,
      ...rf[Math.min(3, f)],
      spineFlare: 0.35,
      tailAngles: [0.28, 0.08, -0.35, -0.88],
    };
  }

  if (row === 9) {
    // 9: HIT STAGGER — violent cranial snap backward with sharp kinetic rim flash!
    const hf: Array<Partial<PoseParams>> = [
      { bodyX: 68, bodyY: 51, rearPitch: 0.30, headOffX: 5, headOffY: -4, headRaiseAngle: 0.36, jawOpen: 0.85, impactRim: true, flFoot: [48, 76], fnFoot: [55, 73], hnFoot: [92, gY], dustPuffs: [{ x: 52, y: 88, r: 3.6 }] },
      { bodyX: 70, bodyY: 53, rearPitch: 0.22, headOffX: 4, headOffY: -2, headRaiseAngle: 0.26, jawOpen: 0.70, impactRim: false, flFoot: [47, 82], fnFoot: [56, 80], hnFoot: [93, gY], dustPuffs: [{ x: 94, y: 89, r: 2.8 }] },
      { bodyX: 67, bodyY: 55, rearPitch: 0.06, headOffX: 2, headOffY: 1, headRaiseAngle: 0.08, jawOpen: 0.42, flFoot: [44, gY - 3], fnFoot: [53, gY], hnFoot: [91, gY] },
      { bodyX: 64, bodyY: 52, rearPitch: 0.02, headOffX: 1, headOffY: 0, headRaiseAngle: 0.02, jawOpen: 0.22, flFoot: [41, gY - 3], fnFoot: [52, gY], hnFoot: [90, gY] },
    ];
    return {
      ...base,
      ...hf[Math.min(3, f)],
      spineFlare: 0.88,
      throatGlow: 0.35,
      tailAngles: [0.52, 0.32, 0.05, -0.45],
    };
  }

  if (row === 10) {
    // 10: RETREAT — cautious defensive backing disengagement keeping horned brow facing player!
    const rf: Array<Partial<PoseParams>> = [
      { bodyY: 54, flFoot: [46, gY - 3], fnFoot: [39, gY], hlFoot: [82, gY - 3], hnFoot: [92, gY - 5] },
      { bodyY: 55, flFoot: [51, gY - 5], fnFoot: [45, gY], hlFoot: [86, gY - 3], hnFoot: [96, gY] },
      { bodyY: 54, flFoot: [56, gY - 3], fnFoot: [50, gY - 5], hlFoot: [91, gY - 5], hnFoot: [89, gY] },
      { bodyY: 54, flFoot: [50, gY - 3], fnFoot: [55, gY], hlFoot: [93, gY - 3], hnFoot: [83, gY] },
      { bodyY: 55, flFoot: [44, gY - 5], fnFoot: [48, gY], hlFoot: [88, gY - 3], hnFoot: [79, gY - 5] },
      { bodyY: 54, flFoot: [40, gY - 3], fnFoot: [42, gY - 5], hlFoot: [81, gY - 5], hnFoot: [85, gY] },
    ];
    return {
      ...base,
      ...rf[f % 6],
      bodyX: 64,
      rearPitch: -0.06,
      headOffX: -2,
      headOffY: 2,
      headRaiseAngle: -0.08,
      jawOpen: 0.32,
      spineFlare: 0.55,
      tailAngles: [0.42, 0.22, -0.05, -0.35],
    };
  }

  // 11: DEATH — heavy sequential 6-frame collapse onto basalt (recoil -> knees buckle -> slam -> limp -> eye fades!)
  const df: Array<Partial<PoseParams>> = [
    { bodyX: 65, bodyY: 52, rearPitch: 0.18, headOffX: 3, headOffY: -2, headRaiseAngle: 0.20, jawOpen: 0.72, impactRim: true, flFoot: [42, 84], fnFoot: [51, 85], hlFoot: [79, gY - 3], hnFoot: [90, gY], eyeIntensity: 0.9, tailAngles: [0.4, 0.15, -0.3, -0.7] },
    { bodyX: 64, bodyY: 60, rearPitch: -0.04, headOffX: 1, headOffY: 2, headRaiseAngle: -0.06, jawOpen: 0.55, flFoot: [38, gY - 2], fnFoot: [49, gY], hlFoot: [78, gY - 2], hnFoot: [91, gY], eyeIntensity: 0.65, tailAngles: [0.42, 0.28, 0.08, -0.18] },
    { bodyX: 63, bodyY: 68, rearPitch: -0.10, headOffX: -1, headOffY: 7, headRaiseAngle: -0.14, jawOpen: 0.42, flFoot: [31, gY - 1], fnFoot: [46, gY], hlFoot: [76, gY - 1], hnFoot: [92, gY], eyeIntensity: 0.35, dustPuffs: [{ x: 46, y: 89, r: 4.0 }, { x: 68, y: 89, r: 3.6 }], tailAngles: [0.32, 0.24, 0.14, 0.05] },
    { bodyX: 62, bodyY: 74, rearPitch: -0.06, headOffX: -3, headOffY: 10, headRaiseAngle: -0.12, jawOpen: 0.28, flFoot: [27, gY], fnFoot: [44, gY + 1], hlFoot: [75, gY], hnFoot: [93, gY + 1], eyeIntensity: 0.16, dustPuffs: [{ x: 34, y: 89, r: 3.6 }, { x: 58, y: 90, r: 4.2 }, { x: 82, y: 89, r: 3.0 }], tailAngles: [0.22, 0.16, 0.10, 0.04] },
    { bodyX: 62, bodyY: 75, rearPitch: -0.04, headOffX: -4, headOffY: 11, headRaiseAngle: -0.08, jawOpen: 0.18, flFoot: [26, gY], fnFoot: [43, gY + 1], hlFoot: [75, gY], hnFoot: [94, gY + 1], eyeIntensity: 0.04, dustPuffs: [{ x: 42, y: 89, r: 2.2 }], tailAngles: [0.16, 0.12, 0.08, 0.04] },
    { bodyX: 62, bodyY: 76, rearPitch: -0.03, headOffX: -4, headOffY: 11, headRaiseAngle: -0.06, jawOpen: 0.14, flFoot: [26, gY], fnFoot: [43, gY + 1], hlFoot: [75, gY], hnFoot: [94, gY + 1], eyeIntensity: 0.0, tailAngles: [0.14, 0.10, 0.06, 0.02] },
  ];
  return {
    ...base,
    ...df[Math.min(5, f)],
    spineFlare: 0.1,
  };
}

export function buildApexPredatorAtlas(): SpriteBitmap {
  const sheet = createBitmap(PRED_FRAME_W * PRED_COLS, PRED_FRAME_H * PRED_ROWS);
  for (const st of PREDATOR_ANIM_STATES) {
    for (let col = 0; col < PRED_COLS; col++) {
      const fIdx = Math.min(col, st.frames - 1);
      const frame = renderPredatorFrame(buildPoseForStateFrame(st.row, fIdx));
      blitAlpha(sheet, frame, col * PRED_FRAME_W, st.row * PRED_FRAME_H);
    }
  }
  return sheet;
}

export function extractPredatorFrame(atlas: SpriteBitmap, col: number, row: number): SpriteBitmap {
  const out = createBitmap(PRED_FRAME_W, PRED_FRAME_H);
  const sx0 = col * PRED_FRAME_W;
  const sy0 = row * PRED_FRAME_H;
  for (let y = 0; y < PRED_FRAME_H; y++) {
    for (let x = 0; x < PRED_FRAME_W; x++) {
      const si = ((sy0 + y) * atlas.w + (sx0 + x)) * 4;
      const di = (y * PRED_FRAME_W + x) * 4;
      out.rgba[di] = atlas.rgba[si];
      out.rgba[di + 1] = atlas.rgba[si + 1];
      out.rgba[di + 2] = atlas.rgba[si + 2];
      out.rgba[di + 3] = atlas.rgba[si + 3];
    }
  }
  return out;
}

export function buildPredatorContactSheet(atlas: SpriteBitmap): SpriteBitmap {
  const pad = 6;
  const cellW = PRED_FRAME_W + pad;
  const cellH = PRED_FRAME_H + pad;
  const w = PRED_COLS * cellW + pad;
  const h = PRED_ROWS * cellH + pad;
  const out = createBitmap(w, h);
  const bg = hexToRgb('#1f1526');
  const cellBg = hexToRgb('#2a1f34');
  const floorLine = hexToRgb('#615240');

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) setPx(out, x, y, bg);
  }
  for (const st of PREDATOR_ANIM_STATES) {
    for (let c = 0; c < st.frames; c++) {
      const dx = pad + c * cellW;
      const dy = pad + st.row * cellH;
      for (let y = 0; y < PRED_FRAME_H; y++) {
        for (let x = 0; x < PRED_FRAME_W; x++) {
          setPx(out, dx + x, dy + y, y === PRED_FEET_Y ? floorLine : cellBg);
        }
      }
      blitAlpha(out, extractPredatorFrame(atlas, c, st.row), dx, dy);
    }
  }
  return out;
}
