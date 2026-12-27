"""The small marks: nine dots inside a dark line of their own colour. 1 to 5 is dark to light of the first paint, A to E of the second."""
import numpy as np
from keeps import rim, smaller
T = dict(steel='566680 7789a0 a0b0c0 cad6dc e4e0d2', gold='8a5424 b57c34 d4a24c e8c878 f4e2ae', red='64202a 8e2f32 b44a40 cf7460 e2a48c', ember='8e2f32 b44a40 ff9a30 ffd048 fff4b0', ice='26345c 587aa8 86a6c8 b8cfde e4e0d2', leaf='263d2c 3a5a38 567a48 7c9c5c a4ba7a',
         purple='38284c 57406e 7c6290 a68cb0 ccb8cc', bark='452b22 63402c 855a3a a67a50 c49c70', stone='4b4a58 656674 84868f a5a6a6 c7c5bb', bone='8f7a5e b59c78 d3bd94 ead9b4 f6ecd0', blue='26345c 3a5282 587aa8 86a6c8 b8cfde', wine='3c141c 5a2c44 86485e b47080 d8a0a0', shade='14101e 241c34 382e4c 544868 84789a', pink='86284e c04a72 ea7e94 ffb2b2 ffe6da')
M = {
  'crush': ('stone', 'bark', '.33444443. 3444444432 3344444322 .222CC221. ....DC.... ....DB.... ....DB.... ....CB.... ....CB....'),
  'pierce': ('steel', 'bark', '....55554 ....45554 ....44553 ....B4443 ...DB.333 ..DB..... .DB...... DB....... C........'),
  'fire': ('ember', 'red', '....2.... ...22.... ..232..2. .2333.23. .23343232 223444332 233454332 .2345532. ..23432..'),
  'ice': ('ice', 'blue', '....5.... ...554... ..54443.. .5443332. .544B332. .5443332. ..44322.. ...432... ....2....'),
  'lightning': ('gold', 'gold', '....4455. ...4455.. ..4455... .4445553. ...4453.. ..4453... ..453.... .453..... .43......'),
  'dark': ('purple', 'gold', '...4443.. ..443.... .4433.... .443...E. .443..... .4433.... .34433..3 ..3444433 ...3333..'),
  'growth': ('leaf', 'bark', '......455 ...445554 ..4455543 .44545543 .4454543. 4454443.. 444333... B33...... B........'),
  'block': ('blue', 'steel', 'DDDDEDDDC D44454432 D44454432 D44454332 D44454322 D55555322 .4444322. ..44322.. ...432...'),
  'power': ('red', 'gold', '....5.... ...545... ..54445.. .5444433. 554443322 ..5443... ..4443... ..4432... ..3322...'),
  'thorns': ('leaf', 'bone', '.......44 ..D...45. ..DD.45.. ...D45.DD ....45DD. .DD45.... ..D4.D... .45..DD.. 44....D..'),
  'heal': ('leaf', 'bone', '...555... ...543... ...543... 555443555 544444433 433443322 ...443... ...432... ...322...'),
  'heart': ('red', 'pink', '.443.443. 455444443 454444433 444444433 344444332 .3443332. ..33332.. ...332... ....2....'),
  'junk': ('bone', 'shade', '.555554.. 54BBBB5.. 5444444.. 54BBB43.. 544444433 54BBBB443 544444433 .44B4433. ..4..33..'),
  'curse': ('bone', 'purple', '.4555443. 455544443 45CC44CC3 44CD44CD3 444433333 .444B433. ..43333.. ..4.3.2.. ..4.3.2..'),
  'call': ('gold', 'bark', '.......55 .....5544 ...554443 554444433 544444433 433444433 ...433333 .BB..3322 .BB....22'),
  'stun': ('gold', 'gold', '....5.... ...555... 5..444..5 .4544454. ..44444.. ..43434.. .44...44. .4.....4. .........'),
  'odd': ('purple', 'purple', '..55554.. .55444443 .54...443 ......443 ....5443. ...543... ...43.... ......... ...43....'),
  'eye': ('bone', 'leaf', '......... ..45554.. .4555544. 455CDD444 45CDAAD43 455CDDC43 .4455433. ..34433.. .........'),
  'ult': ('ember', 'red', '5...4...5 .4..4..4. ..44444.. ..45554.. 444555444 ..45554.. ..44444.. .4..4..4. 5...4...5'),
  'light': ('ember', 'gold', '....4.... .4..4..4. ..45554.. ..55555.. 445555544 ..55555.. ..45554.. .4..4..4. ....4....'),
  'lantern': ('ember', 'gold', '...CCC... ..C...C.. .DDDDDDD. ..B343B.. ..B454B.. ..B555B.. ..B454B.. .DDDDDDD. .CBBBBBC.'),
  'attack': ('steel', 'gold', '.......55 ......545 .....545. ....545.. A..545... .CB45.... ..DB..... .CDAB.... CB..A....'),
  'card': ('blue', 'bone', 'EEEEEEE.. E44444D.. E43334D.. E43534D.. E45554D.. E43534D.. E43334D.. E44444D.. DDDDDDD..'),
  'energy': ('gold', 'gold', '..55554.. .5544443. 554444433 544555433 544554433 544554333 444444333 .4433332. ..33332..'),
  'spell': ('gold', 'gold', '....5.... ....5.... ...454... ..45554.. 555555554 ..45543.. ...443... ....4.... ....4....'),
  'summon': ('purple', 'gold', '.55...44. .554.444. 554444443 55D44D443 54A44A433 544444433 454444332 .4443332. ..33332..'),
  'artifact': ('blue', 'gold', '..DDDDC.. DD5555CC. D55444433 554544333 .5544332. ..54432.. ...432... ....2.... .........'),
  'potion': ('pink', 'ice', '...BC.... ...DC.... ...DC.... ..DDDC... .DE55443. E54444433 E44444332 .4443322. ..33322..'),
  'trap': ('steel', 'gold', '.4.....4. 45.....54 455...554 4.5.5.5.4 4..5.5..3 4.......3 44.DED.33 .4433333. ..33333..'),
  'charm': ('gold', 'red', '.55...44. 5.45.4..3 5..454..3 5...4...3 .5.CDC.3. ..CDDDB.. ..CDDBB.. ...CBB... ....B....'),
  'star': ('gold', 'gold', '....5.... ....5.... ...554... 555554443 .5544433. ..54443.. .5544433. .54..433. 5......33'),
  'all': ('steel', 'steel', '5...4...3 54..44..3 5...4...3 5...4...3 5...4...3 5...4...3 3...3...2 .2..2..2. 2.2.2.2.2'),
}
SAME = {'stone': 'crush', 'shadow': 'dark', 'plain': 'spell', 'charge': 'power', 'root': 'growth', 'storm': 'lightning', 'steel': 'pierce', 'frost': 'ice', 'sword': 'attack'}
KIT = 'attack card energy heart spell summon artifact potion trap charm curse star all'.split()
def mark(k):
    a, b, rows = M[k]; c = lambda n: [[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in T[n].split()]; A, B = c(a), c(b); rows = rows.split(); w = max(len(r) for r in rows); o = np.zeros((len(rows), w, 4), np.uint8)
    for y, r in enumerate(rows):
        for x, q in enumerate(r):
            if q != '.': o[y, x] = [*(A[int(q) - 1] if q.isdigit() else B['ABCDE'.index(q)]), 255]
    r = rim(o, True); s = np.zeros((11, max(11, r.shape[1]), 4), np.uint8); y0, x0 = (11 - r.shape[0]) // 2, (s.shape[1] - r.shape[1]) // 2; s[y0:y0 + r.shape[0], x0:x0 + r.shape[1]] = r; return s
# what can be asked for as a keepsake or on a bag, by the name of its drawing
OURS = 'mug thimble copper coin lens slippers shell matchbox cube thread thistle candle spoon treats wing cork trapmap halo nose hourglass jester stained crown hood pocket glassheart skeleton pilot rose candles drum ledger settings hat toolbox jinx bramble shove handmirror match buckler static jaws whip icicle bargain sword acorn deck heart hammer scissors gift pebble moon'.split()
TABLE = {'brazier': 'brazier', 'longburn': 'card:longburn', 'forge': 'forge', 'hedge': 'hedge', 'rosequeen': 'card:rosequeen', 'vane': 'vane', 'oldstorm': 'card:oldstorm', 'whetstone': 'whetstone', 'armour': 'suit', 'keep': 'card:keep', 'window': 'window', 'deadwinter': 'card:deadwinter', 'banner': 'banner', 'everybody': 'cheer', 'prism': 'prism', 'cairn': 'cairn', 'beacon': 'beacon', 'urn': 'darklamp', 'badcompany': 'card:badcompany',
         'bucket': 'bucket', 'rug': 'rug', 'cracker': 'cracker', 'jaws': 'jaws', 'decoy': 'decoy', 'vines': 'snare', 'perfectplan': 'trapmap', 'bellows': 'bellows', 'opendoor': 'opendoor', 'metronome': 'metronome', 'mischief': 'mischief', 'rimecoat': 'rimecoat', 'spite': 'spite', 'tripwire': 'tripwire'}
def marks(his):
    from cards import drawn
    from lift import trim
    out = {}
    for k in M: out['pic/small-' + k] = mark(k)
    for k, v in SAME.items(): out['pic/small-' + k] = mark(v)
    for k in KIT: out['pic/kit-' + k] = mark(k)
    D = drawn(sorted(set(TABLE.values())), 26, 26, .24)
    for k, v in TABLE.items():
        o = trim(D[v]); s = np.zeros((20, 20, 4), np.uint8); h, w = min(20, o.shape[0]), min(20, o.shape[1]); s[20 - h:, (20 - w) // 2:(20 - w) // 2 + w] = o[:h, :w]; out['pic/work-' + k] = s
    out['pic/mini-coin'] = mark('energy')
    return out
if __name__ == '__main__':
    from lift import show
    K = marks({}); show([K[k] for k in K if 'work' not in k], '/tmp/cards_i.png', 6, (214, 200, 160), 13); show([K[k] for k in K if 'work' in k], '/tmp/cards_w.png', 6, (70, 80, 90), 10)
