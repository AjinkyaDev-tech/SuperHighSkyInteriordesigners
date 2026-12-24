import { ROOMS, MOODS, COLOURS, WOODS, METALS, FINISHES, FLOORS, RUGS, LIGHTS } from './room/options.js';
import { stateFor } from './room/rooms.js';
import { floorTexture, printCanvas, rugTexture, fluted } from './room/textures.js';
import { Viewer } from './room/viewer.js';

const $ = s => document.querySelector(s), h = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e && k !== 'style' ? (e[k] = props[k]) : e.setAttribute(k, props[k]); e.append(...kids); return e; };
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };

/* ---------- state and links ---------- */
const COLOUR_KEYS = ['wall', 'accent', 'uphol', 'wood', 'metal', 'curtain'], LISTS = { finish: FINISHES, floor: FLOORS, rug: RUGS, light: LIGHTS }, FLAGS = ['plants', 'art', 'lamps'];
const encode = (room, s) => { const q = new URLSearchParams({ room, piece: s.piece }); for (const k of COLOUR_KEYS) q.set(k, s[k].slice(1)); for (const k in LISTS) q.set(k, s[k]); for (const k of FLAGS) q.set(k, +s[k]); return '/studio?' + q; };
function decode(q) {
  const room = ROOMS.some(r => r.id === q.get('room')) ? q.get('room') : 'living', s = stateFor(room), m = MOODS.find(m => m.id === q.get('mood')); if (m) Object.assign(s, m.set);
  for (const k of COLOUR_KEYS) if (/^[0-9a-f]{6}$/i.test(q.get(k) || '')) s[k] = '#' + q.get(k).toLowerCase(); for (const k in LISTS) if (LISTS[k].some(o => o.id === q.get(k))) s[k] = q.get(k); for (const k of FLAGS) if (q.has(k)) s[k] = q.get(k) === '1';
  const p = Number(q.get('piece')); if (Number.isInteger(p) && p >= 0 && p < ROOMS.find(r => r.id === room).pieces.length) s.piece = p; return { room, s };
}
let { room, s: state } = decode(new URLSearchParams(location.search)), cat = 'mood', viewer, busy = false, comparing = false;
const designs = { [room]: state }, history = {}; const hist = () => history[room] ??= { past: [], next: [] };

/* ---------- panel ---------- */
const CATS = [
  ['mood', 'Moods', 'M12 3c5 0 9 3.6 9 8 0 3-2.3 4.5-4.5 4.5H14c-1.500 0-2 1.500-1 2.500s.3 3-1 3c-5 0-9-4-9-9s4-9 9-9ZM7.500 11h.01M10 7h.01M15 7h.01'], ['walls', 'Walls', 'M4 21V11c0-4 4-5 8-8 4 3 8 4 8 8v10ZM9 21v-6c0-1.500 1.500-2 3-3 1.500 1 3 1.500 3 3v6'], ['floor', 'Floor', 'm12 4 9 5-9 5-9-5ZM3 14l9 5 9-5'],
  ['furniture', 'Furniture', 'M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3ZM6 17v2M18 17v2'], ['fabric', 'Fabric', 'M5 3h14M7 3c0 6-1 12-2 18M17 3c0 6 1 12 2 18M12 3v18M5 21h14'], ['details', 'Details', 'M12 3v5M7 14a5 5 0 0 1 10 0ZM10 17a2 2 0 0 0 4 0'], ['light', 'Light', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19'], ['saved', 'Saved', 'M7 3h10v18l-5-4-5 4Z'],
];
const SLOT_CAT = { wall: 'walls', accent: 'walls', floor: 'floor', rug: 'floor', rugEdge: 'floor', uphol: 'fabric', print: 'fabric', print2: 'fabric', accentCloth: 'fabric', curtain: 'fabric', joinery: 'fabric', wood: 'furniture', cane: 'furniture', metal: 'details', leaf: 'details', stem: 'details', clay: 'details', glaze: 'details', shade: 'light', glow: 'light', caneShade: 'light', garden: 'light' };
const label = i => i.startsWith('art') || i === 'mat' ? 'details' : SLOT_CAT[i];

const thumbs = new Map(), thumb = (key, make) => { if (!thumbs.has(key)) { const src = make(), c = h('canvas', { width: 220, height: 140 }); c.getContext('2d').drawImage(src, 0, 0, src.width * 0.62, src.width * 0.4, 0, 0, 220, 140); thumbs.set(key, c.toDataURL('image/jpeg', 0.8)); } return `background-image:url(${thumbs.get(key)})`; };
const flat = hex => { const c = h('canvas', { width: 64, height: 64 }), g = c.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 64, 64); return c; };
function swatches(title, key, list) {
  const now = list.find(c => c.hex === state[key]), box = h('div', { className: 'sws' });
  for (const c of list) box.append(h('button', { type: 'button', title: c.name, 'aria-label': c.name, 'aria-pressed': String(c.hex === state[key]), style: 'background:' + c.hex, 'data-k': key + c.hex, onclick: () => set({ [key]: c.hex }) }));
  if (list === COLOURS) { const inp = h('input', { type: 'color', value: state[key], 'aria-label': 'Custom colour for ' + title.toLowerCase() }); let before; inp.oninput = () => { before ??= { ...state }; state = designs[room] = { ...state, [key]: inp.value }; viewer.update(state); }; inp.onchange = () => { const v = inp.value; if (before) { state = designs[room] = before; before = null; } set({ [key]: v }); }; box.append(h('label', { title: 'Any colour', 'aria-pressed': String(!now) }, inp)); }
  return [h('h3', {}, title, h('em', {}, now ? now.name : state[key])), box];
}
const tiles = (title, key, list, style) => [h('h3', {}, title), h('div', { className: 'tiles' }, ...list.map(o => h('button', { type: 'button', 'aria-pressed': String(state[key] === o.id), 'data-k': key + o.id, onclick: () => set({ [key]: o.id }) }, h('i', { style: style(o) }), o.name)))];
const row = (text, on, fn, k) => h('button', { type: 'button', 'aria-pressed': String(on), onclick: fn, 'data-k': k }, text, h('span', {}, on ? 'On' : 'Off'));
const PANELS = {
  mood: () => [h('h2', {}, 'Moods'), h('p', {}, 'A full palette in one tap. Adjust anything afterwards.'), h('div', { className: 'moods' }, ...MOODS.map(m => h('button', { type: 'button', 'data-k': m.id, 'aria-pressed': String(Object.keys(m.set).every(k => state[k] === m.set[k])), onclick: () => set(room === 'kitchen' ? { ...m.set, rug: state.rug } : m.set) }, h('i', {}, ...['accent', 'uphol', 'wall', 'wood', 'metal'].map(k => h('b', { style: 'background:' + m.set[k] }))), h('span', {}, m.name))))],
  walls: () => [h('h2', {}, 'Walls'), ...swatches('Room colour', 'wall', COLOURS), ...swatches('Feature wall', 'accent', COLOURS), ...tiles('Feature finish', 'finish', FINISHES, o => thumb('fin' + o.id + (o.id === 'fluted' ? '' : state.accent), () => o.id === 'paint' ? flat(state.accent) : o.id === 'fluted' ? fluted().map.image : printCanvas(o.id, state.accent, '#f3e2c0', '#c99a45', 256)))],
  floor: () => [h('h2', {}, 'Floor'), ...tiles('Material', 'floor', FLOORS, o => thumb('fl' + o.id, () => floorTexture(o.id).map.image)), ...tiles('Rug', 'rug', RUGS, o => o.id === 'none' ? 'background:var(--cream-2)' : thumb('rug' + o.id + state.uphol + state.accent, () => rugTexture(o.id, state.uphol, state.accent, '#d9a441', '#efe0c4').image))],
  furniture: () => [h('h2', {}, 'Furniture'), h('h3', {}, 'Main piece'), h('div', { className: 'list' }, ...ROOMS.find(r => r.id === room).pieces.map((p, i) => h('button', { type: 'button', 'aria-pressed': String(i === state.piece), 'data-k': 'p' + i, onclick: () => set({ piece: i }) }, p.name))), ...swatches('Wood', 'wood', WOODS)],
  fabric: () => [h('h2', {}, 'Fabric'), ...swatches(room === 'kitchen' ? 'Cabinets and seats' : 'Upholstery', 'uphol', COLOURS), ...(room === 'kitchen' ? [] : swatches('Curtains', 'curtain', COLOURS))],
  details: () => [h('h2', {}, 'Details'), ...swatches('Metal', 'metal', METALS), h('h3', {}, 'Show'), h('div', { className: 'list' }, row('Plants', state.plants, () => set({ plants: !state.plants }), 'plants'), row('Art', state.art, () => set({ art: !state.art }), 'art'), row('Lamps', state.lamps, () => set({ lamps: !state.lamps }), 'lamps'))],
  light: () => [h('h2', {}, 'Light'), h('p', {}, 'See how your colours behave through the day.'), ...tiles('Time of day', 'light', LIGHTS, o => 'background:' + { morning: 'linear-gradient(160deg,#fdebc9,#f3cfa0)', golden: 'linear-gradient(160deg,#ffd27d,#d9793f)', monsoon: 'linear-gradient(160deg,#c7d3d4,#7f9291)', evening: 'linear-gradient(160deg,#2c3355,#c9803c)' }[o.id])],
  saved: () => { const list = store.get('shs-designs', []); return [h('h2', {}, 'Saved designs'), h('p', {}, 'Kept on this device.'), h('div', { className: 'list', style: 'margin-top:20px' }, ...(list.length ? list.map((d, i) => h('div', { className: 'sv' }, h('button', { type: 'button', onclick: () => openLink(d.url) }, d.name), h('button', { type: 'button', className: 'del', 'aria-label': 'Delete ' + d.name, onclick: () => { list.splice(i, 1); store.set('shs-designs', list); panel(); } }, '×'))) : [h('p', { className: 'empty' }, 'Nothing saved yet. Use “Save design” under the room.')]))]; },
};
function panel(top) {
  const o = $('#opts'), focus = document.activeElement?.dataset?.k, y = o.scrollTop; o.replaceChildren(...PANELS[cat]()); o.scrollTop = top ? 0 : y;
  for (const b of $('#cats').children) { const on = b.dataset.id === cat; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on) o.setAttribute('aria-labelledby', b.id); } if (focus) o.querySelector(`[data-k="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
}
const openCat = c => { cat = c; panel(true); const b = $(`#cat-${c}`), box = $('#cats'); box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); };
CATS.forEach(([id, name, d]) => { const b = h('button', { type: 'button', role: 'tab', id: 'cat-' + id, 'data-id': id, 'aria-controls': 'opts', onclick: () => openCat(id) }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${name}`; $('#cats').append(b); });
$('#cats').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (CATS.findIndex(c => c[0] === cat) + d + CATS.length) % CATS.length; openCat(CATS[i][0]); $('#cats').children[i].focus(); });

/* ---------- changes ---------- */
function set(patch, record = true) {
  if (busy) return; stopCompare(); if (record) { const H = hist(); H.past.push(state); if (H.past.length > 60) H.past.shift(); H.next = []; }
  state = designs[room] = { ...state, ...patch }; viewer.update(state); sync(); panel();
}
function sync() { const url = encode(room, state), H = hist(); window.history.replaceState(null, '', url); $('#book').href = '/?design=' + encodeURIComponent(url) + '#consult'; $('#undo').disabled = !H.past.length; $('#redo').disabled = !H.next.length; for (const b of $('#rooms').children) { const on = b.dataset.id === room, box = $('#rooms'); b.setAttribute('aria-pressed', String(on)); if (on) box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2 }); } const r = ROOMS.find(r => r.id === room); $('#title strong').textContent = r.name; $('#title span').textContent = r.hindi; }
const step = (a, b) => { const H = hist(); if (busy || !H[a].length) return; H[b].push(state); set(H[a].pop(), false); };
$('#undo').onclick = () => step('past', 'next'); $('#redo').onclick = () => step('next', 'past');
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); e.shiftKey ? step('next', 'past') : step('past', 'next'); } });

const wait = ms => new Promise(r => setTimeout(r, ms));
async function go(id, next) {
  if (busy) return; busy = true; stopCompare(); const w = $('#wipe'); w.className = 'wipe'; void w.offsetWidth; w.classList.add('in'); await wait(680);
  room = id; state = designs[id] = next || designs[id] || stateFor(id); sync(); panel(); await wait(30);
  try { await viewer.show(id, state); } finally { w.className = 'wipe in out'; busy = false; } await wait(780); if (!busy) w.className = 'wipe';
}
const openLink = url => { const d = decode(new URLSearchParams(url.split('?')[1])); if (d.room === room) set(d.s); else go(d.room, d.s); };
ROOMS.forEach(r => $('#rooms').append(h('button', { type: 'button', 'data-id': r.id, onclick: () => r.id !== room && go(r.id) }, r.name)));

let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
function stopCompare() { if (!comparing) return; comparing = false; $('#compare').setAttribute('aria-pressed', 'false'); $('#compare').textContent = 'Compare with original'; viewer.update(state); }
$('#compare').onclick = () => { if (busy) return; if (comparing) return stopCompare(); comparing = true; $('#compare').setAttribute('aria-pressed', 'true'); $('#compare').textContent = 'Back to my design'; viewer.update(stateFor(room)); };
$('#save').onclick = () => { const list = store.get('shs-designs', []), r = ROOMS.find(r => r.id === room), n = list.filter(d => d.name.startsWith(r.name)).length + 1; list.unshift({ name: `${r.name} ${n}`, url: encode(room, state) }); const ok = store.set('shs-designs', list.slice(0, 24)); toast(ok ? 'Saved on this device' : 'This browser blocked saving. Copy the link instead.'); if (cat === 'saved') panel(); };
$('#share').onclick = async () => { const url = location.origin + encode(room, state); try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { prompt('Copy this link', url); } };
$('#photo').onclick = async () => { const b = await viewer.picture(), a = h('a', { href: URL.createObjectURL(b), download: `superhighsky-${room}.jpg` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Picture downloaded'); };
$('#reset').onclick = () => { set(stateFor(room)); toast('Back to the original. Undo brings yours back.'); };

/* ---------- start ---------- */
const wipe = $('#wipe'); wipe.classList.add('in', 'first'); sync(); panel(true);
try {
  await Promise.all([document.fonts.ready, wait(60)]); viewer = new Viewer($('#gl')); window.viewer = viewer; await viewer.show(room, state);
  viewer.addEventListener('pick', e => { const c = label(e.detail); if (c) openCat(c); }); viewer.addEventListener('hover', e => $('#gl').classList.toggle('hot', !!(e.detail && label(e.detail)))); viewer.addEventListener('touch', () => $('#tip').classList.add('gone'), { once: true });
  wipe.classList.remove('first'); void wipe.offsetWidth; wipe.classList.add('out'); setTimeout(() => { if (!busy) wipe.className = 'wipe'; }, 800); setTimeout(() => $('#tip').classList.add('gone'), 9000);
} catch (e) { console.error(e); $('#wipe p').textContent = 'This device can’t show the 3D room.'; busy = true; }
