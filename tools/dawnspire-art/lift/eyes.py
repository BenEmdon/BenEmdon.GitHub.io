"""Nobody has a white ball with a dot in it. Three kinds of eyes, and where they go on the ones lifted from the pictures (STYLE.md, "Monsters: one hand").
Beast: small, dark, wet, a light dot in it, a brow over it. Coal: a hollow with a light far in. (People's are drawn with their faces.)"""
import numpy as np
from lift import hexc
from sculpt import text
K = dict(k='17131c', w='f6ecd0', o='ff9a30', y='ffd048', r='b44a40', e='8a5424')
# where: rows of letters at x, y. d, m, l: that creature's own dark, middle and light.
BIG = {
 'barrel': (dict(d='3a1c14', m='6b3a1c', l='a8682c'), [
  (0, 24, ['ddd     ', 'ldddd   ', 'mlldddd ', 'dmmlldd ', 'dkkmmld ', 'dkkkkmd ', 'dkooykd ', 'dkkoykd ', 'dkkkkkd ', 'dkkkkkd ', ' dkkkd  ', '  ddd   ']),
  (15, 27, ['          ddd', '       dddddl', '    ddddlllmm', '  dddllmmmkd ', ' ddllmmkkkkkd', ' dmmkkkkkkkkd', ' dkkkooyykkkd', ' dkkoywyokkkd', ' dkkkoookkkkd', '  dkkkkkkkkd ', '  ddkkkkkkdl ', '    dddddll  '])]),
 'hermit': (dict(d='2a1626', m='6e2438', l='c85a4c'), [
  (15, 34, ['ddd        ', 'dkkdd      ', 'dkkkkdd    ', 'dkwwkkkdd  ', 'dkwwkkkkkd ', 'dkkkkkkkkkd', ' dkkkkkrkkd', ' ddkkkrrkd ', '  ldddddd  ', '   llmm    '])]),
 'boulder': (dict(d='2e3c50', m='4a5a70', l='93a6b4'), [
  (7, 11, ['dd     ', 'lddd   ', 'mmddddd', 'dkkkkkd', 'dkkooyd', 'dkkkokd', ' dkkkd ', '  llm  ']),
  (18, 11, ['      dd', '   ddddl', ' dddddmm', 'dkkkkkkd', 'dkoyokkd', 'dkkokkkd', ' dkkkkd ', '  lllm  '])]),
 'eel': (dict(d='6a3c2c', m='a8785a', l='f0dca0'), [
  (12, 15, ['mmmdd   ', 'dddddddd', 'mdkkkkdm', 'mkwwkkkd', 'mkwkkkkd', 'mdkkkkdm', ' mdkkdm ', '  llll  '])]),
 'beetle': (dict(d='17202c', m='1c4a5c', l='3c7a80'), [
  (9, 5, ['  lll  ', ' dddddl', 'dkkkkkd', 'kkwkkkd', 'kkkkkkd', 'kkkkkmd', ' kkkmd ', '  ddd  '])]),
 'scree': (dict(d='2a3040', m='4c5668', l='a0a4a8'), [
  (17, 15, [' ddddddd', 'dmmdddm ', 'dkkkkddm', 'dkwwkkdm', 'dkwkkkkd', 'dkkkkkkd', 'mdkkkkdm', ' ddddddm', '  mllm  '])]),
 'mossback': (dict(d='2a3040', m='5a6274', l='a0a0a4'), [
  (5, 39, ['dd        ', 'mdddd     ', 'lmmdddddd ', ' lmmdddddd', '  dkkkkkdm', '  dkkwkkdm', '  dkkkkkdm', '  mdkkkdm ', '   mddddm ', '    llll  '])]),
 'deadwood': (dict(d='2b1a18', m='5a3420', l='9a6430'), [
  (17, 33, ['dd  ', 'kkd ', 'okd ', 'kkd ']),
  (28, 33, ['       ddd', 'dd dddkkkd', 'ldkkkkkkkd', 'mdkooyykkd', ' ldkkoyokd', '  mdkkkkd ', '   lddd   '])]),
  'menhir': (dict(d='1b2433', m='2e3c50', l='7789a0'), [(15, 53, ['  ddd ', ' dkkkd', 'dkkwkk', 'dkkkkk', 'dkkkkd', ' dkkd '])]),
}
SMALL = {
 'deadwood': (BIG['deadwood'][0], [(9, 26, ['dd      ', 'kkdd    ', 'kyokkdd ', 'dkooykd ', ' ddkkd  ']), (22, 26, ['      dd', '    ddkk', ' ddkkoyk', ' dkyookd', '  dkkdd '])]),
 'menhir': (dict(d='1b2433', m='2e3c50', l='7789a0'), [(22, 54, ['ddd ', 'kkkd', 'kwkd', 'kkkd', 'kkkd', ' dd ']), (36, 54, [' ddd', 'dkkk', 'dkwk', 'dkkk', 'dkkk', ' dd '])]),
 'barrel': (BIG['barrel'][0], [
  (7, 21, ['dd       ', 'dddd     ', 'mlddddd  ', ' mmmlddd ', ' dkkmmldd', ' dkkkkkkd', ' dkkooykd', ' dkkoyokd', ' dkkkkkkd', '  dkkkkd ', '   dddd  ']),
  (27, 21, ['       dd', '     dddd', '  dddddlm', ' dddlmmm ', 'ddlmmkkd ', 'dkkkkkkd ', 'dkyookkd ', 'dkoyokkd ', 'dkkkkkkd ', ' dkkkkd  ', '  dddd   '])]),
 'hermit': (BIG['hermit'][0], [(26, 21, ['ddddddddd', 'dkkkkkkkd', 'dkwwkkkkd', 'dkwkkkrkd', 'dkkkkrrkd', ' dkkkkkd ', '  lllll  '])]),
 'boulder': (BIG['boulder'][0], [(10, 8, ['d   ', 'mddd', 'dkkd', 'dkod', 'dkkd', ' ll ']), (20, 8, ['   d', 'dddm', 'dkkd', 'dokd', 'dkkd', ' ll '])]),
 'eel': (BIG['eel'][0], [(17, 6, ['dd  ', 'kkdd', 'kwkm', 'kkkm', 'mdm ']), (25, 6, ['  dd', 'ddkk', 'mwkk', 'mkkk', ' mdm'])]),
 'beetle': (BIG['beetle'][0], [(13, 8, ['ddd ', 'kkkd', 'kwkd', 'kkkd', 'dkd ']), (23, 8, [' ddd', 'dkkk', 'dwkk', 'dkkk', ' dkd'])]),
 'scree': (BIG['scree'][0], [(24, 22, ['dddd ', 'dkkkd', 'dwkkd', 'dkkkd', ' ddd ']), (36, 22, [' dddd', 'dkkkd', 'dwkkd', 'dkkkd', ' ddd '])]),
 'mossback': (BIG['mossback'][0], [(26, 40, ['ddd  ', 'mdddd', 'dkkkd', 'dwkkd', 'dkkkd', ' ddd ']), (38, 40, ['  ddd', 'ddddm', 'dkkkd', 'dwkkd', 'dkkkd', ' ddd '])]),
}
def eyed(k, o, small=False):
    t = (SMALL if small else BIG).get(k)
    if not t: return o
    ink, put = t; o = o.copy(); a = o[..., 3].copy()
    for x, y, rows in put:   # what's left of the old white goes first
        b = o[max(0, y - 2):y + len(rows) + 2, max(0, x - 2):x + max(map(len, rows)) + 2]; q = (b[..., :3].min(-1) > 150) & (b[..., 3] > 0) & (np.ptp(b[..., :3].astype(int), axis=-1) < 60); b[q] = hexc(ink['m']); text(o, x, y, rows, {**K, **ink})
    return o

def rows(o, x, y, R_, **ink): return text(o, x, y, R_, {**K, **ink})
def boss_eyes(k, o):
    """The owner's own bosses: the same eyes in the same places, looking left at whoever they're fighting."""
    H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]
    if k == 'strawking':
        d = hexc('241f2b'); o[44:52, 30:39][o[44:52, 30:39, 3] > 0] = d; o[44:52, 50:58][o[44:52, 50:58, 3] > 0] = d
        rows(o, 29, 46, ['yo   ', 'wyyo ', 'owyyo', ' oyo ']); rows(o, 50, 46, ['   oo', ' oyyw', 'oywyo', ' ooo '])
    if k == 'tangle':
        for cx, cy, s in ((71, 71, 1), (98, 71, -1)):
            e = np.hypot((X - cx) / 8.6, (Y - cy) / 8.2); lid = Y < cy - 3.2 + s * (X - cx) * .34; m = (e < 1.12) & (o[..., 3] > 0); o[m] = hexc('14201a'); a = np.hypot((X - cx + 2.5) / 7.6, (Y - cy - .6) / 6.4); b = (e < .98) & ~lid; o[b] = hexc('8a5424'); o[b & (a < 1.02)] = hexc('d4a24c'); o[b & (a < .74)] = hexc('e8c878'); p = b & (np.abs(X - cx + 3) < 1.6 - np.abs(Y - cy - .5) * .12); o[p] = hexc('14201a'); g = b & (np.abs(X - cx + .5) < 1.1) & (np.abs(Y - cy + 1) < 1.1); o[g] = hexc('f6ecd0')
            o[(e < 1.3) & (e >= 1.) & (Y < cy) & lid] = hexc('3a5a38'); o[(e < 1.3) & (e >= 1.15) & (Y < cy - 5) & lid] = hexc('567a48')
    if k == 'pond-man':
        for cx, cy in ((59, 20), (125, 20)):
            e = np.hypot((X - cx) / 10.6, (Y - cy) / 9.6); b = (e < 1) & (Y >= cy + 1); o[b] = hexc('8a5424'); o[b & (e < .92)] = hexc('d4a24c'); o[b & (e < .72)] = hexc('e8c878'); p = (np.hypot((X - cx + 4) / 5.6, (Y - cy) / 6.4) < 1) & b; o[p] = hexc('17131c'); o[(e < 1.05) & (Y >= cy - 1) & (Y <= cy)] = hexc('17131c'); o[cy + 2:cy + 4, cx - 7:cx - 5] = hexc('f6ecd0')
    if k == 'becalyn':
        L = o[..., :3].astype(int).sum(-1); m = np.hypot((X - 46) / 16.4, (Y - 56) / 11.) < 1; al = np.abs(Y - 56) < 9.6 * np.sqrt(np.clip(1 - ((X - 46) / 16.) ** 2, 0, 1)) ** 1.35; o[m & (o[..., 3] > 0)] = hexc('17131c'); o[m & al] = hexc('8f7a5e'); a = np.hypot((X - 44) / 15., (Y - 58) / 9.); o[m & al & (a < .98)] = hexc('b59c78'); o[m & al & (a < .70)] = hexc('d3bd94')
        r = (np.hypot((X - 42.5) / 6.6, (Y - 56) / 9.) < 1) & m & al; o[r] = hexc('3c141c'); o[r & (np.hypot((X - 42) / 5.4, (Y - 57) / 7.8) < 1)] = hexc('8e2f32'); o[r & (np.hypot((X - 41.5) / 4.4, (Y - 59.5) / 5.) < 1)] = hexc('ff4a38'); o[r & (np.abs(X - 42.4) < 2.3 - np.abs(Y - 56) * .2)] = hexc('17131c'); o[51:53, 45:47] = hexc('f6ecd0')
    if k == 'bookwyrm':
        m = (np.hypot((X - 68.5) / 8.4, (Y - 14) / 6.8) < 1) & (o[..., 3] > 0); o[m] = hexc('b0a888')
        rows(o, 60, 7, ['ddddd         ', 'mddddddddd    ', ' lmmddddddddd ', '  dkkkkkkkkddd', '  dkkwwkkkkkdm', '  dkkwwkkkrkd ', '  dkkkkkkrrkd ', '   dkkkkrrkd  ', '   mddkkkkdm  ', '     mdddd   '], d='2a3040', m='6a6a70', l='c8c0a4', r='8a5424')
    return o
def map_eyes(k, o):
    H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]
    if k == 'tangle':
        for cx, cy, s in ((28, 36.5, 1), (54, 36.5, -1)):
            e = np.hypot((X - cx) / 7., (Y - cy) / 5.2); lid = Y < cy - 1.4 + s * (X - cx) * .42; o[e < 1.15] = hexc('18261f'); b = (e < 1) & ~lid; o[b] = hexc('b57c34'); o[b & (np.hypot((X - cx + 1.5) / 5.6, (Y - cy - .5) / 4) < 1)] = hexc('e8c878'); o[b & (np.abs(X - cx + 1.5) < 1.1)] = hexc('17131c')
    if k == 'pond-man':
        for cx, cy in ((31, 27.6), (51.5, 27.6)):
            e = np.hypot((X - cx) / 4.6, (Y - cy) / 4.6); o[e < 1.08] = hexc('263d2c'); o[(e < 1.08) & (Y < cy - .6)] = hexc('567a48'); b = (e < .92) & (Y >= cy - .4); o[b] = hexc('d4a24c'); o[b & (np.hypot((X - cx + 1.4) / 2.3, (Y - cy - .6) / 2.2) < 1)] = hexc('17131c'); o[(e < 1) & (np.abs(Y - cy + .9) < .6)] = hexc('17131c')
    return o
