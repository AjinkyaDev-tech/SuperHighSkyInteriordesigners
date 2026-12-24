// Geometry kit: parts are placed in metres, get metre-scaled UVs, and are merged per material slot.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './textures.js';

const V = THREE.Vector3;
const GRAIN = new Set(['wood']);

function metreUV(geo, grain) {
  geo.computeBoundingBox();
  const s = geo.boundingBox.getSize(new V()), p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  const long = s.x >= s.y && s.x >= s.z ? 0 : s.y >= s.z ? 1 : 2;
  const a = new V(), b = new V(), c = new V(), fn = new V();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    fn.copy(b).sub(a).cross(c.clone().sub(a));
    const ax = Math.abs(fn.x), ay = Math.abs(fn.y), az = Math.abs(fn.z);
    let U = 0, W = 1; if (ax > ay && ax > az) U = 2; else if (ay >= az) W = 2;
    if (grain && W === long) [U, W] = [W, U];
    [a, b, c].forEach((v, k) => { uv[(i + k) * 2] = v.getComponent(U); uv[(i + k) * 2 + 1] = v.getComponent(W); });
  }
  void n; geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export class Item {
  constructor(name) { this.name = name; this.slots = new Map(); this.lights = []; }
  add(geo, slot, x = 0, y = 0, z = 0, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {}; g.clearGroups();
    if (!o.keepUV) metreUV(g, GRAIN.has(slot));
    const m = new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'YXZ')), new V(...(o.s || [1, 1, 1])));
    g.applyMatrix4(m);
    if (m.determinant() < 0) for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let c = 0; c < a.itemSize; c++) { const k = a.getComponent(i, c); a.setComponent(i, c, a.getComponent(i + 1, c)); a.setComponent(i + 1, c, k); } // mirrored: restore winding
    if (o.world) metreUV(g, false);
    if (!this.slots.has(slot)) this.slots.set(slot, []);
    this.slots.get(slot).push(g); return this;
  }
  box(slot, w, h, d, x, y, z, r = 0, o) { return this.add(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), slot, x, y, z, o); }
  cyl(slot, r1, r2, h, x, y, z, seg = 24, o) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), slot, x, y, z, o); }
  lathe(slot, pts, x, y, z, seg = 40, o) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), slot, x, y, z, o); }
  sphere(slot, r, x, y, z, o) { return this.add(new THREE.SphereGeometry(r, 24, 16), slot, x, y, z, o); }
  bar(slot, r, a, b) { const A = new V(...a), B = new V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize())); A.add(B).multiplyScalar(0.5); return this.add(g, slot, A.x, A.y, A.z); }
  light(x, y, z, power = 1) { this.lights.push([x, y, z, power]); return this; }
  // place another item inside this one
  put(item, x = 0, y = 0, z = 0, ry = 0, s = 1) {
    const m = new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V(s, s, s));
    for (const [slot, list] of item.slots) { if (!this.slots.has(slot)) this.slots.set(slot, []); for (const g of list) this.slots.get(slot).push(g.clone().applyMatrix4(m)); }
    for (const [a, b, c, p] of item.lights) { const v = new V(a, b, c).applyMatrix4(m); this.lights.push([v.x, v.y, v.z, p]); }
    return this;
  }
  build(mats) {
    const group = new THREE.Group(); group.name = this.name;
    for (const [slot, list] of this.slots) {
      if (!mats[slot]) throw new Error('No material for slot ' + slot);
      const mesh = new THREE.Mesh(mergeGeometries(list), mats[slot]); mesh.name = `${this.name}_${slot}`; mesh.userData.slot = slot;
      const solid = !['glow', 'garden'].includes(slot); mesh.castShadow = solid; mesh.receiveShadow = solid; group.add(mesh);
    }
    return group;
  }
}

/* ---------- shapes ---------- */
// Cusped (multifoil) Mughal arch, anticlockwise from bottom right.
export function archPoints(w, h, { cusps = 4, spring = null, y0 = 0 } = {}) {
  const a = w / 2, hs = spring ?? h - w * 0.62, rise = h - hs, side = [];
  const base = t => [a * Math.cos(t * Math.PI / 2) ** 0.92, hs + rise * (0.86 * Math.sin(t * Math.PI / 2) + 0.14 * t ** 5)];
  if (!cusps) for (let i = 0; i <= 24; i++) side.push(base(i / 24));
  else for (let i = 0; i < cusps; i++) {
    const p = base(i / cusps), q = base((i + 1) / cusps), dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), last = i === cusps - 1;
    for (let k = 0; k < 9; k++) { const t = k / 9, b = Math.sin(t * Math.PI) ** 0.8 * len * (last ? 0.16 : 0.27); side.push([p[0] + dx * t + dy / len * b, p[1] + dy * t - dx / len * b]); }
  }
  if (cusps) side.push([0, h]);
  const left = side.slice(0, -1).reverse().map(([x, y]) => [-x, y]);
  return [[a, y0], ...side, ...left, [-a, y0]].map(p => new THREE.Vector2(...p));
}
export const archShape = (w, h, o) => new THREE.Shape(archPoints(w, h, o));

export function wallGeo(w, h, depth, openings = []) {
  const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(p => new THREE.Vector2(...p)));
  for (const o of openings) { const base = Math.max(o.sill || 0, 0.001), pts = archPoints(o.w, o.h, { ...o, y0: 0 }); s.holes.push(new THREE.Path(pts.map(p => new THREE.Vector2(p.x + o.x, p.y + base)).reverse())); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -depth); return g;
}
export function archTrim(w, h, t, depth, o) {
  if (o?.cusps !== 0) t = Math.max(t, w * 0.085); // scallops bulge past a thin band
  const s = new THREE.Shape(archPoints(w + t * 2, h + t, { ...o, cusps: 0, spring: (o?.spring ?? h - w * 0.62) }));
  s.holes.push(new THREE.Path(archPoints(w, h, { ...o, y0: 0.0005 }).reverse())); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
}

export function pillowGeo(w, h, t) {
  const g = new THREE.PlaneGeometry(2, 2, 18, 18), top = g.attributes.position;
  const f = (x, y) => Math.max(0, (1 - x ** 4) * (1 - y ** 4)) ** 0.55;
  const pinch = (x, y) => 1 - 0.09 * (1 - Math.abs(x * y)) * (Math.abs(x) > Math.abs(y) ? Math.abs(x) ** 6 : Math.abs(y) ** 6);
  const back = g.clone();
  for (const [geo, sign] of [[g, 1], [back, -1]]) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = pinch(x, y); p.setXYZ(i, sign * x * q * w / 2, y * q * h / 2, sign * f(x, y) * t / 2); } geo.computeVertexNormals(); }
  void top; return mergeGeometries([g, back]);
}

// Hanging cloth with folds
export function drapeGeo(w, h, folds = 7, depth = 0.07, seed = 1, gather = 0) {
  const g = new THREE.PlaneGeometry(w, h, folds * 10, 14), p = g.attributes.position, r = rng(seed), ph = r() * 6, k = 0.6 + r() * 0.5;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5, v = 0.5 - p.getY(i) / h, a = u * folds * Math.PI * 2 + ph;
    const pull = gather ? 1 - gather * Math.exp(-(((v - 0.62) / 0.2) ** 2)) : 1;
    p.setXYZ(i, (u * pull - 0.0) * w - w / 2 + Math.sin(a * 2) * 0.008, p.getY(i), (Math.sin(a + Math.sin(u * 9 * k) * 0.7) * (0.65 + 0.35 * v)) * depth);
  }
  g.computeVertexNormals(); return g;
}

// A bent leaf blade
export function leafGeo(len, wid, bend = 0.6, seg = 7) {
  const pos = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, a = t * bend, q = Math.sin(Math.min(1, t * 1.02) * Math.PI) ** 0.75 * wid / 2 * (1 - t * 0.25), y = bend ? Math.sin(a) / bend * len : t * len, z = bend ? (1 - Math.cos(a)) / bend * len : 0; pos.push(-q, y, z + q * 0.35, 0, y, z, q, y, z + q * 0.35); if (i < seg) { const b = i * 3; idx.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g;
}
