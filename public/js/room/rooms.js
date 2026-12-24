// Room layouts and material sets.
import * as THREE from 'three';
import { Item, wallGeo, archTrim } from './kit.js';
import * as F from './furniture.js';
import * as T from './textures.js';
import { ROOMS, DEFAULTS, roomDefaults } from './options.js';

const PI = Math.PI, C = (hex) => new THREE.Color(hex);
const mixHex = (a, b, t) => '#' + C(a).lerp(C(b), t).getHexString();
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, side: THREE.DoubleSide, ...o });
const contrast = (hex) => { const h = {}; C(hex).getHSL(h); return h.l > 0.55 ? '#7a3b2b' : '#f3e2c0'; };

/* ---------- materials ---------- */
export function makeMaterials() {
  const m = {}, tinted = (t, o) => std({ map: t.map, normalMap: t.normalMap, ...o });
  m.wall = tinted(T.plaster(), { roughness: 0.93 }); m.accent = std({ roughness: 0.9 }); m.ceiling = tinted(T.plaster(), { color: C('#f7efe0'), roughness: 0.95 });
  m.trim = std({ color: C('#f6ecd9'), roughness: 0.7 }); m.floor = std({ roughness: 0.4 });
  for (const s of ['uphol', 'accentCloth']) m[s] = tinted(T.weave(), { roughness: 0.92 });
  m.curtain = tinted(T.weave(), { roughness: 0.95 }); m.linen = tinted(T.weave(), { color: C('#f7efdf'), roughness: 0.95 });
  m.print = std({ roughness: 0.92 }); m.print2 = std({ roughness: 0.92 }); m.rug = std({ roughness: 1 }); m.rugEdge = std({ roughness: 1 });
  m.wood = tinted(T.woodGrain(), { roughness: 0.48 }); m.joinery = std({ roughness: 0.55 }); m.metal = std({ metalness: 1, roughness: 0.28 });
  m.cane = std({ map: T.cane(), roughness: 0.7 }); m.caneShade = std({ map: T.cane(), roughness: 0.7, emissive: C('#7a4a1c'), emissiveIntensity: 0.25 });
  m.clay = std({ color: C('#a95a3c'), roughness: 0.85 }); m.glaze = std({ color: C('#2d6a68'), roughness: 0.2 }); m.sand = tinted(T.plaster(), { color: C('#c98b74'), roughness: 0.88 });
  m.leaf = std({ color: C('#4f7038'), roughness: 0.55 }); m.stem = std({ color: C('#6d7a3e') }); m.soil = std({ color: C('#3a281d') });
  m.water = std({ color: C('#35504c'), roughness: 0.05, metalness: 0.2 }); m.petal = std({ color: C('#e58a1f') }); m.petal2 = std({ color: C('#d8436a') });
  m.glow = std({ color: C('#ffe2ae'), emissive: C('#ffc26b'), emissiveIntensity: 3 }); m.shade = std({ color: C('#f5e3c0'), emissive: C('#ffb861'), emissiveIntensity: 0.5, roughness: 0.9 });
  m.mirror = std({ color: C('#e9e6df'), metalness: 1, roughness: 0.03 }); m.mat = std({ color: C('#f8f0e0') }); m.paper = std({ color: C('#fbf5e8') }); m.black = std({ color: C('#1d1a19'), roughness: 0.35 });
  m.stone = std({ map: T.floorTexture('makrana').map, roughness: 0.22 }); m.jar = new THREE.MeshStandardMaterial({ color: C('#ffffff'), transparent: true, opacity: 0.22, roughness: 0.05 });
  [['#d9a02b'], ['#a8321f'], ['#6b7a35']].forEach(([c], i) => { m['spice' + (i + 1)] = std({ color: C(c), roughness: 0.7 }); });
  ['#8c3b2a', '#23504f', '#d8b27a', '#33456e', '#efe2c8'].forEach((c, i) => { m['book' + i] = std({ color: C(c) }); });
  [['buta', '#f3e6cc', '#a3392a', '#d79a2b'], ['trellis', '#b8433a', '#f3dfc0', '#e8b75a'], ['dots', '#2d2b2c', '#ead9b8', '#d79a2b'], ['leheriya', '#f3e6cc', '#33456e', '#c4607a'], ['buta', '#1f5654', '#ecd9b0', '#d08f7c'], ['trellis', '#f0dfc0', '#8a5a34', '#a3392a']].forEach((a, i) => { m['art' + i] = std({ map: T.printTexture(...a, 0), roughness: 0.95 }); });
  m.garden = new THREE.MeshBasicMaterial({ map: T.garden(), side: THREE.DoubleSide, toneMapped: true }); m.garden.name = 'garden';
  for (const k in m) m[k].name = k;
  return m;
}

const setMap = (mat, map, normalMap = null) => { if (!!mat.map !== !!map || !!mat.normalMap !== !!normalMap) mat.needsUpdate = true; mat.map = map; mat.normalMap = normalMap; };
export const FLOOR_ROUGH = { makrana: 0.16, kota: 0.4, terracotta: 0.72, herringbone: 0.42, athangudi: 0.3, chequer: 0.16, udaipur: 0.2 };

// Applies a design state. `tween(mat, hex)` lets the studio animate colour changes.
export function applyState(m, s, tween = (mat, hex) => mat.color.set(hex)) {
  tween(m.wall, s.wall); tween(m.uphol, s.uphol); tween(m.wood, s.wood); tween(m.metal, s.metal); tween(m.curtain, s.curtain);
  tween(m.accentCloth, mixHex(s.accent, '#ffffff', 0.05)); tween(m.joinery, s.uphol); tween(m.rugEdge, mixHex(s.uphol, '#2a1810', 0.35));
  if (s.finish === 'paint') { const p = T.plaster(); setMap(m.accent, p.map, p.normalMap); tween(m.accent, s.accent); }
  else if (s.finish === 'fluted') { const p = T.fluted(); setMap(m.accent, p.map, p.normalMap); tween(m.accent, s.accent); }
  else { const fg = C(s.accent).getHSL({}).l > 0.55 ? mixHex(s.accent, '#7a3b2b', 0.55) : mixHex(s.accent, '#f6e3bd', 0.5); setMap(m.accent, T.printTexture(s.finish, s.accent, fg, s.metal === '#2d2a29' ? '#d79a2b' : s.metal, 1.15)); m.accent.color.set('#ffffff'); }
  const f = T.floorTexture(s.floor); setMap(m.floor, f.map, f.normalMap); m.floor.roughness = FLOOR_ROUGH[s.floor]; m.floor.color.set('#ffffff');
  setMap(m.print, T.printTexture('buta', '#f3e6cc', s.uphol, s.accent, 0.42)); setMap(m.print2, T.printTexture('leheriya', s.accent, contrast(s.accent), s.uphol, 0.5));
  if (s.rug !== 'none') setMap(m.rug, T.rugTexture(s.rug, s.uphol, mixHex(s.accent, '#3a1d18', 0.25), '#d9a441', '#efe0c4'));
}

/* ---------- shells ---------- */
const DIM = { living: [6.8, 6.4, 3.6], dining: [6.2, 6.2, 3.6], bedroom: [6.2, 6.2, 3.5], kitchen: [6.4, 5.8, 3.5], study: [5.8, 5.8, 3.6] };
function shell(id, openings) {
  const [w, d, h] = DIM[id], i = new Item('shell'), t = 0.3;
  i.add(new THREE.PlaneGeometry(w, d), 'floor', 0, 0, 0, { rx: -PI / 2, world: true }); i.box('ceiling', w + t * 2, 0.2, d + t * 2, 0, h + 0.1, 0);
  i.add(wallGeo(w, h, t, openings.back), 'accent', 0, 0, -d / 2, { world: true });
  i.add(wallGeo(d, h, t, openings.left), 'wall', -w / 2, 0, 0, { ry: PI / 2, world: true }); i.add(wallGeo(d, h, t, openings.right), 'wall', w / 2, 0, 0, { ry: -PI / 2, world: true });
  const put = (o, side) => { const [x, z, ry] = side === 'back' ? [o.x, -d / 2, 0] : side === 'left' ? [-w / 2, -o.x, PI / 2] : [w / 2, o.x, -PI / 2]; return [x, o.sill || 0, z, { ry }]; };
  for (const side of ['back', 'left', 'right']) for (const o of openings[side] || []) {
    const [x, y, z, r] = put(o, side); i.add(archTrim(o.w, o.h, 0.1, 0.035, o), 'trim', x, y, z, r);
    if (o.window) { const f = new Item('w'); f.box('wood', o.w, 0.045, 0.05, 0, o.h - o.w * 0.62, -0.18); f.box('wood', 0.045, o.h, 0.05, 0, o.h / 2, -0.18); for (const q of [-1, 1]) f.box('wood', 0.05, o.h - o.w * 0.5, 0.05, q * (o.w / 2 - 0.025), (o.h - o.w * 0.5) / 2, -0.18); for (const q of [-0.25, 0.25]) f.box('wood', 0.02, o.h - o.w * 0.62, 0.03, q * o.w, (o.h - o.w * 0.62) / 2, -0.18); f.box('wood', o.w, 0.03, 0.04, 0, (o.h - o.w * 0.62) * 0.5, -0.18); i.put(f, x, y, z, r.ry); }
    if (o.sill) i.box('trim', o.w + 0.3, 0.05, 0.1, x + (side === 'back' ? 0 : side === 'left' ? 0.03 : -0.03), y - 0.02, z + (side === 'back' ? 0.03 : 0), 0.01, { ry: r.ry });
  }
  const run = (len, y, hh, dp) => { i.box('trim', len, hh, dp, 0, y, -d / 2 + dp / 2, 0.006); };
  run(w, h - 0.06, 0.12, 0.09); run(w, h - 0.16, 0.05, 0.05);
  for (const s of [-1, 1]) { i.box('trim', 0.09, 0.12, d, s * (w / 2 - 0.045), h - 0.06, 0); i.box('trim', 0.05, 0.05, d, s * (w / 2 - 0.025), h - 0.16, 0); }
  // skirting, broken around full-height openings
  const skirt = (len, list, place) => { let cur = -len / 2; for (const o of [...(list || []).filter(o => !o.sill)].sort((a, b) => a.x - b.x).concat({ x: len / 2 + 5, w: 10 })) { const end = Math.min(len / 2, o.x - o.w / 2 - 0.1); if (end > cur + 0.02) place((cur + end) / 2, end - cur); cur = o.x + o.w / 2 + 0.1; } };
  skirt(w, openings.back, (x, l) => i.box('trim', l, 0.13, 0.025, x, 0.065, -d / 2 + 0.012)); skirt(d, openings.left, (x, l) => i.box('trim', 0.025, 0.13, l, -w / 2 + 0.012, 0.065, -x)); skirt(d, openings.right, (x, l) => i.box('trim', 0.025, 0.13, l, w / 2 - 0.012, 0.065, x));
  return i;
}
function outside(id) { const [w, d] = DIM[id], i = new Item('outside'), g = new THREE.PlaneGeometry(22, 10); i.add(g, 'garden', -w / 2 - 6, 2.6, 0, { ry: PI / 2, keepUV: true }); i.add(g, 'garden', 0, 2.6, -d / 2 - 6, { keepUV: true }); i.add(g, 'garden', w / 2 + 6, 2.6, 0, { ry: -PI / 2, keepUV: true }); return i; }

const win = (x, w = 1.35, h = 2.35, sill = 0.35) => ({ x, w, h, sill, window: true });
const door = (x, w = 1.4, h = 2.75) => ({ x, w, h });

/* ---------- layouts: each returns { fixed, piece, plants, art, lamps, rug } ---------- */
function curtains(i, wx, zs, h, sign = 1, ow = 1.35) { for (const [k, z] of zs.entries()) { i.put(F.rod(ow + 1.3), wx + sign * 0.13, h, z, PI / 2); for (const s of [-1, 1]) i.put(F.curtain(h - 0.03, 0.55, k * 2 + s + 3, s), wx + sign * 0.13, 0, z + s * (ow / 2 + 0.28), PI / 2); } }

const LAYOUT = {
  living(piece) {
    const o = { left: [win(-1.5), win(1.5)], back: [], right: [door(0.5, 1.7, 2.85)] }, g = parts();
    curtains(g.fixed, -3.4, [-1.5, 1.5], 3.05);
    if (piece === 'sofa') g.piece.put(F.sofa(2.5), 0.1, 0, -2.3); else if (piece === 'gaddi') g.piece.put(F.gaddi(2.9), 0.1, 0, -2.35); else g.piece.put(F.jhoola(2.1, 3.6), 0.1, 0, -1.9);
    g.fixed.put(F.armchair(), -1.85, 0, -0.15, 1.15).put(F.armchair(), 2.1, 0, -0.35, -1.05).put(F.roundTable(0.55, 0.38), 0.1, 0, -0.55).put(F.urli(0.24), 0.1, 0.38, -0.55).put(F.roundTable(0.24, 0.52), 1.85, 0, -2.4).put(F.stool(), 0.95, 0, 0.75);
    g.rug.put(F.rug(4.3, 2.9), 0.1, 0, -0.65);
    g.plants.put(F.plant('palm', 2.2, 3), -2.75, 0, -2.6).put(F.plant('fiddle', 1.7, 5, 'glaze'), 2.8, 0, -2.6).put(F.vase(2, 0.8, 'clay'), -2.3, 0, -2.2);
    g.art.put(F.frames(4, 2, 0.62, 0.62, 0.09), 0.1, 2.12, -3.2);
    g.lamps.put(F.tableLamp(), 1.85, 0.52, -2.4).put(F.pendant(2.35, 'lantern'), -1.6, 0, -1.7).put(F.pendant(2.05, 'lantern'), 1.75, 0, -1.6); return { o, g };
  },
  dining(piece) {
    const o = { left: [win(-1.4), win(1.4)], back: [{ x: 0, w: 1.9, h: 2.9 }], right: [] }, g = parts();
    curtains(g.fixed, -3.1, [-1.4, 1.4], 3.05); const z = -0.45;
    if (piece === 'long') { g.piece.put(F.longTable(2.6, 1.05), 0, 0, z); for (const x of [-0.8, 0, 0.8]) g.piece.put(F.diningChair(), x, 0, z - 0.78).put(F.diningChair(), x, 0, z + 0.78, PI).put(F.thali(), x, 0.76, z - 0.3).put(F.thali(), x, 0.76, z + 0.3); g.piece.put(F.urli(0.2), 0.4, 0.76, z).put(F.vase(0, 0.6, 'glaze'), -0.4, 0.76, z); }
    else if (piece === 'round') { g.piece.put(F.roundTable(0.85, 0.76, 'stone'), 0, 0, z); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + 0.3; g.piece.put(F.diningChair(), Math.sin(a) * 1.05, 0, z + Math.cos(a) * 1.05, a + PI).put(F.thali(), Math.sin(a) * 0.56, 0.76, z + Math.cos(a) * 0.56); } g.piece.put(F.urli(0.2), 0, 0.76, z); }
    else { g.piece.put(F.roundTable(0.8, 0.34), 0, 0, z).put(F.urli(0.2), 0, 0.34, z); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; g.piece.box(k % 2 ? 'uphol' : 'print', 0.62, 0.13, 0.62, Math.sin(a) * 1.25, 0.08, z + Math.cos(a) * 1.25, 0.055, { ry: a }).put(F.thali(), Math.sin(a) * 0.53, 0.34, z + Math.cos(a) * 0.53); } }
    g.fixed.put(F.sideboard(2.0), 2.85, 0, -0.4, -PI / 2).put(F.vase(0, 0.8, 'clay'), 2.82, 0.82, 0.3).put(F.vase(2, 0.7, 'metal'), 2.82, 0.82, 0.05).put(F.jaali(0.95, 2.9), -2.0, 0, -3.02).put(F.jaali(0.95, 2.9), 2.0, 0, -3.02);
    g.rug.put(F.rug(3.9, 2.8), 0, 0, z); g.plants.put(F.plant('banana', 2.2, 4), -2.55, 0, -2.45).put(F.plant('palm', 1.9, 8, 'metal'), 2.5, 0, -2.4);
    g.art.put(F.mirror(0.8, 1.35), 3.08, 1.25, -0.4, -PI / 2); g.lamps.put(F.pendant(1.75, 'dome'), -0.75, 0, z).put(F.pendant(1.75, 'dome'), 0, 0, z).put(F.pendant(1.75, 'dome'), 0.75, 0, z).put(F.tableLamp(), 2.82, 0.82, -1.1); return { o, g };
  },
  bedroom(piece) {
    const o = { left: [win(-0.9, 1.5, 2.4), win(1.5, 1.5, 2.4)], back: [], right: [door(1.0, 1.4, 2.7)] }, g = parts();
    curtains(g.fixed, -3.1, [0.9, -1.5], 3.0, 1, 1.5);
    const z = -1.98; g.piece.put(F.bed(piece), 0.15, 0, z + 0.05);
    const nx = piece === 'platform' ? 1.98 : 1.38; for (const s of [-1, 1]) { g.fixed.put(F.nightstand(), 0.15 + s * nx, 0, -2.83); g.lamps.put(F.tableLamp(), 0.15 + s * nx, 0.53, -2.83); }
    g.fixed.put(F.bench(1.4), 0.15, 0, -0.5).put(F.armchair(), -2.1, 0, -0.25, 0.95).put(F.roundTable(0.24, 0.5), -2.45, 0, 0.55).put(F.vase(1, 0.5, 'glaze'), -2.45, 0.5, 0.55);
    g.rug.put(F.rug(3.7, 2.5), 0.15, 0, -0.75); g.plants.put(F.plant('palm', 2.1, 6), -2.6, 0, -2.5).put(F.plant('banana', 1.8, 9, 'metal'), 2.6, 0, -2.4);
    g.art.put(F.frames(2, 1, 0.55, 0.75, 1.75, 1), 0.15, 2.0, -3.1); g.lamps.put(F.pendant(2.5, 'cane', 3.5), 2.0, 0, -0.6); return { o, g };
  },
  kitchen(piece) {
    const o = { left: [win(-0.6, 1.5, 1.75, 1.05), win(1.5, 1.5, 1.75, 1.05)], back: [], right: [door(0.9, 1.4, 2.7)] }, g = parts(), z = -2.58;
    g.fixed.put(F.counterRun(5.4), 0.4, 0, z).put(F.counterRun(3.0), -2.88, 0, -0.77, PI / 2).box('stone', 6.4, 0.62, 0.02, 0, 1.24, -2.885).put(F.hob(), 0.4, 0, z).put(F.hood(1.05, 1.85), 0.4, 1.65, -2.9);
    for (const [x, y, s] of [[-1.35, 1.95, 1], [-1.35, 2.4, 2], [2.1, 1.95, 3], [2.1, 2.4, 6]]) g.fixed.put(F.shelf(1.6, s), x, y, -2.76); g.fixed.put(F.tap(), -3.03, 0.94, -0.6, PI / 2).put(F.vase(0, 0.62, 'clay'), 1.5, 0.94, -2.6).put(F.vase(1, 0.55, 'metal'), -0.9, 0.94, -2.6);
    if (piece === 'island') { g.piece.put(F.island(2.4), 0.45, 0, -0.45).put(F.fruitBowl(), 0.95, 0.945, -0.45).put(F.vase(2, 0.62, 'glaze'), 0.05, 0.945, -0.5); for (const x of [-0.35, 0.45, 1.25]) g.piece.put(F.stool(0.66), x, 0, 0.32); }
    else { g.piece.put(F.longTable(2.3, 0.95), 0.45, 0, -0.35).put(F.fruitBowl(), 0.7, 0.76, -0.35).put(F.vase(2, 0.55, 'glaze'), 0.1, 0.76, -0.4); for (const x of [-0.25, 1.15]) g.piece.put(F.diningChair(), x, 0, 0.35, PI).put(F.diningChair(), x, 0, -1.05); }
    g.rug.put(F.rug(3.2, 2.0), 0.45, 0, -0.35); g.plants.put(F.plant('fiddle', 1.7, 7, 'metal'), 2.75, 0, -1.7).put(F.plant('palm', 1.05, 12), -2.85, 0.94, -1.95);
    g.art.put(F.frames(1, 2, 0.5, 0.5, 0.12, 3), 3.19, 1.9, -0.75, -PI / 2); for (const x of [-0.3, 0.45, 1.2]) g.lamps.put(F.pendant(1.95, 'dome', 3.5), x, 0, -0.4); return { o, g };
  },
  study(piece) {
    const o = { left: [win(-1.3), win(1.3)], back: [{ x: 0, w: 1.5, h: 2.5, sill: 0.45, window: true }], right: [] }, g = parts();
    curtains(g.fixed, -2.9, [-1.3, 1.3], 3.05); g.fixed.put(F.bookshelf(2.7, 2.75), 2.72, 0, -1.2, -PI / 2).box('wood', 1.5, 0.42, 0.42, 0, 0.21, -2.68, 0.015).box('uphol', 1.5, 0.11, 0.44, 0, 0.47, -2.67, 0.045);
    if (piece === 'desk') { g.piece.put(F.desk(1.8), 0.1, 0, -0.6).put(F.diningChair(), 0.1, 0, -1.3).put(F.armchair(), 0.75, 0, 0.75, PI + 0.35).put(F.vase(2, 0.5, 'metal'), 0.75, 0.77, -0.75); g.lamps.put(F.tableLamp(), -0.6, 0.77, -0.65); }
    else { g.piece.put(F.armchair(), -0.85, 0, -0.55, 0.85).put(F.armchair(), 1.05, 0, -0.65, -0.8).put(F.roundTable(0.42, 0.42), 0.1, 0, -0.35).put(F.urli(0.18), 0.1, 0.42, -0.35).put(F.stool(), 0.1, 0, 0.55); }
    g.rug.put(F.rug(3.6, 2.5), 0.05, 0, -0.45); g.plants.put(F.plant('banana', 2.0, 14), -2.3, 0, -2.3).put(F.plant('fiddle', 1.5, 17, 'glaze'), 1.9, 0, -2.45).put(F.vase(0, 0.85, 'clay'), -2.4, 0, 0.0);
    g.art.put(F.frames(1, 3, 0.55, 0.55, 0.09), -1.65, 1.95, -2.9).put(F.frames(1, 3, 0.55, 0.55, 0.09, 1), 1.65, 1.95, -2.9); g.lamps.put(F.floorLamp(1.6), -1.75, 0, -1.6).put(F.pendant(2.4, 'cane'), 0.1, 0, -0.5); return { o, g };
  },
};
function parts() { return Object.fromEntries(['fixed', 'piece', 'plants', 'art', 'lamps', 'rug'].map(k => [k, new Item(k)])); }

export function stateFor(id, over = {}) { return { ...DEFAULTS, ...roomDefaults[id], ...over }; }

export function buildRoom(id, state, mats, { front = false } = {}) {
  const def = ROOMS.find(r => r.id === id), { o, g } = LAYOUT[id](def.pieces[state.piece]?.id || def.pieces[0].id);
  const root = new THREE.Group(); root.name = id; root.add(shell(id, o).build(mats), outside(id).build(mats));
  if (front) { const [w, d, h] = DIM[id]; root.add(new Item('frontwall').add(wallGeo(w, h, 0.3), 'wall', 0, 0, d / 2, { ry: PI, world: true }).build(mats)); }
  const groups = {}, lights = g.lamps.lights; for (const k in g) if (g[k].slots.size) root.add(groups[k] = g[k].build(mats));
  root.userData = { dim: DIM[id], lights, groups }; toggle(root, state); return root;
}
export function toggle(root, s) { const g = root.userData.groups; if (g.plants) g.plants.visible = s.plants; if (g.art) g.art.visible = s.art; if (g.lamps) g.lamps.visible = s.lamps; if (g.rug) g.rug.visible = s.rug !== 'none'; }

export const VIEWS = {
  living: { pos: [1.7, 1.5, 3.6], at: [-0.15, 1.2, -1.6], fov: 52 }, dining: { pos: [1.5, 1.6, 3.4], at: [-0.1, 1.15, -1.4], fov: 52 }, bedroom: { pos: [1.7, 1.5, 3.3], at: [-0.1, 1.15, -1.7], fov: 53 },
  kitchen: { pos: [1.5, 1.6, 3.2], at: [-0.05, 1.2, -1.5], fov: 54 }, study: { pos: [-1.2, 1.5, 3.1], at: [0.25, 1.25, -1.5], fov: 54 },
};

/* ---------- verandah: the home page walkthrough ---------- */
export function buildVerandah(mats) {
  const i = new Item('verandah'), W = 5.4, H = 4.2;
  i.add(new THREE.PlaneGeometry(W + 6, 40), 'floor', -1.2, 0, -8, { rx: -PI / 2, world: true });
  // open colonnade on the left
  for (let k = 0; k < 6; k++) { const z = 6.6 - k * 2.6; i.put(F.column(2.55), -W / 2, 0, z); }
  for (let k = 0; k < 5; k++) i.add(wallGeo(2.6, 1.65, 0.36, [{ x: 0, w: 2.08, h: 1.12, spring: 0.06, cusps: 5 }]), 'sand', -W / 2 + 0.18, 2.55, 5.3 - k * 2.6, { ry: PI / 2, world: true });
  // cross arches
  for (const z of [3.4, -1.8, -7.0]) { i.add(wallGeo(W, H, 0.42, [{ x: 0, w: 3.5, h: 3.45, spring: 1.75, cusps: 5 }]), 'sand', 0, 0, z, { world: true }); i.add(archTrim(3.5, 3.45, 0.12, 0.05, { spring: 1.75, cusps: 5 }), 'sand', 0, 0, z); for (const x of [-1, 1]) i.put(F.column(1.95, 0.8), x * 1.9, 0, z + 0.22); }
  // gallery wall on the right
  i.add(wallGeo(17, H, 0.3, []), 'accent', W / 2, 0, -0.5, { ry: -PI / 2, world: true }); i.box('ceiling', W + 0.6, 0.2, 17.4, 0, H + 0.1, -0.5); for (let k = 0; k < 12; k++) i.box('wood', W, 0.16, 0.12, 0, H - 0.08, 7.2 - k * 1.35);
  for (const z of [5.4, 0.9, -4.3]) i.put(F.frames(4, 3, 0.68, 0.68, 0.09, z > 0 ? 1 : 2), W / 2, 2.15, z, -PI / 2);
  i.put(F.sofa(2.2), 2.05, 0, 5.2, -PI / 2).put(F.sideboard(2.0), 2.42, 0, 0.8, -PI / 2).put(F.vase(0, 0.85, 'clay'), 2.4, 0.82, 1.4).put(F.vase(2, 0.85, 'metal'), 2.4, 0.82, 1.05).put(F.tableLamp(), 2.4, 0.82, 0.1).put(F.gaddi(2.2), 1.95, 0, -4.3, -PI / 2);
  i.put(F.plant('banana', 2.3, 2), 2.0, 0, 2.7).put(F.plant('palm', 2.3, 5), -2.05, 0, 2.6).put(F.plant('palm', 1.9, 11, 'metal'), 2.15, 0, -1.2).put(F.plant('fiddle', 1.8, 9, 'glaze'), -2.0, 0, -2.5).put(F.plant('banana', 2.0, 21), -1.9, 0, -6.2).put(F.vase(1, 1.5, 'glaze'), -1.9, 0, 4.4).put(F.urli(0.4), -1.5, 0, 0.6);
  for (const z of [5.2, 0.8, -4.4]) i.put(F.pendant(2.75, 'lantern', H), 0, 0, z); i.put(F.rug(2.2, 1.4), 0.8, 0, 5.2, PI / 2).put(F.rug(2.6, 1.7), 0.8, 0, -4.3, PI / 2);
  // end room: jhoola before an arched garden window
  i.add(wallGeo(9, H, 0.3, [{ x: 0, w: 2.3, h: 3.3 }, { x: -2.7, w: 1.2, h: 2.6 }, { x: 2.7, w: 1.2, h: 2.6 }]), 'wall', 0, 0, -13, { world: true }); for (const [x, w, h] of [[0, 2.3, 3.3], [-2.7, 1.2, 2.6], [2.7, 1.2, 2.6]]) i.add(archTrim(w, h, 0.1, 0.05), 'trim', x, 0, -13);
  i.box('wall', 0.3, H, 6, -4.4, H / 2, -10).box('wall', 0.3, H, 4.2, 4.4, H / 2, -11).box('ceiling', 9, 0.2, 6, 0, H + 0.1, -10.1); i.put(F.jhoola(2.3, H), 0, 0, -11.3).put(F.rug(3.8, 2.6), 0, 0, -10.7).put(F.plant('palm', 2.4, 31), -1.9, 0, -12.2).put(F.plant('palm', 2.3, 37, 'metal'), 1.9, 0, -12.2).put(F.roundTable(0.42, 0.4), -1.5, 0, -10.2).put(F.urli(0.2), -1.5, 0.4, -10.2).put(F.armchair(), 2.0, 0, -10.3, -1.0);
  i.box('sand', 0.5, 0.35, 16, -7.5, 0.17, 0); const r = T.rng(4); for (let k = 0; k < 14; k++) i.put(F.plant(['banana', 'fiddle', 'palm'][k % 3], 1.6 + r() * 1.3, 40 + k), -5 - r() * 3, 0, 7 - k * 1.25);
  const g = new THREE.PlaneGeometry(40, 13); i.add(g, 'garden', -11, 4, -2, { ry: PI / 2, keepUV: true }).add(g, 'garden', 0, 4, -21, { keepUV: true });
  const root = i.build(mats); root.userData.lights = i.lights; return root;
}
