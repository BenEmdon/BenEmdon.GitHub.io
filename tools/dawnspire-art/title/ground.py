"""The lie of the land for the three title pictures: which one is in VER (a, b or c). Same names as scene3d/ground.py, so the castle's own tools can read it."""
import os
import numpy as np
from scipy.interpolate import PchipInterpolator
VER = os.environ.get('VER', 'a')
W, H, F = 800, 660, 520.                        # dots across, dots down, dots to a metre at one metre
HOR = dict(a=404, b=410, c=446)[VER]            # the row of the horizon
EYE = dict(a=2.05, b=2.0, c=1.9)[VER]
BASE = dict(a=13.0, b=11.0, c=1.6)[VER]         # the tower's own ground
GY = dict(a=128., b=118., c=80.)[VER]
GX = dict(a=2.5, b=4., c=3.5)[VER]
A = np.radians(dict(a=14, b=-12, c=12)[VER]); U = np.array([np.cos(A), -np.sin(A)]); N = np.array([-np.sin(A), -np.cos(A)]); G = np.array([GX, GY])
def at(s, t): return G + np.multiply.outer(s, U) + np.multiply.outer(t, N)
def step(v): v = np.clip(v, 0, 1); return v * v * (3 - 2 * v)
ROAD = dict(
    a=((4, -1.3), (9, -1.2), (12, -.9), (17, .8), (26, 5.5), (36, 9.5), (47, 6.5), (58, -4), (68, -9.5), (80, -4), (92, 6.5), (103, 7.5), (114, 2.6), (122, 1.9), (140, 1.9)),
    b=((4, -1.3), (9, -1.3), (12, -1.4), (17, -2.2), (26, -5), (36, -4.5), (46, 2.5), (57, 9.5), (68, 9), (80, 0.), (90, -1.5), (100, 3.), (108, 4.4), (130, 4.4)),
    c=((3, -1.0), (8, -.9), (12, -.6), (20, .6), (32, 3.4), (44, 4.6), (56, 3.4), (68, 2.2), (78, 2.6), (90, 2.6)))[VER]
_r = PchipInterpolator(*np.array(ROAD, float).T)
_y0, _y1 = ROAD[0][0], ROAD[-1][0]
def road(y): return _r(np.clip(y, _y0, _y1))
def half(y): y = np.asarray(y, float); return dict(a=1.25 + .55 * step((y - 20) / 60), b=1.25 + .5 * step((y - 20) / 50), c=1.35 + .5 * step((y - 20) / 40))[VER]
# height along the middle, then what the sides do
UP = dict(
    a=((0, 0), (9, 0), (13, -.25), (20, -2.2), (30, -4.4), (42, -4.6), (56, -2.2), (72, 1.6), (90, 6.0), (108, 10.6), (120, 13), (150, 13), (175, 6), (260, -6), (500, -10)),
    b=((0, 0), (9, 0), (13, -.35), (20, -2.8), (30, -5.6), (42, -5.8), (56, -3.6), (72, .8), (88, 6.0), (103, 10.6), (112, 11), (136, 11), (160, 3), (260, -8), (500, -12)),
    c=((0, 0), (9, 0), (14, -.1), (24, -.7), (38, -.9), (52, -.3), (66, .8), (78, 1.6), (120, 1.6), (150, -3), (260, -8), (500, -12)))[VER]
_u = PchipInterpolator(*np.array(UP, float).T)
WIDE = dict(a=(30., 46.), b=(24., 44.), c=(34., 60.))[VER]
LOW = dict(a=-5.5, b=-7., c=-3.)[VER]
def land(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); z = _u(np.clip(y, 0, 500)); far = step((y - 48) / 40)
    side = np.exp(-(np.maximum(0, np.abs(x - GX) - 9) / WIDE[0]) ** 2); z = z * (1 - far) + (LOW + (z - LOW) * side) * far
    roll = .9 * np.sin(x * .09 + y * .05 + 1) + .6 * np.sin(x * .05 - y * .08); d = np.abs(x - road(y)) - half(y)
    z = z + roll * step((np.abs(x - GX) - 11) / 10) * step((y - 30) / 20) + .10 * step(d / 1.2) * (y < 40)
    near = step((14 - y) / 5); z = z + near * (.25 * step((np.abs(x + .8) - 2.4) / 5))
    return z
CAM = dict(view='front', tx=0., f=F, pitch=0., pos=np.array([0., 0., EYE]), cy=HOR)
def look(view='front', tx=0., **k): CAM.update(view='front', tx=tx, f=F, pitch=0., pos=np.array([tx, 0., EYE]), cy=HOR)
def deep(p): return (np.asarray(p, float) - CAM['pos'])[..., 1]
def spot(x, y, z): q = np.array([x, y, z], float) - CAM['pos']; return W / 2 + F * q[0] / q[1], HOR - F * q[2] / q[1]
