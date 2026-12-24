# SuperHighSky Interior Designers

A Node.js website for an Indian interior design studio, with a scroll-driven walkthrough and a live 3D room designer.

## Run it

```bash
npm install
npm start
```

Open http://localhost:3000. Set `PORT` to use another port. There is no build step.

## Pages

- `/` – scroll walkthrough of a home, rooms, moods, materials, floor plan and consultation form
- `/studio` – switch between five rooms and change walls, floors, rugs, furniture, wood, fabric, metal and lighting in 3D. Includes undo, compare, saved designs, share links and picture download.

## Consultation requests

The form posts to `/api/consultations`, and each request is added as one line to `data/consultations.jsonl`. Set `DATA_DIR` to store it elsewhere; use a persistent disk when you deploy. Behind a reverse proxy, set Express's `trust proxy` in `server.js` so the rate limit sees real visitor addresses.

## Where things live

| Path | What it is |
| --- | --- |
| `server.js` | Express server and form endpoint |
| `public/js/home.js` | Scroll animation (GSAP, Lenis) |
| `public/js/studio.js` | Studio controls, history, links |
| `public/js/room/options.js` | Colours, floors, moods and room list: start here to add options |
| `public/js/room/rooms.js` | Room layouts and materials |
| `public/js/room/furniture.js` | Furniture models |
| `public/seq`, `public/img` | Pictures rendered from the same 3D models |
| `tools/` | Render pipeline (Playwright export, then Blender `bpy`) |

## Tests

```bash
npm test
```

## Re-rendering the pictures

Needs Playwright, plus Python with `bpy`.

```bash
node tools/export.mjs renders
python tools/render.py renders/living.glb living.png --w 1440 --h 900 --spp 36
python tools/render.py renders/verandah.glb seq/f --path tools/walk.json --frames 0:72 --total 72 --w 1280 --h 720 --spp 18
```
