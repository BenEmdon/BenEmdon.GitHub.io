"""Where everybody stands. The drawing decides: a figure of 90 dots stands where a grown-up is 90 dots high, one of 117 nearer, never the other way round."""
import os, numpy as np
from ground import *
OUT = os.environ.get('OUT', '/home/claude/work/people')
MAN = 1.66 / 90                         # metres to a dot of the side-scroll figures: the heroine's 90 dots are 1.66 m
FRONT = [('her', 'back-her-0.7', .34, .7), ('becalyn', 'back-becalyn-0.7', 1.12, .7), ('smith', 'side-smith-1.3', -1.0, 1.3), ('queen', 'side-queen-1', 1.5, 1.), ('bard', 'side-bard-1', -.45, 1.)]      # the smith nearest, the two walking on ahead, nobody's face or hat behind anybody
TOP = [('her', 'mini-her_back', .55, 14.4), ('becalyn', 'mini-bec_back', 2.9, 14.8), ('smith', 'mini-smith', -2.7, 17.6), ('bard', 'mini-bard', -2.6, 12.4), ('witch', 'mini-red', 4.9, 19.6), ('queen', 'mini-queen', 1.95, 24.4), ('knight', 'mini-knight', -.55, 24.8), ('maid', 'mini-maid', 4.9, 11.7)]
def crowd(view):
    d = np.load(OUT + '/cast.npz'); r = []
    for n, k, x, s in (FRONT if view == 'front' else TOP):
        a = d[k]; y = F * MAN / s if view == 'front' else s
        if view == 'front' and n == 'bard': y += .35
        z = float(land(x, y)); dep = float(deep(np.array([x, y, z]))); dpm = F / dep; u, v = spot(x, y, z)
        r.append(dict(name=n, key=k, art=a, col=int(d[k + '@'][0]), x=x, y=y, z=z, deep=dep, size=(dpm, dpm * np.cos(CAM['pitch'])), u=int(np.floor(u)), v=int(np.floor(v))))
    return r
if __name__ == '__main__':
    for v in ('front', 'top'):
        look(v)
        for p in crowd(v): print(v, p['name'], 'at', round(p['x'], 2), round(p['y'], 2), 'foot', p['u'], p['v'], 'dots a metre', round(p['size'][0], 1), 'tall', p['art'].shape[0])
