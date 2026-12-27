"""Every picture the game loads, the owner's pictures it comes from, and whether it's been redrawn.
python3 ledger.py [out.md]   reads assets/img/game/*.json and the picture files; run it again whenever a drawing changes.
Where a picture isn't his, it says which of his it was drawn to sit beside ("near"). The places come from places-from.json, which lift/places.py writes."""
import json, glob, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../..'; IMG = ROOT + '/assets/img/game/'; HERE = os.path.dirname(os.path.abspath(__file__)) + '/lift/'; PLAN = '/mnt/project-files/game-plan/new-style/'
def nums(s): return [int(n) for n in re.findall(r'\d+', str(s))]
# ---- who comes from which: "12" his own drawing, "~12" near it
HERO = {'hero-her': '1 2 3', 'hero-him': '7 8', 'becalyn': '9 10'}
PEOPLE = {**HERO, 'king': '74', 'queen': '75', 'baker': '18', 'innkeeper': '19', 'maid': '~19 ~18', 'cook': '17', 'witch': '16', 'hat-seller': '14', 'moth-seller': '15', 'smith': '12', 'osk': '12', 'old-knight': '12', 'peddler': '12', 'guard': '69', 'pip': '70', 'farmer': '71', 'barrel': '72', 'barrel-man': '72',
          'gardener': '73', 'old-lord': '76', 'nobleman': '67', 'night-watch': '68', 'lampsister': '20', 'fisher': '~68', 'harbourmaster': '~67', 'sweeper': '~74', 'net-mender': '~75', 'beekeeper': '~18 ~71', 'bait-seller': '~7 ~70', 'carpenter': '~12', 'sand-merchant': '~12 ~76', 'owl': '~27', 'wizard': '51', 'broom-robot': '~38 ~25',
          'guard-sword': '21', 'guard-halberd': '22', 'guard-archer': '23', 'guard-torch': '24', 'goose': '~53', 'gull': '~53'}
FOES = {'vulture': '26', 'dune-ogre': '26', 'teapot-crab': '26', 'sand-golem': '26', 'jelly': '26', 'wood-wolf': '26', 'cave-wolf': '26', 'halberdier': '22 27', 'storm-crow': '27', 'torchbearer': '24 27', 'paperwork': '27', 'snuffer': '27', 'skeleton': '27', 'skeleton-club': '27', 'long-shadow': '28', 'echo': '28',
        'captain': '~28', 'sailor': '28', 'eel': '28', 'beetle': '28', 'ball': '28', 'ball-2': '28', 'ball-3': '28', 'hayboar': '29', 'hive': '29', 'bee': '29', 'armour': '29', 'mirror': '29', 'barrel': '29', 'ratking': '29', 'boiler-golem': '25', 'bellringer': '25', 'watcher': '25', 'doorkeeper': '25 36', 'lamplighter': '25', 'sweeper': '25',
        'mossback': '31', 'menhir': '31', 'idol': '~31 ~26', 'scree': '31', 'deadwood': '30', 'toadstool': '~30', 'stag': '~79 ~31', 'acorns': '~30', 'hermit': '~28', 'lamp-moths': '77', 'night-watch': '68', 'leftover': '~27', 'gargoyle': '~31 52',
        'cat': '52 53', 'hedgehog': '52 53', 'imp': '52 53', 'flame': '52 53', 'snowman': '52 53', 'cloud': '52 53', 'squire': '52 53', 'bear': '52 53', 'bear-1': '52', 'bear-3': '52', 'gnome': '52 53', 'gargoyle ': '52', 'firefly': '52 53', 'bat': '52 53'}
FOES['gargoyle'] = '52 53'
# the monsters' own list says which sheet each is on
for n, p in re.findall(r"'([\w-]+)':\s*\((\d\d),\(", open(HERE + 'foelift.py').read()): FOES[n] = p
FOES.update({'long-shadow': '68', 'leftover': '~28', 'acorns': '~30', 'stag': '~79', 'idol': '~31', 'toadstool': '~30', 'skeleton-club': '27', 'hayboar': '29'})
for n in ('cat', 'hedgehog', 'imp', 'flame', 'snowman', 'cloud', 'squire', 'bear', 'gnome', 'gargoyle', 'firefly', 'bat'): FOES[n] = '52 53'
BOSSES = {'twokings': '32 36', 'twoking': '36', 'strawking': '32 36', 'mill': '32 36', 'tangle': '32 36', 'pond-man': '32 36', 'bookwyrm': '32 36', 'firstwarden': '32 36', 'wreck': '36', 'gloam': '51', 'becalyn': '34', 'asker': '~34 ~46', 'cellarmother': '~34', 'hatchling': '~34', 'egg': '~34', 'umber': '~67 ~21', 'landlord': '28', 'undertow': '34',
          'claw': '~35', 'crescent': '~58', 'hill': '~26', 'root': '~36', 'sword': '~21', 'wave': '~45', 'captain': '~28', 'sweeper': '25', 'doorkeeper': '25', 'bellringer': '25', 'lamplighter': '25'}
WEAR = {'hat': '~65', 'crown': '66', 'veil': '~65', 'cloak': '~65', 'bramble-cape': '~56', 'moth-cape': '~77', 'gloves': '~65', 'odd-gloves': '~65', 'slippers': '65', 'torch': '1 7'}
BIG = {'stage-arches': '79', 'stage-dunes': '84', 'stage-shore': '86', 'stage-barley': '80', 'stage-hedges': '87', 'stage-hill': '89', 'stage-temple-forest': '78 79', 'stage-great': '47', 'stage-vault': '41', 'stage-spire': '37 38 40', 'stage-wall': '40 11', 'stage-roof': '89 88', 'stage-blue': '83 49', 'stage-temple-desert': '84 46', 'stage-temple-seaside': '83 46', 'stage-temple-field': '80 46', 'stage-temple-wardens': '38 40 83',
       'sky-day': '80', 'sky-sunset': '86', 'sky-dusk': '85', 'sky-night': '89 83', 'sky-dawn': '84', 'sky-rain': '88', 'title-day': '90', 'title-night': '89', 'title-name': '~60', 'moment-opening': '9 47 81', 'moment-tower': '88 89', 'moment-change': '9 10 34 35 43', 'moment-cure': '1 7 9 10', 'moment-freed': '9 10 51', 'moment-home': '74 75 9 47 81', 'moment-sundown': '80 85', 'moment-torch': '1 7 89', 'logo': '~60'}
KEEPS65 = 'mug thimble copper coin lens slippers shell matchbox cube thread thistle candle'.split(); KEEPS66 = 'spoon treats wing cork trapmap halo jester crown rose candles drum ledger'.split()
CARDS = dict(re.findall(r"'([\w-]+)': \('(\d\d)'", open(HERE + 'cards.py').read()))
KEEPS61 = 'pilot skeleton glassheart hourglass hat handmirror'.split()
def of(name, sheet, places):
    a, b = name.split('/', 1) if '/' in name else ('', name)
    if name in places: return ' '.join(map(str, places[name]))
    if a in ('gear', 'wee-gear', 'fight-gear'): return WEAR.get(re.sub(r'^(her|him)-|-back$', '', b), '')
    if a in ('bust', 'fight'): return PEOPLE.get(b, '')
    if sheet.startswith('n-people') or sheet.startswith('n-gear'): return PEOPLE.get(b, '') or FOES.get(b, '')
    if sheet.startswith('n-boss'): return BOSSES.get(b, '') or FOES.get(b, '') or PEOPLE.get(b, '')
    if a in ('map', 'wee', 'big'): return HERO.get(b) if b in HERO and not sheet.startswith('n-boss') else FOES.get(b) or BOSSES.get(b) or PEOPLE.get(b, '')
    if b.startswith('card-'): return CARDS.get(b[5:], '~54 ~55 ~56 ~57 ~58 ~59 ~60')
    if b.startswith('work-'): return CARDS.get(b[5:], '~60 ~61')
    if b.startswith('keep-'): return '65' if b[5:] in KEEPS65 else '66' if b[5:] in KEEPS66 else '61' if b[5:] in KEEPS61 else '~65 ~66'
    if a == 'pic': return '~60'
    return ''
KIND = lambda n, sheet: 'faces' if n.startswith('bust/') else 'story pictures' if n.startswith(('fight/', 'moment', 'title', 'logo')) else 'places in fights' if n.startswith(('stage', 'sky')) else 'the map: places and props' if n.startswith(('prop/', 'nook/', 'land/')) else 'things you wear' if 'gear/' in n else 'cards' if n.startswith(('pic/card', 'pic/work')) else 'keepsakes' if n.startswith('pic/keep') else 'icons' if n.startswith('pic/') else 'effects' if n.startswith('big/') else 'bosses' if sheet.startswith('n-boss') else 'summons and helpers' if sheet.startswith('n-pals') else 'people' if sheet.startswith(('n-people', 'n-gear', 'n-fighters')) else 'creatures'
def rows():
    places = json.load(open(PLAN + 'places-from.json')) if os.path.exists(PLAN + 'places-from.json') else {}; old = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/first-atlas.json')); new = {}; out = []
    for f in sorted(glob.glob(IMG + 'n-*.json')):
        for k in json.load(open(f)): new[k] = os.path.basename(f)[:-5]
    for k, s in new.items(): out.append((KIND(k, s), k, s, of(k, s, places), 'yes'))
    js = ''.join(open(f).read() for f in glob.glob(ROOT + '/assets/js/game/*.js'))
    for k in old:
        if k not in new: used = f'"{k}"' in js; out.append((KIND(k, ''), k, 'atlas', '', 'no' if used else 'not used'))
    for f in sorted(glob.glob(IMG + '*.png')):
        n = os.path.basename(f)[:-4]
        if re.match(r'(stage|sky|title|moment)-', n): out.append((KIND(n, ''), n, n + '.png', BIG.get(n) or BIG.get(re.sub(r'-\d+$', '', n), ''), 'yes'))
    art = open(ROOT + '/assets/js/game/land-art.js').read()
    LAND = [('tree', '~48 49 50'), ('fir', '~46 ~48'), ('trunk', '48 49'), ('bush', '50'), ('boulder', '44 45'), ('cactus', '44'), ('palm', '44'), ('banner', '37 47'), ('shield', '40 47'), ('window', '47'), ('sconce', '47 40'), ('coral', '45'), ('shell', '45'), ('star', '45'), ('flower', '48 50'), ('tuft', '46 48'), ('peb', '44 48'), ('bone', '44'), ('panel', '38'), ('sundisc', '~44'), ('lily', '48'), ('sprig', '44')]
    for k in re.findall(r'"([\w-]+)":\s*\[\d', art): out.append(('the map: places and props', 'land/' + k, 'land-art.js', next((p for a, p in LAND if a in k), '~48'), 'yes'))
    for k, p in (('grass, paths and meadows', '48 49 50'), ('forest floor', '46 49'), ('sand and ripples', '44 45'), ('sea, foam and wet sand', '45'), ('ponds and streams', '48 49'), ('cave floor and water', '~41 ~46'), ('throne hall: floor, walls, carpet', '47'), ('cellar floor and walls', '41'), ('dark castle: floor, walls, carpet', '40 47'), ('tower floors, walls, panels', '37 38 40'), ('temple floors and walls, five of them', '46 ~44 ~45 ~48 ~38'), ('hedges and garden paving', '50 48'), ('ledges, steps, decks and stairs', '47 38 45'), ('rock walls', '44'), ('lit pools, shade, fog, snow, rain', '~41 ~47')): out.append(('the map: places and props', 'drawn in the game: ' + k, 'land.js', p, 'yes'))
    return out
def main(to=PLAN + 'ledger.md'):
    R = rows(); order = ['people', 'faces', 'things you wear', 'creatures', 'summons and helpers', 'bosses', 'cards', 'keepsakes', 'icons', 'the map: places and props', 'places in fights', 'effects', 'story pictures']; R.sort(key=lambda r: (order.index(r[0]), r[4] != 'no', r[1]))
    yes, no, idle = (sum(r[4] == w for r in R) for w in ('yes', 'no', 'not used')); own = sum(r[4] == 'yes' and any(not t.startswith('~') for t in r[3].split()) for r in R)
    say = lambda p: ', '.join(('near ' + t[1:]) if t.startswith('~') else t for t in p.split()) or 'ours'
    L = ['# Every picture in the game', '', f'**{yes} redrawn, {no} left to redraw.** {own} of them come from the owner\'s own pictures; the other {yes - own} were drawn to sit beside the ones named. {idle} old ones are still in the list of files but nothing shows them.', '', 'Numbers are his pictures in inputs/. "near" means he didn\'t draw it: that\'s the closest of his, and it was drawn to match. Made by tools/dawnspire-art/ledger.py; run it again after a change.', '', '| | redrawn | left | from his pictures |', '|---|---|---|---|']
    for o in order: q = [r for r in R if r[0] == o and r[4] != 'not used']; L.append(f"| {o} | {sum(r[4] == 'yes' for r in q)} | {sum(r[4] == 'no' for r in q)} | {sum(any(not t.startswith('~') for t in r[3].split()) for r in q)} |")
    used = sorted({n for r in R for n in nums(r[3])}); L += ['', f"His pictures used so far: {len(used)} of 90. Not used yet: {', '.join(str(n) for n in range(1, 91) if n not in used) or 'none'}.", '', '| kind | picture | from | redrawn |', '|---|---|---|---|']
    L += [f'| {k} | {n} | {say(p) if y != "not used" else ""} | {y} |' for k, n, s, p, y in R]; open(to, 'w').write('\n'.join(L) + '\n'); print(L[2]); print('\n'.join(L[6:24])); print('no source given:', [r[1] for r in R if not r[3] and r[4] == 'yes'][:60])
if __name__ == '__main__': main(*sys.argv[1:2])
