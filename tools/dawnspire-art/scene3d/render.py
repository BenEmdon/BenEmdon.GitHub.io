"""Renders the model's layers: what's where (sharp, one look a spot) and how each light falls (soft)."""
import sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, castle
from ground import *
OUT = os.environ.get('OUT', '/home/claude/work/scene3d')
def go(kind, scale, spp, people, tag=''):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = kind == 'light'; c.use_denoising = False; c.max_bounces = 3 if kind == 'light' else 0; c.diffuse_bounces = 3 if kind == 'light' else 0; c.pixel_filter_type = 'BOX'; c.filter_width = 1. if kind == 'light' else .01; c.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W * scale, H * scale, 100; s.render.threads_mode = 'FIXED'; s.render.threads = 4; vl = s.view_layers[0]
    vl.use_pass_position = vl.use_pass_normal = vl.use_pass_object_index = vl.use_pass_z = kind == 'what'
    f = s.render.image_settings; f.media_type = 'MULTI_LAYER_IMAGE'; f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '32'; f.exr_codec = 'ZIP'; s.render.filepath = f'{OUT}/{kind}{tag}.exr'; t = time.time(); bpy.ops.render.render(write_still=True); print(kind, 'took', round(time.time() - t), 's', flush=True)
if __name__ == '__main__':
    P = castle.build(); people = 'pegs' in sys.argv; tag = '-pegs' if people else ''
    if people: castle.pegs()
    json.dump(castle.PARTS, open(f'{OUT}/parts{tag}.json', 'w'))
    q = 'quick' in sys.argv; go('what', 2 if q else 4, 1, people, tag); go('light', 1 if q else 2, 24 if q else 96, people, tag)
