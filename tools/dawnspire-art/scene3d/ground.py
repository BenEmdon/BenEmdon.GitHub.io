"""The lie of the land and the numbers of the picture, shared by the model and the drawing."""
import numpy as np
W, H, F, HOR = 480, 560, 360., 330      # dots across, dots down, dots to a metre at one metre, the row of the horizon
EYE = 1.62                              # how high the eye is, in metres
A = np.radians(28); U = np.array([np.cos(A), -np.sin(A)]); N = np.array([-np.sin(A), -np.cos(A)]); G = np.array([.4, 29.])  # the front wall runs along U, looks out along N, the gate's in the middle at G
BASE = 4.6                              # the castle's own ground
def at(s, t): return G + np.multiply.outer(s, U) + np.multiply.outer(t, N)
def step(v): v = np.clip(v, 0, 1); return v * v * (3 - 2 * v)
RY = np.array([-4, 2, 5, 8, 11.5, 15.5, 20, 24.5, 28, 40]); RX = np.array([-.5, -.25, .0, .55, 1.55, 2.0, 1.15, .0, .1, 3.])
from scipy.interpolate import PchipInterpolator
_r = PchipInterpolator(RY, RX)
def road(y): return _r(np.clip(y, -4, 40))
def half(y): return 1.42 + .55 * step((np.asarray(y) - 15) / 10)
def land(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    side = 1 - .75 * step((np.abs(x - 1) - 15) / 26)
    z = BASE * step((y - 3.5) / 22.5) * side + 5.6 * step((y - 34) / 14) * side
    d = np.abs(x - road(y)) - half(y)
    z = z + .16 * step(d / 1.2) * (y < 29) + .07 * np.sin(x * .7 + y * .2) * step(d / 2.5)
    return z
# the eye: 'front' stands on the road; 'top' looks down on it like a model on a table, through a long lens
CAM = dict(view='front', tx=0., f=F, pitch=0., pos=np.array([0., 0., EYE]), cy=HOR)
def look(view='front', tx=0., dpm=16.4, dist=56., pitch=33., at=(.9, 21., 7.4)):
    """Set the eye. tx: how far it has slid to the right. A slide never changes which row a thing is on, only its column."""
    if view == 'front': CAM.update(view=view, tx=tx, f=F, pitch=0., pos=np.array([tx, 0., EYE]), cy=HOR)
    else: a = np.radians(pitch); CAM.update(view=view, tx=tx, f=dpm * dist, pitch=a, pos=np.array(at, float) - dist * np.array([0, np.cos(a), -np.sin(a)]) + [tx, 0, 0], cy=H / 2)
def deep(p):
    """How far off a place is, as if through the front view's lens: F over it is dots to a metre."""
    q = np.asarray(p, float) - CAM['pos']; a = CAM['pitch']; return (q[..., 1] * np.cos(a) - q[..., 2] * np.sin(a)) * F / CAM['f']
def spot(x, y, z):
    """Where a place in the world lands on the picture."""
    q = np.array([x, y, z], float) - CAM['pos']; a = CAM['pitch']; d = q[1] * np.cos(a) - q[2] * np.sin(a); return W / 2 + CAM['f'] * q[0] / d, CAM['cy'] - CAM['f'] * (q[1] * np.sin(a) + q[2] * np.cos(a)) / d
def slide(y, tx, pivot):
    """How many whole dots a thing moves when the eye slides, with what's at `pivot` held still."""
    return np.round(-CAM_F(tx) * (1 / np.asarray(y, float) - 1 / pivot)).astype(int)
def CAM_F(tx): return F * tx
