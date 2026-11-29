import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const LIB_DIR = path.join(REPO_ROOT, 'docs/asset-library');

const ALLOWED_STATUSES = new Set([
  'PRODUCTION_APPROVED',
  'USER_APPROVED',
  'STUDY',
  'EXPERIMENTAL',
  'SUPERSEDED',
  'DEPRECATED',
  'UNVERIFIED',
]);

describe('VERDANT SIGNAL — Master Asset Library Organization & Integrity Validation', () => {
  it('contains all 5 mandatory repository deliverables plus conventions doc and 10 preview contact sheets', () => {
    const requiredDocs = [
      'ASSET_LIBRARY_MASTER_INDEX.md',
      'ASSET_LIBRARY_CATALOG.csv',
      'ASSET_LIBRARY_CATALOG.json',
      'ASSET_LIBRARY_STRUCTURE.md',
      'ASSET_LIBRARY_INTEGRITY_REPORT.md',
      'ASSET_NAMING_CONVENTIONS_AND_VERSION_HISTORY.md',
    ];
    for (const f of requiredDocs) {
      const full = path.join(LIB_DIR, f);
      expect(fs.existsSync(full), `Missing deliverable: ${f}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(500);
    }

    const previewDir = path.join(LIB_DIR, 'previews');
    const previews = fs.readdirSync(previewDir).filter((f) => f.endsWith('.png')).sort();
    expect(previews.length).toBe(10);
    for (const p of previews) {
      const buf = fs.readFileSync(path.join(previewDir, p));
      // PNG magic header
      expect(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
    }
  });

  it('validates JSON & CSV catalog completeness, strict 7-label taxonomy, and zero integrity/dependency failures', () => {
    const catalog = JSON.parse(fs.readFileSync(path.join(LIB_DIR, 'ASSET_LIBRARY_CATALOG.json'), 'utf8'));
    const { summary, assets, duplicate_groups, missing_dependencies, drive_folder_hierarchy } = catalog;

    expect(summary.total_assets_discovered).toBe(assets.length);
    expect(summary.total_assets_discovered).toBeGreaterThanOrEqual(1300);
    expect(summary.total_assets_categorized).toBe(assets.length);
    expect(summary.total_unclassifiable_assets).toBe(0);
    expect(summary.total_integrity_checks_passed).toBe(assets.length);
    expect(summary.total_integrity_checks_failed).toBe(0);
    expect(summary.total_missing_game_dependencies).toBe(0);
    expect(missing_dependencies).toEqual([]);

    // Exact 13 top-level Drive folders
    expect(Object.keys(drive_folder_hierarchy).length).toBe(13);

    // Every asset uses only the 7 allowed status values, exists on disk, and has valid 64-hex SHA-256
    const seenIds = new Set<string>();
    for (const a of assets) {
      expect(ALLOWED_STATUSES.has(a.approval_status), `Invalid status on ${a.asset_id}: ${a.approval_status}`).toBe(true);
      expect(seenIds.has(a.asset_id), `Duplicate Asset ID: ${a.asset_id}`).toBe(false);
      seenIds.add(a.asset_id);
      expect(a.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(fs.existsSync(path.join(REPO_ROOT, a.original_file_path)), `Missing original file: ${a.original_file_path}`).toBe(true);
      expect(a.archive_integrity_verified).toBe(true);
    }

    // CSV header & line count match JSON catalog
    const csvLines = fs
      .readFileSync(path.join(LIB_DIR, 'ASSET_LIBRARY_CATALOG.csv'), 'utf8')
      .trim()
      .split(/\r?\n/);
    expect(csvLines.length).toBe(assets.length + 1);
    expect(csvLines[0]).toContain('asset_id,asset_name,category,drive_folder,original_file_path');

    // Duplicate detection preserved all duplicates without deleting any file
    expect(duplicate_groups.length).toBeGreaterThan(0);
    for (const grp of duplicate_groups) {
      expect(fs.existsSync(path.join(REPO_ROOT, grp.canonical_path))).toBe(true);
      for (const dp of grp.duplicate_paths) {
        expect(fs.existsSync(path.join(REPO_ROOT, dp)), `Duplicate copy deleted unexpectedly: ${dp}`).toBe(true);
      }
    }
  });

  it('guarantees protected Mara 88x88 originals and immutable V14.0 atlas remain untouched byte-for-byte', () => {
    const locks: Array<[string, string]> = [
      ['game/assets/characters/player/mara_original/char_idle_88x88_8x4.png', '3f1af2382e'],
      ['game/assets/characters/player/mara_original/char_running_88x88_8x4.png', 'a08a8bfd95'],
      ['game/assets/characters/player/mara_original/char_walking_88x88_8x4.png', '202c20c082'],
      [
        'docs/world-atlas-v140/maps/02c_regional_atlas_maritime_polar_1600x1080.png',
        '9655c8ad81f580cbcbe664e8b3d89e3004523ab896e0be572c45f0af892e810c',
      ],
    ];
    for (const [rel, expectedPrefix] of locks) {
      const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(REPO_ROOT, rel))).digest('hex');
      expect(sha.startsWith(expectedPrefix), `SHA mismatch for ${rel}: got ${sha}`).toBe(true);
    }
  });
});
