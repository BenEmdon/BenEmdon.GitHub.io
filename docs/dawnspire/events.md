# Events, shops and what a choice can do
`events.js` says who offers what. `effects.js` does it, by name. `camps.js` lays out the caravans, `wells.js` what's down a well.

**How it's called**
- `await Fights.event(run, { who, words, choices }, { name })` shows the choices, greys out what you can't pay, runs the one picked, and gives back its number (or -1 for walking off). `name` is your seeded name for the spot, like the shop's. `who` is an atlas name for the picture (`map/baker`) or a canvas, and may be left out.
- A choice is `{ say: "Drink it", does: [effects], after: "Tastes of pennies." }`. Add `hide: true` and the player sees a "?" in place of what it does. Without it, what it costs and gives is written under it by itself, so your words can be only the talking.
- Want your own sheet? `Fights.can(run, does)` says whether it can be paid, `Fights.says(does)` gives the words, `await Fights.does(run, does, { name })` does it.
- Everything lucky comes from the seed and `name`. A price is paid before anything's given.

| Effect | What it does |
|---|---|
| `{ coins: 20 }`, `{ coins: -30 }` | Gives or costs coins |
| `{ hp: 10 }`, `{ hp: -8 }`, `{ hp: "25%" }`, `{ hp: "-10%" }` | Heals or hurts, never kills: a price you can't survive is greyed out |
| `{ max: 4 }`, `{ max: -5 }` | More or less HP for good |
| `{ card: "fire" }` | Pick one of three of that type: crush, pierce, fire, ice, lightning, dark, growth |
| `{ card: "summon" }` | Or of that kind: strike, guard, spell, summon, trap, charm, artifact, potion |
| `{ card: "any", rare: 2 }` | Any, and at least that rare (1 common, 2 uncommon, 3 rare, 4 the silly ones) |
| `{ give: "bear" }`, `{ give: "fire" }` | That card, or a lucky one of that type, with no choosing. For wheels and presents |
| `{ cut: 1 }` | Pick a card to be rid of. `{ cut: "random" }` for a thief |
| `{ better: 1 }`, `{ better: "random" }` | Make a card better |
| `{ copy: 1 }` | Pick a card to have twice |
| `{ swap: 1 }` | Pick a card, get a lucky one just as rare |
| `{ curse: 1 }`, `{ curse: "cramp" }` | One or more curses, lucky or by name |
| `{ lift: 1 }` | Takes a curse off. Greyed out if you haven't one |
| `{ keep: 1 }`, `{ keep: 2 }` | Pick one of three passive items, ordinary or special. **Only with a real price beside it** |
| `{ lose: "keep" }` | Pick a passive item to give up. The dearest price there is |
| `{ bounty: "crow", n: 2, pays: [effects] }` | Beat that many of a creature, and it's paid on the spot, right after the fight. One at a time. `Fights.bounty(run)` says how it's going |
| `{ steer: "fire", n: 3 }` | The next three card prizes and shops each have a card of that type or kind in front |
| `{ steerkeep: "fire" }` | The next passive item on offer has one that suits that type, if there is one |
| `{ next: { block: 8 }, n: 2 }` | Your next two fights start with that: block, energy, draw, power, thorns, or a bad one: burn, chill, shock |
| `{ fight: ["ogre"], hard: true, pays: [effects] }` | A fight right now. `hard` is a stronger one that's worth a passive item. If you lose, you've lost |
| `{ wheel: [[3, { coins: 20 }], [1, { keep: 1 }], [2, { curse: 1 }]] }` | Spins a wheel. The first number is how likely. The wheel is drawn and turns, about two seconds |



**Rules:** a won fight never removes a card. Passive items come only from bosses, hard optional fights, dear shops, the humming chest and events with a real price. Never from an ordinary fight or a plain chest.
