"""The heroine from behind at the two sizes she's drawn, for the title. `python3 who.py`"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.setdefault('OUT', '/home/claude/work/title'); sys.path.insert(0, os.path.join(HERE, '..', 'scene3d'))
import numpy as np, cast
sys.path.insert(0, os.path.join(HERE, '..', 'lift'))
try:
    import charsys, tallfaces; tallfaces.face = lambda o, *a: o          # nobody has a face on the back of the head
except ImportError: pass
d = {}
for s in (1., 1.3): o, c = cast.big('back', 'her', s); d[f'her{s:g}'] = o; d[f'her{s:g}@'] = np.array([c]); print(o.shape, c)
np.savez(OUT + '/hero.npz', **d)
