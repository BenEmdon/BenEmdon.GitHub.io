# How the parts fit together
What one part promises another. Keep these and you can change one file without breaking the rest.

## Pictures (`look.js`)
- `assets/img/game/atlas.json` names every drawing: `map/…` people and monsters on the map, `wee/…` figures in a fight, `prop/…` things, `scene/…` story pictures, `plain/…` and `icon/…` small icons. The first word of a name says where it's used.
- `Look.draw(ctx, name, x, y, { act, dir, t, frame, flash, alpha })` draws one, feet at x, y. `acts` in the atlas are `[first frame, how many, frames a second]`.
- Map monsters need `stand`, `walk`, `spot`, `sleep`. Fight figures have `idle`, `wind`, `strike`, `hurt`, `fall`, `sleep`, and bosses an `ult`.
- `Look.scene()` puts a whole room together: ground, things and people by how far down they stand, then the hour's colour and pools of light. Lamps, fires and the bonfire light themselves (`GLOW`).
- The ground is painted once a room, in a worker (`painter.js`, `ground.js`), so walking stays smooth.
- **Shine:** set `use: true` on anything that does something when touched, `false` once it's spent. `game.uses(o)` in `play.js` is the one place that decides. It shines only in light.
- **Sight:** `seenBy()` in `castle.js` is the truth, `mapview.js` `sights()` draws it as one shape with an edge.

## The road (`road.js`)
- `plan(run)` deals the whole road from the seed, `room(run, road, stop)` builds one stop with its floors. Everything lucky uses `stream(seed, "a/name")`, so the same seed gives the same road on every device.
- Rooms are text maps (`rooms.js`, `rooms2.js`, `rooms3.js`, `great.js`, `camps.js`, `wells.js`): `#` wall, `.` floor, `:` path, `,` somewhere to hide, `~` water, `=` boards. `shape.js` bends them, `footing.js` makes sure nothing's too narrow, `castle.js` `tidy()` cleans castle rooms.
- The next room is built and painted ahead, a little each frame. Never make a room all at once while somebody walks.
- Going from room to room: the two are laid end to end and you keep walking (`game.slide`, `mapview.join()`).

## Fights (`fight.js`, `fights.js`)
- `fight.js` is the rules with no screen, so the simulator can play it. `fights.js` is the screen, and the sheets for prizes, shops, events and the bag. `figures.js` and `view.js` draw it.
- `Fights.start(run, foes, how)` gives back how it went. `Fights.shop(run, { name })` and `Fights.event(run, {…}, { name })` open a shop or an event ([events.md](events.md)).
- Numbers over heads, words only in the strip under the picture, one line at a time.

## Words
One box along the bottom of the picture, just over the buttons (`ui.toast`). One voice at a time. Nothing over anybody's head but a monster's prize sign, and only on the nearest one.

## Music (`tunes.js`, `score.js`, `sound.js`, `band-worker.js`)
- Written as notes in `tunes.js`, played by recorded instruments in `assets/audio`. `band.go(name)` changes the tune, `mood`, `night`, `spooky`, `danger` colour it. It starts with few instruments and adds more.
- A tune changes only when the place does. Two are never on at once. A win plays a cheer, then the place's own tune.
- `game-tunes.html` plays every one of them.

## Saving
In the browser (`run.js`, `levels.js`). `VERSION` in `play.js` goes up when an old save can't be read, and a run in progress starts again. Levels and what's been found are kept.
