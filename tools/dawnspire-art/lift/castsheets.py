"""Everybody who talks, side by side: `python3 castsheets.py OUT_DIR`. The loved close-ups are the game's own; the others come from charbust.py and charcast.py."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsheets as S, charbust, charcast as K
from lift import *
from concurrent.futures import ProcessPoolExecutor as E
S.G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/img/game/'); S.J = json.load(open(S.G + 'n-busts.json'))
#         who, what they're called, the game's id for them today
ROW = ['her', 'fisher', 'becalyn', 'king', 'smith', 'bard', 'net-mender', 'lamp', 'owl', 'cook', 'baker', 'captain', 'hat-seller', 'farmer', 'knight', 'queen', 'him', 'priestess', 'peddler', 'moth-seller', 'sweeper', 'innkeeper', 'nobleman', 'gardener', 'sand-merchant',
       'wizard', 'beekeeper', 'maid', 'guard', 'windblown-lord', 'guard-sword', 'pip', 'umber', 'guard-halberd', 'carpenter', 'asker', 'witch', 'barrel', 'guard-archer', 'guard-torch']
NAME = {**S.NAME, 'captain': 'harbour master', 'hat-seller': 'purple witch', 'moth-seller': 'dark witch', 'witch': 'green witch', 'gardener': 'gardener', 'guard': 'guard with spear', 'umber': 'Lord Umber', 'asker': 'the Asker', 'windblown-lord': 'windblown lord', 'sand-merchant': 'sand merchant', 'net-mender': 'net mender'}
WAS = {'captain': 'harbourmaster', 'windblown-lord': 'old-lord', 'bard': 'osk', 'her': 'hero-her', 'him': 'hero-him', 'lamp': 'lampsister', 'knight': 'old-knight'}
def now(w): k = WAS.get(w, w); return S.old(k) if 'bust/' + k in S.J else None
def face(w): return charbust.get(w) if w in charbust.SRC else K.one(w, 'idle') if w in K.CAST else now(w)
def words(path, B, says, cols, up=4):
    c, at = S.cells(B, cols); S.marked(c, at, says, path, up)
STAND = [['king', 'her', 'farmer', 'cook', 'nobleman', 'maid', 'captain', 'queen'], ['witch', 'fisher', 'becalyn', 'sweeper', 'bard', 'moth-seller', 'pip', 'sand-merchant'], ['knight', 'hat-seller', 'net-mender', 'lamp', 'carpenter', 'owl', 'smith', 'windblown-lord'], ['priestess', 'him', 'umber', 'baker', 'beekeeper', 'wizard', 'asker']]
def figure(w):
    import charfigs as F; return F.get(w) if w in F.P else S.get('side', w)
if __name__ == '__main__' and sys.argv[2:] == ['standing']:
    with E(4) as ex: r = list(ex.map(figure, sum(STAND, [])))
    it = iter(r); sets = [[next(it) for _ in q] for q in STAND]; c, _ = S.rows(sets); S.save(c, os.path.join(sys.argv[1], 'new-style-80-whole-cast-standing.png'), 3); sys.exit()
if __name__ == '__main__':
    p = lambda n: os.path.join(sys.argv[1], 'new-style-' + n + '.png')
    with E(4) as ex: F = dict(zip(ROW, ex.map(face, ROW))); M = dict(zip(K.CAST, ex.map(K.get, K.CAST)))
    c, at = S.cells([F[w] for w in ROW], 5); S.save(c, p('78-whole-cast-talking'), 3)
    new = [w for w in ROW if w in K.CAST or w in charbust.SRC]; B = []; T = []
    for w in ROW:
        q = now(w); fresh = w in new; B += [F[w]] + ([q] if fresh and q is not None else []); T += [NAME.get(w, w) + (f": new, {(K.CAST.get(w) or charbust.SRC.get(w))[0]}" if fresh else ': as it is')] + (['in the game now'] if fresh and q is not None else [])
    words(p('78-marked'), B, T, 6)
    names = [];  B = []
    order = ['idle', 'talk', 'blink', 'glad', 'laugh', 'smirk', 'sad', 'cross', 'shock', 'shut', 'tilt', 'far', 'dark', 'think']
    for w in K.CAST:
        r = [k for k in order if k in M[w]][:6]; B += [M[w][k] for k in r] + [np.zeros((90, 100, 4), np.uint8)] * (6 - len(r)); names += [(NAME.get(w, w) + ' ' if i == 0 else '') + k for i, k in enumerate(r)] + [''] * (6 - len(r))
    words(p('79-moods'), B, names, 6, 3)
