import { toggleAmbience } from './ambience.js';
const { gsap, ScrollTrigger, SplitText, Lenis } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 820px)').matches;

/* ---------- content built from data ---------- */
const MATERIALS = [
  ['makrana', 'Makrana marble', 'The white stone of Rajasthan. Cool all summer, and it bounces daylight deep into a room.'],
  ['athangudi', 'Athangudi tile', 'Poured by hand on glass in Tamil Nadu, so every tile is slightly its own.'],
  ['buta', 'Block print', 'A single flower carved in wood, pressed thousands of times by eye.'],
  ['teak', 'Teak herringbone', 'Warm underfoot and forgiving. It deepens in colour as the years go by.'],
  ['terracotta', 'Terracotta', 'Fired earth in a hexagon. Best barefoot, on the way to a garden.'],
  ['cane', 'Woven cane', 'Lets air and light through, on chair backs, doors and lampshades.'],
];
const strip = $('#strip');
MATERIALS.forEach(([id, name, text], i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sw' + (i ? '' : ' on'); b.setAttribute('aria-pressed', String(!i)); b.setAttribute('aria-label', name);
  b.innerHTML = `<div class="t" style="background-image:url(/img/m-${id}.webp)"></div><div class="d"><b>${name}</b><span>${text}</span></div>`;
  const open = () => $$('.sw', strip).forEach(s => { s.classList.toggle('on', s === b); s.setAttribute('aria-pressed', String(s === b)); });
  b.addEventListener('click', open); b.addEventListener('focus', open); if (matchMedia('(hover: hover)').matches && !small) b.addEventListener('mouseenter', open); strip.append(b);
});

const NS = 'http://www.w3.org/2000/svg', el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; };
[['kitchen', 'Kitchen', 0, 21, 230, 209, '6.4 × 5.8 m', 158], ['dining', 'Dining', 230, 7, 223, 223, '6.2 × 6.2 m', 150], ['living', 'Living', 453, 0, 245, 230, '6.8 × 6.4 m', 156], ['bedroom', 'Bedroom', 0, 360, 223, 223, '6.2 × 6.2 m', 440], ['study', 'Reading', 489, 360, 209, 209, '5.8 × 5.8 m', 522]].forEach(([id, n, x, y, w, h, d, ty]) => {
  const a = el('a', { href: '/studio?room=' + id, 'aria-label': n + ', open in the studio' }); a.append(el('rect', { class: 'hit', x, y, width: w, height: h }), el('text', { x: x + w / 2, y: ty }, n), el('text', { class: 'dim', x: x + w / 2, y: ty + 20 }, d)); $('#labels').append(a);
});
$('#labels').append(el('text', { x: 338, y: 325 }, 'Verandah'), el('text', { x: 355, y: 476, style: 'font-size:18px' }, 'Garden'));

$('#sound').addEventListener('click', e => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); toggleAmbience(on); });

/* ---------- consultation form ---------- */
const form = $('#form'), q = new URLSearchParams(location.search), design = q.get('design') || '';
if (/^\/studio\?/.test(design)) { $('#attached').classList.add('on'); $('#attached a').href = design; const r = new URLSearchParams(design.split('?')[1]).get('room'); if (r && [...$('#room').options].some(o => o.value === r)) $('#room').value = r; }
form.addEventListener('submit', async e => {
  e.preventDefault(); const btn = $('button', form); btn.disabled = true; btn.textContent = 'Sending…';
  const show = (errors = {}, msg = '') => { for (const k of ['name', 'email', 'phone', 'room']) { $('#e-' + k).textContent = errors[k] || ''; $('#' + k).setAttribute('aria-invalid', String(!!errors[k])); } $('#e-form').textContent = msg; const first = Object.keys(errors)[0]; if (first) $('#' + first)?.focus(); };
  try {
    const r = await fetch('/api/consultations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), design: /^\/studio\?/.test(design) ? design : '' }) }), j = await r.json().catch(() => ({}));
    if (r.ok) { form.innerHTML = '<p class="done" role="status" tabindex="-1">Thank you. Your request is with us, and we’ll be in touch by email.</p>'; $('.done').focus(); return; }
    show(j.errors, j.errors ? '' : j.message || 'We could not send that. Please try again.');
  } catch { show({}, 'You seem to be offline. Your details are still here, so try again in a moment.'); }
  btn.disabled = false; btn.textContent = 'Send request';
});

/* ---------- moods ---------- */
const CHIPS = [['#d08f7c', '#b0573c', '#efe6da', '#7d4a2c'], ['#d79a2b', '#1f6664', '#bb6c4b', '#c08a52'], ['#1f6664', '#d79a2b', '#8f9c74', '#573c2b'], ['#33456e', '#f1e4cd', '#c4754c', '#c08a52'], ['#5b3048', '#c4607a', '#3a5446', '#d08f7c']], MOOD_IDS = ['haveli', 'turmeric', 'peacock', 'indigo', 'jamun'];
let mood = -1; const setMood = i => { if (i === mood) return; mood = i; $$('#chips i').forEach((c, k) => { c.style.background = CHIPS[i][k]; }); $('#moodlink').href = '/studio?room=living&mood=' + MOOD_IDS[i]; gsap.to('#names div', { yPercent: -100 * i, duration: calm ? 0 : 0.7, ease: 'power3.out' }); }; setMood(0);

if (!calm) motion();

function motion() {
  /* smooth scrolling */
  const lenis = new Lenis({ lerp: 0.09, anchors: true }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  const head = $('#head'); lenis.on('scroll', ({ direction, scroll }) => { head.classList.toggle('away', direction === 1 && scroll > innerHeight); head.classList.toggle('solid', scroll > innerHeight * 0.6); });

  /* walkthrough frames: coarse pass first so scrubbing works early, then fill in */
  const TOTAL = 72, step = small || navigator.connection?.saveData ? 2 : 1, frames = new Array(TOTAL), cv = $('#seq'), g = cv.getContext('2d'); let cur = 0, drawn = -1;
  const load = i => new Promise(res => { const im = new Image(); im.onload = () => { frames[i] = im; if (Math.abs(i - cur) < 9) drawn = -1; res(); }; im.onerror = res; im.src = `/seq/${String(i).padStart(3, '0')}.webp`; });
  const near = (i, dir) => { for (let k = i; k >= 0 && k < TOTAL; k += dir) if (frames[k]) return k; return -1; };
  const fit = () => { const d = Math.min(devicePixelRatio, 1.5); cv.width = innerWidth * d; cv.height = $('.walk .pin').clientHeight * d; drawn = -1; };
  const paint = im => { const s = Math.max(cv.width / im.width, cv.height / im.height), w = im.width * s, h = im.height * s; g.drawImage(im, (cv.width - w) * (small ? 0.62 - 0.12 * Math.min(1, shown / 40) : 0.5), (cv.height - h) / 2, w, h); };
  // blend neighbouring frames while moving, then settle on a single crisp frame
  let shown = 0, last = 0;
  const draw = () => {
    const still = Math.abs(cur - last) < 0.03; last = cur; shown += ((still ? Math.round(cur / step) * step : cur) - shown) * 0.3; if (still && Math.abs(shown - Math.round(shown)) < 0.02) shown = Math.round(shown);
    if (Math.abs(shown - drawn) < 0.004) return;
    const a = near(Math.min(TOTAL - 1, Math.floor(shown)), -1), b = near(Math.min(TOTAL - 1, Math.ceil(shown)), 1); if (a < 0) return;
    drawn = shown; g.globalAlpha = 1; paint(frames[a]); if (b > a && b - a <= step) { g.globalAlpha = (shown - a) / (b - a); paint(frames[b]); g.globalAlpha = 1; }
  };
  fit(); addEventListener('resize', fit); gsap.ticker.add(draw);

  const order = []; for (const s of [8, 4, 2, 1]) if (s >= step) for (let i = 0; i < TOTAL; i += s) if (!order.includes(i)) order.push(i); if (!order.includes(TOTAL - 1)) order.push(TOTAL - 1);
  const first = order.slice(0, 9), rest = order.slice(9), loader = $('#load'), pct = $('#pct'), arch = $('#load path'); loader.hidden = false; gsap.set(arch, { strokeDasharray: 1, strokeDashoffset: 1 });
  let n = 0; const bump = () => { n++; pct.textContent = Math.round(n / first.length * 100); gsap.to(arch, { strokeDashoffset: 1 - n / first.length, duration: 0.3 }); };
  const intro = () => { if (intro.done) return; intro.done = true; cv.hidden = false; $('#poster').hidden = true; draw(); const split = SplitText.create('.hero h1', { type: 'lines', mask: 'lines', linesClass: 'sl' });
    gsap.timeline().to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut', delay: 0.15 }).set(loader, { display: 'none' }).from('#view', { scale: 1.14, duration: 1.8, ease: 'expo.out' }, 0.45).from(split.lines, { yPercent: 105, duration: 1.2, stagger: 0.12, ease: 'expo.out' }, 0.75).from('.hero p,.hero .cta,.facts>div', { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', clearProps: 'all' }, 1.05); };
  Promise.all(first.map(i => load(i).then(bump))).then(intro); setTimeout(intro, 5000);
  addEventListener('load', async () => { for (let i = 0; i < rest.length; i += 6) await Promise.all(rest.slice(i, i + 6).map(load)); });

  const narrow = small, tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#walk', start: 'top top', end: 'bottom bottom', scrub: 0.6 } }), st = { f: 0 }, caps = $$('.cap');
  tl.to(st, { f: TOTAL - 1, duration: 10, onUpdate: () => { cur = st.f; } }, 0).to('.prog i', { scaleY: 1, duration: 10 }, 0).to('#hero', { yPercent: -30, autoAlpha: 0, duration: 1.1 }, 0.35).to('#veil', { autoAlpha: 0, duration: 1.2 }, 0.4);
  [[1.9, 0], [4.4, 1], [6.9, 2]].forEach(([t, i]) => tl.fromTo(caps[i], { autoAlpha: 0, y: 70, clipPath: 'inset(100% 0% 0% 0%)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6 }, t).to(caps[i], { y: -50, autoAlpha: 0, duration: 0.5 }, t + 1.75));
  tl.fromTo('#view', { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)' }, { clipPath: narrow ? 'inset(16% 14% 14% 14% round 40vw 40vw 0vw 0vw)' : 'inset(10% 35% 0% 35% round 20vw 20vw 0vw 0vw)', duration: 2 }, 9.3).to('.out span', { opacity: 1, duration: 0.7 }, 10.5).from('.out span:first-child', { x: 120, duration: 1.1 }, 10.2).from('.out span:last-child', { x: -120, duration: 1.1 }, 10.2);

  /* type */
  document.fonts.ready.then(() => {
    $$('[data-words]').forEach(h => { const s = SplitText.create(h, { type: 'words', wordsClass: 'w' }); gsap.from(s.words, { opacity: 0.14, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: h, start: 'top 78%', end: 'bottom 45%', scrub: true } }); });
    $$('[data-lines]').forEach(h => SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'sl', autoSplit: true, onSplit: s => gsap.from(s.lines, { yPercent: 110, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 82%' } }) }));
    ScrollTrigger.refresh();
  });
  $$('[data-rise]').forEach(e => gsap.from(e, { y: 40, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 85%' } }));
  $$('.vision figure').forEach((f, i) => { gsap.from(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 82%' } }); gsap.fromTo($('img', f), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }); if (i) gsap.fromTo(f, { y: 90 }, { y: -90, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }); });

  /* rooms: sideways on wide screens */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    const track = $('#track'), dist = () => track.scrollWidth - innerWidth, move = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#rooms', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.5, invalidateOnRefresh: true, refreshPriority: 1 } });
    $$('.room').forEach(r => { gsap.fromTo($('img', r), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: r, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } }); gsap.from($('.meta', r), { y: 40, autoAlpha: 0, duration: 0.8, scrollTrigger: { trigger: r, containerAnimation: move, start: 'left 70%', toggleActions: 'play none none reverse' } }); });
    // keyboard users: bring a focused room into view
    const onFocus = e => { const r = e.target.closest('.room'), t = move.scrollTrigger; if (r) lenis.scrollTo(t.start + Math.min(dist(), Math.max(0, r.offsetLeft - innerWidth * 0.15)), { immediate: true }); }; track.addEventListener('focusin', onFocus); return () => track.removeEventListener('focusin', onFocus);
  });
  mm.add('(max-width: 820px)', () => $$('.room').forEach(r => gsap.from($('.pic', r), { clipPath: 'inset(100% 12% 0% 12%)', duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: r, start: 'top 80%' } })));

  /* moods: each look grows out of an arch */
  const pics = $$('.moods .pic'), mt = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#moods', start: 'top top', end: 'bottom bottom', scrub: 0.5, onUpdate: s => setMood(Math.min(4, Math.max(0, Math.floor(s.progress * 4.4 + 0.35)))) } });
  pics.slice(1).forEach((p, i) => { mt.fromTo(p, { clipPath: 'inset(100% 38% 0% 38% round 24vw 24vw 0vw 0vw)' }, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)', duration: 1 }, i * 1.1 + 0.1).fromTo($('img', p), { scale: 1.2 }, { scale: 1, duration: 1 }, i * 1.1 + 0.1); });

  gsap.from('.sw', { yPercent: 40, autoAlpha: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: '#strip', start: 'top 80%' } });

  /* floor plan draws itself */
  const lines = $$('#plan .ln, #plan .th'); gsap.set(lines, { strokeDasharray: '1 1', strokeDashoffset: 1 });
  const route = $('#route'), len = route.getTotalLength(), mask = el('mask', { id: 'rm', maskUnits: 'userSpaceOnUse', x: -20, y: -20, width: 800, height: 680 }), rp = el('path', { d: route.getAttribute('d'), fill: 'none', stroke: '#fff', 'stroke-width': 14, 'stroke-dasharray': len, 'stroke-dashoffset': len }); mask.append(rp); $('#plan').prepend(mask); route.setAttribute('mask', 'url(#rm)');
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#blueprint', start: 'top 65%', end: small ? 'top -10%' : 'bottom 95%', scrub: 0.6 } }).to('#plan .ln', { strokeDashoffset: 0, duration: 3, stagger: 0.8 }).to('#plan .th', { strokeDashoffset: 0, duration: 2, stagger: 0.3 }, 1.8).from('#labels > *', { autoAlpha: 0, duration: 0.6, stagger: 0.15 }, 2.4).to(rp, { strokeDashoffset: 0, duration: 3 }, 3.4);
  $$('.plan li').forEach(l => gsap.from(l, { y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: l, start: 'top 88%' } }));
  gsap.from('footer .big', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  $$('.head nav a').forEach(a => ScrollTrigger.create({ trigger: a.hash, start: 'top 50%', end: 'bottom 50%', onToggle: s => a.classList.toggle('on', s.isActive) }));
  ScrollTrigger.sort(); if (location.hash) addEventListener('load', () => setTimeout(() => { ScrollTrigger.refresh(); const t = $(location.hash); if (t) lenis.scrollTo(t, { immediate: true }); }, 300));
}
