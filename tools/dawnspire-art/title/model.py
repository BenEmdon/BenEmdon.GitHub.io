"""Dawnspire as a model: one tall shaft with the lamp room on top, turrets hung on it, a ring of towers at its foot, a hall with a gate, on its hill. `python model.py [quick]` renders what's where and how each light falls. VER picks the picture."""
import sys, os, json, time, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ground; sys.modules['ground'] = ground
sys.path.insert(1, os.path.join(HERE, '..', 'scene3d'))
import bpy, numpy as np, castle
from castle import *
from ground import *
OUT = os.environ.get('OUT', '/home/claude/work/title')
def L_(s, t): return at(s, t)
def spire(name, s, t, r, z0, z1, roof, wins=(), fl=None, n=10, big=0):
    """A tower in the hall's own frame. wins: (degrees off the front, height)."""
    c = L_(s, t); f = math.degrees(math.atan2(N[1], N[0])); castle.window = pane
    tower(name, c[0], c[1], r, BASE + z0, BASE + z1, roof, wins=[(f + a, BASE + z) for a, z in wins], corbel=.34, n=n, over=.45, fl=None)
    if fl: castle.flag(name + ' flag', c[0], c[1], BASE + z1 + 1. + roof, 2.6, 1.2, fl, 1, 2.6)
def pane(name, cx, cy, r, ang, z, w=.9, h=1.9):
    w, h = PW; _w(name, cx, cy, r, ang, z, w, h)
_w = castle.window; PW = dict(a=(.95, 1.9), b=(.9, 1.8), c=(.8, 1.7))[VER]
def turret(name, s, t, r, z0, z1, roof, wins=()):
    """Hung on the shaft: a cone under it, a cone on it."""
    c = L_(s, t); f = math.degrees(math.atan2(N[1], N[0])); drum(name + ' foot', 'trim', c[0], c[1], .15, BASE + z0 - 2.4, r, BASE + z0); drum(name, 'tower', c[0], c[1], r, BASE + z0, r, BASE + z1); drum(name + ' roof', 'slate', c[0], c[1], r + .42, BASE + z1 - .1, 0, BASE + z1 + roof)
    for i, (a, z) in enumerate(wins): pane(f'{name} window {i}', c[0], c[1], r * 1.01, math.radians(f + a), BASE + z)
def build():
    clear(); castle._n[0] = 0; PARTS.clear(); WHITE = bpy.data.materials.new('white'); WHITE.use_nodes = True; nt = WHITE.node_tree; nt.nodes.clear(); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.5, .5, .5, 1); q = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(d.outputs[0], q.inputs[0]); castle.WHITE = WHITE
    ys = np.concatenate([np.arange(3., 20, .2), np.arange(20, 60, .5), np.arange(60, 160, 1.), np.arange(160, 420, 8.)]); xs = np.concatenate([np.arange(-300, -60, 8.), np.arange(-60, -14, 1.), np.arange(-14, 14, .25), np.arange(14, 60, 1.), np.arange(60, 301, 8.)]); X, Y = np.meshgrid(xs, ys); Z = land(X, Y); nx, ny = len(xs), len(ys)
    put('land', 'land', np.stack([X, Y, Z], -1).reshape(-1, 3), [[j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i] for j in range(ny - 1) for i in range(nx - 1)], True, kind='land')
    # the rock under it
    # the hall and its gate
    block('hall', 'wall', -4.6, 4.6, -4, 3.4, -2, 8.2 + BASE)
    P = lambda s, t, z: (*(G + s * U + t * N), BASE + z)
    put('hall roof', 'slate', [P(-5.1, 3.9, 8.), P(0, 3.9, 13.4), P(5.1, 3.9, 8.), P(-5.1, -4.4, 8.), P(0, -4.4, 13.4), P(5.1, -4.4, 8.)], [[0, 1, 4, 3], [1, 2, 5, 4]], kind='flat', o=list(G), u=list(-N), n=list(U), pitch=1)
    put('hall gable', 'wall', [P(-4.6, 3.38, 8.), P(4.6, 3.38, 8.), P(0, 3.38, 12.9), P(-4.6, 2.9, 8.), P(4.6, 2.9, 8.), P(0, 2.9, 12.9)], [[0, 1, 2], [5, 4, 3], [0, 2, 5, 3], [1, 4, 5, 2]], kind='flat', o=list(G), u=list(U), n=list(N))
    put('gable trim', 'trim', [P(-5.2, 3.96, 7.35), P(0, 3.96, 12.85), P(5.2, 3.96, 7.35), P(5.2, 3.96, 8.05), P(0, 3.96, 13.6), P(-5.2, 3.96, 8.05)], [[0, 1, 4, 5], [1, 2, 3, 4]], kind='flat', o=list(G), u=list(U), n=list(N))
    w, sp = 1.75, 2.9; prof = [(-w, 0), (w, 0)] + [(w * math.cos(a), sp + w * math.sin(a)) for a in np.linspace(0, math.pi, 14)]; k = len(prof)
    for nm, mt, g, t0, t1 in (('gate frame', 'trim', 1.34, 3., 3.62), ('gate', 'gate', 1., 3., 3.7)): put(nm, mt, [P(s * g, t, z * (g * .5 + .5)) for t in (t0, t1) for s, z in prof], [list(range(k)), [k + i for i in range(k)]] + [[i, (i + 1) % k, k + (i + 1) % k, k + i] for i in range(k)], kind='flat', o=list(G), u=list(U), n=list(N))
    c = L_(0, 3.4); put('rose window', 'pane', [P(.95 * math.cos(a), 3.52, 9.6 + .95 * math.sin(a)) for a in np.linspace(0, 6.28, 13)[:-1]] + [P(.95 * math.cos(a), 3.3, 9.6 + .95 * math.sin(a)) for a in np.linspace(0, 6.28, 13)[:-1]], [list(range(12)), list(range(12, 24))] + [[i, (i + 1) % 12, 12 + (i + 1) % 12, 12 + i] for i in range(12)], kind='flat', o=list(G), u=list(U), n=list(N))
    # towers at its foot
    spire('front left', -6.4, 2.2, 2.0, -3, 12.6, 5.6, ((8, 8.4), (-20, 4.)), 'red')
    spire('front right', 6.3, 2.0, 1.75, -3, 10.2, 5.0, ((-4, 6.4), (24, 3.)), None)
    spire('back left', -4.6, -4.5, 1.9, -3, 18.0, 5.6, ((0, 15.),), None)
    spire('back right', 7.6, -4.0, 1.9, -3, 15.0, 5.2, ((-10, 12.),), 'red')
    spire('far left', -11.5, -.5, 1.55, -4, 7.6, 4.4, ((6, 4.6),), None, 8)
    spire('far right', 12.2, -.4, 1.6, -4, 6.6, 4.4, ((-6, 3.8),), None, 8)
    for a, b, nm, hh in ((-10.4, -7.6, 'wall left', 4.4), (7.4, 11, 'wall right', 3.8)): block(nm, 'wall', a, b, -.4, 1.0, BASE - 3, BASE + hh); put(nm + ' teeth', 'wall', *join(*[slab(G, U, N, s, s + .7, .6, 1.05, BASE + hh, BASE + hh + .9) for s in np.arange(a + .3, b - .4, 1.4)]), kind='flat', o=list(G), u=list(U), n=list(N))
    # the tall one
    S, T = .6, -3.2; c = L_(S, T); f = math.degrees(math.atan2(N[1], N[0]))
    drum('shaft', 'tower', c[0], c[1], 3.0, BASE - 3, 2.6, BASE + 22.); drum('shaft ledge', 'trim', c[0], c[1], 2.65, BASE + 21.2, 3.2, BASE + 22.2); drum('shaft top', 'tower', c[0], c[1], 3.2, BASE + 22.2, 3.2, BASE + 22.8); merlons('shaft teeth', 'tower', c[0], c[1], 3.2, BASE + 22.8, h=.9, k=12, thick=.45)
    drum('upper', 'tower', c[0], c[1], 2.05, BASE + 22.2, 1.95, BASE + 28.4); drum('upper ledge', 'trim', c[0], c[1], 2.0, BASE + 27.8, 2.75, BASE + 28.8); drum('upper floor', 'trim', c[0], c[1], 2.75, BASE + 28.8, 2.75, BASE + 29.2)
    put('lamp room posts', 'trim', *join(*[ring(c[0] + 1.95 * math.cos(a), c[1] + 1.95 * math.sin(a), .26, BASE + 29.2, .26, BASE + 32.6, 8) for a in np.arange(8) / 8 * 2 * math.pi + .2]), kind='round', c=list(c), r=[2, 2], z=[BASE + 29, BASE + 32.6])
    V, F_ = ball(c[0], c[1], BASE + 30.8, 1.35, 1.1, 3); put('great lamp', 'star', V, F_, True, kind='lamp', c=[c[0], c[1], BASE + 30.8], s=1.)
    drum('crown', 'trim', c[0], c[1], 2.5, BASE + 32.5, 2.5, BASE + 33.1); drum('crown roof', 'slate', c[0], c[1], 2.95, BASE + 33., 0, BASE + 40.2); v, g = ring(c[0], c[1], .16, BASE + 39.8, .0, BASE + 42.2, 6); put('tip', 'goldtip', v, g, kind='flat', o=list(c), u=[1, 0], n=[0, -1])
    for i, (a, z) in enumerate(((4, 17.4), (-26, 12.6), (6, 25.))): r = 2.72 if z < 20 else 2.0; pane(f'shaft window {i}', c[0], c[1], r * 1.02, math.radians(f + a), BASE + z)
    turret('turret left', S - 2.9, T + .8, 1.05, 15.4, 19.6, 3.6, ((0, 16.6),)); turret('turret right', S + 2.6, T + 1.0, .95, 19.2, 23.6, 3.6, ((0, 20.4),)); turret('turret top', S - 2.0, T + .7, .72, 24.2, 27.0, 2.6)
    lights(c); camera(); return PARTS
SUN = dict(a=(.80, .52, -.50), b=(-.42, -.88, -.17), c=(.70, .60, -.55))[VER]          # which way the sun's light goes
def lights(c):
    s = bpy.context.scene; vl = s.view_layers[0]
    for g in castle.GROUPS: vl.lightgroups.add().name = g
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.; w.lightgroup = 'sky'
    lamp('sun', 'SUN', 'sun', (0, 0, 40), 3.14, aim=SUN); lamp('high', 'SUN', 'high', (0, 0, 40), 3.14, aim=(-.5, .5, -.7))
    lamp('beacon', 'POINT', 'lamp', (c[0], c[1], BASE + 31.6), 9000, .6)
def go(kind, scale, spp):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; soft = kind != 'what'; c.samples = spp; c.use_adaptive_sampling = soft; c.use_denoising = False; c.max_bounces = c.diffuse_bounces = 2 if soft else 0; c.pixel_filter_type = 'BOX'; c.filter_width = 1. if soft else .01; c.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W * scale, H * scale, 100; s.render.threads_mode = 'FIXED'; s.render.threads = 4; vl = s.view_layers[0]
    vl.use_pass_position = vl.use_pass_normal = vl.use_pass_object_index = vl.use_pass_z = kind == 'what'; bpy.data.objects['great lamp'].visible_shadow = False
    f = s.render.image_settings; f.media_type = 'MULTI_LAYER_IMAGE'; f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '32'; f.exr_codec = 'ZIP'; s.render.filepath = f'{OUT}/{kind}-{VER}.exr'; t = time.time(); bpy.ops.render.render(write_still=True); print(kind, VER, 'took', round(time.time() - t), 's', flush=True)
if __name__ == '__main__':
    q = 'quick' in sys.argv; build(); json.dump(PARTS, open(f'{OUT}/parts-{VER}.json', 'w')); go('what', 2 if q else 4, 1); go('light', 1, 12 if q else 64)
