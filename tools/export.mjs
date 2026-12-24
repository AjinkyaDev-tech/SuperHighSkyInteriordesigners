// Exports the procedural rooms to GLB so Blender can render them. Usage: node tools/export.mjs <outDir> [jobName...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFile, mkdir } from 'node:fs/promises';
process.env.EXPORT_TOOLS = '1';
const { createApp } = await import('../server.js');
const jobs = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('./jobs.json', import.meta.url)));
const [out, ...only] = process.argv.slice(2); await mkdir(out, { recursive: true });
const srv = createApp().listen(0), base = `http://localhost:${srv.address().port}`;
const br = await chromium.launch(), pg = await br.newPage(); pg.on('pageerror', e => console.error('page', e.message)); pg.on('console', m => m.type() === 'error' && console.error(m.text()));
await pg.goto(base + '/tools/export.html'); await pg.waitForFunction('window.ready', null, { timeout: 60000 });
for (const [name, j] of Object.entries(jobs)) { if (only.length && !only.includes(name)) continue; const r = await pg.evaluate(([a, b]) => window.exportScene(a, b), [j.scene, j.state || {}]); await writeFile(`${out}/${name}.glb`, Buffer.from(r.glb, 'base64')); delete r.glb; await writeFile(`${out}/${name}.json`, JSON.stringify({ ...r, ...j })); console.log(name); }
await br.close(); srv.close();
