# The Long Road to Dawnspire: picking up the work

A small game in the browser: a deck-building adventure on a tile map, played on a phone. You're a young villager walking a long road to a dark tower. About 30 minutes a run, a new road every time, and one seed gives friends the same road. Plain JavaScript modules, canvas and CSS. No build step, no framework, nothing to install for playing.

The rest of this repo is a personal site and has its own README.

## Rules that hold
1. **Nothing goes live without the owner's yes, for that version, after playing it.** `master` publishes the live site by itself. Work on `experiment/…` branches and upload to staging.
2. **Original only.** No names, characters, creatures, pictures, music or look-alikes from any other game or film. Pictures are drawn in code, tunes are written here or long out of copyright. No image generators.
3. **Simple and easy to walk through.** When in doubt, cut. Show only what's needed, when it's needed. One voice at a time.
4. **Everything you see either does something or is plainly scenery.** What does something shines, and only in the light.
5. **Tap to walk,** one square at a time, mostly up the screen. Paths are at least two squares wide.
6. **One size of dot,** hard edges, dithered places. No smoothing, and no drawing scaled by itself.
7. **Everybody's grown up, elegant and covered.** No humans.
8. **Runs well in a phone browser.** At 390 x 780 slowed four times: a typical frame under 16 ms, 95 in 100 under 25, no pause over 100, never a black frame. Measure before every upload.
9. **This repo and staging are public.** No email address, nothing private about anybody, no secrets.

## Run it
```
python3 -m http.server 4321
```
- `http://localhost:4321/dawnspire.html` is the game. `?seed=marble` picks the road.
- `fight-test.html?fight=undertow&area=cellars&mode=easy&bag=candle` is one fight. `ground-test.html?area=desert`, `look-test.html` and `back-test.html` show the art.
- `window.__dawnspire` is the running game, for looking inside.

## Test it
Node is all these need:
```
node tools/dawnspire-rooms/check.mjs 4      # every room of 4 roads: can you get stuck?
node tools/dawnspire-rooms/walk.mjs 2       # walks whole roads, events and shops too
node tools/dawnspire-rooms/steps.mjs 7 0    # nothing too narrow, no walking on edges
node tools/dawnspire-rooms/events.mjs       # reads every event
node tools/dawnspire-sim/stretch.mjs        # win rates, LEVEL=1 and LEVEL=20
```
In a real browser, with WebKitWebDriver and xvfb on Linux (`tools/dawnspire-play`, run from inside that folder, paths at the top of each file may need changing): `play.mjs` plays a whole run by itself, `rooms.mjs` takes a picture of every room of a road, `ft.mjs` of a fight, `cutsheet.mjs` of story pictures, `measure.mjs` says how smooth it is, `twice.mjs` checks that an upload replaces the old version.

## Put it on staging
Staging is the repo `BenEmdon/staging`, folder `game/`: https://benemdon.github.io/staging/game/dawnspire.html

`tools/dawnspire-play/stage.sh "what's new"` copies the branch there, leaves out tools and docs, and puts one stamp on every file. Set the two paths on its second line first. **Write `?v=k3` on every import, picture, font and data address:** the script turns it into the stamp, and the title screen uses `version.txt` to fetch a newer version whole.

The number in the corner of the title comes from `assets/js/game/version.js` and nowhere else. `stage.sh` raises its last part with every upload and commits that, so push the branch after staging.

## Which file does what
All in `assets/js/game/`, started by `assets/js/dawnspire.js`.

| Part | Files |
|---|---|
| Walking, rooms, talking, saving | `play.js`, `ui.js`, `touch.js`, `run.js` |
| The road and its rooms | `road.js`, `rooms.js`, `rooms2.js`, `rooms3.js`, `great.js`, `camps.js`, `wells.js`, `castle.js`, `shape.js`, `footing.js`, `later.js` |
| People, events, story | `events.js`, `effects.js`, `people.js`, `story.js`, `scenes.js`, `cuts.js` |
| Fights and cards | `fight.js`, `fights.js`, `cards.js`, `foes.js`, `loot.js`, `levels.js`, `roof.js`, `figures.js`, `view.js`, `fx.js` |
| Drawing | `look.js`, `mapview.js`, `ground.js`, `places.js`, `backs.js`, `indoors.js`, `stand.js`, `painter.js` |
| Sound | `tunes.js`, `score.js`, `sound.js`, `band-worker.js`, `sfx.js` |

Styles: `assets/css/dawnspire.css`, `fights.css`, `kit.css`. The last two and part of the first are written in dots in `tools/` and turned into CSS by `tools/dawnspire-kit/dots.py`, so change them there. Pictures are made by the Python in `tools/dawnspire-art` (numpy and Pillow): `packwee.py` fights, `mapfoes.py` the same bodies for the map, `camp.py`, `hall.py`, `ponds.py`, `builds.py`. They write into `assets/img/game` by a full path near the top. `game.html` and the files only it uses are the first version of the game, kept for reference.

**Read next:** [how the parts fit](docs/dawnspire/how-it-fits.md), [fights and cards](docs/dawnspire/fights.md), [events and shops](docs/dawnspire/events.md), [world and story](docs/dawnspire/world.md), [how to draw it](docs/dawnspire/drawing.md).

## Branches
- **`experiment/game`** is the whole game, joined and tested. Staging is a copy of it. Start here.
- `experiment/game-world`, `-fights` and `-music` were worked on side by side. All their finished work is in `experiment/game`. Nothing half-built is waiting on them.
- `checkpoint/lamplight-keep-1` is the first version.

## Where it stands, December 22, 2026
**Done, after the owner's first playthrough:** no jump between rooms, taps land where you tapped, sight you can see, a shine on what's usable, map monsters that match their fights, three redrawn bosses, a calmer fight screen, rarer passive items, shops that sell passive items and remove cards, one tune at a time, weather from the first moment, castle rooms tidied.

**Also in, newer and less tested:** 28 people and finds with choices, four caravan camps with a bonfire you can light, wells you climb down, four buildings at home you can enter, four castle halls on two floors. Two whole runs were played by a script with no errors, on phone and desktop sizes. Nobody has played them by hand.

**What's left, in order**
1. **People with choices:** play them by hand. Win rates were measured before events and bonfires, about 10 events a road, so run `stretch.mjs` with them counted and set the prices again. Normal should be about 1 win in 5. The owner found Easy quite easy: ask before changing it.
2. **Caravans:** the first one is the same shape everywhere. Give each area its own layout.
3. **Wells:** a chest in the third `brambles` map can't be reached on a few seeds.
4. **Big insides:** hall `great1` has four squares only one wide by the right stairs. More halls, and more places to explore.
5. **Home and road music:** listen to the reworked tunes and the changes between them.
6. A whole run on a real phone, then ask the owner about going live.

**Known gaps**
- Never checked on a real iPhone.
- Nobody building it could hear the music. It was checked as numbers and pictures of sound only.
- Speed on a phone slowed four times was last measured at 16 to 19 ms for a typical frame and 24 to 26 for 95 in 100: at the goal or a little over it.
