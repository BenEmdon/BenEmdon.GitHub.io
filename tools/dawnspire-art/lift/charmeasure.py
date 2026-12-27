"""What the loved drawings have in common, in numbers: his people at their own dots, four of the monsters, and our figures beside them. Writes a table."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsys as C
from charsys import cie, hue
from lift import *
DOT = {'01': 5.33, '07': 8.96, '09': 4.68, '10': 5.33, '12': 5.23, '14': 3.65 * 1.44, '15': 5.29, '16': 5.29, '17': 5.25, '18': 5.33, '19': 5.33, '20': 5.33, '21': 4.75, '22': 5.3, '23': 5.3, '24': 5.3, '51': 4.0, '91': 5.25, '93': 7.17, '99': 3.65, '100': 5.12, '108': 3.68, '109': 5.3, '110': 5.33, '111': 8.0}
MORE = {'purple witch': ('14', (384, 571, 738, 1263), 70, 178, 680), 'dark witch': ('15', (460, 447, 760, 1201), 140, 245, 750), 'green witch': ('16', (161, 423, 560, 1194), 85, 200, 765), 'innkeeper': ('19', (320, 370, 620, 1045), 12, 178, 672), 'old knight': ('12', (932, 319, 1226, 1045), 55, 200, 710),
    'guard sword': ('21', (619, 560, 880, 1073), 40, 125, 508), 'guard halberd': ('22', (706, 503, 961, 993), 100, 215, 490), 'guard torch': ('24', (888, 489, 1074, 1040), 165, 275, 545)}
def facts(o):
    """Line, light, tones and detail of anything already on dots."""
    m = o[..., 3] > 0; L = cie(o[..., :3]); four = [[0, 1, 0], [1, 1, 1], [0, 1, 0]]; ring = m & ~nd.binary_erosion(m, four); second = nd.binary_erosion(m, four) & ~nd.binary_erosion(m, four, 2); inner = nd.binary_erosion(m, four, 2)
    c = np.hypot(L[..., 1], L[..., 2]); black = ring & (L[..., 0] < 3) & (c < 2); w = 1 + (L[second][:, 0] < 24).mean() ; R = max(6, m.sum() ** .5 / 9); f = nd.gaussian_filter(C.form(m, R), .8)
    e = 0; n = 0
    for ax in (0, 1): a = np.sqrt((np.diff(L, axis=ax) ** 2).sum(-1)); k = np.diff(m.astype(int), axis=ax) == 0; k &= m[1:] if ax == 0 else m[:, 1:]; e += (a[k] > 11).sum(); n += k.sum()
    u, q = np.unique(o[m][:, :3], axis=0, return_counts=True); return dict(line=round(float(np.median(L[ring][:, 0]))), dark_ring=round(float((L[ring][:, 0] < 34).mean() * 100)), black=int(black.sum()), wide=round(float(w), 1), light=round(float(C.sides(o, R)), 1), busy=round(100 * e / max(n, 1)), colours=int((q > .002 * q.sum()).sum()))
def tones(o):
    """Steps of light in the biggest three materials."""
    m = o[..., 3] > 0; L = cie(o[..., :3])[m]; h = (np.round(hue(L) / 30) * 30) % 360; c = np.hypot(L[:, 1], L[:, 2]); g = np.where(c < 7, -1, h); out = []
    for k in sorted(np.unique(g), key=lambda k: -(g == k).sum())[:3]: v = np.sort(L[g == k][:, 0]); b = np.histogram(v, np.arange(0, 104, 8))[0]; out.append(int((b > .05 * b.sum()).sum()))
    return out
def native(n, a, m): d = DOT[n]; y = (np.arange(int(a.shape[0] / d)) * d + d / 2).astype(int); x = (np.arange(int(a.shape[1] / d)) * d + d / 2).astype(int); o = np.zeros((len(y), len(x), 4), np.uint8); o[..., :3] = a[np.ix_(y, x)]; o[..., 3] = m[np.ix_(y, x)] * 255; col, near_ = few(o[o[..., 3] > 0][:, :3].astype(float), 40); o[..., :3][o[..., 3] > 0] = np.round(col[near_]); return o
if __name__ == '__main__':
    rows = []
    for who in C.WHO:
        n, b, crown, chin, sole, cx, _ = C.SRC['side', who]; a, m = C.source('side', who); o = native(n, a, m); f = facts(o); rows.append((f'his {who}', round((sole - crown) / (chin - crown), 1), round((chin - crown) / DOT[n]), f, tones(o)))
    for who, (n, b, crown, chin, sole) in MORE.items():
        C.SRC['x', who] = (n, b, crown, chin, sole, 0, 0); a, m = C.source('x', who, False); o = native(n, a, m); rows.append((f'his {who}', round((sole - crown) / (chin - crown), 1), round((chin - crown) / DOT[n]), facts(o), tones(o)))
    D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/img/game/'); J = json.load(open(D + 'n-foes.json')); S = np.array(Image.open(D + 'n-foes.png').convert('RGBA'))
    for k in ('hayboar', 'cave-wolf', 'sand-golem', 'vulture'): q = J['wee/' + k]['q'][0]; o = S[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]; rows.append((f'monster {k}', '-', '-', facts(o), tones(o)))
    for kind, sc in (('side', 1.), ('fight', 1.), ('side', C.NEAR)):
        for who in C.WHO: o, *_ = C.final(kind, who, sc, fx=False); rows.append((f'ours {kind if sc == 1 else "near"} {who}', round(C.TALL[who] / C.HEAD[who], 1), round(C.HEAD[who] * sc), facts(o), tones(o)))
    out = ['| Who | Heads tall | Head, dots | Line, lightness | Line dark, % | Line, dots wide | Lit side lighter by | Edges per 100 | Colours | Tones in the three biggest materials |', '|---|---|---|---|---|---|---|---|---|---|'] + [f"| {n} | {r} | {h} | {f['line']} | {f['dark_ring']} | {f['wide']} | {f['light']} | {f['busy']} | {f['colours']} | {', '.join(map(str, t))} |" for n, r, h, f, t in rows]
    print('\n'.join(out)); open('/home/claude/work/chars/measures.md', 'w').write('\n'.join(out))
