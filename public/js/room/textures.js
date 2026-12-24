// Procedural material textures. Everything is painted on canvas so any colour can be swapped at runtime.
import * as THREE from 'three';

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const canvas = (w, h = w) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); c.getContext('2d', { willReadFrequently: true }); return c; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Tileable value noise
function noise2(period, seed) {
  const r = rng(seed);
  const grid = Float32Array.from({ length: period * period }, r);
  const at = (x, y) => grid[(((y % period) + period) % period) * period + (((x % period) + period) % period)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
function fbm(base, octaves, seed) {
  const layers = Array.from({ length: octaves }, (_, i) => noise2(base << i, seed + i * 17));
  return (u, v) => {
    let sum = 0, amp = 0.5, total = 0;
    for (let i = 0; i < octaves; i++) {
      const f = base << i;
      sum += layers[i](u * f, v * f) * amp; total += amp; amp *= 0.5;
    }
    return sum / total;
  };
}

function pixels(size, fn) {
  const c = canvas(size), g = c.getContext('2d'), img = g.createImageData(size, size), d = img.data;
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) {
    const p = fn(x / size, y / size, x, y);
    d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

function normalFrom(src, strength) {
  const w = src.width, h = src.height;
  const s = src.getContext('2d').getImageData(0, 0, w, h).data;
  const lum = (x, y) => { const i = (((y + h) % h) * w + ((x + w) % w)) * 4; return (s[i] + s[i + 1] + s[i + 2]) / 765; };
  return pixels(w, (_u, _v, x, y) => {
    const dx = (lum(x - 1, y) - lum(x + 1, y)) * strength, dy = (lum(x, y + 1) - lum(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1);
    return [(dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255];
  });
}

function tex(c, metres, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (metres) t.repeat.set(1 / metres, 1 / metres);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const cache = new Map();
const memo = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); };
const pair = (c, metres, strength, height = c) => ({ map: tex(c, metres), normalMap: strength ? tex(normalFrom(height, strength), metres, false) : null });

/* ---------- tintable (near white) ---------- */
export const plaster = () => memo('plaster', () => {
  const f = fbm(3, 6, 4), g = fbm(2, 3, 9);
  return pair(pixels(512, (u, v) => { const n = 222 + f(u, v) * 26 + g(u, v) * 14; return [n, n, n]; }), 2.6, 1.1);
});
export const weave = () => memo('weave', () => {
  const f = fbm(16, 3, 2);
  return pair(pixels(256, (u, v, x, y) => {
    const over = ((x >> 2) + (y >> 2)) & 1;
    const n = 196 + (over ? Math.sin((x % 4) / 4 * Math.PI) : Math.sin((y % 4) / 4 * Math.PI)) * 40 + f(u, v) * 20;
    return [n, n, n];
  }), 0.16, 1.4);
});
export const velvet = () => memo('velvet', () => {
  const f = fbm(4, 6, 31);
  return pair(pixels(256, (u, v) => { const n = 205 + f(u, v) * 48; return [n, n, n]; }), 0.7, 0.4);
});
export const woodGrain = () => memo('wood', () => {
  const f = fbm(2, 4, 12), g = noise2(256, 5);
  return pair(pixels(512, (u, v) => {
    const warp = f(u, v) * 0.5;
    const ring = Math.abs(Math.sin((v * 7 + warp * 2.2) * Math.PI * 2)) ** 0.6;
    const n = 168 + ring * 40 + g(u * 10, v * 256) * 42;
    return [n, n * 0.985, n * 0.96];
  }), 0.9, 0.5);
});
export const fluted = () => memo('fluted', () => {
  const c = pixels(256, (u) => { const n = 90 + Math.sin((u * 8 % 1) * Math.PI) ** 0.5 * 165; return [n, n, n]; });
  return { map: tex(c, 0.72), normalMap: tex(normalFrom(c, 5), 0.72, false) };
});

/* ---------- floors ---------- */
function slab(c, n, grout = 'rgba(80,60,45,.35)', w = 1.6) {
  const g = c.getContext('2d'), s = c.width / n;
  g.strokeStyle = grout; g.lineWidth = w;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, c.height); g.moveTo(0, i * s); g.lineTo(c.width, i * s); g.stroke(); }
  return c;
}
function stone(size, base, vein, seed, amount = 1) {
  const f = fbm(2, 6, seed), g = fbm(3, 5, seed + 50), h = fbm(8, 4, seed + 90);
  return pixels(size, (u, v) => {
    const w = f(u, v), line = 1 - clamp(Math.abs(g(u + 0, v) - 0.5 + (w - 0.5) * 0.5) * 22);
    const fine = 1 - clamp(Math.abs(w - 0.47) * 38);
    const k = clamp((line * 0.55 + fine * 0.35) * h(u, v) * 1.5 * amount), cloud = (w - 0.5) * 26;
    return base.map((b, i) => b + cloud + (vein[i] - b) * k);
  });
}
const FLOORS = {
  makrana: () => pair(slab(stone(1024, [240, 234, 224], [158, 146, 136], 3), 2), 2.4, 0),
  kota: () => pair(slab(stone(1024, [116, 126, 108], [70, 80, 68], 14, 0.6), 3, 'rgba(30,36,28,.55)', 2.5), 1.8, 0),
  udaipur: () => pair(slab(stone(1024, [58, 84, 70], [196, 210, 196], 23, 1.1), 2, 'rgba(20,34,28,.6)', 2), 2.4, 0),
  terracotta: () => {
    const S = 1024, c = canvas(S), g = c.getContext('2d'), r = rng(8);
    g.fillStyle = '#8d5a43'; g.fillRect(0, 0, S, S);
    // tileable hexagons: 6 columns x 6 rows on a stretched grid
    const cols = 6, rows = 6, w = S / cols, hh = S / rows, tones = ['#bb6c4b', '#b26345', '#c27553', '#a95b40', '#c07a58'];
    const shade = Array.from({ length: cols * rows }, () => tones[(r() * tones.length) | 0]);
    for (let j = -1; j <= rows; j++) for (let i = -1; i <= cols; i++) {
      const x = (i + ((j & 1) ? 0.5 : 0) + 0.5) * w, y = (j + 0.5) * hh;
      g.fillStyle = shade[((j + rows) % rows) * cols + ((i + cols) % cols)];
      g.beginPath();
      [[0, -0.655], [0.485, -0.325], [0.485, 0.325], [0, 0.655], [-0.485, 0.325], [-0.485, -0.325]].forEach(([a, b], k) => g[k ? 'lineTo' : 'moveTo'](x + a * w, y + b * hh));
      g.fill();
    }
    grainOver(c, 14); return pair(c, 1.5, 0.7);
  },
  herringbone: () => {
    // 45-degree-free herringbone: planks 4:1 on a square lattice, tile = 8x8 units
    const S = 1024, U = S / 8, c = canvas(S), g = c.getContext('2d'), r = rng(5), grain = woodGrain().map.image;
    const tone = Array.from({ length: 64 }, () => r());
    const plank = (x, y, horiz, id) => {
      const w = horiz ? 4 * U : U, h = horiz ? U : 4 * U;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        g.save(); g.translate(x * U + ox, y * U + oy); g.beginPath(); g.rect(0, 0, w, h); g.clip();
        g.save(); if (!horiz) { g.translate(w, 0); g.rotate(Math.PI / 2); }
        g.drawImage(grain, (id * 61) % 200, (id * 97) % 380, 300, 90, 0, 0, 4 * U, U); g.restore();
        g.globalCompositeOperation = 'multiply'; g.fillStyle = `hsl(${26 + tone[id % 64] * 6} 52% ${48 + tone[(id * 7) % 64] * 20}%)`; g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(40,20,8,.6)'; g.lineWidth = 2.5; g.strokeRect(0, 0, w, h);
        g.restore();
      }
    };
    for (let k = 0; k < 8; k++) { plank(k, k, true, k * 2 + 1); plank(k, k + 1, false, k * 2 + 2); }
    return pair(c, 1.0, 0.5);
  },
  athangudi: () => {
    const S = 1024, n = 4, s = S / n, c = canvas(S), g = c.getContext('2d');
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      g.save(); g.translate((i + 0.5) * s, (j + 0.5) * s);
      g.fillStyle = '#efe2c8'; g.fillRect(-s / 2, -s / 2, s, s);
      g.fillStyle = '#b4472f'; for (let q = 0; q < 4; q++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-s / 2, -s / 2); g.arc(-s / 2, -s / 2, s * 0.3, 0, Math.PI / 2); g.fill(); }
      g.fillStyle = '#e3b04b'; for (let q = 0; q < 4; q++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-s / 2, -s / 2); g.arc(-s / 2, -s / 2, s * 0.16, 0, Math.PI / 2); g.fill(); }
      g.fillStyle = '#2f5d58'; for (let q = 0; q < 8; q++) { g.rotate(Math.PI / 4); petal(g, 0, 0, s * 0.33, s * 0.075); }
      g.fillStyle = '#e3b04b'; dot(g, 0, 0, s * 0.06);
      g.strokeStyle = 'rgba(70,45,30,.45)'; g.lineWidth = 2; g.strokeRect(-s / 2, -s / 2, s, s); g.restore();
    }
    grainOver(c, 10); return pair(c, 1.2, 0);
  },
  chequer: () => {
    const a = stone(1024, [238, 230, 216], [170, 156, 144], 41), b = stone(1024, [48, 42, 40], [150, 138, 128], 43, 0.8), g = a.getContext('2d');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) & 1) g.drawImage(b, i * 256, j * 256, 256, 256, i * 256, j * 256, 256, 256);
    return pair(slab(a, 4), 2.4, 0);
  },
};
export const floorTexture = (id) => memo('floor-' + id, FLOORS[id]);

function grainOver(c, amt) {
  const g = c.getContext('2d'), img = g.getImageData(0, 0, c.width, c.height), d = img.data, f = fbm(8, 5, 77), w = c.width;
  for (let i = 0; i < d.length; i += 4) { const p = i / 4, n = (f((p % w) / w, ((p / w) | 0) / w) - 0.5) * amt * 4; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
}
function petal(g, x, y, len, wid) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + wid, y - len * 0.35, x + wid, y - len * 0.75, x, y - len); g.bezierCurveTo(x - wid, y - len * 0.75, x - wid, y - len * 0.35, x, y); g.fill(); }
function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

/* ---------- block prints ---------- */
function buta(g, s, fg, ac) {
  g.fillStyle = fg;
  g.lineWidth = s * 0.018; g.strokeStyle = fg; g.beginPath(); g.moveTo(0, s * 0.42); g.quadraticCurveTo(s * 0.05, s * 0.2, 0, 0); g.stroke();
  for (const m of [-1, 1]) for (const [y, l] of [[0.34, 0.24], [0.2, 0.2], [0.07, 0.15]]) { g.save(); g.translate(0, y * s); g.rotate(m * 1.0); petal(g, 0, 0, l * s, s * 0.055); g.restore(); }
  g.save(); g.translate(0, -s * 0.14); for (let i = 0; i < 9; i++) { g.save(); g.rotate(i / 9 * Math.PI * 2); petal(g, 0, -s * 0.03, s * 0.17, s * 0.06); g.restore(); }
  g.fillStyle = ac; dot(g, 0, 0, s * 0.065); g.restore();
}
const PRINTS = {
  buta(g, S, bg, fg, ac) {
    const n = 4, s = S / n;
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
      g.save(); g.translate((i + ((j & 1) ? 1 : 0.5)) * s, (j + 0.5) * s); buta(g, s * 0.72, fg, ac); g.restore();
      g.fillStyle = ac; dot(g, (i + ((j & 1) ? 0.5 : 1)) * s, (j + 0.5) * s, s * 0.03);
    }
  },
  trellis(g, S, bg, fg, ac) {
    const n = 4, s = S / n; g.lineWidth = s * 0.035; g.strokeStyle = fg;
    for (let j = -1; j <= n * 2; j++) for (let i = -1; i <= n; i++) {
      const x = (i + ((j & 1) ? 1 : 0.5)) * s, y = (j * 0.5 + 0.5) * s;
      g.beginPath(); g.moveTo(x, y - s * 0.5); g.quadraticCurveTo(x + s * 0.1, y - s * 0.12, x + s * 0.5, y); g.quadraticCurveTo(x + s * 0.1, y + s * 0.12, x, y + s * 0.5);
      g.quadraticCurveTo(x - s * 0.1, y + s * 0.12, x - s * 0.5, y); g.quadraticCurveTo(x - s * 0.1, y - s * 0.12, x, y - s * 0.5); g.stroke();
      g.fillStyle = ac; g.save(); g.translate(x, y); for (let q = 0; q < 6; q++) { g.rotate(Math.PI / 3); petal(g, 0, -s * 0.02, s * 0.12, s * 0.04); } g.restore();
    }
  },
  leheriya(g, S, bg, fg, ac) {
    const n = 12, s = S / n;
    for (let j = -2; j < n + 2; j++) { g.strokeStyle = j % 3 === 0 ? ac : fg; g.lineWidth = s * (j % 3 === 0 ? 0.16 : 0.34); g.beginPath(); for (let x = 0; x <= S; x += 4) { const y = (j + 0.5) * s + Math.abs(((x / S * 4) % 1) - 0.5) * s * 2.6; g[x ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); }
  },
  dots(g, S, bg, fg, ac) {
    const n = 6, s = S / n;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i + ((j & 1) ? 0.5 : 0)) * s, y = j * s; g.fillStyle = fg; dot(g, x, y, s * 0.17); g.fillStyle = ac; dot(g, x, y, s * 0.06); g.fillStyle = fg; for (let q = 0; q < 8; q++) dot(g, x + Math.cos(q * 0.785) * s * 0.28, y + Math.sin(q * 0.785) * s * 0.28, s * 0.03); }
  },
};
export function printCanvas(kind, bg, fg, ac, S = 512) {
  const c = canvas(S), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, S, S); PRINTS[kind](g, S, bg, fg, ac); return c;
}
export const printTexture = (kind, bg, fg, ac, metres = 0.9, S = 512) => memo(['print', kind, bg, fg, ac, metres].join(), () => { const c = printCanvas(kind, bg, fg, ac, S); grainOver(c, 5); return tex(c, metres); });

/* ---------- rugs (0..1 uv) ---------- */
const RUGS = {
  kilim(g, W, H, a, b, c, d) {
    const rows = 9, rh = (H - 120) / rows;
    for (let j = 0; j < rows; j++) {
      const y = 60 + j * rh; g.fillStyle = [a, b, c][j % 3]; g.fillRect(60, y, W - 120, rh);
      const n = 12, w = (W - 120) / n;
      for (let i = 0; i < n; i++) {
        const x = 60 + (i + 0.5) * w; g.fillStyle = [d, a, d][j % 3];
        for (let k = 0; k < 5; k++) { const q = (5 - k) / 5; g.fillRect(x - w * 0.46 * q, y + rh * 0.5 - (k + 1) * rh * 0.085, w * 0.92 * q, rh * 0.17 * (k + 1)); if (k === 1) g.fillStyle = [b, c, a][j % 3]; if (k === 3) g.fillStyle = d; }
      }
    }
  },
  medallion(g, W, H, a, b, c, d) {
    g.fillStyle = b; g.fillRect(40, 40, W - 80, H - 80); g.fillStyle = d; g.fillRect(54, 54, W - 108, H - 108); g.fillStyle = b; g.fillRect(64, 64, W - 128, H - 128);
    for (let i = 0; i < 26; i++) for (const y of [100, H - 100]) { g.save(); g.translate(90 + i * (W - 180) / 25, y); g.fillStyle = i & 1 ? c : d; g.rotate(y < 200 ? 0 : Math.PI); petal(g, 0, 24, 46, 14); g.restore(); }
    for (let i = 1; i < 16; i++) for (const x of [100, W - 100]) { g.save(); g.translate(x, 100 + i * (H - 200) / 16); g.fillStyle = i & 1 ? c : d; g.rotate(x < 200 ? -Math.PI / 2 : Math.PI / 2); petal(g, 0, 24, 46, 14); g.restore(); }
    g.fillStyle = d; g.fillRect(138, 138, W - 276, H - 276); g.fillStyle = a; g.fillRect(146, 146, W - 292, H - 292);
    const r = rng(4); g.save(); g.beginPath(); g.rect(146, 146, W - 292, H - 292); g.clip();
    for (let j = 0; j < 9; j++) for (let i = 0; i < 14; i++) { g.save(); g.translate(170 + i * 58 + (j & 1) * 29, 175 + j * 56); g.rotate(r() * 6); g.fillStyle = [c, d, b][(r() * 3) | 0]; for (let q = 0; q < 5; q++) { g.rotate(1.2566); petal(g, 0, 0, 17, 6); } g.restore(); }
    g.translate(W / 2, H / 2); g.scale(1.45, 1);
    for (const [rad, col, n] of [[190, d, 16], [178, b, 16], [128, c, 12], [116, a, 12], [70, d, 8], [58, b, 8]]) { g.fillStyle = col; g.beginPath(); for (let t = 0; t <= 200; t++) { const an = t / 200 * Math.PI * 2, q = rad * (0.88 + 0.12 * Math.abs(Math.cos(an * n / 2))); g.lineTo(Math.cos(an) * q, Math.sin(an) * q); } g.fill(); }
    g.fillStyle = c; for (let q = 0; q < 12; q++) { g.rotate(Math.PI / 6); petal(g, 0, 0, 44, 8); } g.restore();
  },
  dhurrie(g, W, H, a, b, c, d) {
    const seq = [d, a, d, b, d, d, c, d, a, a, d, b, d, c], n = 28, w = (W - 60) / n; for (let i = 0; i < n; i++) { g.fillStyle = seq[i % 14]; g.fillRect(30 + i * w, 0, w + 1, H); }
  },
};
export function rugTexture(kind, a, b, c, d) {
  return memo(['rug', kind, a, b, c, d].join(), () => {
    const W = 1024, H = 700, cv = canvas(W, H), g = cv.getContext('2d'); g.fillStyle = d; g.fillRect(0, 0, W, H); RUGS[kind](g, W, H, a, b, c, d);
    const img = g.getImageData(0, 0, W, H), px = img.data, r = rng(3); for (let i = 0; i < px.length; i += 4) { const n = (r() - 0.5) * 34 + ((i / 4 / W | 0) % 3 === 0 ? -9 : 3); px[i] += n; px[i + 1] += n; px[i + 2] += n; } g.putImageData(img, 0, 0);
    const t = tex(cv, 0); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  });
}

export const cane = () => memo('cane', () => {
  const S = 256, c = canvas(S), g = c.getContext('2d'); g.fillStyle = '#7b5a36'; g.fillRect(0, 0, S, S); g.strokeStyle = '#d9b984'; g.lineWidth = 7; const n = 8, s = S / n;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, S); g.moveTo(0, i * s); g.lineTo(S, i * s); g.stroke(); }
  g.lineWidth = 5; g.strokeStyle = '#c7a26a'; for (let i = -n; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s + S, S); g.moveTo(i * s + S, 0); g.lineTo(i * s, S); g.stroke(); }
  return tex(c, 0.16);
});

export const garden = () => memo('garden', () => {
  const W = 1024, H = 512, c = canvas(W, H), g = c.getContext('2d'), r = rng(21);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#cfe3e6'); sky.addColorStop(0.45, '#fbf1da'); sky.addColorStop(1, '#dfe2b4'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.filter = 'blur(7px)';
  for (let i = 0; i < 900; i++) { const y = H * (0.42 + r() * 0.6), k = r(); g.fillStyle = `hsla(${70 + r() * 45} ${28 + r() * 28}% ${28 + k * 42}% / .55)`; g.beginPath(); g.ellipse(r() * W, y, 8 + r() * 34, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(226,120,120,.6)'; for (let i = 0; i < 40; i++) dot(g, r() * W, H * (0.55 + r() * 0.35), 4 + r() * 7);
  const t = tex(c, 0); return t;
});
