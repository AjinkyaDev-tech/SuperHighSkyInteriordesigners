import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appendFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const pub = path.join(root, 'public'), mod = (...p) => path.join(root, 'node_modules', ...p);
const ROOMS = new Set(['living', 'dining', 'bedroom', 'kitchen', 'study', 'whole-home']);
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function validate(body) {
  const b = body && typeof body === 'object' ? body : {}, errors = {};
  const data = { name: text(b.name, 100), email: text(b.email, 160), phone: text(b.phone, 30), room: text(b.room, 20), message: text(b.message, 2000), design: text(b.design, 600) };
  if (data.name.length < 2) errors.name = 'Tell us your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter an email address we can reply to.';
  if (data.phone && !/^[+\d][\d\s()-]{6,}$/.test(data.phone)) errors.phone = 'Check the phone number, or leave it empty.';
  if (!ROOMS.has(data.room)) errors.room = 'Choose a room.';
  if (data.design && !/^\/studio\?[\w=&%#.-]*$/.test(data.design)) data.design = '';
  return { data, errors, ok: !Object.keys(errors).length };
}

export function createApp({ dataDir = process.env.DATA_DIR || path.join(root, 'data') } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' }); next(); });

  const vendor = { immutable: false, maxAge: '7d' };
  app.use('/vendor/three', express.static(mod('three', 'build'), vendor));
  app.use('/vendor/three-addons', express.static(mod('three', 'examples', 'jsm'), vendor));
  app.use('/vendor/gsap', express.static(mod('gsap', 'dist'), vendor));
  app.use('/vendor/lenis', express.static(mod('lenis', 'dist'), vendor));
  app.use('/vendor/fonts', express.static(mod('@fontsource'), vendor));
  app.use('/vendor/fonts-variable', express.static(mod('@fontsource-variable'), vendor));

  const hits = new Map();
  app.post('/api/consultations', express.json({ limit: '20kb' }), async (req, res, next) => {
    try {
      const now = Date.now();
      for (const [k, v] of hits) if (now - v.start > 600_000) hits.delete(k);
      const hit = hits.get(req.ip) || { start: now, n: 0 }; hit.n++; hits.set(req.ip, hit);
      if (hit.n > 8) return res.status(429).json({ message: 'Too many requests. Please try again in ten minutes.' });
      const { data, errors, ok } = validate(req.body);
      if (!ok) return res.status(422).json({ errors });
      const entry = { id: randomUUID(), receivedAt: new Date().toISOString(), ...data };
      await mkdir(dataDir, { recursive: true });
      await appendFile(path.join(dataDir, 'consultations.jsonl'), JSON.stringify(entry) + '\n');
      res.status(201).json({ id: entry.id });
    } catch (e) { next(e); }
  });

  if (process.env.EXPORT_TOOLS) app.use('/tools', express.static(path.join(root, 'tools')));
  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use(express.static(pub, { extensions: ['html'], setHeaders: (res, f) => { if (/[\\/](seq|img)[\\/]/.test(f)) res.set('Cache-Control', 'public, max-age=604800'); } }));
  app.use((_req, res) => res.status(404).sendFile(path.join(pub, '404.html')));
  app.use((err, _req, res, _next) => { if (!err.status || err.status >= 500) console.error(err); res.status(err.status || 500).json({ message: 'Something went wrong. Please try again.' }); });
  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => console.log(`SuperHighSky is running at http://localhost:${port}`));
}
