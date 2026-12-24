import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createApp, validate } from '../server.js';

const good = { name: 'Asha', email: 'asha@example.com', room: 'living', design: '/studio?room=living&wall=f1e4cd' };

async function serve(t) {
  const dir = await mkdtemp(path.join(tmpdir(), 'shs-')), srv = createApp({ dataDir: dir }).listen(0);
  await new Promise(r => srv.once('listening', r));
  t.after(async () => { srv.close(); srv.closeAllConnections(); await rm(dir, { recursive: true }); });
  const base = `http://localhost:${srv.address().port}`;
  return { dir, base, post: (b) => fetch(base + '/api/consultations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: typeof b === 'string' ? b : JSON.stringify(b) }) };
}

test('validation reports each bad field and drops foreign design links', () => {
  assert.deepEqual(Object.keys(validate({ phone: 'x' }).errors), ['name', 'email', 'phone', 'room']);
  assert.equal(validate(null).ok, false);
  assert.equal(validate(good).ok, true);
  assert.equal(validate({ ...good, design: 'https://evil.example/studio?' }).data.design, '');
});
test('pages, libraries and 404', async (t) => {
  const { base } = await serve(t);
  for (const p of ['/', '/studio', '/studio?room=kitchen', '/js/studio.js', '/vendor/three/three.module.js', '/vendor/three-addons/controls/OrbitControls.js', '/vendor/gsap/gsap.min.js', '/vendor/lenis/lenis.min.js', '/health']) assert.equal((await fetch(base + p)).status, 200, p);
  assert.equal((await fetch(base + '/nope')).status, 404);
  assert.equal((await fetch(base + '/tools/export.html')).status, 404);
});
test('a consultation is stored', async (t) => {
  const { dir, post } = await serve(t), r = await post(good);
  assert.equal(r.status, 201);
  const row = JSON.parse(await readFile(path.join(dir, 'consultations.jsonl'), 'utf8'));
  assert.equal(row.email, good.email); assert.equal(row.design, good.design);
});
test('bad input is refused and repeat senders are limited', async (t) => {
  const { post } = await serve(t);
  assert.equal((await post({})).status, 422); assert.equal((await post('{oops')).status, 400);
  let last; for (let i = 0; i < 9; i++) last = await post(good);
  assert.equal(last.status, 429);
});
