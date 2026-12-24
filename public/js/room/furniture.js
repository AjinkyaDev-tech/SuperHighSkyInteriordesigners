// Furniture and objects, built from the geometry kit. Slots map to swappable materials.
import * as THREE from 'three';
import { Item, archPoints, archShape, archTrim, pillowGeo, drapeGeo, leafGeo, wallGeo } from './kit.js';
import { rng } from './textures.js';

const PI = Math.PI;
const cushion = (it, slot, x, y, z, s = 0.48, ry = 0, rx = -0.28, rz = 0) => it.add(pillowGeo(s, s, s * 0.36), slot, x, y, z, { ry, rx, rz });

export function sofa(w = 2.3) {
  const i = new Item('sofa'), d = 0.98;
  i.box('wood', w, 0.07, d, 0, 0.17, 0, 0.02);
  for (const x of [-1, 1]) for (const z of [-1, 1]) i.cyl('wood', 0.03, 0.02, 0.15, x * (w / 2 - 0.12), 0.075, z * (d / 2 - 0.1));
  i.box('uphol', w - 0.02, 0.17, d - 0.04, 0, 0.285, 0, 0.05);
  const n = w > 2 ? 3 : 2, cw = (w - 0.44) / n;
  for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * cw; i.box('uphol', cw - 0.012, 0.19, 0.76, x, 0.45, 0.09, 0.07); i.box('uphol', cw - 0.02, 0.46, 0.22, x, 0.73, -0.27, 0.09, { rx: -0.16 }); }
  i.box('uphol', w - 0.04, 0.62, 0.2, 0, 0.56, -0.39, 0.09);
  for (const x of [-1, 1]) i.box('uphol', 0.21, 0.46, d - 0.02, x * (w / 2 - 0.105), 0.47, 0, 0.09);
  cushion(i, 'print', -w / 2 + 0.42, 0.76, -0.02, 0.5, 0.25); cushion(i, 'print2', -w / 2 + 0.78, 0.72, 0.03, 0.4, 0.1);
  cushion(i, 'print', w / 2 - 0.42, 0.76, -0.02, 0.5, -0.28);
  return i;
}
export function gaddi(w = 2.6) {
  const i = new Item('gaddi'), d = 1.15;
  i.box('wood', w, 0.09, d, 0, 0.2, 0, 0.02);
  for (const x of [-1, -0.33, 0.33, 1]) for (const z of [-1, 1]) i.lathe('wood', [[0.02, 0], [0.05, 0.02], [0.03, 0.06], [0.06, 0.11], [0.045, 0.16]], x * (w / 2 - 0.1), 0, z * (d / 2 - 0.09), 20);
  i.box('uphol', w - 0.06, 0.19, d - 0.05, 0, 0.335, 0, 0.08);
  for (const x of [-0.85, 0, 0.85]) { i.add(new THREE.CapsuleGeometry(0.135, 0.52, 10, 28), 'print', x * (w / 2.6), 0.57, -d / 2 + 0.18, { rz: PI / 2 }); }
  for (const x of [-1, 1]) i.add(new THREE.CapsuleGeometry(0.12, 0.55, 10, 28), 'print2', x * (w / 2 - 0.17), 0.55, 0.05, { rx: PI / 2 });
  cushion(i, 'accentCloth', -0.45, 0.68, -0.2, 0.42, 0.2); cushion(i, 'accentCloth', 0.5, 0.68, -0.2, 0.42, -0.15);
  return i;
}
export function jhoola(w = 2.0, top = 3.5) {
  const i = new Item('jhoola'), d = 0.72, y = 0.5;
  i.box('wood', w, 0.075, d, 0, y, 0, 0.02); i.box('uphol', w - 0.12, 0.13, d - 0.1, 0, y + 0.1, 0, 0.055);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const X = x * (w / 2 - 0.09), Z = z * (d / 2 - 0.07); i.cyl('metal', 0.008, 0.008, top - y, X, (top + y) / 2, Z, 8);
    for (let k = 0; k < 7; k++) { const Y = y + 0.16 + k * (top - y) / 7; i.sphere('metal', 0.028, X, Y, Z, { s: [1, 1.4, 1] }); i.add(new THREE.TorusGeometry(0.035, 0.008, 8, 20), 'metal', X, Y + 0.15, Z); }
  }
  i.box('wood', w - 0.1, 0.1, 0.05, 0, y + 0.52, -d / 2 + 0.07, 0.02);
  for (let k = 0; k < 13; k++) i.lathe('wood', [[0.014, 0], [0.024, 0.08], [0.012, 0.15], [0.026, 0.24], [0.012, 0.33], [0.016, 0.43]], (k - 6) * (w - 0.22) / 12, y + 0.05, -d / 2 + 0.07, 12);
  cushion(i, 'print', -w / 2 + 0.36, y + 0.38, -0.1, 0.46, 0.2); cushion(i, 'print2', w / 2 - 0.36, y + 0.38, -0.1, 0.46, -0.2); cushion(i, 'accentCloth', 0.1, y + 0.35, -0.12, 0.38);
  return i;
}
export function armchair() {
  const i = new Item('armchair');
  for (const x of [-1, 1]) {
    i.bar('wood', 0.024, [x * 0.33, 0, 0.32], [x * 0.33, 0.6, 0.3]); i.bar('wood', 0.024, [x * 0.33, 0, -0.38], [x * 0.33, 0.88, -0.36]);
    i.box('wood', 0.065, 0.035, 0.76, x * 0.33, 0.615, -0.02, 0.015); i.box('wood', 0.03, 0.06, 0.68, x * 0.33, 0.3, -0.03);
    i.box('cane', 0.012, 0.24, 0.62, x * 0.33, 0.47, -0.03);
  }
  i.box('wood', 0.66, 0.06, 0.03, 0, 0.3, 0.31); i.box('wood', 0.7, 0.06, 0.035, 0, 0.88, -0.37, 0.015); i.box('wood', 0.66, 0.045, 0.03, 0, 0.48, -0.36);
  i.box('cane', 0.6, 0.36, 0.012, 0, 0.68, -0.365);
  i.box('uphol', 0.62, 0.15, 0.66, 0, 0.4, -0.01, 0.06); cushion(i, 'print', 0, 0.66, -0.2, 0.44);
  return i;
}
export function roundTable(r = 0.5, h = 0.4, top = 'wood') {
  const i = new Item('roundTable'); i.cyl(top, r, r * 0.985, 0.045, 0, h - 0.022, 0, 64);
  const n = Math.round(r * 40); for (let k = 0; k < n; k++) { const a = k / n * PI * 2; i.box('wood', 0.022, h - 0.06, 0.03, Math.cos(a) * r * 0.74, (h - 0.05) / 2, Math.sin(a) * r * 0.74, 0, { ry: -a }); }
  i.cyl('wood', r * 0.78, r * 0.78, 0.03, 0, 0.015, 0, 48); return i;
}
export function stool(h = 0.46, slot = 'uphol') { const i = new Item('stool'); i.lathe('wood', [[0, 0], [0.17, 0], [0.18, 0.03], [0.09, 0.1], [0.07, h * 0.45], [0.1, h * 0.75], [0.17, h - 0.06], [0.17, h - 0.03], [0, h - 0.03]], 0, 0, 0, 32); i.add(new THREE.SphereGeometry(0.18, 28, 14), slot, 0, h - 0.01, 0, { s: [1, 0.28, 1] }); return i; }

export function vase(kind = 0, s = 1, slot = 'clay') {
  const P = [[[0, 0], [0.09, 0], [0.1, 0.02], [0.17, 0.16], [0.18, 0.26], [0.13, 0.38], [0.07, 0.44], [0.065, 0.49], [0.1, 0.54], [0.09, 0.54], [0.05, 0.48]], [[0, 0], [0.12, 0], [0.13, 0.03], [0.1, 0.06], [0.2, 0.2], [0.19, 0.3], [0.09, 0.36], [0.09, 0.4], [0.13, 0.43], [0.12, 0.43], [0.07, 0.38]], [[0, 0], [0.06, 0], [0.07, 0.03], [0.09, 0.3], [0.05, 0.5], [0.045, 0.6], [0.07, 0.66], [0.06, 0.66], [0.03, 0.55]]][kind];
  const curve = new THREE.SplineCurve(P.map(p => new THREE.Vector2(...p))); const i = new Item('vase');
  i.lathe(slot, curve.getPoints(48).map(p => [Math.max(0, p.x) * s, p.y * s]), 0, 0, 0, 48); return i;
}
export function urli(r = 0.3) {
  const i = new Item('urli'); i.lathe('metal', [[0, 0.02], [r * 0.5, 0.0], [r * 0.6, 0.02], [r * 0.95, r * 0.35], [r * 1.12, r * 0.4], [r * 1.12, r * 0.43], [r * 0.9, r * 0.4], [r * 0.5, 0.05], [0, 0.04]], 0, 0, 0, 48);
  i.cyl('water', r * 0.86, r * 0.86, 0.004, 0, r * 0.32, 0, 40); const q = rng(6);
  for (let k = 0; k < 15; k++) { const a = q() * 6.3, d = Math.sqrt(q()) * r * 0.72; for (let p = 0; p < 7; p++) i.add(leafGeo(0.05, 0.03, 1.1, 3), k % 3 ? 'petal' : 'petal2', Math.cos(a) * d, r * 0.33, Math.sin(a) * d, { ry: p * 0.9, rx: 0.9 }); }
  return i;
}
export function plant(kind = 'palm', h = 1.6, seed = 1, pot = 'clay') {
  const i = new Item('plant'), r = rng(seed); i.put(vase(1, 1.05, pot)); const y0 = 0.42; i.cyl('soil', 0.09, 0.09, 0.02, 0, y0 - 0.03, 0);
  if (kind === 'palm') for (let k = 0; k < 12; k++) {
    const a = k * 2.4 + r(), lean = 0.3 + r() * 0.6, L = (h - y0) * (0.75 + r() * 0.35), pts = [];
    for (let t = 0; t <= 10; t++) { const u = t / 10, out = Math.sin(u * 1.5) * lean * L * (0.6 + u * 0.7), Y = y0 + L * (u - u * u * lean * 0.65); pts.push(new THREE.Vector3(Math.cos(a) * out, Y, Math.sin(a) * out)); }
    const c = new THREE.CatmullRomCurve3(pts); i.add(new THREE.TubeGeometry(c, 14, 0.007, 5), 'stem');
    for (let t = 4; t < 22; t++) for (const s of [-1, 1]) { const u = t / 22, p = c.getPoint(u), l = 0.4 * Math.sin(Math.min(1, u * 1.05) * PI * 0.88) + 0.08; i.add(leafGeo(l, 0.05, 1.3, 4), 'leaf', p.x, p.y, p.z, { ry: -a + PI / 2 + s * 1.05, rx: 0.95 }); }
  } else {
    const big = kind === 'banana', n = big ? 10 : 34;
    if (!big) for (let b = 0; b < 4; b++) i.bar('stem', 0.012, [0, y0 - 0.05, 0], [Math.cos(b * 1.7) * 0.18, h * 0.85, Math.sin(b * 1.7) * 0.18]);
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + r() * 0.5;
      if (big) { const L = (h - y0) * (0.75 + r() * 0.3), o = 0.08 + r() * 0.12, H = y0 + L * 0.42; i.bar('stem', 0.013, [0, y0 - 0.05, 0], [Math.sin(a) * o, H, Math.cos(a) * o]); i.add(leafGeo(L * 0.72, 0.27, 1.0 + r() * 0.5, 10), 'leaf', Math.sin(a) * o, H, Math.cos(a) * o, { ry: a, rx: 0.12 + r() * 0.4 }); }
      else { const t = 0.3 + 0.7 * k / n, b = (k % 4) * 1.7, X = Math.cos(b) * 0.18 * t, Z = Math.sin(b) * 0.18 * t, l = 0.2 + r() * 0.09; i.add(leafGeo(l, 0.12, 0.8, 6), 'leaf', X, y0 + (h * 0.85 - y0) * t, Z, { ry: a, rx: 0.8 + r() * 0.5 }); }
    }
  }
  return i;
}
export function pendant(y, kind = 'dome', ceil = 3.6) {
  const i = new Item('pendant');
  if (kind === 'dome') { i.lathe('metal', [[0.24, 0], [0.235, 0.06], [0.19, 0.17], [0.09, 0.25], [0.03, 0.28], [0.03, 0.34], [0.012, 0.36]], 0, y, 0, 40); i.sphere('glow', 0.06, 0, y + 0.06, 0); i.light(0, y - 0.05, 0, 1); }
  else if (kind === 'lantern') {
    const n = 8; for (let k = 0; k < n; k++) { const a = k / n * PI * 2, b = (k + 1) / n * PI * 2, p = (r, t, h) => [Math.cos(t) * r, y + h, Math.sin(t) * r]; i.bar('metal', 0.008, p(0.14, a, 0), p(0.2, a, 0.2)); i.bar('metal', 0.008, p(0.2, a, 0.2), p(0.13, a, 0.42)); for (const [r, h] of [[0.14, 0], [0.2, 0.2], [0.13, 0.42]]) i.bar('metal', 0.007, p(r, a, h), p(r, b, h)); i.bar('metal', 0.004, p(0.14, a, 0), p(0.2, b, 0.2)); i.bar('metal', 0.004, p(0.2, a, 0.2), p(0.13, b, 0.42)); }
    i.lathe('metal', [[0.15, 0.42], [0.1, 0.5], [0.03, 0.56], [0.012, 0.6]], 0, y, 0, 24); i.add(new THREE.CapsuleGeometry(0.06, 0.13, 8, 16), 'glow', 0, y + 0.2, 0); i.light(0, y + 0.2, 0, 1.2);
  } else { // cane shade
    i.lathe('caneShade', [[0.34, 0], [0.33, 0.02], [0.3, 0.14], [0.17, 0.27], [0.05, 0.31]], 0, y, 0, 48); i.sphere('glow', 0.07, 0, y + 0.08, 0); i.light(0, y - 0.05, 0, 1.2);
  }
  const top = y + (kind === 'lantern' ? 0.6 : 0.33); i.cyl('metal', 0.006, 0.006, ceil - top, 0, (ceil + top) / 2, 0, 8); i.cyl('metal', 0.06, 0.05, 0.03, 0, ceil - 0.015, 0); return i;
}
export function floorLamp(h = 1.6) { const i = new Item('floorLamp'); i.lathe('metal', [[0, 0], [0.15, 0], [0.15, 0.02], [0.03, 0.05], [0.014, 0.1], [0.014, h * 0.5], [0.03, h * 0.52], [0.014, h * 0.55], [0.012, h]], 0, 0, 0, 24); i.lathe('shade', [[0.23, h - 0.2], [0.14, h + 0.12]], 0, 0, 0, 40); i.sphere('glow', 0.05, 0, h - 0.04, 0); i.light(0, h - 0.02, 0, 1); return i; }
export function tableLamp(s = 1) { const i = new Item('tableLamp'); i.put(vase(0, 0.62, 'glaze')); i.cyl('metal', 0.008, 0.008, 0.16, 0, 0.4, 0, 8); i.lathe('shade', [[0.18, 0.4], [0.11, 0.64]], 0, 0, 0, 40); i.sphere('glow', 0.04, 0, 0.5, 0); i.light(0, 0.54, 0, 0.6); void s; return i; }

export function frame(w, h, art) { const i = new Item('frame'), t = 0.035; i.box('wood', w, t, 0.035, 0, h / 2 - t / 2, 0.018); i.box('wood', w, t, 0.035, 0, -h / 2 + t / 2, 0.018); i.box('wood', t, h - t * 2, 0.035, -w / 2 + t / 2, 0, 0.018); i.box('wood', t, h - t * 2, 0.035, w / 2 - t / 2, 0, 0.018); i.box('mat', w - t * 1.9, h - t * 1.9, 0.01, 0, 0, 0.006); i.add(new THREE.PlaneGeometry(w - t * 2 - w * 0.12, h - t * 2 - w * 0.12), art, 0, 0, 0.0125, { keepUV: true }); return i; }
export function frames(cols, rows, w = 0.62, h = 0.62, gap = 0.1, offset = 0) { const i = new Item('frames'); for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) i.put(frame(w, h, 'art' + ((a * 2 + b * 3 + offset) % 6)), (a - (cols - 1) / 2) * (w + gap), (b - (rows - 1) / 2) * (h + gap), 0); return i; }
export function rug(w, d) { const i = new Item('rug'); i.add(new THREE.PlaneGeometry(w, d), 'rug', 0, 0.014, 0, { rx: -PI / 2, keepUV: true }); i.box('rugEdge', w, 0.012, d, 0, 0.007, 0); return i; }
export function curtain(h, w = 0.6, seed = 1, flip = 1) { const i = new Item('curtain'); i.add(drapeGeo(w, h, 6, 0.055, seed, 0), 'curtain', 0, h / 2 + 0.02, 0, { s: [flip, 1, 1] }); return i; }
export function rod(w) { const i = new Item('rod'); i.cyl('metal', 0.014, 0.014, w, 0, 0, 0, 12, { rz: PI / 2 }); for (const x of [-1, 1]) i.sphere('metal', 0.035, x * w / 2, 0, 0); return i; }

export function mirror(w = 0.9, h = 1.7) { const i = new Item('mirror'); i.add(archTrim(w, h, 0.09, 0.04), 'metal', 0, 0, 0); i.add(new THREE.ShapeGeometry(archShape(w, h)), 'mirror', 0, 0, 0.012); return i; }
export function jaali(w = 0.9, h = 2, cell = 0.15) {
  const i = new Item('jaali'), s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(p => new THREE.Vector2(...p))), m = 0.07;
  const nx = Math.floor((w - m * 2) / cell), ny = Math.floor((h - m * 2) / cell), cx = (w - m * 2) / nx, cy = (h - m * 2) / ny;
  for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const X = -w / 2 + m + (a + 0.5) * cx, Y = m + (b + 0.5) * cy, pts = []; for (let k = 0; k < 16; k++) { const t = k / 16 * PI * 2, q = cell * (k & 1 ? 0.3 : 0.46); pts.push(new THREE.Vector2(X - Math.cos(t) * q, Y + Math.sin(t) * q)); } s.holes.push(new THREE.Path(pts)); }
  i.add(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }), 'wood', 0, 0, -0.018); return i;
}
export function diningChair() {
  const i = new Item('chair');
  for (const x of [-1, 1]) { i.bar('wood', 0.019, [x * 0.2, 0, 0.2], [x * 0.21, 0.44, 0.19]); i.bar('wood', 0.019, [x * 0.19, 0, -0.23], [x * 0.2, 0.46, -0.2]); i.bar('wood', 0.019, [x * 0.2, 0.46, -0.2], [x * 0.21, 0.92, -0.27]); }
  i.box('wood', 0.46, 0.04, 0.46, 0, 0.44, 0, 0.015); i.box('uphol', 0.45, 0.07, 0.44, 0, 0.485, 0.01, 0.03);
  i.box('wood', 0.46, 0.05, 0.03, 0, 0.91, -0.268, 0.012, { rx: -0.14 }); i.box('wood', 0.42, 0.03, 0.025, 0, 0.6, -0.222); i.box('cane', 0.39, 0.29, 0.01, 0, 0.75, -0.245, 0, { rx: -0.14 }); return i;
}
export function longTable(w = 2.5, d = 1.0, top = 'wood') { const i = new Item('longTable'); i.box(top, w, 0.05, d, 0, 0.735, 0, 0.015); i.box('wood', w - 0.4, 0.09, d - 0.2, 0, 0.665, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) i.lathe('wood', [[0.03, 0], [0.045, 0.03], [0.03, 0.08], [0.05, 0.16], [0.035, 0.26], [0.055, 0.46], [0.045, 0.52], [0.055, 0.56], [0.055, 0.68]], x * (w / 2 - 0.16), 0, z * (d / 2 - 0.13), 24); return i; }
export function thali() { const i = new Item('thali'); i.lathe('metal', [[0, 0.004], [0.13, 0], [0.16, 0.02], [0.165, 0.02], [0.13, 0.008], [0, 0.008]], 0, 0, 0, 40); for (let k = 0; k < 3; k++) { const a = k * 0.9 + 3.6; i.lathe('metal', [[0, 0.01], [0.025, 0.01], [0.037, 0.04], [0.032, 0.04], [0.02, 0.015], [0, 0.015]], Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09, 20); i.cyl(['spice1', 'spice2', 'spice3'][k], 0.03, 0.026, 0.004, Math.cos(a) * 0.09, 0.033, Math.sin(a) * 0.09); } i.lathe('metal', [[0, 0], [0.028, 0], [0.034, 0.05], [0.028, 0.08], [0.036, 0.1], [0.032, 0.1], [0.024, 0.08], [0, 0.05]], 0.2, 0, -0.1, 24); return i; }
export function sideboard(w = 1.9, h = 0.82, d = 0.45) { const i = new Item('sideboard'), n = 4, dw = (w - 0.1) / n; i.box('wood', w, h - 0.18, d, 0, 0.18 + (h - 0.18) / 2, 0, 0.012); for (const x of [-1, 1]) for (const z of [-1, 1]) i.cyl('metal', 0.018, 0.013, 0.18, x * (w / 2 - 0.08), 0.09, z * (d / 2 - 0.06)); for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * dw; i.box('wood', dw - 0.02, h - 0.26, 0.02, x, 0.18 + (h - 0.18) / 2, d / 2 + 0.006, 0.005); i.box('cane', dw - 0.1, h - 0.35, 0.012, x, 0.18 + (h - 0.18) / 2, d / 2 + 0.013); i.sphere('metal', 0.016, x + (k % 2 ? -1 : 1) * (dw / 2 - 0.03), 0.52, d / 2 + 0.028); } return i; }

function bedBase(i, w, l) {
  i.box('wood', w + 0.08, 0.2, l + 0.06, 0, 0.23, 0, 0.02); i.box('linen', w, 0.24, l, 0, 0.43, 0, 0.09);
  i.box('linen', w + 0.05, 0.1, l * 0.66, 0, 0.535, l * 0.17, 0.05); i.box('uphol', w + 0.1, 0.09, l * 0.36, 0, 0.565, l * 0.3, 0.04);
  for (const x of [-1, 1]) { i.add(drapeGeo(l * 0.36, 0.34, 4, 0.012, 3), 'uphol', x * (w / 2 + 0.052), 0.43, l * 0.3, { ry: x * PI / 2 }); }
  for (const x of [-0.25, 0.25]) { i.add(pillowGeo(0.72, 0.5, 0.2), 'linen', x * w, 0.72, -l / 2 + 0.22, { rx: -0.45 }); i.add(pillowGeo(0.62, 0.46, 0.18), 'print', x * w, 0.74, -l / 2 + 0.4, { rx: -0.42 }); }
  i.add(pillowGeo(0.7, 0.34, 0.16), 'print2', 0, 0.7, -l / 2 + 0.57, { rx: -0.42 });
}
export function bed(kind, w = 1.8, l = 2.05) {
  const i = new Item('bed'); bedBase(i, w, l);
  if (kind === 'poster') {
    const H = 2.35; for (const x of [-1, 1]) for (const z of [-1, 1]) i.lathe('wood', [[0.05, 0], [0.055, 0.35], [0.04, 0.42], [0.055, 0.6], [0.035, 0.75], [0.03, 1.4], [0.045, 1.55], [0.03, 1.7], [0.032, H]], x * (w / 2 + 0.05), 0, z * (l / 2 + 0.03), 24);
    for (const z of [-1, 1]) i.box('wood', w + 0.2, 0.07, 0.06, 0, H, z * (l / 2 + 0.03), 0.01); for (const x of [-1, 1]) i.box('wood', 0.06, 0.07, l + 0.1, x * (w / 2 + 0.05), H, 0, 0.01);
    for (const x of [-1, 1]) { i.add(drapeGeo(0.5, H - 0.2, 5, 0.045, 4 + x), 'curtain', x * (w / 2 + 0.05), (H - 0.2) / 2 + 0.12, -l / 2 + 0.3, { ry: PI / 2 }); i.add(drapeGeo(0.24, H - 0.2, 3, 0.045, 8 + x), 'curtain', x * (w / 2 + 0.05), (H - 0.2) / 2 + 0.12, l / 2 - 0.16, { ry: PI / 2 }); }
    i.add(drapeGeo(w + 0.1, 0.24, 14, 0.02, 9), 'curtain', 0, H - 0.13, l / 2 + 0.03); i.add(new THREE.PlaneGeometry(w + 0.1, l + 0.06), 'curtain', 0, H + 0.02, 0, { rx: PI / 2 });
    i.box('wood', w + 0.04, 0.75, 0.05, 0, 0.8, -l / 2 - 0.03, 0.02); i.box('cane', w - 0.14, 0.45, 0.02, 0, 0.9, -l / 2 + 0.002);
  } else if (kind === 'arch') {
    const H = 1.55; i.add(new THREE.ExtrudeGeometry(archShape(w + 0.3, H, { spring: 0.85 }), { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4 }), 'uphol', 0, 0, -l / 2 - 0.13); i.add(archTrim(w + 0.36, H + 0.03, 0.05, 0.1, { spring: 0.85 }), 'wood', 0, 0, -l / 2 - 0.14);
  } else { i.box('wood', w + 1.3, 0.16, l + 0.45, 0, 0.09, 0.08, 0.02); i.box('wood', w + 1.3, 0.78, 0.06, 0, 0.5, -l / 2 - 0.06, 0.02); for (let k = 0; k < 6; k++) i.box('uphol', (w + 1.1) / 6 - 0.02, 0.5, 0.08, (k - 2.5) * (w + 1.1) / 6, 0.66, -l / 2 - 0.015, 0.035); }
  return i;
}
export function nightstand() { const i = new Item('nightstand'); i.box('wood', 0.5, 0.34, 0.4, 0, 0.36, 0, 0.015); i.box('cane', 0.42, 0.2, 0.012, 0, 0.36, 0.2); i.sphere('metal', 0.015, 0, 0.36, 0.215); for (const x of [-1, 1]) for (const z of [-1, 1]) i.cyl('metal', 0.013, 0.01, 0.2, x * 0.2, 0.1, z * 0.15); return i; }
export function bench(w = 1.4) { const i = new Item('bench'); i.box('uphol', w, 0.13, 0.44, 0, 0.42, 0, 0.05); i.box('wood', w, 0.05, 0.42, 0, 0.34, 0, 0.012); for (const x of [-1, 1]) for (const z of [-1, 1]) i.lathe('wood', [[0.02, 0], [0.035, 0.05], [0.02, 0.1], [0.04, 0.2], [0.03, 0.32]], x * (w / 2 - 0.08), 0, z * 0.15, 20); return i; }
export function books(w, h = 0.26, seed = 1) { const i = new Item('books'), r = rng(seed); let x = -w / 2; while (x < w / 2 - 0.05) { const t = 0.018 + r() * 0.032, H = h * (0.68 + r() * 0.32); i.box('book' + ((r() * 5) | 0), t, H, 0.17 + r() * 0.03, x + t / 2, H / 2, 0); x += t + 0.0015; if (r() > 0.93) x += 0.09; } return i; }
export function bookshelf(w = 2.4, h = 2.6) {
  const i = new Item('bookshelf'), d = 0.34, cols = 3, rows = 6, cw = w / cols, rh = (h - 0.12) / rows; i.box('wood', w, h, 0.02, 0, h / 2, -d / 2 + 0.01);
  for (let k = 0; k <= cols; k++) i.box('wood', 0.035, h, d, (k / cols - 0.5) * w, h / 2, 0); for (let k = 0; k <= rows; k++) i.box('wood', w + 0.03, 0.035, d + 0.02, 0, 0.1 + k * rh, 0); i.box('wood', w + 0.1, 0.07, d + 0.06, 0, h + 0.02, 0, 0.015);
  for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const x = (a - (cols - 1) / 2) * cw, y = 0.118 + b * rh; const k = (a * 5 + b * 3) % 7; if (k === 2) i.put(vase(0, 0.5, 'glaze'), x - 0.1, y, 0.02).put(vase(1, 0.42, 'clay'), x + 0.18, y, 0.02); else if (k === 5) i.put(urli(0.13), x, y, 0.02); else i.put(books(cw - 0.1, rh - 0.09, a * 9 + b + 2), x, y, 0.03); }
  return i;
}
export function desk(w = 1.7) { const i = new Item('desk'); i.box('wood', w, 0.045, 0.78, 0, 0.745, 0, 0.012); i.box('wood', w - 0.1, 0.12, 0.7, 0, 0.665, 0); for (let k = 0; k < 3; k++) { i.box('wood', (w - 0.2) / 3 - 0.02, 0.09, 0.015, (k - 1) * (w - 0.2) / 3, 0.665, 0.353); i.sphere('metal', 0.013, (k - 1) * (w - 0.2) / 3, 0.665, 0.368); } for (const x of [-1, 1]) for (const z of [-1, 1]) { i.cyl('wood', 0.026, 0.016, 0.62, x * (w / 2 - 0.09), 0.31, z * 0.29); i.cyl('metal', 0.018, 0.016, 0.07, x * (w / 2 - 0.09), 0.035, z * 0.29); } i.box('uphol', 0.62, 0.006, 0.42, 0.05, 0.771, 0.08); i.box('paper', 0.24, 0.012, 0.32, 0.05, 0.778, 0.1, 0, { ry: 0.12 }); return i; }

export function island(w = 2.3, d = 0.95) { const i = new Item('island'); i.box('stone', w, 0.05, d, 0, 0.92, 0, 0.012); i.box('joinery', w - 0.12, 0.8, d - 0.3, 0, 0.5, -0.06); i.box('wood', w - 0.16, 0.1, d - 0.34, 0, 0.05, -0.06); const n = 4, p = (w - 0.12) / n; for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * p; const s = archTrim(p - 0.18, 0.62, 0.035, 0.012, { spring: 0.36 }); i.add(s, 'metal', x, 0.17, d / 2 - 0.21); } for (const x of [-1, 1]) i.lathe('wood', [[0.04, 0], [0.055, 0.05], [0.035, 0.14], [0.055, 0.4], [0.04, 0.6], [0.06, 0.78], [0.06, 0.895]], x * (w / 2 - 0.07), 0, d / 2 - 0.08, 24); return i; }
export function counterRun(w = 3.4) {
  const i = new Item('counter'), d = 0.62, n = Math.round(w / 0.6), p = w / n; i.box('stone', w, 0.045, d + 0.03, 0, 0.92, 0, 0.01); i.box('joinery', w, 0.8, d - 0.03, 0, 0.5, -0.015); i.box('wood', w, 0.1, d - 0.09, 0, 0.05, -0.04);
  for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * p; i.box('joinery', p - 0.014, 0.76, 0.02, x, 0.5, d / 2 - 0.02, 0.004); i.box('cane', p - 0.13, 0.62, 0.01, x, 0.5, d / 2 - 0.012); i.cyl('metal', 0.007, 0.007, 0.12, x + (k % 2 ? -1 : 1) * (p / 2 - 0.035), 0.76, d / 2 + 0.018, 8); }
  return i;
}
export function hob() { const i = new Item('hob'); i.box('black', 0.75, 0.012, 0.48, 0, 0.95, 0); for (const x of [-0.18, 0.18]) for (const z of [-0.11, 0.11]) i.add(new THREE.TorusGeometry(0.065, 0.008, 8, 28), 'black', x, 0.965, z, { rx: PI / 2 }); i.lathe('metal', [[0, 0], [0.11, 0], [0.13, 0.05], [0.12, 0.13], [0.14, 0.14], [0.135, 0.145], [0.11, 0.13]], -0.18, 0.97, -0.08, 32); return i; }
export function hood(w = 1.0, h = 1.5) { const i = new Item('hood'); const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, 0.14); s.bezierCurveTo(w / 2 - 0.05, 0.5, 0.2, 0.5, 0.17, h); s.lineTo(-0.17, h); s.bezierCurveTo(-0.2, 0.5, -w / 2 + 0.05, 0.5, -w / 2, 0.14); i.add(new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 }), 'metal', 0, 0, 0); return i; }
export function shelf(w = 1.1, seed = 1) { const i = new Item('shelf'), r = rng(seed); i.box('wood', w, 0.045, 0.24, 0, 0, 0, 0.01); for (const x of [-1, 1]) i.bar('metal', 0.01, [x * (w / 2 - 0.12), -0.16, -0.11], [x * (w / 2 - 0.12), -0.02, 0.09]); const n = Math.floor(w / 0.17); for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * 0.17, q = r(); if (q < 0.4) i.put(vase(k % 3, 0.36 + r() * 0.12, ['clay', 'glaze', 'metal'][k % 3]), x, 0.022, 0); else if (q < 0.75) { i.cyl('jar', 0.05, 0.05, 0.14, x, 0.095, 0); i.cyl('metal', 0.052, 0.052, 0.02, x, 0.175, 0); i.cyl('spice' + (1 + k % 3), 0.045, 0.045, 0.09, x, 0.07, 0); } else for (let b = 0; b < 4; b++) i.lathe('linen', [[0, 0], [0.04, 0], [0.075, 0.045], [0.07, 0.045], [0, 0.01]], x, 0.024 + b * 0.02, 0, 24); } return i; }
export function tap() { const i = new Item('tap'); const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0.3, 0], [0, 0.38, 0.06], [0, 0.38, 0.16], [0, 0.3, 0.2]].map(p => new THREE.Vector3(...p))); i.add(new THREE.TubeGeometry(c, 24, 0.012, 10), 'metal'); i.cyl('metal', 0.025, 0.028, 0.04, 0, 0.02, 0); i.box('metal', 0.09, 0.012, 0.012, 0.05, 0.07, 0, 0.004); return i; }
export function fruitBowl() { const i = new Item('fruit'), r = rng(3); i.lathe('metal', [[0, 0], [0.08, 0], [0.19, 0.08], [0.2, 0.09], [0.18, 0.085], [0.07, 0.015], [0, 0.015]], 0, 0, 0, 36); for (let k = 0; k < 8; k++) { const a = k * 2.4, d = k < 5 ? 0.1 : 0.04; i.sphere(k % 3 ? 'spice1' : 'leaf', 0.05, Math.cos(a) * d, k < 5 ? 0.09 : 0.15, Math.sin(a) * d, { s: [1, 1.2, 1], rz: r() * 2 }); } return i; }

// Carved sandstone column for the verandah
export function column(h = 2.6, s = 1) {
  const i = new Item('column'); i.box('sand', 0.5 * s, 0.2, 0.5 * s, 0, 0.1, 0, 0.015); i.lathe('sand', [[0.24, 0.2], [0.25, 0.24], [0.2, 0.3], [0.23, 0.36], [0.24, 0.42], [0.17, 0.5]].map(p => [p[0] * s, p[1]]), 0, 0, 0, 32);
  const sh = new THREE.Shape(); for (let k = 0; k < 96; k++) { const a = k / 96 * PI * 2, q = s * (0.155 + 0.014 * Math.abs(Math.cos(a * 6))); sh[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: h - 1.05, bevelEnabled: false, steps: 1 }); g.rotateX(-PI / 2); i.add(g, 'sand', 0, 0.48, 0);
  for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; i.add(leafGeo(0.24, 0.1 * s, 0.7, 5), 'sand', Math.sin(a) * 0.19 * s, 0.25, Math.cos(a) * 0.19 * s, { ry: a, rx: 0.02 }); i.add(leafGeo(0.3, 0.11 * s, 0.9, 5), 'sand', Math.sin(a) * 0.15 * s, h - 0.62, Math.cos(a) * 0.15 * s, { ry: a, rx: 0.05 }); }
  i.lathe('sand', [[0.17, h - 0.62], [0.2, h - 0.59], [0.17, h - 0.56], [0.19, h - 0.4], [0.27, h - 0.26], [0.28, h - 0.22], [0.2, h - 0.2]].map(p => [p[0] * s, p[1]]), 0, 0, 0, 32); i.box('sand', 0.56 * s, 0.2, 0.56 * s, 0, h - 0.1, 0, 0.015); return i;
}
export { archPoints, wallGeo };
