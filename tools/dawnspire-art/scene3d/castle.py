"""The home castle as a model: round towers, thick walls, a deep gate, a road up a hill. Every piece has a number and a shape the drawing can ask about."""
import bpy, bmesh, json, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from ground import *
PARTS = {}; _n = [0]
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def put(name, mat, verts, faces, smooth=False, **about):
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(map(float, v)) for v in verts], [], faces); m.validate(); m.update()
    bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(m); bm.free()
    if smooth: m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); _n[0] += 1; o.pass_index = _n[0]; o.data.materials.append(WHITE); PARTS[_n[0]] = dict(name=name, mat=mat, **{k: (v.tolist() if hasattr(v, 'tolist') else v) for k, v in about.items()}); return o
def join(*q):
    V, F_ = [], []
    for v, f in q: b = len(V); V += list(v); F_ += [[i + b for i in g] for g in f]
    return V, F_
def ring(cx, cy, r0, z0, r1, z1, n=72, cap=True):
    a = np.arange(n) / n * 2 * math.pi; V = [(cx + r0 * math.cos(t), cy + r0 * math.sin(t), z0) for t in a] + ([(cx + r1 * math.cos(t), cy + r1 * math.sin(t), z1) for t in a] if r1 > 0 else [(cx, cy, z1)])
    F_ = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)] if r1 > 0 else [[i, (i + 1) % n, n] for i in range(n)]
    if cap: F_.append(list(range(n))[::-1]); 
    if cap and r1 > 0: F_.append([n + i for i in range(n)])
    return V, F_
def drum(name, mat, cx, cy, r0, z0, r1, z1, n=72, smooth=True, **k):
    v, f = ring(cx, cy, r0, z0, r1, z1, n); o = put(name, mat, v, f, smooth, kind='round', c=[cx, cy], r=[r0, r1], z=[z0, z1], **k)
    if smooth:
        for p in o.data.polygons[-(2 if r1 > 0 else 1):]: p.use_smooth = False
        bpy.context.view_layer.objects.active = o
    return o
def slab(o, u, n, s0, s1, t0, t1, z0, z1):
    """A block in a frame: along u, out along n."""
    P = lambda s, t, z: (o[0] + s * u[0] + t * n[0], o[1] + s * u[1] + t * n[1], z)
    V = [P(s, t, z) for z in (z0, z1) for s, t in ((s0, t0), (s1, t0), (s1, t1), (s0, t1))]
    return V, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
def block(name, mat, s0, s1, t0, t1, z0, z1, o=G, u=U, n=N, **k): return put(name, mat, *slab(o, u, n, s0, s1, t0, t1, z0, z1), kind='flat', o=list(o), u=list(u), n=list(n), **k)
def merlons(name, mat, cx, cy, r, z, h=.75, thick=.45, k=12, gap=.42):
    """Battlements round the top of a tower, each a curved block."""
    q = []
    for i in range(k):
        a0 = (i + .04) / k * 2 * math.pi; a1 = a0 + (1 - gap) / k * 2 * math.pi; ts = np.linspace(a0, a1, 5); V = [(cx + rr * math.cos(t), cy + rr * math.sin(t), zz) for zz in (z, z + h) for rr in (r, r - thick) for t in ts]; m = len(ts)
        I = lambda zz, rr, j: zz * 2 * m + rr * m + j
        F_ = []
        for j in range(m - 1): F_ += [[I(0, 0, j), I(0, 0, j + 1), I(1, 0, j + 1), I(1, 0, j)], [I(0, 1, j), I(1, 1, j), I(1, 1, j + 1), I(0, 1, j + 1)], [I(1, 0, j), I(1, 0, j + 1), I(1, 1, j + 1), I(1, 1, j)], [I(0, 0, j), I(0, 1, j), I(0, 1, j + 1), I(0, 0, j + 1)]]
        F_ += [[I(0, 0, 0), I(1, 0, 0), I(1, 1, 0), I(0, 1, 0)], [I(0, 0, m - 1), I(0, 1, m - 1), I(1, 1, m - 1), I(1, 0, m - 1)]]; q.append((V, F_))
    return put(name, mat, *join(*q), kind='round', c=[cx, cy], r=[r, r], z=[z, z + h], merlon=1)
def window(name, cx, cy, r, ang, z, w=.55, h=1.0):
    """A lit window with its stone frame, set on a round tower."""
    n = np.array([math.cos(ang), math.sin(ang)]); u = np.array([-n[1], n[0]]); o = np.array([cx, cy]) + n * r
    def arch(w, h, t0, t1):
        prof = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 * math.cos(a), h - w / 2 + w / 2 * math.sin(a)) for a in np.linspace(0, math.pi, 9)]; V = [(o[0] + s * u[0] + t * n[0], o[1] + s * u[1] + t * n[1], z + zz) for t in (t0, t1) for s, zz in prof]; k = len(prof)
        return V, [list(range(k)), [k + i for i in range(k)]] + [[i, (i + 1) % k, k + (i + 1) % k, k + i] for i in range(k)]
    put(name + ' frame', 'trim', *arch(w + .34, h + .22, -.4, .07), kind='flat', o=list(o), u=list(u), n=list(n)); put(name, 'pane', *arch(w, h, -.3, .10), kind='flat', o=[*o], u=list(u), n=list(n), z0=z, w=w, h=h)
def flag(name, x, y, z, w=1.7, h=.8, mat='red', d=1, pole=1.6):
    v, f = ring(x, y, .05, z, .05, z + pole, 6); put(name + ' pole', 'iron', v, f, kind='flat', o=[x, y], u=[1, 0], n=[0, -1])
    k = 9; V = []; 
    for i in range(k + 1):
        q = i / k; wob = .14 * math.sin(q * 7) * q; s = 1 - .55 * q
        V += [(x + d * q * w, y + wob * 2, z + pole - h / 2 + h / 2 * s + wob), (x + d * q * w, y + wob * 2, z + pole - h / 2 - h / 2 * s + wob)]
    put(name, mat, V, [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(k)], kind='flag', x=[x, x + d * w], z=[z + pole - h, z + pole])
def banner(name, o, u, n, s, z1, w, h, t=.12):
    """Cloth hung on a wall: hanging folds, a swallow tail."""
    kx, ky = 12, 8; V = []
    for j in range(ky + 1):
        for i in range(kx + 1):
            q = i / kx; r = j / ky; f = .07 * math.sin(q * math.pi * 5 + .5) * (.35 + r) + .05 * r; tail = (abs(q - .5) * 2 - .5) * .35 * (r > .99); S = s + (q - .5) * w; V.append((o[0] + S * u[0] + (t + f) * n[0], o[1] + S * u[1] + (t + f) * n[1], z1 - r * h - tail))
    put(name, 'banner', V, [[j * (kx + 1) + i, j * (kx + 1) + i + 1, (j + 1) * (kx + 1) + i + 1, (j + 1) * (kx + 1) + i] for j in range(ky) for i in range(kx)], True, kind='banner', o=list(o), u=list(u), s=[s - w / 2, s + w / 2], z=[z1 - h, z1])
    put(name + ' rod', 'wood', *slab(o, u, n, s - w / 2 - .15, s + w / 2 + .15, .02, .16, z1, z1 + .12), kind='flat', o=list(o), u=list(u), n=list(n))
def ball(x, y, z, r, sq=.85, sub=2):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); V = [(v.co.x + x, v.co.y + y, v.co.z * sq + z) for v in bm.verts]; F_ = [[v.index for v in f.verts] for f in bm.faces]; bm.free(); return V, F_
def leaves(name, mat, balls, **k): return put(name, mat, *join(*[ball(*b) for b in balls]), True, kind='leaves', balls=[list(map(float, b[:4])) for b in balls], **k)
def tower(name, cx, cy, r, z0, z1, roof, mat='tower', wins=(), corbel=.28, n=14, over=.34, fl=None, lod=0):
    drum(name, mat, cx, cy, r * 1.05, z0, r, z1, lod=lod)
    drum(name + ' ledge', 'trim', cx, cy, r + .05, z1 - .55, r + corbel, z1, lod=lod)
    drum(name + ' top', mat, cx, cy, r + corbel, z1, r + corbel, z1 + .5, lod=lod); merlons(name + ' teeth', mat, cx, cy, r + corbel, z1 + .5, h=.55 if r < 3 else .8, k=n, thick=.4)
    if roof:
        zr = z1 + .55; drum(name + ' neck', mat, cx, cy, r * .86, z1, r * .86, zr + .75, lod=lod); drum(name + ' roof', 'slate', cx, cy, r * .86 + over, zr + .7, 0, zr + .7 + roof, lod=lod)
        if fl: flag(name + ' flag', cx, cy, zr + .5 + roof, mat=fl, d=1)
    for i, (a, z) in enumerate(wins): window(f'{name} window {i}', cx, cy, r * 1.01, math.radians(a), z, *((.55, 1.0) if r < 3 else (.8, 1.5)))
def build():
    global WHITE
    clear(); WHITE = bpy.data.materials.new('white'); WHITE.use_nodes = True; nt = WHITE.node_tree; nt.nodes.clear(); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.5, .5, .5, 1); q = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(d.outputs[0], q.inputs[0])
    # land
    ys = np.concatenate([np.arange(1.0, 34, .22), np.arange(34, 70, 1.)]); xs = np.concatenate([np.arange(-46, -9, 1.), np.arange(-9, 9, .2), np.arange(9, 47, 1.)]); X, Y = np.meshgrid(xs, ys); Z = land(X, Y); nx, ny = len(xs), len(ys)
    put('land', 'land', np.stack([X, Y, Z], -1).reshape(-1, 3), [[j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i] for j in range(ny - 1) for i in range(nx - 1)], True, kind='land')
    for k, (y, h, ph) in enumerate(((95, 24, .3), (140, 42, 1.9), (210, 74, 4.0))):
        x = np.linspace(-190, 190, 90) * y / 140; z = h * (.62 + .25 * np.sin(x / y * 5 + ph) + .14 * np.sin(x / y * 13 + ph * 2)); V = [(a, y, -20) for a in x] + [(a, y + 10, b) for a, b in zip(x, z)]; put(f'hill {k}', 'hill', V, [[i, i + 1, 91 + i, 90 + i] for i in range(89)], True, kind='hill', k=k)
    # front wall, gatehouse, towers
    B = BASE - 1.
    for s0, s1, nm in ((-15, -5, 'left'), (5, 14, 'right')):
        block(f'wall {nm}', 'wall', s0, s1, -2.2, 0, B, BASE + 6.2); block(f'wall ledge {nm}', 'trim', s0, s1, -2.3, .22, BASE + 6.2, BASE + 6.5); put(f'wall teeth {nm}', 'wall', *join(*[slab(G, U, N, s, s + .85, -.35, .2, BASE + 6.5, BASE + 7.4) for s in np.arange(s0 + .3, s1 - .6, 1.5)]), kind='flat', o=list(G), u=list(U), n=list(N))
    gh = block('gatehouse', 'wall', -4.4, 4.4, -3.6, .9, B, BASE + 7.6); cut = arch_cut(2.25, 3.0); mod = gh.modifiers.new('hole', 'BOOLEAN'); mod.object = cut; mod.operation = 'DIFFERENCE'; mod.solver = 'EXACT'; cut.hide_render = True
    block('gatehouse ledge', 'trim', -4.5, 4.5, -3.7, 1.15, BASE + 7.6, BASE + 7.95); put('gatehouse teeth', 'wall', *join(*[slab(G, U, N, s, s + .8, .6, 1.12, BASE + 7.95, BASE + 8.85) for s in np.arange(-4.2, 4, 1.4)]), kind='flat', o=list(G), u=list(U), n=list(N))
    arch_ring()
    for s, nm, z1 in ((-5.3, 'gate tower left', BASE + 8.4), (5.3, 'gate tower right', BASE + 8.4)):
        c = at(s, 1.5); f = math.degrees(math.atan2(-c[1], -c[0])); tower(nm, c[0], c[1], 2.2, B, z1, 4.3, wins=((f - 14 if s > 0 else f + 12, BASE + 5.6), (f + 24 if s > 0 else f - 22, BASE + 2.6)), fl='gold' if s < 0 else 'red')
        drum(nm + ' foot', 'tower', c[0], c[1], 2.75, B, 2.4, BASE + .9)
        a = math.radians(f + (4 if s > 0 else 14)); n = np.array([math.cos(a), math.sin(a)]); u = np.array([-n[1], n[0]]); banner(nm + ' banner', c + n * 2.24, u, n, 0, BASE + 5.1 if s > 0 else BASE + 5.1, 1.25, 3.2, t=.16)
    for s, r, h, rf in ((-14.6, 2.6, 8.6, 4.8), (13.6, 2.8, 10.5, 5.2)): c = at(s, .3); f = math.degrees(math.atan2(-c[1], -c[0])); tower(f'corner {"left" if s < 0 else "right"}', c[0], c[1], r, B, BASE + h, rf, wins=((f + 10, BASE + 5.4), (f - 16, BASE + 2.4)), fl='red')
    for s in (-11.6, -8.2, 8.6, 11.2): banner(f'wall banner {s}', G, U, N, s, BASE + 5.5, 1.5, 3.9)
    # inside: the hall, the keep up the hill, two more towers behind
    c = np.array([-3.5, 41.]); u2 = np.array([math.cos(.2), -math.sin(.2)]); n2 = np.array([-math.sin(.2), -math.cos(.2)]); block('hall', 'tower', -6.5, 6.5, -4, 4, 6, 14.6, o=c, u=u2, n=n2)
    P = lambda s, t, z: (*(c + s * u2 + t * n2), z); put('hall roof', 'slate', [P(-6.9, 4.5, 14.4), P(6.9, 4.5, 14.4), P(6.9, 0, 18.6), P(-6.9, 0, 18.6), P(-6.9, -4.5, 14.4), P(6.9, -4.5, 14.4)], [[0, 1, 2, 3], [3, 2, 5, 4], [0, 3, 4], [1, 5, 2], [0, 4, 5, 1]], kind='flat', o=list(c), u=list(u2), n=list(n2), pitch=1)
    tower('keep', 1.3, 49., 4.7, 8, 24.2, 7.6, wins=((-76, 20.6), (-104, 17.4), (-112, 21.4)), corbel=.6, n=18, over=.8, fl='red', lod=1)
    TX, TY = 6.1, 46.4
    drum('keep turret', 'tower', TX, TY, 1.5, 16., 1.5, 24., lod=1); drum('keep turret foot', 'tower', TX - .3, TY + .3, .3, 13.6, 1.5, 16., lod=1); drum('keep turret roof', 'slate', TX, TY, 1.95, 23.9, 0, 28.6, lod=1); window('keep turret window 0', TX, TY, 1.52, math.radians(-92), 21.4, .6, 1.2)
    tower('back tower right', 12.4, 47., 3.1, 8, 17.6, 5.4, wins=((-112, 15.),), n=14, over=.5, fl='gold', lod=1); tower('back tower left', -9.4, 52., 3.3, 6, 20.4, 6.4, wins=((-62, 15.5),), n=14, over=.5, fl='gold', lod=1); tower('back tower far', 21, 58., 3.6, 6, 16.5, 6.0, wins=((-110, 13.5),), n=14, over=.5, lod=1)
    # near things: a gate post and low wall on the right, a tree on the left
    z = float(land(3.2, 7.8)); o, u, n = [2.95, 7.9], [.97, -.24], [-.24, -.97]
    block('end post', 'near', -.26, .26, -.26, .26, z - .5, z + 1.2, o=o, u=u, n=n); block('end post cap', 'trim', -.34, .34, -.34, .34, z + 1.2, z + 1.34, o=o, u=u, n=n); P = lambda a, b, zz: (o[0] + a * u[0] + b * n[0], o[1] + a * u[1] + b * n[1], zz); put('end post point', 'trim', [P(-.3, -.3, z + 1.34), P(.3, -.3, z + 1.34), P(.3, .3, z + 1.34), P(-.3, .3, z + 1.34), P(0, 0, z + 1.7)], [[3, 2, 1, 0], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], kind='flat', o=o, u=u, n=n)
    for i, (a, b) in enumerate((((3.2, 7.84), (5.4, 7.3)), ((5.4, 7.3), (8.2, 7.4)), ((8.2, 7.4), (11, 8.2)))):
        a, b = np.array(a), np.array(b); u = (b - a) / np.linalg.norm(b - a); block(f'low wall {i}', 'near', 0, np.linalg.norm(b - a), -.18, .18, z - .8, z + .78, o=a, u=u, n=[u[1], -u[0]]); block(f'low wall cap {i}', 'trim', 0, np.linalg.norm(b - a), -.24, .24, z + .78, z + .9, o=a, u=u, n=[u[1], -u[0]])
    tree_near(); trees(); stalls(); posts()
    lights(); camera()
    return PARTS
def arch_cut(w, spring):
    k = 24; prof = [(-w, -3), (w, -3)] + [(w * math.cos(a), spring + w * math.sin(a)) for a in np.linspace(0, math.pi, k)]; V = [(*(G + s * U + t * N), BASE + z) for t in (-7.5, 2) for s, z in prof]; n = len(prof)
    m = bpy.data.meshes.new('cut'); m.from_pydata(V, [], [list(range(n)), [n + i for i in range(n)][::-1]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]); bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(m); bm.free(); o = bpy.data.objects.new('cut', m); bpy.context.collection.objects.link(o); return o
def arch_ring(w=2.25, spring=3.0):
    """The stones round the gate, standing a little proud."""
    q = []; k = 13; o1 = w + .62
    for i in range(k):
        a = np.linspace(i / k * math.pi + .012, (i + 1) / k * math.pi - .012, 4); V = [(*(G + r * math.cos(t) * U + tt * N), BASE + spring + r * math.sin(t)) for tt in (.7, 1.08) for r in (w - .02, o1) for t in a]; I = lambda t, r, j: t * 8 + r * 4 + j; F_ = []
        for j in range(3): F_ += [[I(1, 0, j), I(1, 0, j + 1), I(1, 1, j + 1), I(1, 1, j)], [I(0, 1, j), I(0, 1, j + 1), I(1, 1, j + 1), I(1, 1, j)], [I(0, 0, j), I(0, 0, j + 1), I(1, 0, j + 1), I(1, 0, j)]]
        F_ += [[I(0, 0, e), I(1, 0, e), I(1, 1, e), I(0, 1, e)] for e in (0, 3)]; q.append((V, F_))
    for sg in (-1, 1):
        for j in range(5): q.append(slab(G, U, N, *(sorted((sg * (w - .02), sg * (o1 + (.16 if j % 2 else 0))))), .7, 1.08, BASE + j * .6 + .015, BASE + (j + 1) * .6 - .015))
    put('gate arch', 'trim', *join(*q), kind='arch', o=list(G), u=list(U), n=list(N), w=w, spring=spring + BASE)
def grille(w=2.2):
    q = []; z0, z1 = BASE + 3.55, BASE + 5.3
    for s in np.arange(-1.95, 2, .43): q.append(slab(G, U, N, s - .055, s + .055, -.35, -.2, z0 - .28, z1))
    for z in np.arange(z0, z1, .5): q.append(slab(G, U, N, -w, w, -.33, -.22, z - .05, z + .05))
    put('grille', 'iron', *join(*q), kind='flat', o=list(G), u=list(U), n=list(N))
def lantern(name, x, y, z, s=.3, hang=False):
    v = [slab([x, y], [1, 0], [0, -1], -s * .42, s * .42, -s * .42, s * .42, z + s * .12, z + s * 1.0)]; put(name, 'lamp', *join(*v), kind='lamp', c=[x, y, z + s * .55], s=s)
    q = [slab([x, y], [1, 0], [0, -1], -s * .5, s * .5, -s * .5, s * .5, z, z + s * .12), ring(x, y, s * .75, z + s, 0, z + s * 1.55, 4)] + [slab([x, y], [1, 0], [0, -1], a * s * .46 - .02, a * s * .46 + .02, b * s * .46 - .02, b * s * .46 + .02, z, z + s) for a in (-1, 1) for b in (-1, 1)]; put(name + ' cage', 'iron', *join(*q), kind='flat', o=[x, y], u=[1, 0], n=[0, -1]); LAMPS.append((x, y - s * .9, z + s * .6))
LAMPS = []
def limb(pts, rs, n=10):
    V, F_ = [], []; P = [np.array(p, float) for p in pts]
    for i, p in enumerate(P):
        d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; d /= np.linalg.norm(d); a = np.cross(d, [0, 1, .01]); a /= np.linalg.norm(a); b = np.cross(d, a)
        for k in range(n): t = k / n * 2 * math.pi; V.append(tuple(p + rs[i] * (math.cos(t) * a + math.sin(t) * b)))
    for i in range(len(P) - 1): F_ += [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for k in range(n)]
    return V, F_
def tree_near():
    x, y = -3.25, 6.0; z = float(land(x, y)); q = [limb([(x - .12, y, z - .4), (x - .02, y, z + .5), (x + .05, y, z + 1.7), (x - .05, y, z + 2.9), (x + .15, y + .1, z + 3.9), (x + .5, y + .1, z + 4.7)], [.5, .3, .25, .22, .17, .1]), limb([(x + .02, y, z + 2.5), (x + .5, y - .1, z + 3.2), (x + .9, y - .2, z + 3.7)], [.16, .12, .08]), limb([(x, y, z + 2.3), (x - .7, y, z + 3.1), (x - 1.6, y, z + 3.8)], [.17, .13, .07])]
    put('near tree', 'bark', *join(*q), True, kind='round', c=[x, y], r=[.25, .25], z=[z, z + 4])
    r = np.random.default_rng(4); b = []
    for cx, cz, rad, k in ((x + .75, z + 4.35, .62, 16), (x + 1.3, z + 5.15, .5, 12), (x + .1, z + 3.75, .5, 10), (x - .8, z + 4.4, .9, 20), (x - 1.9, z + 4.1, .9, 16), (x + .5, z + 5.55, .9, 18), (x - .6, z + 6.1, 1.1, 18), (x - 2.3, z + 5.4, 1.2, 18)):
        for _ in range(k): a = r.uniform(0, 6.28); d = rad * r.uniform(.2, 1) ** .6; b.append((cx + d * math.cos(a), y + r.uniform(-.7, .35), cz + d * .72 * math.sin(a), r.uniform(.24, .38)))
    leaves('near leaves', 'leaf', b, near=1)
def bushy(name, x, y, h, w, seed, mat='leaf', trunk=True):
    r = np.random.default_rng(seed); z = float(land(x, y)); b = []
    if trunk: put(name + ' trunk', 'bark', *limb([(x, y, z - .3), (x + .05, y, z + h * .3), (x, y, z + h * .55)], [.2, .15, .1]), True, kind='round', c=[x, y], r=[.2, .2], z=[z, z + h])
    lo = .3 if trunk else 0
    for _ in range(int(26 + 10 * h)):
        a = r.uniform(0, 6.28); v = r.uniform(0, 1); d = w * math.sqrt(max(.05, 1 - (2 * v - .85) ** 2)) * r.uniform(.45, 1); b.append((x + d * math.cos(a), y + d * math.sin(a) * .8, z + h * (lo + (1 - lo) * v), r.uniform(.24, .4) * w ** .5))
    leaves(name, mat, b)
def pine(name, x, y, h, w, seed):
    z = float(land(x, y)); q = [ring(x, y, w * (1 - i / 5.2), z + h * (.14 + i * .165), w * (1 - i / 5.2) * .3, z + h * (.14 + i * .165) + h * .27, 11) for i in range(5)]; put(name, 'pine', *join(*q), True, kind='pine', c=[x, y], z=[z, z + h], r=[w, w]); put(name + ' trunk', 'bark', *ring(x, y, .18, z - .3, .15, z + h * .2, 8), kind='round', c=[x, y], r=[.2, .2], z=[z, z + h])
def trees():
    if CAM['view'] == 'top':
        for i, (x, y, h, w) in enumerate(((10.5, 35, 5.5, 1.5), (13.5, 38, 6.5, 1.7), (9.2, 40.5, 6, 1.6), (12.2, 43.5, 6.5, 1.8), (15.5, 33.5, 5.5, 1.5), (7.6, 36.5, 4.5, 1.3))): pine(f'pine {20 + i}', x, y, h, w, 20 + i)
    for i, (x, y, h, w) in enumerate(((-7.6, 20.5, 4.6, 1.7), (8.6, 17.5, 4.4, 1.6), (-12, 17, 5.4, 2.1), (12.5, 14, 5.2, 2.0))): bushy(f'tree {i}', x, y, h, w, 11 + i)
    for i, (x, y, h, w) in enumerate(((7.0, 21.2, 5.2, 1.25), (-10.2, 23.5, 6.4, 1.5), (-13, 24.5, 5.2, 1.3), (15.5, 18, 6, 1.5), (-16, 21, 6.2, 1.6))): pine(f'pine {i}', x, y, h, w, i)
    for i, (x, y, h, w) in enumerate(((-3.3, 9.2, .7, .65), (-5.4, 23.2, 1.1, 1.0), (4.6, 20.4, 1.0, .9), (5.2, 9.8, .8, .8), (-8.5, 12.5, 1.0, 1.0), (9, 11, 1.0, 1.0), (6.1, 22.6, 1.3, 1.0))): bushy(f'bush {i}', x, y, h, w, 40 + i, trunk=False)
def tent(name, x, y, r, h, seed):
    z = float(land(x, y)); drum(name + ' wall', 'tent', x, y, r, z - .4, r * .97, z + h * .5, 48, turn=seed); drum(name + ' roof', 'tentroof', x, y, r * 1.18, z + h * .47, .0, z + h * 1.02, 48, turn=seed); flag(name + ' flag', x, y, z + h * 1.0, .9, .42, 'gold' if seed % 2 else 'red', 1, .8)
def stalls():
    tent('tent 0', -4.9, 14.4, 1.25, 2.9, 0); tent('tent 1', -7.6, 16.4, 1.35, 3.1, 1); tent('tent 2', 7.2, 13.6, 1.3, 3.0, 1)
    x, y = 5.6, 16.6; z = float(land(x, y)); u = np.array([.94, -.34]); n = np.array([-.34, -.94]); o = [x, y]
    put('stall', 'wood', *join(*[slab(o, u, n, a - .06, a + .06, b - .06, b + .06, z - .3, z + (2.1 if b < 0 else 1.75)) for a in (-1.1, 1.1) for b in (-.6, .6)], slab(o, u, n, -1.2, 1.2, .3, .8, z + .75, z + .85), slab(o, u, n, -1.1, 1.1, .4, .7, z - .2, z + .75)), kind='flat', o=o, u=list(u), n=list(n))
    P = lambda s, t, zz: (*(np.array(o) + s * u + t * n), zz); put('awning', 'awning', [P(-1.35, .95, z + 1.75), P(1.35, .95, z + 1.75), P(1.35, -.7, z + 2.45), P(-1.35, -.7, z + 2.45), P(-1.35, .95, z + 1.52), P(1.35, .95, z + 1.52)], [[0, 1, 2, 3], [4, 5, 1, 0]], kind='flat', o=o, u=list(u), n=list(n)); LAMPS.append((x - .4, y - .9, z + 1.3))
    put('crates', 'wood', *join(slab([4.0, 15.6], u, n, -.3, .3, -.3, .3, float(land(4, 15.6)) - .1, float(land(4, 15.6)) + .55), slab([-3.3, 13.4], u, n, -.32, .32, -.3, .3, float(land(-3.3, 13.4)) - .1, float(land(-3.3, 13.4)) + .6)), kind='flat', o=[4, 15.6], u=list(u), n=list(n))
def posts():
    x, y = -2.22, 7.2; z = float(land(x, y)); put('near post', 'wood', *join(slab([x, y], [1, 0], [0, -1], -.05, .05, -.05, .05, z - .3, z + 2.86), slab([x, y], [1, 0], [0, -1], 0, .5, -.035, .035, z + 2.7, z + 2.79)), kind='flat', o=[x, y], u=[1, 0], n=[0, -1]); lantern('near lamp', x + .42, y, z + 2.29, .26)
    for i, (y, sg, off) in enumerate(((14.6, -1, 2.95), (13.2, 1, .35), (22.2, 1, .35), (22.9, -1, .35))):      # none of them in front of the gate
        x = float(road(y)) + sg * (float(half(y)) + off); z = float(land(x, y)); put(f'lamp post {i}', 'wood', *join(slab([x, y], [1, 0], [0, -1], -.06, .06, -.06, .06, z - .3, z + 2.35), slab([x, y], [1, 0], [0, -1], min(0, -sg * .5), max(0, -sg * .5), -.04, .04, z + 2.2, z + 2.3)), kind='flat', o=[x, y], u=[1, 0], n=[0, -1]); lantern(f'lamp {i}', x - sg * .42, y, z + 1.72, .3)
PEGS = ((-1.02, 4.42), (1.18, 4.5), (-1.55, 6.9), (1.95, 7.4), (-.35, 6.75), (.45, 6.75), (-.35, 16.6), (4.05, 17), (-1.7, 12.), (3.7, 11.6), (-1.0, 20.5), (2.9, 20), (-3., 10.4), (-.5, 25.3), (.9, 25))
def pegs():
    for i, (x, y) in enumerate(PEGS):
        z = float(land(x, y)); drum(f'peg {i}', 'peg', x, y, .2, z, .13, z + 1.38, 20); V, F_ = ball(x, y, z + 1.52, .18, 1, 3); put(f'peg head {i}', 'peg', V, F_, True, kind='round', c=[x, y], r=[.18, .18], z=[z, z + 1.7])
def lamp(name, kind, group, where, power, size=.2, aim=None):
    l = bpy.data.lights.new(name, kind); l.energy = power
    if kind == 'SUN': l.angle = math.radians(1.2)
    elif kind == 'AREA': l.shape = 'RECTANGLE'; l.size, l.size_y = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new(name, l); bpy.context.collection.objects.link(o); o.location = where; o.lightgroup = group
    if aim is not None: import mathutils; o.rotation_euler = mathutils.Vector(aim).to_track_quat('-Z', 'Y').to_euler()
    return o
GROUPS = ('sky', 'sun', 'high', 'gate', 'lamp')
SUNDIR = (.93, .06, -.36)   # which way the sun's light goes: from the left, low
def lights():
    s = bpy.context.scene; vl = s.view_layers[0]
    for g in GROUPS: vl.lightgroups.add().name = g
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.; w.lightgroup = 'sky'
    lamp('sun', 'SUN', 'sun', (0, 0, 40), 3.14, aim=SUNDIR if CAM['view'] == 'front' else (.86, .12, -.62)); lamp('high', 'SUN', 'high', (0, 0, 40), 3.14, aim=(-.62, .42, -.66))
    c = G - 7.2 * N; lamp('court', 'AREA', 'gate', (c[0], c[1], BASE + 2.6), 7000, (6., 5.), aim=(N[0], N[1], -.12)).visible_camera = False; put('court', 'court', *slab(G, U, N, *((-5, 6, -8.2, -8., BASE - .5, BASE + 7) if CAM['view'] == 'front' else (-2.9, 3.2, -8.2, -8., BASE - .5, BASE + 3.4))), kind='flat', o=list(G), u=list(U), n=list(N)); c = G - 3. * N; lamp('passage', 'POINT', 'gate', (c[0], c[1], BASE + 4.2), 260, .3)
    c = G + 2.0 * N; 
    for i, p in enumerate(LAMPS): lamp(f'l{i}', 'POINT', 'lamp', p, 42 if p[1] > 8 else 26, .12)
def camera():
    s = bpy.context.scene; c = bpy.data.cameras.new('eye'); o = bpy.data.objects.new('eye', c); bpy.context.collection.objects.link(o); s.camera = o; c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.clip_end = 1000; c.clip_start = .05; aim()
def aim():
    o = bpy.context.scene.camera; c = o.data; o.location = CAM['pos']; o.rotation_euler = (math.pi / 2 - CAM['pitch'], 0, 0); c.lens = CAM['f'] / W * 36; c.shift_y = (CAM['cy'] - H / 2) / W
def body(name, art, col, x, y, size):
    """A figure's own outline, dot row by dot row, blown up round: it throws the shadow and catches the light, and the drawing goes where it stands."""
    z = float(land(x, y)); h, w = art.shape[:2]; m = art[..., 3] > 0; dw = 1 / size[0]; dh = 1 / size[1]; V, F_ = [], []; k = 12; t = np.arange(k) / k * 2 * math.pi
    for r in range(h):
        q = np.where(np.diff(np.concatenate([[0], m[r].astype(int), [0]])))[0]
        for a, b in zip(q[::2], q[1::2]):
            c, hw = ((a + b) / 2 - col) * dw, (b - a) / 2 * dw; hd = min(hw * .8, 9 * dw + hw * .25); z0, z1 = z + (h - r - 1) * dh - .02 * dh, z + (h - r) * dh; n = len(V)
            V += [(x + c + hw * math.cos(s), y + hd * math.sin(s), zz) for zz in (z0, z1) for s in t]; F_ += [[n + i, n + (i + 1) % k, n + k + (i + 1) % k, n + k + i] for i in range(k)] + [[n + k + i for i in range(k)], [n + i for i in range(k)][::-1]]
    o = put('body ' + name, 'body', V, F_, True, kind='body', at=[x, y, z]); return o
