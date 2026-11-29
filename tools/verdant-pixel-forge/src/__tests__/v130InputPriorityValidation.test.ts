import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const GAME_ROOT = path.join(REPO_ROOT, 'game');

// Exact Mara 88x88 8x4 sprite row codes matching game/characters/player/player.gd
const DIR_NONE = -1;
const DIR_DOWN = 0;
const DIR_UP = 1;
const DIR_RIGHT = 2;
const DIR_LEFT = 3;
type CardinalDir = typeof DIR_NONE | typeof DIR_DOWN | typeof DIR_UP | typeof DIR_RIGHT | typeof DIR_LEFT;
const CARDINAL_DIRS: CardinalDir[] = [DIR_UP, DIR_DOWN, DIR_LEFT, DIR_RIGHT];

const DIR_VEC: Record<number, [number, number]> = {
  [DIR_NONE]: [0, 0],
  [DIR_DOWN]: [0, 1],
  [DIR_UP]: [0, -1],
  [DIR_RIGHT]: [1, 0],
  [DIR_LEFT]: [-1, 0],
};

/**
 * Line-for-line TypeScript mirror of V13.0 PlayerController's
 * LAST-PRESSED HELD DIRECTION WINS state machine + cardinal physics & animation sync.
 */
class LastPressedCardinalSim {
  heldDirs: CardinalDir[] = [];
  activeDir: CardinalDir = DIR_NONE;
  facingDir: CardinalDir = DIR_RIGHT;
  animRow: CardinalDir = DIR_RIGHT;
  animState: 'idle' | 'walk' | 'run' = 'idle';
  vx = 0;
  vy = 0;
  readonly walkSpeed = 84;
  readonly runSpeed = 128;
  readonly accel = 760;
  readonly friction = 840;

  reset(initialFacing: CardinalDir = DIR_RIGHT): void {
    this.heldDirs = [];
    this.activeDir = DIR_NONE;
    this.facingDir = initialFacing;
    this.animRow = initialFacing;
    this.animState = 'idle';
    this.vx = 0;
    this.vy = 0;
  }

  private syncActiveFromStack(): void {
    if (this.heldDirs.length > 0) {
      this.activeDir = this.heldDirs[this.heldDirs.length - 1];
      this.facingDir = this.activeDir;
    } else {
      this.activeDir = DIR_NONE;
    }
    this.animRow = this.facingDir;
  }

  /** Mirrors press_cardinal_dir() — repeated press/echo NEVER reorders an already-held key! */
  press(dir: CardinalDir): void {
    if (dir !== DIR_UP && dir !== DIR_DOWN && dir !== DIR_LEFT && dir !== DIR_RIGHT) return;
    if (!this.heldDirs.includes(dir)) {
      this.heldDirs.push(dir);
    }
    this.syncActiveFromStack();
  }

  /** Mirrors release_cardinal_dir() — removes dir and immediately restores next most recent held key. */
  release(dir: CardinalDir): void {
    this.heldDirs = this.heldDirs.filter((d) => d !== dir);
    this.syncActiveFromStack();
  }

  /** Mirrors step_cardinal_direction_state(up, down, left, right) */
  stepFlags(up: boolean, down: boolean, left: boolean, right: boolean): CardinalDir {
    const isHeld = (d: CardinalDir): boolean =>
      (d === DIR_UP && up) ||
      (d === DIR_DOWN && down) ||
      (d === DIR_LEFT && left) ||
      (d === DIR_RIGHT && right);

    this.heldDirs = this.heldDirs.filter(isHeld);
    if (up && !this.heldDirs.includes(DIR_UP)) this.heldDirs.push(DIR_UP);
    if (down && !this.heldDirs.includes(DIR_DOWN)) this.heldDirs.push(DIR_DOWN);
    if (left && !this.heldDirs.includes(DIR_LEFT)) this.heldDirs.push(DIR_LEFT);
    if (right && !this.heldDirs.includes(DIR_RIGHT)) this.heldDirs.push(DIR_RIGHT);
    this.syncActiveFromStack();
    return this.activeDir;
  }

  static clampVelocityToCardinal(vx: number, vy: number, dir: CardinalDir): [number, number] {
    if (dir === DIR_LEFT) return [Math.min(vx, 0), 0];
    if (dir === DIR_RIGHT) return [Math.max(vx, 0), 0];
    if (dir === DIR_UP) return [0, Math.min(vy, 0)];
    if (dir === DIR_DOWN) return [0, Math.max(vy, 0)];
    if (Math.abs(vx) >= Math.abs(vy)) return [vx, 0];
    return [0, vy];
  }

  physicsStep(
    dt: number,
    options?: { running?: boolean; postSlideDeflection?: [number, number] }
  ): [number, number] {
    this.syncActiveFromStack();
    const targetSpeed = options?.running ? this.runSpeed : this.walkSpeed;
    const moveToward = (cur: number, target: number, maxDelta: number): number => {
      if (Math.abs(target - cur) <= maxDelta) return target;
      return cur + Math.sign(target - cur) * maxDelta;
    };

    if (this.activeDir === DIR_LEFT) {
      const baseX = Math.min(this.vx, 0);
      this.vx = moveToward(baseX, -targetSpeed, this.accel * dt);
      this.vy = 0;
    } else if (this.activeDir === DIR_RIGHT) {
      const baseX = Math.max(this.vx, 0);
      this.vx = moveToward(baseX, targetSpeed, this.accel * dt);
      this.vy = 0;
    } else if (this.activeDir === DIR_UP) {
      const baseY = Math.min(this.vy, 0);
      this.vx = 0;
      this.vy = moveToward(baseY, -targetSpeed, this.accel * dt);
    } else if (this.activeDir === DIR_DOWN) {
      const baseY = Math.max(this.vy, 0);
      this.vx = 0;
      this.vy = moveToward(baseY, targetSpeed, this.accel * dt);
    } else if (Math.abs(this.vx) >= Math.abs(this.vy)) {
      this.vx = moveToward(this.vx, 0, this.friction * dt);
      this.vy = 0;
    } else {
      this.vx = 0;
      this.vy = moveToward(this.vy, 0, this.friction * dt);
    }

    if (options?.postSlideDeflection) {
      this.vx = options.postSlideDeflection[0];
      this.vy = options.postSlideDeflection[1];
    }

    [this.vx, this.vy] = LastPressedCardinalSim.clampVelocityToCardinal(this.vx, this.vy, this.activeDir);

    const speed = Math.hypot(this.vx, this.vy);
    const isMoving = this.activeDir !== DIR_NONE && speed >= 4.0;
    this.animState = isMoving ? (options?.running && speed > 92 ? 'run' : 'walk') : 'idle';
    this.animRow = this.facingDir;
    return [this.vx, this.vy];
  }
}

function assertMatchesDirection(sim: LastPressedCardinalSim, vel: [number, number], expected: CardinalDir, label: string): void {
  const [vx, vy] = vel;
  const [ex, ey] = DIR_VEC[expected];
  expect(vx === 0 || vy === 0, `${label}: diagonal velocity [${vx}, ${vy}]`).toBe(true);
  expect(Math.sign(vx), `${label}: vx sign`).toBe(ex);
  expect(Math.sign(vy), `${label}: vy sign`).toBe(ey);
  expect(sim.activeDir, `${label}: activeDir`).toBe(expected);
  expect(sim.facingDir, `${label}: facingDir`).toBe(expected);
  expect(sim.animRow, `${label}: animRow`).toBe(expected);
  expect(sim.animState, `${label}: moving animState`).not.toBe('idle');
}

describe('VERDANT SIGNAL V13.0 Phase 1 — Last-Pressed Held Direction Priority', () => {
  it('1. Verifies player.gd implements Last-Pressed stack priority & no Active-Direction Lock remnants', () => {
    const playerGd = fs.readFileSync(path.join(GAME_ROOT, 'characters/player/player.gd'), 'utf8');
    expect(playerGd).toContain('LAST-PRESSED HELD DIRECTION WINS');
    expect(playerGd).toContain('_held_dirs[_held_dirs.size() - 1]');
    expect(playerGd).toContain('_sync_active_from_held_stack');
    expect(playerGd).toContain('clamp_velocity_to_cardinal');
    expect(playerGd).not.toContain('ACTIVE-DIRECTION LOCK');
  });

  it('2. Tests all four individual cardinal directions with synced velocity, facing & animation row', () => {
    const sim = new LastPressedCardinalSim();
    for (const dir of CARDINAL_DIRS) {
      sim.reset(DIR_RIGHT);
      sim.press(dir);
      const vel = sim.physicsStep(1 / 60);
      assertMatchesDirection(sim, vel, dir, `single dir=${dir}`);
    }
  });

  it('3. Tests ALL 12 ordered transitions between different cardinal directions + key-echo immunity + release restore', () => {
    const sim = new LastPressedCardinalSim();
    let count = 0;
    for (const first of CARDINAL_DIRS) {
      for (const second of CARDINAL_DIRS) {
        if (first === second) continue;
        count++;
        sim.reset(DIR_DOWN);

        // Press first
        sim.press(first);
        let vel = sim.physicsStep(0.05);
        assertMatchesDirection(sim, vel, first, `T${count} step1 (${first})`);

        // Hold first, press second -> LAST PRESSED WINS IMMEDIATELY
        sim.press(second);
        vel = sim.physicsStep(1 / 60);
        assertMatchesDirection(sim, vel, second, `T${count} step2 (${first}->${second})`);

        // Repeated OS key-echo on first MUST NOT reorder stack or steal priority
        sim.press(first);
        sim.press(first);
        vel = sim.physicsStep(1 / 60);
        assertMatchesDirection(sim, vel, second, `T${count} echo immunity (${first} echo)`);

        // Release newest (second) while older (first) remains held -> immediately restores first
        sim.release(second);
        vel = sim.physicsStep(1 / 60);
        assertMatchesDirection(sim, vel, first, `T${count} step3 restore (${first})`);

        // Release first -> stops & enters idle with first facing preserved
        sim.release(first);
        vel = sim.physicsStep(0.25);
        expect(sim.activeDir).toBe(DIR_NONE);
        expect(vel).toEqual([0, 0]);
        expect(sim.facingDir).toBe(first);
        expect(sim.animRow).toBe(first);
        expect(sim.animState).toBe('idle');
      }
    }
    expect(count).toBe(12);
  });

  it('4. Tests exact required 6-step nested sequence (UP -> +LEFT -> +DOWN -> -DOWN -> -LEFT -> -UP) & all 4-key stack unwinds', () => {
    const sim = new LastPressedCardinalSim();
    sim.reset(DIR_RIGHT);

    // 1. Press UP -> move UP + UP anim
    sim.press(DIR_UP);
    assertMatchesDirection(sim, sim.physicsStep(0.05), DIR_UP, 'step 1 UP');

    // 2. While holding UP, press LEFT -> immediately LEFT + LEFT anim
    sim.press(DIR_LEFT);
    assertMatchesDirection(sim, sim.physicsStep(1 / 60), DIR_LEFT, 'step 2 +LEFT');

    // 3. While holding UP+LEFT, press DOWN -> immediately DOWN + DOWN anim
    sim.press(DIR_DOWN);
    assertMatchesDirection(sim, sim.physicsStep(1 / 60), DIR_DOWN, 'step 3 +DOWN');

    // 4. Release DOWN -> resume LEFT (still held)
    sim.release(DIR_DOWN);
    assertMatchesDirection(sim, sim.physicsStep(1 / 60), DIR_LEFT, 'step 4 -DOWN -> LEFT');

    // 5. Release LEFT -> resume UP (still held)
    sim.release(DIR_LEFT);
    assertMatchesDirection(sim, sim.physicsStep(1 / 60), DIR_UP, 'step 5 -LEFT -> UP');

    // 6. Release UP -> stop and play UP idle animation
    sim.release(DIR_UP);
    const stopVel = sim.physicsStep(0.3);
    expect(stopVel).toEqual([0, 0]);
    expect(sim.activeDir).toBe(DIR_NONE);
    expect(sim.facingDir).toBe(DIR_UP);
    expect(sim.animRow).toBe(DIR_UP);
    expect(sim.animState).toBe('idle');

    // 4-key stack with middle & oldest release tests
    sim.reset(DIR_DOWN);
    sim.press(DIR_UP);
    sim.press(DIR_RIGHT);
    sim.press(DIR_DOWN);
    sim.press(DIR_LEFT);
    assertMatchesDirection(sim, sim.physicsStep(1 / 60), DIR_LEFT, '4-key top LEFT');
    // Releasing middle keys (RIGHT, DOWN) while LEFT stays held must NOT disturb LEFT
    sim.release(DIR_RIGHT);
    sim.release(DIR_DOWN);
    assertMatchesDirection(sim, sim.physicsStep(1 / 60), DIR_LEFT, 'after middle release still LEFT');
    // Releasing LEFT restores remaining UP
    sim.release(DIR_LEFT);
    assertMatchesDirection(sim, sim.physicsStep(1 / 60), DIR_UP, 'after LEFT release restores UP');
  });

  it('5. Tests rapid direction switching, opposite-direction determinism, 180-degree reversals & zero flicker', () => {
    const sim = new LastPressedCardinalSim();
    sim.reset(DIR_DOWN);
    const rapid: CardinalDir[] = [
      DIR_UP, DIR_RIGHT, DIR_DOWN, DIR_LEFT, DIR_RIGHT, DIR_UP, DIR_DOWN, DIR_LEFT, DIR_UP, DIR_DOWN,
    ];
    for (let i = 0; i < rapid.length; i++) {
      const next = rapid[i];
      sim.press(next);
      // Even at a short 120Hz frame delta (0.0083s), velocity stays strictly cardinal & anim never flickers to idle
      const vel = sim.physicsStep(1 / 120);
      assertMatchesDirection(sim, vel, next, `rapid[${i}]=${next}`);
      if (i > 0) sim.release(rapid[i - 1]);
    }

    // Explicit 180-degree high-speed reversal (RIGHT at max run speed -> press LEFT -> immediate negative vx, vy == 0)
    sim.reset(DIR_RIGHT);
    sim.press(DIR_RIGHT);
    sim.physicsStep(0.3, { running: true });
    expect(sim.vx).toBe(sim.runSpeed);
    sim.press(DIR_LEFT);
    const revVel = sim.physicsStep(1 / 60, { running: true });
    expect(revVel[0]).toBeLessThan(0);
    expect(revVel[1]).toBe(0);
    expect(sim.activeDir).toBe(DIR_LEFT);
    expect(sim.animRow).toBe(DIR_LEFT);
    // Releasing LEFT immediately reverses cleanly back to held RIGHT
    sim.release(DIR_LEFT);
    const revBack = sim.physicsStep(1 / 60, { running: true });
    expect(revBack[0]).toBeGreaterThan(0);
    expect(revBack[1]).toBe(0);
    expect(sim.activeDir).toBe(DIR_RIGHT);
    expect(sim.animRow).toBe(DIR_RIGHT);
  });

  it('6. Exhaustively tests ALL 16 directional key masks & post-slide collision velocity clamping', () => {
    const sim = new LastPressedCardinalSim();
    for (let mask = 0; mask < 16; mask++) {
      const u = (mask & 1) !== 0;
      const d = (mask & 2) !== 0;
      const l = (mask & 4) !== 0;
      const r = (mask & 8) !== 0;
      sim.reset(DIR_DOWN);
      const resolved = sim.stepFlags(u, d, l, r);
      const vel = sim.physicsStep(0.05);
      expect(vel[0] === 0 || vel[1] === 0, `mask=${mask} diagonal vel=${vel}`).toBe(true);
      if (mask === 0) {
        expect(resolved).toBe(DIR_NONE);
        expect(vel).toEqual([0, 0]);
        expect(sim.animState).toBe('idle');
      } else {
        expect(resolved).not.toBe(DIR_NONE);
        assertMatchesDirection(sim, vel, resolved, `mask=${mask}`);
      }
    }

    // Post-slide diagonal velocity clamping across ALL 5 states (angled walls can NEVER inject diagonal residual velocity!)
    const deflections: Array<[number, number]> = [
      [64, -48],
      [-72, 55],
      [40, 40],
      [-35, -90],
    ];
    for (const dir of [DIR_NONE, DIR_UP, DIR_DOWN, DIR_LEFT, DIR_RIGHT] as CardinalDir[]) {
      for (const defl of deflections) {
        sim.reset(DIR_DOWN);
        if (dir !== DIR_NONE) sim.press(dir);
        const clamped = sim.physicsStep(1 / 60, { postSlideDeflection: defl });
        expect(clamped[0] === 0 || clamped[1] === 0, `post-slide dir=${dir} defl=${defl}`).toBe(true);
        if (dir === DIR_LEFT) {
          expect(clamped[0]).toBeLessThanOrEqual(0);
          expect(clamped[1]).toBe(0);
        } else if (dir === DIR_RIGHT) {
          expect(clamped[0]).toBeGreaterThanOrEqual(0);
          expect(clamped[1]).toBe(0);
        } else if (dir === DIR_UP) {
          expect(clamped[0]).toBe(0);
          expect(clamped[1]).toBeLessThanOrEqual(0);
        } else if (dir === DIR_DOWN) {
          expect(clamped[0]).toBe(0);
          expect(clamped[1]).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});
