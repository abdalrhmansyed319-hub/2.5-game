// V16.1.1 northward additions. Separate from the protected V16.1 sprite builder.
// Coordinates are explicit world-space placements, not scatter-generated props.
import { type ChunkCoord, type V161PropPlacement, type PathRibbon, type RiverSample } from './v161WorldDef';
export type { ChunkCoord, V161PropPlacement } from './v161WorldDef';
export const V161_CHUNK_PX = 512;
export const V161_ORIGIN_X = -512;
export const V161_ORIGIN_Y = -2560;
export const V161_CANVAS_W = 2560;
export const V161_CANVAS_H = 1024;
export const V161_ACTIVE_CHUNKS: ChunkCoord[] = [-5, -4].flatMap(cy =>
  [-1, 0, 1, 2, 3].map(cx => ({ cx, cy, subregion: cx <= 0 ? 'S04_REED_CHIME_GORGE' : 'S02_CHIME_MEADOWS' })));

// Upriver continuation meets the old painter at y=-1536; width narrows into
// the upper cascades and opens around the second ford.
export function sampleReedChimeRiver(y: number): RiverSample {
  const t = Math.max(0, Math.min(1, (-1536 - y) / 1024));
  const centerX = 118 + Math.sin(0.5) * 16 + Math.sin(t * Math.PI * 2) * 72 - 42 * t;
  const oldWidth = 50 + Math.sin(-1536 * 0.017) * 5;
  const halfWidth = oldWidth + 14 * Math.sin(Math.PI * t) + 6 * Math.sin(t * Math.PI * 3);
  return { centerX, halfWidth, poolFactor: 0, isBraided: false };
}

export const V161_ORGANIC_PATHS: PathRibbon[] = [
  { id: 'north_meadow_rise', kind: 'meadow_earth', width: 65, points: [[1080,-1470],[1030,-1590],[950,-1700],[1030,-1810],[1190,-1890],[1330,-2010],[1260,-2160],[1090,-2280],[930,-2400]] },
  { id: 'rise_eastern_loop', kind: 'meadow_earth', width: 50, points: [[1190,-1890],[1430,-1850],[1590,-1930],[1690,-2070],[1580,-2230],[1390,-2290],[1260,-2160]] },
  { id: 'gorge_east_bank', kind: 'mossy_gorge_trail', width: 52, points: [[320,-1430],[300,-1550],[340,-1690],[390,-1810],[370,-1940],[330,-2060],[300,-2210],[330,-2350]] },
  { id: 'gorge_west_bank', kind: 'mossy_gorge_trail', width: 48, points: [[-280,-1430],[-290,-1570],[-260,-1720],[-240,-1850],[-300,-2010],[-250,-2160],[-190,-2320]] },
  { id: 'upper_ford_crossing', kind: 'mossy_gorge_trail', width: 48, points: [[-240,-1850],[-120,-1840],[0,-1840],[150,-1840],[270,-1830],[390,-1810]] },
  { id: 'upper_east_link', kind: 'meadow_earth', width: 50, points: [[390,-1810],[540,-1830],[700,-1790],[830,-1740],[950,-1700]] },
  { id: 'hidden_west_loop', kind: 'mossy_gorge_trail', width: 38, points: [[-300,-2010],[-390,-2080],[-380,-2220],[-300,-2320],[-190,-2320]] },
];

// Curated landmarks, banks and tree groups. Coordinates intentionally leave the
// authored route corridors open; runtime collision verification remains required.
export function buildRecoveryProps(): V161PropPlacement[] {
  const props: V161PropPlacement[] = [];
  const tree = (id: string, x: number, y: number, sprite: string, scale = 1, flipH = false) => props.push({
    id, sprite, source: 'v161', x, y, layer: 'ysort', scale, flipH,
    collider: { ox: 0, oy: -20, rx: 38 * scale, ry: 19 * scale },
    shadow: { ox: 7, oy: -4, rx: 78 * scale, ry: 34 * scale, strength: 0.36 },
  });
  const prop = (id: string, x: number, y: number, sprite: string, layer: V161PropPlacement['layer'] = 'ysort', scale = 1, flipH = false) => props.push({
    id, sprite, source: 'v161', x, y, layer, scale, flipH,
  });
  const sentinel = 'glf_fluted_reedwood_sentinel_184x280.png';
  const leaning = 'glf_fluted_reedwood_leaning_216x264.png';
  const ancient = 'glf_ancient_meadow_canopy_240x290.png';
  const bulb = 'glf_sundrop_bulb_cluster_40x40_4x1.png';
  const sedge = 'glf_mist_berry_sedge_44x40.png';
  const fern = 'glf_spray_fern_cluster_52x44.png';
  // Sunward rise: a wide gateway, then an asymmetrical grove around the loop.
  [
    ['rise_gate_w',720,-1585,sentinel,1.05,false],['rise_gate_e',1280,-1570,leaning,1.02,true],
    ['rise_crown_a',710,-1860,ancient,1.05,false],['rise_crown_b',790,-2140,sentinel,1.05,true],
    ['rise_crown_c',1080,-2050,leaning,0.92,false],['rise_crown_d',1460,-1740,ancient,0.94,true],
    ['rise_east_a',1770,-1800,sentinel,1.02,false],['rise_east_b',1800,-2180,ancient,1.02,true],
    ['rise_east_c',1510,-2450,leaning,1.08,false],['rise_north_a',1130,-2460,sentinel,0.98,false],
    ['rise_north_b',660,-2440,ancient,0.94,true],['rise_west_a',530,-2070,leaning,0.91,false],
    ['rise_loop_a',1410,-2140,sentinel,0.82,true],['rise_loop_b',1670,-2360,leaning,0.94,true],
    ['rise_south_edge_a',580,-1600,leaning,0.86,true],['rise_south_edge_b',1510,-1570,sentinel,0.88,false],
    ['rise_outer_east_a',1770,-1640,leaning,0.92,true],['rise_outer_east_b',1800,-1980,leaning,0.90,false],
    ['rise_outer_east_c',1790,-2400,sentinel,0.85,false],['rise_outer_north',1350,-2480,ancient,0.85,true],
    ['rise_lower_a',760,-1970,leaning,0.84,false],['rise_lower_b',1110,-1730,sentinel,0.79,true],
    ['rise_lower_c',1300,-1710,sentinel,0.86,false],['rise_glade_w',570,-1810,sentinel,0.85,true],
    ['rise_glade_n',800,-2320,leaning,0.85,true],['rise_glade_n2',1000,-2490,leaning,0.86,false],
    ['rise_loop_c',1540,-1910,sentinel,0.79,false],['rise_loop_d',1700,-2130,sentinel,0.81,true],
  ].forEach(([id,x,y,sp,scale,flip]) => tree(id as string,x as number,y as number,sp as string,scale as number,flip as boolean));
  // Gorge: framed banks, tree roots and sheltered west-side alcove.
  [
    ['gorge_gate_w',-350,-1570,leaning,0.96,false],['gorge_gate_e',470,-1570,sentinel,1.0,true],
    ['gorge_west_a',-370,-1750,sentinel,0.88,true],['gorge_west_b',-410,-1940,ancient,0.96,false],
    ['gorge_west_c',-390,-2370,leaning,1.0,true],['gorge_east_a',470,-1940,leaning,0.94,false],
    ['gorge_east_b',530,-2230,ancient,0.91,true],['gorge_east_c',410,-2470,sentinel,1.01,false],
    ['gorge_west_d',-420,-1630,leaning,0.88,false],['gorge_west_e',-405,-1840,leaning,0.84,true],
    ['gorge_west_f',-370,-2200,sentinel,0.86,false],['gorge_east_d',430,-1710,leaning,0.85,true],
    ['gorge_east_e',480,-2060,sentinel,0.85,false],['gorge_east_f',430,-2360,leaning,0.84,true],
  ].forEach(([id,x,y,sp,scale,flip]) => tree(id as string,x as number,y as number,sp as string,scale as number,flip as boolean));
  const boulders: Array<[number, number, string]> = [
    [-340,-1690,'mossy_boulder_cluster.png'],[-365,-2000,'mossy_boulder_small_flip.png'],
    [-340,-2280,'mossy_boulder_cluster_flip.png'],[-155,-2440,'mossy_boulder_small.png'],
    [220,-2120,'mossy_boulder_cluster.png'],[240,-2320,'mossy_boulder_cluster_flip.png'],
    [425,-1840,'mossy_boulder_small.png'],[570,-2170,'mossy_boulder_cluster.png'],
    [730,-1760,'mossy_boulder_small_flip.png'],[1630,-1800,'mossy_boulder_cluster.png'],
    [1715,-2440,'mossy_boulder_small.png'],[1170,-2370,'mossy_boulder_small_flip.png'],
  ];
  boulders.forEach(([x,y,sprite],i) => props.push({ id: `north_boulder_${i}`, sprite, source: 'v80', x, y, layer: 'ysort', collider: {ox:0,oy:-8,rx:18,ry:10} }));
  // Paired rock/river features form one recognizable cascade and a ford.
  prop('upper_cascade_curtain',35,-2240,'glf_gorge_waterfall_curtain_240x192_4x1.png','water_anim');
  props[props.length-1].animFrames = 4; props[props.length-1].animFps = 4;
  prop('upper_cascade_foam',35,-2148,'glf_waterfall_plunge_foam_168x64_4x1.png','water_anim');
  props[props.length-1].animFrames = 4; props[props.length-1].animFps = 4;
  prop('upper_ford_w',140,-1840,'glf_river_stepping_stones_64x44.png','ground_overlay');
  prop('upper_ford_e',205,-1840,'glf_river_stepping_stones_64x44.png','ground_overlay');
  prop('rise_landmark_basin',1500,-2010,'glf_resonance_basin_128x96_4x1.png','ysort');
  props[props.length-1].animFrames = 4; props[props.length-1].animFps = 3;
  prop('rise_landmark_stone_n',1500,-2110,'glf_meadow_standing_stone_64x88.png');
  prop('rise_landmark_stone_e',1585,-2020,'glf_meadow_standing_stone_64x88.png');
  prop('rise_landmark_stone_w',1415,-2030,'glf_meadow_standing_stone_64x88.png');
  const flowers: Array<[number,number,string]> = [[820,-1640,bulb],[1160,-1665,bulb],[1330,-1780,bulb],[1510,-1800,bulb],[1750,-1930,bulb],[1710,-2290,bulb],[1420,-2380,bulb],[1040,-2360,bulb],[880,-2240,bulb],[650,-1960,bulb],[560,-1700,bulb],[580,-2350,bulb],[-350,-1660,fern],[-330,-1820,sedge],[-340,-2130,fern],[-170,-2190,sedge],[230,-1570,fern],[250,-1720,sedge],[260,-1990,fern],[230,-2240,sedge],[240,-2440,fern],[440,-2140,sedge]];
  flowers.forEach(([x,y,sp],i) => prop(`north_understory_${i}`,x,y,sp,'ysort',1,i%2===1));
  return props;
}
