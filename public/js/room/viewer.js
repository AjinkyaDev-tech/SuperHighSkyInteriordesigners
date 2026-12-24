// Live 3D view: lighting moods, camera, picking and animated material changes.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeMaterials, applyState, buildRoom, toggle, VIEWS } from './rooms.js';

const LIGHT = { // sun colour/power, elevation, azimuth, sky fill, env, garden, lamps, glow, exposure
  morning: { sun: '#ffe3bd', p: 7.5, e: 34, a: 28, sky: '#fff4e2', g: '#ecd3b4', h: 0.95, env: 0.3, garden: '#ffffff', lamp: 1.5, exp: 1.0 },
  golden: { sun: '#ffb468', p: 8.5, e: 22, a: 34, sky: '#ffe2bd', g: '#dcb088', h: 0.78, env: 0.24, garden: '#ffd9a0', lamp: 3, exp: 1.02 },
  monsoon: { sun: '#dbe8f2', p: 0.7, e: 50, a: 20, sky: '#e3edf0', g: '#c4c1b2', h: 1.05, env: 0.34, garden: '#a9bcb8', lamp: 5, exp: 0.98 },
  evening: { sun: '#7f95d8', p: 0.35, e: 40, a: 30, sky: '#8d8fb5', g: '#5b3d2c', h: 0.36, env: 0.13, garden: '#232c4a', lamp: 9, exp: 1.1 },
};
const ease = t => 1 - (1 - t) ** 3, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Viewer extends EventTarget {
  constructor(canvas) {
    super(); this.canvas = canvas; this.tweens = new Set(); this.dirty = 3;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#f6e8cd'); const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(52, 1, 0.1, 60); this.mats = makeMaterials();
    this.sun = new THREE.DirectionalLight(); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03; this.sun.shadow.radius = 3; Object.assign(this.sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 34 });
    this.hemi = new THREE.HemisphereLight(); this.fill = new THREE.DirectionalLight('#fff1dc', 0.55); this.fill.position.set(2, 3, 6); this.lamps = Array.from({ length: 4 }, () => new THREE.PointLight('#ffb867', 0, 7, 1.8)); this.scene.add(this.sun, this.sun.target, this.hemi, this.fill, ...this.lamps);
    const c = this.controls = new OrbitControls(this.cam, canvas); Object.assign(c, { enableDamping: true, dampingFactor: 0.07, enablePan: false, rotateSpeed: -0.32, zoomSpeed: 0.6 }); c.addEventListener('change', () => { this.dirty = 2; });
    this.fine = matchMedia('(min-width: 901px) and (pointer: fine)').matches;
    if (this.fine) { this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); this.composer.addPass(new RenderPass(this.scene, this.cam)); this.ao = new GTAOPass(this.scene, this.cam, 4, 4); this.ao.updateGtaoMaterial({ radius: 0.3, distanceExponent: 1.6, thickness: 0.6, scale: 1.1, samples: 16 }); this.ao.updatePdMaterial({ radius: 4, samples: 16 }); this.ao.blendIntensity = 0.75; this.composer.addPass(this.ao); this.composer.addPass(new OutputPass()); }
    new ResizeObserver(() => this.resize()).observe(canvas); this.resize(); this.picker(); r.setAnimationLoop(t => this.frame(t));
  }
  resize() { const { clientWidth: w, clientHeight: h } = this.canvas; if (!w || !h) return; const d = Math.min(devicePixelRatio, this.fine ? 1.75 : 2); this.renderer.setPixelRatio(d); this.renderer.setSize(w, h, false); this.composer?.setPixelRatio(d); this.composer?.setSize(w, h); this.cam.aspect = w / h; if (this.view) this.cam.fov = this.fov(); this.cam.updateProjectionMatrix(); this.dirty = 3; }
  // keep the horizontal field wide enough on tall phones
  fov() { const v = this.view.fov, min = 58; const hz = 2 * Math.atan(Math.tan(v * Math.PI / 360) * this.cam.aspect) * 180 / Math.PI; return hz >= min ? v : Math.min(78, 2 * Math.atan(Math.tan(min * Math.PI / 360) / this.cam.aspect) * 180 / Math.PI); }
  tween(ms, fn, done) { if (calm) { fn(1); done?.(); this.dirty = 3; return; } const t = { t0: performance.now(), ms, fn, done }; this.tweens.add(t); return t; }
  frame(now) {
    for (const t of this.tweens) { const k = Math.min(1, Math.max(0, (now - t.t0) / t.ms)); t.fn(ease(k)); this.dirty = 3; if (k === 1) { this.tweens.delete(t); t.done?.(); } }
    this.controls.update(); if (this.dirty > 0) { this.dirty--; this.draw(); }
  }
  draw() { if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.cam); }
  colour(mat, hex) { const to = new THREE.Color(hex); if (mat.color.equals(to)) return; const from = mat.color.clone(); if (mat.userData.tw) this.tweens.delete(mat.userData.tw); mat.userData.tw = this.tween(650, k => mat.color.lerpColors(from, to, k)); }
  lighting(id, instant) {
    const L = LIGHT[id], s = this.sun, e = L.e * Math.PI / 180, a = L.a * Math.PI / 180, from = { sun: s.color.clone(), p: s.intensity, pos: s.position.clone(), sky: this.hemi.color.clone(), g: this.hemi.groundColor.clone(), h: this.hemi.intensity, env: this.scene.environmentIntensity, garden: this.mats.garden.color.clone(), lamp: this.lampPower ?? 0, exp: this.renderer.toneMappingExposure };
    const to = { pos: new THREE.Vector3(-Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a) * 0.55).multiplyScalar(15) }, mix = (x, y, k) => x + (y - x) * k, c = h => new THREE.Color(h);
    const go = k => { s.color.lerpColors(from.sun, c(L.sun), k); s.intensity = mix(from.p, L.p, k); s.position.lerpVectors(from.pos, to.pos, k); this.hemi.color.lerpColors(from.sky, c(L.sky), k); this.hemi.groundColor.lerpColors(from.g, c(L.g), k); this.hemi.intensity = mix(from.h, L.h, k); this.fill.intensity = this.hemi.intensity * 0.5; this.scene.environmentIntensity = mix(from.env, L.env, k); this.mats.garden.color.lerpColors(from.garden, c(L.garden), k); this.lampPower = mix(from.lamp, L.lamp, k); this.renderer.toneMappingExposure = mix(from.exp, L.exp * 1.18, k); this.lampUpdate(); this.renderer.shadowMap.needsUpdate = true; };
    if (instant) { go(1); this.dirty = 3; } else this.tween(1100, go);
  }
  lampUpdate() { const on = this.state?.lamps ?? true, list = this.room?.userData.lights || []; this.lamps.forEach((l, i) => { l.intensity = on && list[i] ? this.lampPower * list[i][3] : 0; }); const k = on ? 0.35 + this.lampPower * 0.09 : 0; this.mats.shade.emissiveIntensity = k; this.mats.glow.emissiveIntensity = 1 + this.lampPower * 0.4; this.mats.caneShade.emissiveIntensity = k * 0.6; }

  async show(id, state, { enter = true } = {}) {
    this.state = { ...state }; if (this.room) this.drop(this.room); this.tweens.clear();
    applyState(this.mats, state); this.room = buildRoom(id, state, this.mats); this.id = id; this.scene.add(this.room); this.placeLamps(); this.lighting(state.light, true);
    const v = this.view = VIEWS[id], c = this.controls, at = new THREE.Vector3(...v.at), pos = new THREE.Vector3(...v.pos); this.cam.fov = this.fov(); this.cam.updateProjectionMatrix();
    c.enabled = true; c.minAzimuthAngle = -Infinity; c.maxAzimuthAngle = Infinity; c.target.copy(at); this.cam.position.copy(pos); const sp = new THREE.Spherical().setFromVector3(pos.clone().sub(at)); this.home = { pos, at, sp };
    const lim = () => { c.minAzimuthAngle = sp.theta - 0.42; c.maxAzimuthAngle = sp.theta + 0.42; c.minPolarAngle = sp.phi - 0.24; c.maxPolarAngle = Math.min(1.56, sp.phi + 0.13); c.minDistance = sp.radius * 0.5; c.maxDistance = sp.radius * 1.06; };
    lim(); this.renderer.shadowMap.needsUpdate = true; this.draw();
    if (enter && !calm) { c.enabled = false; const p0 = pos.clone().add(new THREE.Vector3(0.5, 0.35, 1.1)); c.maxDistance = 99; this.cam.position.copy(p0); this.tween(1900, k => this.cam.position.lerpVectors(p0, pos, k), () => { c.enabled = true; lim(); }); }
  }
  placeLamps() { (this.room.userData.lights || []).slice(0, 4).forEach((p, i) => this.lamps[i].position.set(p[0], p[1], p[2])); this.lampUpdate(); }
  drop(o) { this.scene.remove(o); o.traverse(m => m.geometry?.dispose()); }
  update(state) {
    const old = this.state; this.state = { ...state };
    applyState(this.mats, state, (m, h) => this.colour(m, h));
    if (old.piece !== state.piece) { const prev = this.room; this.room = buildRoom(this.id, state, this.mats); this.scene.add(this.room); this.drop(prev); this.placeLamps(); const g = this.room.userData.groups.piece; this.tween(700, k => { g.position.y = (1 - k) * 0.5; g.scale.setScalar(0.94 + 0.06 * k); this.renderer.shadowMap.needsUpdate = true; }); }
    else toggle(this.room, state);
    if (old.light !== state.light) this.lighting(state.light); else this.lampUpdate(); this.renderer.shadowMap.needsUpdate = true; this.dirty = 3;
  }
  turn(dx, dy) { const c = this.controls, s = new THREE.Spherical().setFromVector3(this.cam.position.clone().sub(c.target)); s.theta = THREE.MathUtils.clamp(s.theta + dx, c.minAzimuthAngle, c.maxAzimuthAngle); s.phi = THREE.MathUtils.clamp(s.phi + dy, c.minPolarAngle, c.maxPolarAngle); this.cam.position.setFromSpherical(s).add(c.target); this.dirty = 2; }
  picker() {
    const ray = new THREE.Raycaster(), p = new THREE.Vector2(), el = this.canvas; let down, last = 0;
    const hit = e => { const b = el.getBoundingClientRect(); p.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(p, this.cam); if (!this.room) return null; const vis = []; this.room.traverseVisible(o => o.isMesh && vis.push(o)); return ray.intersectObjects(vis, false)[0]?.object.userData.slot || null; };
    const emit = (n, d) => this.dispatchEvent(new CustomEvent(n, { detail: d }));
    el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; el.classList.add('drag'); emit('touch'); });
    addEventListener('pointerup', e => { el.classList.remove('drag'); if (down && e.target === el && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const s = hit(e); if (s) emit('pick', s); } down = null; });
    el.addEventListener('pointermove', e => { if (down || e.pointerType === 'touch' || performance.now() - last < 90) return; last = performance.now(); emit('hover', hit(e)); });
    el.addEventListener('keydown', e => { const k = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[e.key]; if (k) { e.preventDefault(); this.turn(...k); } });
  }
  picture() { this.draw(); return new Promise(r => this.canvas.toBlob(r, 'image/jpeg', 0.93)); }
}
