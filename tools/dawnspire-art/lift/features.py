"""The hand's pass on the artist's faces: each person's own eyes and mouth, dot by dot. K lash, w white, W shaded white, i I j the iris dark to light, P pupil, * the light in it, s skin, S skin in shade, d the line of the mouth, m l lips, t teeth, o inside, r tongue, . leave it."""
from truelift import *
def E(x, y, *rows): return (x, y, rows)
FACE = {
 'hero-her': dict(S='ec8c60', ink='K200e0a w fff2e0 W e8c4ac i 6a2c08 I c06a14 j f2ac34 P 2a0e04 * fffaf0 d a03428 m d8604c l f09078',
   eyes=[E(38, 43, '...KKKK...', '.KKKKKKKK.', 'KKKKKKKKKK', 'sWwi*PiwKs', 'ssWwIPIwss', 'sssSjjjSss', 'ssssssssss'), E(56, 44, 's..KKKKK.', 'KKKKKKKKK', 'Kwi*PiwKK', 'swwIPIwss', 'ssSjjjSss', 'sssssssss')], mouth=E(48, 55, 'ssssssss', 'ssmmsmms', 'sddddddd', 'ssmlllms', 'sssmmmss')),
 'hero-him': dict(S='f09860', ink='K30140a w fff0dc W ecc8a4 i 7a3c0c I c07820 j e8a838 P 2a1006 * fffaf0 d a45030 m d87850 l f09868',
   eyes=[E(35, 44, 'KKKKKKKKKs', '.KKKKKKKKK', 'swwi*PIwws', 'sswIPPIwss', 'sssSSSSsss'), E(52, 44, 'sKKKKKKKK', 'KKKKKKKKK', 'swwi*PIws', 'sswIPPIws', 'ssSSSSSss')], mouth=E(45, 56, 'sssssssssd', 'sddddddddss', 'ssssssssss', 'sssSSSSsss')),
 'becalyn': dict(S='f0b090', ink='K301418 w fff8e8 W e8d8c0 i 2c4c2c I 5c9028 j 8cc048 P 16241c * fffdf0 d b85c50 m e08c7c l f0a894',
   eyes=[E(37, 45, 'KKKKKKKKKKs', '.KwwiPPiwKs', 'sswwI*PIwss', 'sswwjIIjwss', 'sssSjjjSsss', 'sssssssssss'), E(54, 45, 'ssKKKKKKKKK', 'sKwiPPiwwK.', 'sswI*PIwwss', 'sswjIIjwwss', 'sssSjjjSsss', 'sssssssssss')], mouth=E(46, 57, 'dsssssssd', 'sdddddddss', 'ssssssssss', 'sssSSSssss')),
 'baker': dict(S='f4c090', ink='K2c140c w fff8ec W ecd8c0 i 4a2410 I 7c4420 j b4743c P 200c06 * fffdf4 d b85c40 m dc8460 l f0a080',
   eyes=[E(38, 43, 'ss.KKKKKK..', '.KKKKKKKKKK', 'KKwwiPPiwwK', 'sKwwi*PiwwK', 'ssWwIPPIwws', 'ssWwIIIIwws', 'ssWwjIIjwws', 'sssSSSSSSss'), E(54, 44, '.KKKKKK.', 'KKiPPiwK', 'Kwi*PiwK', '.wIPPIw.', '.wIIIIw.', '.wjIIjw.', 'ssSSSSs.')], mouth=E(48, 57, 'sdsssssds', 'ssdddddss', 'sssmmmsss')),
 'innkeeper': dict(S='f4bc88', ink='K1c2018 w fff4dc W e8d4b4 i 2c4420 I 5c8820 j 90b838 P 141c10 * fffdf0 d b05430 m dc8058 l f09c70',
   eyes=[E(38, 44, '.KKKKKKKKKs', 'KKKKKKKKKKK', '.KwiPPPiwKs', 'ssWi*PPiwws', 'ssWIIPIIwws', 'ssSjIIIjwss', 'sssSjjjSsss', 'sssssssssss'), E(55, 45, 'ssKKKKKKK', 'KKwiPPiwK', 'Kwwi*Piws', 'sswIIIIws', 'sswjIIjws', 'sssSjjSss')], mouth=E(46, 57, 'sdssssssds', 'ssddddddss', 'sssmmmmsss', 'ssssssssss')),
 'lampsister': dict(S='f0c0a0', ink='K28281c w fbf6ee W dcd4d8 i 1c6058 I 3c8c80 j 78b8a8 P 143830 * fffdf8 d a86848 m dc9c80 l f0b498',
   eyes=[E(37, 43, 'ssKKKKKKKss', '.KKKKKKKKKK', 'KwiiPPiiwKs', 'swwI*PIIwss', 'sswjIIjjwss', 'sssSjjjSsss', 'sssssssssss'), E(55, 44, '.sKKKKKK.', 'KKKKKKKKK', 'swiiPPiwK', 'swI*PIIws', 'swjIIjjws', 'ssSjjjSss')], mouth=E(47, 56, 'sddddds', 'ssmmmss', 'sssssss')),
 'smith': dict(S='e87c50', ink='K2c0a12 w ffe8c8 W e8b890 i 4a1c14 I 7c3820 P 1c060a * fff4e0 d a83834 m d8604c l f08860',
   eyes=[E(40, 42, '.KKKKKKKKK', 'KKKKKKKKKK', 'swwi*Piwws', 'sswiPPiwss', 'ssSSSSSSss'), E(55, 43, 'KKKKKK', 'wi*Piw', 'wiPPiw', 'sSSSSs')], mouth=None),
 'osk': dict(S='f0a064', ink='K3c0c18 w fff4dc W d8ccc0 i 0c4c54 I 1c8078 j 3cb090 P 082c38 * fffdf4 d 7c2820 m c85848 l e88060 r d0564c o 4a1018 t fff4e0',
   eyes=[E(41, 43, '.KKKKKKKs', 'KKKKKKKKK', 'swiPPiwws', 'swi*Piwws', 'swIIIIwss', 'sssjjSsss', 'sssssssss'), E(54, 44, '.KKKKKKs', 'KKKKKKKK', 'wiPPiwws', 'wi*Piwws', 'wIIIIwss', 'ssjjSsss')], mouth=E(44, 55, 'sdssssssssds', 'ssddddddddds', 'sssdtttttdss', 'sssdttttdsss', 'ssssdrrdssss', 'sssssddsssss', 'ssssssssssss')),
 'old-knight': dict(S='f0a064', ink='K1c1220 w f4f2ec W c8ccd4 i 1c3464 I 3c6cac j 6c9cd0 P 101428 * ffffff d a85840 m d88058',
   eyes=[E(37, 45, '.KKKKKKKs', 'KwiPPiwKs', 'swi*Piwss', 'swIIIIwss', 'ssSSSSSss'), E(51, 45, 'sKKKKKK.', 'KiPPiwK.', 'si*Piws.', 'sIIIIws.', 'ssSSSss.')], mouth=E(41, 58, 'ssssssssss', 'sdddddddds', 'ssssssssss', 'sssSSSSsss')),
 'peddler': dict(S='e87c60', ink='K1c0c20 w fff0dc W e0c0c0 i 2c1838 I 5c3c6c P 100614 * fff8f0 d 983440 m d86858',
   eyes=[E(41, 46, 'KKKKKKKK.', 'sKKKKKKKK', 'swi*Piwws', 'ssSSSSSss'), E(55, 46, 'KKKKKK.', 'KKKKKKK', 'wi*Piws', 'sSSSSs.')], mouth=None),
 'hat-seller': dict(S='e88868', ink='K281420 w fce4dc W d8a8a0 i 4c2430 I 8c4c40 j b87050 P 180a14 * fff4f0 d 7c3458 m b85080 l d87c98',
   eyes=[E(42, 45, 'ssKKKKKKss', 'KKKKKKKKKK', '.Wwi*PiwKs', 'sssIPPIwss', 'ssssSIISss'), E(57, 45, 'ssKKKKK.', 'KKKKKKKK', 'swi*PiwK', 'ssIPPIs.', 'sssSSss.')], mouth=E(49, 54, 'sssssssss', 'ssmmsmmss', 'sddddddds', 'ssmlllmss', 'sssmmmsss')),
 'moth-seller': dict(S='ec9880', ink='K28202c w f8e8e8 W d0b0b8 i 504858 I 847c90 j a89cb0 P 18121c * ffffff d 84303c m b45058 l dc8480',
   eyes=[E(41, 43, '.KKKKK....', 'KKKKKKKKs.', 's.KwiPiwKK', 'sssSI*ISss', 'sssssSSsss'), E(55, 45, '.sKKKKK', 'KKKKKKK', 'swi*Piw', 'ssSIISs')], mouth=E(48, 53, 'ssssssss', 'ssmmsmms', 'sddddddd', 'ssmlllms', 'sssmmmss')),
 'witch': dict(S='e88860', ink='K2c1010 w fcecd8 W d8b098 i 3c4c24 I 688030 j 98a850 P 181410 * fffaf0 d 8c1c20 m c03030 l e06858',
   eyes=[E(40, 44, '.KKKKKK..s', 'KKKKKKKKKKs', 'ssWwiPPiwKK', 'ssswI*PIwss', 'ssssSSSSSss'), E(54, 46, 'ssKKKK.', 'KKKKKKK', 'wiPPiwK', 'wI*PIws', 'sSSSSs.')], mouth=E(48, 55, 'ssssssss', 'smmsmmss', 'ddddddds', 'smllllss', 'ssmmmsss')),
 'cook': dict(S='ec8860', ink='K2c0e10 w fcecdc W d8a898 i 50281c I 8c4c28 j b87840 P 1c0a0a * fffaf0 d 8c1c30 m c8304c l e86874',
   eyes=[E(40, 44, '..KKKKK...', '.KKKKKKKKs', '.KwwiPPiwKK', 'ssswI*PIwss', 'sssssSIISss'), E(55, 46, 'sKKKKKKK', 'swiPPiwK', 'swI*PIws', 'sssSSsss')], mouth=E(47, 54, 'sssssssss', 'ssmmsmmss', 'sddddddds', 'ssmllllss', 'sssmmmsss')),
 'wizard': dict(S='dc9c84', ink='K0c0c18 w fff8f0 W d8c8cc i 8c3008 I d86414 P 2c0c04 * fffaf0 d 8c4840 m c88070',
   eyes=[E(41, 47, 'KKKKKKKKKs', 'sKwi*PiwKs', 'ssWwIIwWss', 'sssSSSSsss'), E(54, 48, 'sKKKKKK', 'wi*PiwK', 'ssIISs.', 'sSSSSs.')], mouth=E(46, 58, 'ssssssss', 'sddddddss', 'ssssssss', 'sssSSSss'))}
def inks(k):
    p = FACE[k]['ink'].replace('K', 'K ', 1).split(); return dict(zip(p[::2], p[1::2])) | {'S': FACE[k]['S']}
def skin(o):
    q = o[50:58, 42:58]; q = q[q[..., 3] > 0][:, :3]; u, n = np.unique(q, axis=0, return_counts=True); return '%02x%02x%02x' % tuple(int(v) for v in u[n.argmax()])
def put_(o, st, ink):
    if st:
        x, y, rows = st
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c != '.': o[y + j, x + i] = hexc(ink[c])
    return o
def shut_(st, up=0):
    """The same eye with the lid down: skin, and the lash along the bottom."""
    x, y, r = st; w = max(len(q) for q in r); n = len(r); a = [''.join('.' if c == '.' else 's' for c in q.ljust(w, '.')) for q in r]; full = [i for i in range(w) if any(i < len(q) and q[i] == 'K' for q in r)]; l, h = full[0], full[-1]; b = max(2, min(n - 2, n // 2 + 1))
    def ln(row, i0, i1, only=None): q = list(a[row]); [q.__setitem__(i, 'K') for i in range(i0, i1 + 1) if only is None or i in only]; a[row] = ''.join(q)
    ln(b - 1, l, h, (l, l + 1, h - 1, h)); ln(b, l + 1, h - 1); return (x, y, a)
OPEN = [['sddddddds', 'sdtttttds', 'sdooooods', 'ssdrrrdss', 'sssdddsss'], ['sssssssss', 'ssdddddss', 'ssdooodss', 'sssdddsss', 'sssssssss']]
