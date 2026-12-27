"""Who stands in the scene: figures out of the character system at the sizes it draws, plus the two seen from behind. `python3 cast.py` saves them where the model can read them."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'lift'))
import numpy as np
OUT = os.environ.get('OUT', '/home/claude/work/people')
BACK = {'her': ('112', (43, 430, 248, 970), 11, 115, 530, 97, 0), 'becalyn': ('09', (1560, 150, 1780, 690), 15, 107, 528, 112, 0), 'him': ('114', (20, 545, 228, 1145), 5, 123, 590, 110, 0)}
def big(kind, who, sc=1.):
    """One figure, dots as they are, and which column its feet are round."""
    import charsys as C
    from lift import trim
    for k, v in BACK.items(): C.SRC['back', k] = v
    if kind == 'back': C.CHEEK['back', 'her'] = (80, 18, 44)
    o = trim(C.final(kind, who, sc, fx=False)[0]); 
    for y, x, r in HAND.get((kind, who, sc), ()): 
        for i, c in enumerate(r.split()): o[y, x + i, :3] = [int(c[j:j + 2], 16) for j in (0, 2, 4)]
    if who == 'cook': o = nofly(o, sc)
    if who == 'cook' and kind == 'side': o[int(34 * sc):int(62 * sc), int(41 * sc):] = 0; o = trim(o)
    m = o[..., 3] > 0; low = np.where(m[-max(3, int(4 * sc)):].any(0))[0]; return o, int(round((low.min() + low.max()) / 2))
# faces that need a dot moved by hand at the size this scene uses: (row, first column, colours)
HAND = {('side', 'queen', 1.3): [(19, 25, 'f8d8b8 f8d8b8 f8d8b8 f4c498'), (19, 31, 'f4c498 f4c498 f4c498 f4c498'), (20, 25, '8c8488 8c8488 8c8488 f4c498'), (20, 31, 'f4c498 8c8488 8c8488 8c8488'), (23, 25, '1c0e12 443c44 443c44 ecdcd0'), (23, 31, '443c44 443c44 ecdcd0 1c0e12'), (24, 25, 'f4c498 8c8488 8c8488 f4c498'), (24, 31, '8c8488 8c8488 f4c498 f4c498'), (27, 31, 'c47c60'), (28, 28, 'c47c60 a82c38 a82c38 f4c498'), (29, 29, 'e8b08c e8b08c')],
        ('side', 'knight', .7): [(8, 9, 'b98062 d09e79 d09e79 d09e79 d09e79 b98062'), (9, 9, 'fbc590 fbc590 2c1f1b fbc590 fbc590 2c1f1b d09e79')],
        ('side', 'lamp', .7): [(9, 15, '0f272b 0f272b f8d8b8 f4c498 0f272b 0f272b'), (10, 15, '3c8a84 3c8a84 f8d8b8 f4c498 3c8a84 3c8a84'), (12, 17, 'd08060 d08060')]}
def nofly(o, sc):
    """Her book and heart float: in a crowd they stay home."""
    from scipy import ndimage as nd
    m = o[..., 3] > 0; l, n = nd.label(m, np.ones((3, 3))); s = nd.sum(m, l, range(1, n + 1)); o = o.copy(); o[l != int(np.argmax(s)) + 1] = 0; xs = np.where(o[..., 3].any(0))[0]; return o[:, xs.min():xs.max() + 1]
def small(k):
    """The same people as minifigures, for the model on the table."""
    import minifig as M
    from lift import trim
    M.WHO.setdefault('bec_back', ('09', (1572, 165, 1767, 680), 165, 262, 1672, 1676, [(390, 12), (520, 22.5), (678, 33)], 7.4, 8)); o = trim(M.make(k, 'B')); m = o[..., 3] > 0; low = np.where(m[-3:].any(0))[0]; return o, int(round((low.min() + low.max()) / 2))
def _one(a): return big(*a[1:]) if a[0] == 'big' else small(a[1])
FRONT = [('back', 'her', 1.), ('back', 'becalyn', 1.), ('side', 'smith', 1.3), ('side', 'queen', 1.3), ('side', 'bard', 1.), ('side', 'cook', 1.), ('side', 'knight', 1.), ('side', 'maid', 1.), ('side', 'knight', .7), ('side', 'lamp', .7), ('side', 'wizard', 1.), ('side', 'lamp', 1.)]
MINI = ['her_back', 'bec_back', 'him_back', 'smith', 'bard', 'red', 'queen', 'knight', 'maid', 'lamp', 'pip', 'baker', 'wiz']
def save():
    from concurrent.futures import ProcessPoolExecutor as E
    J = [('big', *f) for f in FRONT] + [('mini', k) for k in MINI]
    with E(4) as ex: r = list(ex.map(_one, J))
    os.makedirs(OUT, exist_ok=True); d = {}
    for j, (o, c) in zip(J, r): n = f'{j[1]}-{j[2]}-{j[3]:g}' if j[0] == 'big' else f'mini-{j[1]}'; d[n] = o; d[n + '@'] = np.array([c])
    np.savez(OUT + '/cast.npz', **d); return d
if __name__ == '__main__':
    from lift import show
    d = save(); show([v for k, v in d.items() if not k.endswith('@')], OUT + '/cast.png', up=3, cols=9, bg=(91, 112, 118)); print({k: v.shape[:2] for k, v in d.items() if not k.endswith('@')})
