"""Path-traces exported rooms with Blender Cycles (pip install bpy).
Usage: python tools/render.py <job.glb> <out.png> [--w 1920 --h 1200 --spp 96] [--light golden]
       [--pos x,y,z --at x,y,z --fov 50]          (three.js coordinates: Y up)
       [--path walk.json --frames 0:90 --total 90]  (camera path, writes <out>_000.jpg ...)"""
import argparse, json, math, os
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('glb'); ap.add_argument('out')
for k, d in dict(w=1920, h=1200, spp=96, total=90).items(): ap.add_argument('--' + k, type=int, default=d)
for k in ('light', 'pos', 'at', 'path', 'frames'): ap.add_argument('--' + k)
ap.add_argument('--fov', type=float); ap.add_argument('--exposure', type=float)
a = ap.parse_args()
meta = json.load(open(a.glb[:-4] + '.json'))
light = a.light or meta.get('light', 'morning')
V = lambda p: Vector((p[0], -p[2], p[1]))  # three -> blender

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(a.glb))
sc = bpy.context.scene

MOOD = {  # sun colour, sun strength, elevation, azimuth, sky colour, sky strength, lamp watts, exposure
    'morning': ((1, .9, .76), 7.0, 34, 28, (.80, .90, 1), 2.6, 14, .85),
    'golden': ((1, .72, .42), 7.5, 22, 34, (1, .86, .70), 2.0, 20, .55),
    'monsoon': ((.85, .92, 1), .6, 50, 20, (.72, .82, .88), 2.6, 26, .9),
    'evening': ((.45, .55, .9), .25, 40, 30, (.10, .14, .30), .55, 60, 1.3),
}[light]
sun_c, sun_p, elev, azim, sky_c, sky_p, lamp_w, expo = MOOD

for m in bpy.data.materials:
    if not m.node_tree: continue
    b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    name = m.name.split('.')[0]
    if name == 'garden':
        nt = m.node_tree; img = next((n for n in nt.nodes if n.type == 'TEX_IMAGE'), None); em = nt.nodes.new('ShaderNodeEmission')
        em.inputs['Strength'].default_value = {'evening': .06, 'monsoon': 1.1}.get(light, 1.5)
        if img: nt.links.new(img.outputs[0], em.inputs[0])
        out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); nt.links.new(em.outputs[0], out.inputs[0]); continue
    if not b: continue
    if name in ('uphol', 'print', 'print2', 'accentCloth', 'linen', 'rug'): b.inputs['Sheen Weight'].default_value = .25
    if name in ('curtain', 'shade', 'leaf'): b.inputs['Transmission Weight'].default_value = 0; b.inputs['Subsurface Weight'].default_value = .25 if name != 'leaf' else .1
    if name == 'glow': b.inputs['Emission Strength'].default_value = 14
    if name == 'curtain':
        nt = m.node_tree; tr = nt.nodes.new('ShaderNodeBsdfTranslucent'); mix = nt.nodes.new('ShaderNodeMixShader'); mix.inputs[0].default_value = .45; tr.inputs[0].default_value = b.inputs['Base Color'].default_value if not b.inputs['Base Color'].links else (.9, .84, .74, 1)
        out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); nt.links.new(b.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs[0])

for o in bpy.data.objects:
    if o.type == 'MESH' and o.name.split('.')[0].endswith('garden'):
        o.visible_shadow = o.visible_diffuse = False

    if o.type == 'MESH' and o.name.startswith('frontwall'): o.visible_camera = False

w = bpy.data.worlds.new('w'); sc.world = w
if not w.node_tree: w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (*sky_c, 1); bg.inputs[1].default_value = sky_p
s = bpy.data.lights.new('sun', 'SUN'); s.color = sun_c; s.energy = sun_p; s.angle = math.radians(1.2); so = bpy.data.objects.new('sun', s); sc.collection.objects.link(so)
e, z = math.radians(elev), math.radians(azim); src = V((-math.cos(e) * math.cos(z), math.sin(e), -math.cos(e) * math.sin(z) * .55)); so.rotation_euler = src.to_track_quat('Z', 'Y').to_euler()
for i, (x, y, zz, p) in enumerate(meta['lights']):
    l = bpy.data.lights.new(f'lamp{i}', 'POINT'); l.energy = lamp_w * p; l.color = (1, .70, .40); l.shadow_soft_size = .07; o = bpy.data.objects.new(f'lamp{i}', l); o.location = V((x, y, zz)); sc.collection.objects.link(o)
if meta.get('dim'):  # soft photographer's fill from behind the camera
    W, D, H = meta['dim']; l = bpy.data.lights.new('fill', 'AREA'); l.energy = {'evening': 6}.get(light, 60); l.size = 3; l.color = (1, .95, .88); o = bpy.data.objects.new('fill', l); o.location = V((W * .2, H - .3, D / 2 - .5)); o.rotation_euler = (V((0, .8, -D / 2)) - o.location).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = o.visible_glossy = False; sc.collection.objects.link(o)

cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cd.sensor_fit = 'VERTICAL'; cd.clip_start = .05
def aim(p, t, fov): cam.location = V(p); cam.rotation_euler = (V(t) - V(p)).to_track_quat('-Z', 'Y').to_euler(); cd.angle = math.radians(fov)

r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = a.w, a.h; r.use_persistent_data = True
c = sc.cycles; c.samples = a.spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
c.max_bounces = 7; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.transmission_bounces = 4; c.transparent_max_bounces = 6; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = a.exposure if a.exposure is not None else expo
nums = lambda t: [float(x) for x in t.split(',')]

if a.path:
    keys = json.load(open(a.path)); start, end = map(int, a.frames.split(':')); r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95
    def spline(f, k):
        x = f * (len(keys) - 1); i = min(int(x), len(keys) - 2); t = x - i; g = lambda j: keys[max(0, min(len(keys) - 1, j))][k]
        q = lambda p0, p1, p2, p3: .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)
        P = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return q(*P) if not isinstance(P[0], list) else [q(*n) for n in zip(*P)]
    for f in range(start, end):
        fn = f'{a.out}_{f:03d}.jpg'
        if os.path.exists(fn): continue
        u = f / (a.total - 1); aim(spline(u, 'pos'), spline(u, 'at'), spline(u, 'fov')); r.filepath = os.path.abspath(fn); bpy.ops.render.render(write_still=True)
else:
    v = meta.get('view') or {'pos': [0, 1.6, 8], 'at': [0, 1.5, 0], 'fov': 50}; aim(nums(a.pos) if a.pos else v['pos'], nums(a.at) if a.at else v['at'], a.fov or v['fov']); r.filepath = os.path.abspath(a.out); bpy.ops.render.render(write_still=True)
