// Static asset-boundary inventory. This does not replace live visual review.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadPngRgba} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const chunks = path.join(root,'game/assets/world/great_living_forest/chunks');
const file = path.join(root,'docs/v161_living_spine/recovery/asset_boundary_inventory.csv');
const q = (value: unknown) => `"${String(value).replaceAll('"','""')}"`;
const rows: unknown[][] = [['kind','id_or_node','owner','asset','position_x','position_y','layer','scale','frame_width','height','frames','opaque_frame_edges','origin_chunk_differs','notes']];
const cache = new Map<string, ReturnType<typeof loadPngRgba>>();
function bounds(asset: string, frames: number) {
  let bmp = cache.get(asset);
  if (!bmp) { bmp = loadPngRgba(path.join(root,'game',asset)); cache.set(asset,bmp); }
  const fw = Math.floor(bmp.w / frames); const edgeCounts: string[] = [];
  for(let f=0; f<frames; f++) {
    const edges = [0,0,0,0];
    for(let y=0; y<bmp.h; y++) for(let x=0; x<fw; x++) {
      if (bmp.rgba[(y*bmp.w + f*fw + x)*4+3] === 0) continue;
      if(x===0) edges[0]++; if(x===fw-1) edges[1]++; if(y===0) edges[2]++; if(y===bmp.h-1) edges[3]++;
    }
    edgeCounts.push(edges.join('/'));
  }
  return {w:fw,h:bmp.h,edges:edgeCounts.join(';')};
}
for(const fileName of fs.readdirSync(chunks).filter(n => n.endsWith('.json')).sort()) {
  const chunk = JSON.parse(fs.readFileSync(path.join(chunks,fileName),'utf8'));
  for(const prop of chunk.props) {
    const asset = `assets/world/${prop.source === 'v80' ? 'living_forest' : 'great_living_forest'}/sprites/${prop.sprite}`;
    const frames = Math.max(1,prop.animFrames ?? 1), b = bounds(asset, frames);
    const mismatch = Math.floor(prop.x/512) !== chunk.cx || Math.floor(prop.y/512) !== chunk.cy;
    rows.push(['GLF',prop.id,`${chunk.cx},${chunk.cy}`,asset,prop.x,prop.y,prop.layer,prop.scale ?? 1,b.w,b.h,frames,b.edges,mismatch, prop.id.endsWith('_crown') ? 'Paired crown ownership should match trunk' : '']);
  }
}
const scenePath = path.join(root,'game/world/living_forest/verdant_living_forest.tscn');
const scene = fs.readFileSync(scenePath,'utf8');
const paths = new Map<string,string>();
for(const m of scene.matchAll(/\[ext_resource type="Texture2D" path="res:\/\/([^"]+)" id="([^"]+)"\]/g)) paths.set(m[2],m[1]);
for(const block of scene.split(/(?=\[node )/g)) {
  const header = /^\[node name="([^"]+)" type="Sprite2D" parent="([^"]+)"\]/.exec(block);
  const tex = /texture = ExtResource\("([^"]+)"\)/.exec(block);
  if(!header || !tex || !paths.has(tex[1])) continue;
  const asset = paths.get(tex[1])!;
  if(asset.includes('v80_living_floor_') || asset.includes('sunbeams_')) continue;
  const frames = Number(/hframes = (\d+)/.exec(block)?.[1] ?? '1');
  const b = bounds(asset,frames);
  const pos = /position = Vector2\(([^,]+), ([^)]+)\)/.exec(block);
  rows.push(['S01_scene',`${header[2]}/${header[1]}`,'scene',asset,pos?.[1] ?? 0,pos?.[2] ?? 0,header[2],/scale = Vector2\(([^)]+)\)/.exec(block)?.[1] ?? '1,1',b.w,b.h,frames,b.edges,false,'Position is local to parent; scene runtime visibility not checked']);
}
fs.writeFileSync(file, rows.map(r => r.map(q).join(',')).join('\n')+'\n');
console.log(`Wrote ${rows.length-1} placements to ${file}`);
