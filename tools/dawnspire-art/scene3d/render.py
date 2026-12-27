"""Renders the model's layers: what's where (sharp, one look a spot), how each light falls (soft), and how it falls on the people standing there.
`python render.py front|top [quick] [slides...]`: one set of layers for each place the eye slides to."""
import sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, castle
from ground import *
from who import crowd
OUT = os.environ.get('OUT', '/home/claude/work/people')
def go(kind, scale, spp, tag=''):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; soft = kind != 'what'; c.samples = spp; c.use_adaptive_sampling = soft; c.use_denoising = False; c.max_bounces = c.diffuse_bounces = 3 if soft else 0; c.pixel_filter_type = 'BOX'; c.filter_width = 1. if soft else .01; c.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W * scale, H * scale, 100; s.render.threads_mode = 'FIXED'; s.render.threads = 4; vl = s.view_layers[0]
    vl.use_pass_position = vl.use_pass_normal = vl.use_pass_object_index = vl.use_pass_z = kind == 'what'
    for o in bpy.data.objects:                      # the people are never in the picture of the place, only their shadows
        if o.type == 'MESH' and o.name != 'court lamp': o.visible_camera = o.name.startswith('body') == (kind == 'people')
    f = s.render.image_settings; f.media_type = 'MULTI_LAYER_IMAGE'; f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '32'; f.exr_codec = 'ZIP'; s.render.filepath = f'{OUT}/{kind}{tag}.exr'; t = time.time(); bpy.ops.render.render(write_still=True); print(kind + tag, 'took', round(time.time() - t), 's', flush=True)
if __name__ == '__main__':
    view = sys.argv[1]; q = 'quick' in sys.argv; tx = [float(a) for a in sys.argv[2:] if a != 'quick'] or [0.]
    look(view); castle.build()
    for p in crowd(view): castle.body(p['name'], p['art'], p['col'], p['x'], p['y'], p['size'])
    json.dump(castle.PARTS, open(f'{OUT}/parts-{view}.json', 'w'))
    for t in tx:
        look(view, t); castle.aim(); tag = f'-{view}{t:+g}'
        go('what', 2 if q else 4, 1, tag); go('light', 1 if q else 2, 16 if q else 96, tag)
        if t == 0: go('people', 1 if q else 2, 24 if q else 128, tag)
