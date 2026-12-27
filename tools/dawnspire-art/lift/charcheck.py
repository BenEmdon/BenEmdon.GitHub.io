"""Holds every figure against the rules in ART-SYSTEM.md. One line each; the last column says what fails. `python3 charcheck.py` ; exit code 1 if anything does."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsys as C
from charsys import cie, hue
from lift import *
HATS = ()
def more(who):
    """The rest of the cast, standing."""
    global HATS; import charfigs as F; HATS = tuple(F.P); F.one(who); return check('side', who)
def check(kind, who, sc=1.):
    o, up, half, line = C.final(kind, who, sc, fx=False); m = o[..., 3] > 0; L = cie(o[..., :3]); c = np.hypot(L[..., 1], L[..., 2]); bad = []; H, h = C.TALL[who] * sc, C.HEAD[who] * sc; bent = (kind, who) in C.BENT
    sole = np.where(m.any(1))[0].max() - up; d = sole - (H - h); (abs(d) > 2 + sc or None) and not bent and bad.append(f'height off by {d:.0f}')
    if who not in ('cook', 'bard', 'wizard', 'queen', *HATS):                                              # hats and crowns hide the top of the head
        col = m[:up, half - int(h * .35):half + int(h * .35)]; top = up - np.where(col.any(1))[0].min(); extra = {'him': 4, 'smith': 2, 'baker': 4, 'maid': 5, 'knight': 5, 'pip': 5}.get(who, 1); abs(top - h - extra / 2) > 2.5 + extra / 2 and bad.append(f'head {top}, not {h:.0f}')
    k = ('near' if sc > 1.2 else kind, who); f = C.FACE.get(k)
    import tallfaces as T
    if sc >= 1 and k in T.F:                                                              # a face set by hand: the lash row says where the eyes are, and it must still be on the figure, dark, with something lighter under it
        W = [w.split() for w in T.F[k].split(';')]; W = [(int(w[0]), int(w[1]), w[2]) for w in W if w[0] != 'w' and set(w[2]) <= set('KIWi') and 'K' in w[2]]; e = max(W, key=lambda w: len(w[2]))[0]; r = -e / h; not .3 <= r <= (.6 if who in ('hat-seller', 'moth-seller') else .54) and bad.append(f'eyes at {r:.2f} of the head')
        for y, x, w in W: p = L[up + y, half + x:half + x + len(w), 0]; p.min() > 26 and bad.append('an eye is lost')
    elif sc >= 1 and f:
        (lx, lw), (rx, rw), e = f[:3]; r = -e / h; not .34 <= r <= .52 and bad.append(f'eyes at {r:.2f} of the head')
        for x, w in ((lx, lw), (rx, rw)):
            p = L[up + e:up + e + 3, half + x:half + x + w]; q = p[..., 0]; (q.min() > 26 or q[1:].max() < 24) and bad.append('an eye is lost')
    ring = m & ~nd.binary_erosion(m, [[0, 1, 0], [1, 1, 1], [0, 1, 0]]); dark = (L[ring][:, 0] < 34).mean(); dark < .93 and bad.append(f'line only {dark:.0%} dark'); black = (ring & (L[..., 0] < 2.5) & (c < 2)).sum(); black and bad.append(f'{black} flat black dots')
    cols = {tuple(q) for q in json.load(open(C.PAL))} | T.USED.get(k, set()) | {tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for v in ('7c4c18', 'b87c24', 'e0a838', 'ffd45c', 'fff0a8')}; off = sum(tuple(int(v) for v in p) not in cols for p in np.unique(o[m][:, :3], axis=0)); off > (32 if who in HATS else 0) and bad.append(f'{off} colours off the shared list'); n = len(np.unique(o[m][:, :3], axis=0)); n > 72 and bad.append(f'{n} colours')
    p, u, a, _ = C.base(kind, who, sc, lit=False); b = np.zeros((*m.shape, 4)); q = p[..., 3] > 0; Y, X = np.nonzero(q); b[Y + up - u, X + half - a] = p[Y, X]; g = cie(b[..., :3])[..., 0]; F = nd.gaussian_filter(C.form(m, max(6, 9 * sc)), .8); q = nd.binary_erosion(m, iterations=2) & (g > 14); z = L[..., 0] - g; s = z[q & (F > .2)].mean() - z[q & (F < -.2)].mean(); s < 4 and sc >= 1 and bad.append(f'light only {s:.1f}')
    keep = np.zeros(m.shape, bool); keep[up - int(h * .62):up, half - int(h / 2):half + int(h / 2)] = True; D = np.zeros(m.shape, int)
    for sh in [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]: D += (np.abs(L - np.roll(L, sh, (0, 1))).sum(-1) < 9) & np.roll(m, sh, (0, 1))
    alone = (m & ~keep & ~line & (D == 0)).sum() / m.sum(); alone > .04 and sc >= 1 and bad.append(f'{alone:.1%} dots on their own')
    return f'| {who} | {sole + round(h)} | {round(h)} | {dark:.0%} | {s:.1f} | {n} | {alone:.1%} | ' + (', '.join(bad) or 'pass') + ' |', not bad
def bust(who):
    """The talking size: the canvas, the eyes' row, the line, the foot of the drawing."""
    import charbust as B, charcast as K; o = B.get(who) if who in B.SRC else K.one(who, 'idle'); m = o[..., 3] > 0; L = cie(o[..., :3]); bad = []; row = B.SRC[who][5] if who in B.SRC else K.CAST[who][4]; o.shape[:2] != (90, 100) and bad.append('wrong canvas'); f = L[row - 5:row + 6, 34:66, 0]; e = row - 5 + int((f < 30).sum(1).argmax()); not row - 5 <= e <= row and bad.append(f'eyes on row {e}'); not m[-1].any() and bad.append('floats')
    ring = m & ~nd.binary_erosion(np.pad(m, ((0, 1), (0, 0)), mode='edge'), [[0, 1, 0], [1, 1, 1], [0, 1, 0]])[:-1]; ring[-1] = False; dark = (L[ring][:, 0] < 36).mean(); dark < .9 and bad.append(f'line only {dark:.0%} dark')
    D = np.zeros(m.shape, int)
    for sh in [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]: D += (np.abs(L - np.roll(L, sh, (0, 1))).sum(-1) < 9) & np.roll(m, sh, (0, 1))
    keep = np.zeros(m.shape, bool); keep[row - 5:row + 17, 30:70] = True; alone = (m & ~keep & ~ring & (D == 0)).sum() / m.sum(); alone > .04 and bad.append(f'{alone:.1%} dots on their own'); n = len(np.unique(o[m][:, :3], axis=0)); n > 100 and bad.append(f'{n} colours')
    return f'| {who} | {e} | {dark:.0%} | {n} | {alone:.1%} | ' + (', '.join(bad) or 'pass') + ' |', not bad
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as ex:
        ok = True
        for name, kind, sc in (('Side-scroll and cutscene middle', 'side', 1.), ('Fight', 'fight', 1.), ('Cutscene near', 'side', C.NEAR)):
            r = list(ex.map(check, [kind] * len(C.WHO), C.WHO, [sc] * len(C.WHO))); print(f'\n**{name}**: {sum(a for _, a in r)} of {len(r)} pass\n\n| Who | Tall | Head | Line dark | Light from the upper left adds | Colours | Dots alone | Result |\n|---|---|---|---|---|---|---|---|'); [print(t) for t, _ in r]; ok &= all(a for _, a in r)
        import charbust, charcast, charfigs
        r = list(ex.map(more, charfigs.P)); print(f'\n**Standing, the rest of the cast**: {sum(a for _, a in r)} of {len(r)} pass\n\n| Who | Tall | Head | Line dark | Light from the upper left adds | Colours | Dots alone | Result |\n|---|---|---|---|---|---|---|---|'); [print(t) for t, _ in r]; ok &= all(a for _, a in r)
        r = list(ex.map(bust, [*charbust.SRC, *charcast.CAST])); print(f'\n**Talking, the new close-ups**: {sum(a for _, a in r)} of {len(r)} pass\n\n| Who | Eye row | Line dark | Colours | Dots alone | Result |\n|---|---|---|---|---|---|'); [print(t) for t, _ in r]; ok &= all(a for _, a in r)
    sys.exit(not ok)
