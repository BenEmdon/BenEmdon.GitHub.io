# The Long Road to Dawnspire: picking up the work

A small game in the browser: a deck-building adventure on a tile map, played on a phone. You're a young villager walking a long road to a dark tower. About 30 minutes a run, 35 at most, a new road every time, and one seed gives friends the same road. Plain JavaScript modules, canvas and CSS. No build step, no framework, nothing to install for playing.

**What to work on: [TASKS.md](TASKS.md).** The rest of this repo is a personal site and has its own README.

## Rules that hold
1. **Nothing goes live without the owner's yes, for that version, after playing it.** `master` publishes the live site by itself. Work on `experiment/…` branches and upload to staging.
2. **Original only.** No names, characters, creatures, pictures, music or look-alikes from any other game or film. Pictures are drawn in code, tunes are written here or long out of copyright. No image generators.
3. **Simple and easy to walk through.** When in doubt, cut. Show only what's needed, when it's needed. One voice at a time.
4. **Everything you see either does something or is plainly scenery.** What does something shines, and only in the light.
5. **Tap to walk,** one square at a time, mostly up the screen. Paths are at least two squares wide.
6. **One size of dot,** hard edges, dithered places. No smoothing, and no drawing scaled by itself.
7. **Runs well in a phone browser.** At 390 x 780 slowed four times: a typical frame under 16 ms, 95 in 100 under 25, no pause over 100, never a black frame. Measure before every upload.
8. **Dying is part of the fun.** Losing should make you want to try another approach: fair, clear about why, quick to start again.
9. **This repo and staging are public.** No email address, nothing private about anybody, no secrets.

## Run it
```
python3 -m http.server 4321
```
- `http://localhost:4321/dawnspire.html` is the game. `?seed=marble` picks the road.
- `fight-test.html?fight=undertow&area=cellars&bag=candle` is one fight. `ground-test.html?area=desert`, `look-test.html` and `back-test.html` show the art.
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

**Every version has an entry in `changes.html`**, newest first, with the number as its id. The version number on the title opens that page. Say what somebody playing would notice, in a line or two each, and don't give the ending away. `stage.sh` stops if the entry isn't there. The page marks the version you last played, going by the log on that device (`assets/js/game/changes.js`).

## Which file does what
All in `assets/js/game/`, started by `assets/js/dawnspire.js`.

| Part | Files |
|---|---|
| Walking, rooms, talking, saving | `play.js`, `ui.js`, `touch.js`, `run.js` |
| The road and its rooms | `road.js`, `rooms.js`, `rooms2.js`, `rooms3.js`, `great.js`, `camps.js`, `wells.js`, `castle.js`, `shape.js`, `footing.js`, `later.js` |
| People, events, story | `events.js`, `effects.js`, `people.js`, `story.js`, `scenes.js`, `cuts.js` |
| Fights and cards | `fight.js`, `fights.js`, `cards.js`, `foes.js`, `loot.js`, `levels.js`, `roof.js`, `figures.js`, `view.js`, `fx.js` |
| Drawing | `look.js`, `mapview.js`, `ground.js`, `places.js`, `backs.js`, `indoors.js`, `sanctum.js`, `hedge.js`, `stand.js`, `stages.js` (the views behind fights), `glow.js` (cloud shadows, sun, smoke, dark edges), `comic.js`, `bust.js`, `slack.js` (painting ahead), `painter.js` |
| Sound | `tunes.js`, `score.js`, `sound.js`, `band-worker.js`, `sfx.js` |

Styles: `assets/css/dawnspire.css`, `fights.css`, `kit.css`. The last two and part of the first are written in dots in `tools/` and turned into CSS by `tools/dawnspire-kit/dots.py`, so change them there. Pictures are made by the Python in `tools/dawnspire-art` (numpy and Pillow): `packwee.py` fights, `mapfoes.py` the same bodies for the map, `camp.py`, `hall.py`, `ponds.py`, `builds.py`. They write into `assets/img/game` by a full path near the top. `game.html` and the files only it uses are the first version of the game, kept for reference.

**Read next:** [how the parts fit](docs/dawnspire/how-it-fits.md), [fights and cards](docs/dawnspire/fights.md), [events and shops](docs/dawnspire/events.md), [world and story](docs/dawnspire/world.md), [how to draw it](docs/dawnspire/drawing.md).

## Branches
- **`experiment/game`** is the whole game, joined and tested. Staging is a copy of it. Start here.
- `experiment/game-world`, `-fights` and `-music` were worked on side by side. All their finished work is in `experiment/game`. Nothing half-built is waiting on them.
- `checkpoint/lamplight-keep-1` is the first version.
- `checkpoint/dawnspire-1` is v0.6.12 (a02e12c), the whole game in its first art style, saved on December 26, 2026. A copy to play is at https://benemdon.github.io/staging/dawnspire-1/dawnspire.html with saves of its own. Leave that branch and that folder alone: `stage.sh` only ever writes to `game/`. **To pick it up again,** branch from the checkpoint.

## Where it stands, December 26, 2026 (v0.6.12)
**The new road is in:** it starts in a grey brick castle with a worried king and queen, then a hedge garden, then chapters. Each area ends in its own temple with the boss, then a camp. Lord Umber has his castle on the way. After the tower there's a dark walk home and one last fight.

**The new fights are in:** ten starting bags, 40 more cards, creatures with several moves each, curses as cards in the deck, weather with one rule each, and effects in dots.

**New creatures:** two for each area are in. Temples have living stone (Scree, Mossback, Old Idol, Standing Stone) with one creature from outside. The Mirror's reflection is the hero, drawn at run time (`inside()` in `fightview.js`), and the beetle's ball has three sizes by its HP (`grown()`). To draw another: a function in `tools/dawnspire-art/newfoes.py`, its size in `SZ`, its area in `WHERE` in `packwee.py`, its height in `HI` in `mapfoes.py`, run both, then take `drawn: false` off its line in `foes.js`.

**The second lot of bosses (v0.6.9):** the Asker and the Two Kings can end the desert, the Straw King and the Mill the big field. The Bookwyrm and the Cellar Mother (with her eggs) each have a side room in the castle on about two roads in three (`dens.js`, v0.6.10). Nobody has to go in: there's one doorway, a chest on the far side, and a harder fight if you're seen. `tools/dawnspire-rooms/dens.mjs` walks each against the clock. All of them are in `tools/dawnspire-art/newbosses.py`; `packwee.py` and `mapfoes.py` pack them. The kings have a `fall` and a `rise` of their own, because one gets up again while the other stands. Run `packwee.py` from a folder that has `signs7.png`, or the type signs just stay as they are.

**The end of the road:** the four Wardens (`tools/dawnspire-art/wardens.py`) keep Dawnspire, in fights and on the map. The First Warden is the boss of the tower. It breaks open when it's beaten (`fall`, then `wreck`), Gloam climbs out (`f.climb` in `fightview.js`) and fights on. Nothing before that may say or show that somebody's inside. The last fight is the Demon Princess (`demon3.py`): she stands there as Becalyn, grows (`grow`), and the picture steps back to fit her. Her arms are folded in stage one (`fold`), loose in two, and in three somebody inside pulls back: eye shut (`shut`), eye open (`pull`). When she's beaten Becalyn is left standing. To see any of it: `fight-test.html?fight=firstwarden&area=dawnspire&look=spire&under=1&weak=5`, or `fight=becalyn&area=homeward&weak=4`; `weak` is how much HP they get.

**What attacks look like:** `spells.js` draws each type landing, dot by dot at the size of whoever's hit. `fx.js` has the dust, the dark and the other bosses' big ones. `bigones.js` moves five big drawings about (wave, claw, sword, roots, hill; painted by `tools/dawnspire-art/bigones.py`) and they land at t = 0.47, with the numbers.

**Going from place to place:** `iris()` in `mapview.js` closes a ring of dots on the hero, or on the two of you before a fight. A fight opens from a line across the middle (`curtain()` in `dots.js`). Pictures that fill the screen fade in single dots.

**Places, second round (v0.6.3):** `strings.js` hangs flags and paper lanterns between the wagons of a camp, and the lanterns light one after another once somebody's lit the fire. `worn()` in `sanctum.js` lays moss, drifted sand, straw, damp and cracks on temple floors, only on bare floor and never by the water. The sea's colour goes by how many tiles out it is (`seaAt()` and `offshore()` in `ground.js`, used by the ground and by the tide in `mapview.js`, so they always meet).

**Places, first round of polish (v0.6.2):** puddles have a shape and some sky in them, barley grows in patches, great halls have an inlaid floor and long light from the windows, and castle and temple rooms have masonry round them (`beyond()` in `indoors.js`). The Wardens on the way home are the fight's own robots with their eyes turned blue (`guard.js`). On the map the robot called the Sweeper is `map/broom-robot`, because `map/sweeper` is a goblin with a broom in the camps. Something in `Look.scene`'s list is skipped only when both where it sorts and where it stands are off the screen. In a short computer window a fight with a giant steps back until the head fits (`tops()` in `fightview.js`), and `higher()` and `edges()` in `stages.js` carry the view on past its top and sides.

**Places, third round (v0.6.7):** the castle garden has a layout of its own. `garden.js` paints the stone walk, the ring round the fountain, the mown lawn, the tall hedge and the castle roofs behind you as one picture; `hedge.js` has the tulip beds (`bed-red`, `bed-gold`, `bed-blue`), the rose arch and the butterflies. Up to three squares of wood standing alone are drawn as bushes, and up to six squares of desert rock as rocks and cacti (`lay()` in `mapview.js`).

**Along the edges (v0.6.7 and v0.6.8):** `understory.js` puts things on squares you can't walk on, at the foot of a wall: ferns, logs and toadstools in the forest, cacti and bones in the desert, crystals in the caves, barrels, bottles and drains in the cellars. `KITS` says what each place has and how often, `GLOW` which of them give off light. Anything tall gives way to something low (`LOW`) where somebody could walk behind it. The wheels round the tower's rooms are `wheels()` in `sanctum.js`, six frames each, painted ahead of time.

**Seeing the later places:** a new player's first roads have no desert and no cellars. They come with the levels. To test them, put `{"level":20,"wokeOnce":true}` in local storage under `dawnspire-past` first.

**Getting the next room ready:** anything big that's painted once is a generator that says `yield` between pieces, and `bits()` in `slack.js` runs it: all at once if somebody's waiting, or a few thousandths of a second at a go while you walk. Keep a piece under about 6 ms on a computer. `castle()` in `indoors.js`, `clip()` in `hedge.js` and `lawn()` in `garden.js` are the ones to copy.

**Story scenes (v0.6.5):** all six moments are drawn as moving pictures, 25 in all: `opening`, `freed`, `tower`, `change`, `cure`, `home`. A picture is 480x440 dots in layers. `tools/dawnspire-art/full` paints them: one small file a picture (`o1` to `o4`, `f1` to `f4`, `g1` to `g5`, `u1` to `u3`, `h1` to `h4`), and one file a moment that cuts the sheets (`python3 home.py`, or `python3 home.py 2` for only the second). `js.py` puts the notes into `comic.js`. How each one moves is a line in `PLAY` there, and anything that happens once is in `scene()`. `faces.py` is Becalyn's head at any size with moods, `folk.py` the King and Queen on the same head, `sky.py` the mornings and the hero from behind. A phone shows the middle 195 dots, so whatever matters stays between x 142 and 337. `dawnspire.html?moment=change` goes straight to one. Words sit on a dark foot that grows with the lines (`foot()`). Layer names in `comic.js` are shared by every picture, so a rule for one must check that picture's own parts (`A.hope`, `P.beam`): v0.6.5 lost the king in the opening that way after two seconds. After any change there, draw every picture at every age out to 25 seconds, as both heroes, and fail on anything thrown.

**Fight views:** Every fight has a view of its own behind it: `tools/dawnspire-art/vista` paints sixteen of them (`python3 all.py`), with the sky left clear so `stages.js` can put the hour and the weather in, and `MOVES` in `stages.js` draws what moves. No doorway, gap or path in the middle of any of them. The plain ground they stand on is `plain-*.png`, out of the map's own painter (`tools/dawnspire-play/stages.mjs`). Lighting the tower is told in five moving pictures that fill the screen (`comic.js`, painted by `tools/dawnspire-art/full`; see it at `dawnspire.html?moment=tower`). The other five story moments still have plain pictures.

**Checked for it:** 104 rooms by script, and four whole runs in a browser at phone and desktop size, all the way home with no errors. Those runs were played by a script with more health than you get. On 400 walked roads somebody who sneaks 4 times in 10 and picks well wins 21 in 100 on a first run and 25 with everything unlocked (v0.6.12, `tools/dawnspire-sim/stretch.mjs`). `duel.mjs asker,mill` puts the same runs against one boss after another.

**What's left:** [TASKS.md](TASKS.md) has every open task, who has it and what's done. Keep it up to date with each upload.

**Known gaps**
- Never checked on a real iPhone.
- Nobody building it could hear the music. It was checked as numbers and pictures of sound only.
- Speed on a phone slowed four times, v0.6.3: 16 ms for a typical frame, 26 to 30 for 95 in 100, and 2 to 8 pauses over 100 ms in a run, mostly on the way into a room. A little over the goal.
