#!/usr/bin/env python3
"""Run V16.1 fail-closed injection tests on a disposable copy of an IMPORTED project.

Example: python game/tools/test_v161_failure_matrix.py --godot /path/to/godot --project game
No repository asset is edited. Exported graphical/hardware testing is separate.
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument('--godot', required=True, help='Godot 4.7.2 executable')
    parser.add_argument('--project', default='game', help='Imported Godot project directory')
    args = parser.parse_args()
    source = Path(args.project).resolve()
    if not (source / 'project.godot').is_file() or not (source / '.godot/imported').is_dir():
        parser.error('project must exist and have been imported by Godot')
    exe = str(Path(args.godot).resolve())
    with tempfile.TemporaryDirectory(prefix='v161-failure-matrix-') as tmp:
        project = Path(tmp) / 'game'
        shutil.copytree(source, project)
        root = project / 'assets/world/great_living_forest'
        expansion = root / 'data/v1611_northern_expansion.json'
        base = root / 'data/v161_living_spine_manifest.json'
        chunk = root / 'chunks/chunk_-1_-5.json'
        chunk2 = root / 'chunks/chunk_0_-5.json'
        floor = root / 'chunks/chunk_-1_-5.png'
        floor_import = Path(str(floor) + '.import')
        import_text = floor_import.read_text(encoding='utf-8')
        match = re.search(r'^path="res://([^\"]+)"', import_text, re.MULTILINE)
        if not match:
            raise RuntimeError(f'Could not find imported floor remap: {floor_import}')
        floor_ctex = (project / match.group(1)).resolve()
        if not floor_ctex.is_relative_to(project.resolve()):
            raise RuntimeError('Floor import remap escapes disposable project')
        sprite = root / 'sprites/glf_fluted_reedwood_leaning_216x264.png'
        sprite_match = re.search(r'^path="res://([^\"]+)"', Path(str(sprite) + '.import').read_text(encoding='utf-8'), re.MULTILINE)
        tuft_import = root / 'sprites/glf_tufts_meadow_gorge_24x24_6x8.png.import'
        tuft_match = re.search(r'^path="res://([^\"]+)"', tuft_import.read_text(encoding='utf-8'), re.MULTILINE)
        if not sprite_match or not tuft_match:
            raise RuntimeError('Could not find imported sprite or tuft atlas remap')
        sprite_ctex = (project / sprite_match.group(1)).resolve()
        tuft_ctex = (project / tuft_match.group(1)).resolve()
        if not sprite_ctex.is_relative_to(project.resolve()) or not tuft_ctex.is_relative_to(project.resolve()):
            raise RuntimeError('Sprite import remap escapes disposable project')
        paths = [expansion, base, chunk, chunk2, floor, floor_ctex, sprite, sprite_ctex]
        originals = {p: p.read_bytes() for p in paths}
        wrong_size_texture = tuft_ctex.read_bytes()
        initial_exp = json.loads(originals[expansion])
        initial_base = json.loads(originals[base])
        initial_chunk = json.loads(originals[chunk])
        initial_chunk2 = json.loads(originals[chunk2])

        def save_json(path: Path, value: dict) -> None:
            path.write_text(json.dumps(value), encoding='utf-8')

        def mutate(name: str) -> None:
            e, b, c, c2 = map(copy.deepcopy, (initial_exp, initial_base, initial_chunk, initial_chunk2))
            if name == 'wrong_manifest_version': e['version'] = 'v99'
            elif name == 'duplicate_coordinate': e['chunkCoordinates'][0] = e['chunkCoordinates'][1]
            elif name == 'missing_coordinate': e['chunkCoordinates'].pop()
            elif name == 'fractional_coordinate': e['chunkCoordinates'][0][0] = -0.5
            elif name == 'duplicate_removed_rim': e['removePreviousBoundaryIds'][1] = e['removePreviousBoundaryIds'][0]
            elif name == 'missing_collider': e['colliders'].pop()
            elif name == 'duplicate_collider': e['colliders'][0]['id'] = e['colliders'][1]['id']
            elif name == 'altered_collider_position': e['colliders'][0]['x'] += 1
            elif name == 'altered_collider_kind': e['colliders'][0]['kind'] = 'cliff'
            elif name == 'zero_collider_size': e['colliders'][0]['w'] = 0
            elif name == 'bad_chunk_coordinate': c['cx'] = 42
            elif name == 'bad_chunk_origin': c['worldOrigin'][0] += 1
            elif name == 'wrong_subregion': c['subregion'] = c2['subregion'] + '_invalid'
            elif name == 'wrong_version': c['version'] = 'v99'
            elif name == 'wrong_floor_identity': c['floorTexture'] = c2['floorTexture']
            elif name == 'duplicate_prop_within_chunk': c['props'].append(copy.deepcopy(c['props'][0]))
            elif name == 'duplicate_prop_across_chunks': c['props'][0]['id'] = c2['props'][0]['id']
            elif name == 'invalid_sprite_path': c['props'][0]['sprite'] = '../other.png'
            elif name == 'invalid_animation': c['props'][0]['animFrames'] = 0
            elif name == 'incompatible_animation_width': c['props'][0]['animFrames'] = 7
            elif name == 'invalid_prop_collider': c['props'][0]['collider']['rx'] = -1
            elif name == 'bad_tuft_species': c['tufts'][0]['species'] = 9
            elif name == 'bad_tuft_owner': c['tufts'][0]['x'] = 99999
            elif name == 'base_incomplete': b['colliders'].pop()
            elif name == 'base_geometry_changed': b['colliders'][0]['w'] += 1
            elif name == 'missing_base': base.unlink(); return
            elif name == 'malformed_manifest': expansion.write_text('{broken', encoding='utf-8'); return
            elif name == 'missing_chunk': chunk.unlink(); return
            elif name == 'missing_source_only': floor.unlink(); return
            elif name == 'missing_imported_floor': floor.unlink(); floor_ctex.unlink(); return
            elif name == 'wrong_imported_floor_size': floor_ctex.write_bytes(wrong_size_texture); return
            elif name == 'missing_imported_prop': sprite.unlink(); sprite_ctex.unlink(); return
            else: raise ValueError(name)
            save_json(expansion, e); save_json(base, b); save_json(chunk, c); save_json(chunk2, c2)

        baseline = subprocess.run([exe, '--headless', '--path', str(project), '--script',
                                   'res://tests/v161_manifest_guard.gd'], text=True,
                                  stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=90)
        if (baseline.returncode != 0 or '[V161 MANIFEST] expected_off=false failures=0' not in baseline.stdout
                or 'SCRIPT ERROR:' in baseline.stdout or 'Parse Error:' in baseline.stdout):
            print('FAIL valid baseline\n' + baseline.stdout[-12000:])
            return 1
        print('PASS valid baseline', flush=True)
        mutate('missing_source_only')
        imported_only = subprocess.run([exe, '--headless', '--path', str(project), '--script',
                                        'res://tests/v161_manifest_guard.gd'], text=True,
                                       stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=90)
        if (imported_only.returncode != 0 or '[V161 MANIFEST] expected_off=false failures=0' not in imported_only.stdout
                or 'SCRIPT ERROR:' in imported_only.stdout or 'Parse Error:' in imported_only.stdout):
            print('FAIL valid imported texture without source\n' + imported_only.stdout[-12000:])
            return 1
        print('PASS valid imported texture without source', flush=True)
        cases = ['wrong_manifest_version', 'duplicate_coordinate', 'missing_coordinate', 'fractional_coordinate', 'duplicate_removed_rim',
                 'missing_collider', 'duplicate_collider', 'altered_collider_position', 'altered_collider_kind',
                 'zero_collider_size', 'bad_chunk_coordinate', 'bad_chunk_origin', 'wrong_subregion', 'wrong_version', 'wrong_floor_identity',
                 'duplicate_prop_within_chunk', 'duplicate_prop_across_chunks', 'invalid_sprite_path', 'invalid_animation', 'incompatible_animation_width',
                 'invalid_prop_collider', 'bad_tuft_species', 'bad_tuft_owner',
                 'base_incomplete', 'base_geometry_changed', 'missing_base', 'malformed_manifest',
                 'missing_chunk', 'missing_imported_floor', 'wrong_imported_floor_size', 'missing_imported_prop']
        for name in cases:
            for p, content in originals.items():
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(content)
            mutate(name)
            proc = subprocess.run([exe, '--headless', '--path', str(project), '--script',
                                   'res://tests/v161_manifest_guard.gd', '--', '--v161-expect-expansion-off'],
                                  text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=90)
            output = proc.stdout
            passed = (proc.returncode == 0 and '[V161 MANIFEST] expected_off=true failures=0' in output
                      and 'SCRIPT ERROR:' not in output and 'Parse Error:' not in output)
            print(f"{'PASS' if passed else 'FAIL'} {name}", flush=True)
            if not passed:
                print(output[-12000:])
                return 1
        print(f'PASS {len(cases)} fail-closed injection cases; mutations confined to disposable copy')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
