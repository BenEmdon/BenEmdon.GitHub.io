/*
  The Long Road to Dawnspire: who's on the road.

  Numbers here are for the first stretch of road. How far along you are
  scales them (POWER), so an area can come at any point. `home` is where each
  one lives, and it never turns up anywhere it'd look lost. A turn is written over the enemy's head before it happens.

  Every monster belongs to a family, and a family has one trick:
    gang     hits harder for every friend still standing
    shield   swallows the first hit each turn, whole, until its big swing
    sleeper  asleep for a few turns, or until it's hurt enough
    wolf     swallows 1 energy each turn it isn't hurt; beat it, get it back
    splitter at half HP it's two
    rooted   grows every turn
    flyer    out of reach every other turn
    echo     hits back as hard as your last hit
    bones    gets up again once, unless it was Crush that finished it

    statue   doesn't move on a turn when it's been hit
    warden   wound up: two small moves, then a very big one
    gunner   aims for a turn, and hurting it then spoils the shot
    anchor   every hit that gets through costs you a card next turn
    digger   under the sand every other turn. Only Crush and hits on everybody get down there
    roller   comes with a ball that grows. Its hits are as big as the ball
    ghost    half there: takes half, until it charges
    charger  block its whole charge and it's stunned
    hive     a bee comes out for every third of it you break
    mirror   has whatever block, thorns and power you had
    rats     fewer rats, fewer bites

  `weak` hurts it double and `tough` by half. One or two of the first, one at
  most of the second, and two and two for the big ones. They come from what it
  looks like it's made of, not from a table. `type` is only what its own hits
  look and sound like.
*/

const hit = (n, more = {}) => ({ hit: n, ...more });
const up = (more = {}) => ({ up: true, ...more });

// What a move can do: hit (times, all, over), block, ward, power, rally, thorns, heal, drain, burn, chill, shock,
// less (cards next turn), junk (bruises, once a fight), hex (one bad card, if it gets through), steal, up, open, echo.
// Three or four each, in an order you can learn. The first is what you meet first.
export const FOES = {
  vulture: { name: "The Vulture", family: "flyer", type: "pierce", weak: ["pierce", "fire"], tough: ["crush"], hp: 26, turns: [up({ name: "circles" }), hit(13, { name: "stoops" }), hit(5, { times: 2, steal: 10, name: "picks your pocket" })], home: ["desert"] },
  ogre: { name: "Dune Ogre", family: "gang", type: "crush", weak: ["pierce", "dark"], tough: ["crush"], hp: 34, turns: [hit(8), { rally: 1, block: 4, name: "thumps his chest" }, hit(12, { name: "swings the tree" }), hit(6, { junk: 1, name: "sits on you" })], home: ["desert"] },
  crab: { name: "Teapot Crab", family: "shield", type: "ice", weak: ["crush", "lightning"], tough: ["pierce"], hp: 27, turns: [hit(6, { block: 4 }), hit(12, { open: true, name: "pinches" }), { burn: 4, block: 4, name: "boils over" }], home: ["seaside"] },
  sandgolem: { name: "Sand Golem", family: "sleeper", type: "crush", weak: ["crush", "growth"], tough: ["fire"], hp: 44, turns: [hit(14, { name: "falls on you" }), hit(5, { block: 8, less: 1, name: "fills your boots" }), hit(6, { times: 2 })], home: ["desert"] },
  jelly: { name: "Jelly", family: "splitter", type: "ice", weak: ["pierce", "lightning"], tough: ["crush"], hp: 36, turns: [hit(8, { name: "hugs you" }), hit(4, { times: 2, chill: 1 }), { heal: 5, block: 5, name: "has a wobble" }], home: ["seaside"] },
  cavewolf: { name: "Cave Wolf", family: "wolf", type: "dark", weak: ["fire", "pierce"], tough: ["dark"], hp: 30, turns: [hit(8), { rally: 2, name: "howls" }, hit(5, { times: 2 }), hit(12, { over: true, name: "goes for the throat" })], home: ["cellars"] },
  deadwood: { name: "Deadwood", family: "rooted", type: "growth", weak: ["fire", "dark"], tough: ["growth"], hp: 34, turns: [hit(6), hit(3, { less: 1, name: "gets hold of your ankle" }), hit(3, { times: 3, name: "rattles its branches" })], home: ["forest", "field"] },
  toadstool: { name: "Toadstool", family: "rooted", type: "growth", weak: ["ice", "crush"], tough: ["growth"], hp: 30, turns: [{ burn: 3, name: "says hello" }, hit(8, { hex: "butter" }), { chill: 2, shock: 1, name: "puffs" }, hit(7)], home: ["forest", "field"] },
  woodwolf: { name: "Wood Wolf", family: "wolf", type: "dark", weak: ["growth", "pierce"], tough: ["dark"], hp: 34, turns: [hit(9), { block: 6, power: 1, name: "goes quiet" }, hit(13, { name: "pounces" }), hit(5, { times: 2 })], home: ["forest", "field"] },
  halberdier: { name: "Halberdier", family: "shield", type: "pierce", weak: ["lightning", "crush"], tough: ["pierce"], hp: 32, turns: [hit(7, { block: 4 }), hit(13, { open: true, name: "the long swing" }), hit(5, { less: 1, name: "trips you up" })], home: ["field", "halls"], staff: true },
  crow: { name: "Storm Crow", family: "flyer", type: "lightning", weak: ["pierce", "ice"], tough: ["lightning"], hp: 28, turns: [up({ shock: 2, name: "goes up" }), hit(6, { times: 2 }), up({ junk: 1, name: "drops something" }), hit(11, { name: "dives" })], home: ["seaside", "field"] },
  torchbearer: { name: "Torchbearer", family: "gang", type: "fire", weak: ["ice", "dark"], tough: ["fire"], hp: 30, turns: [hit(6, { burn: 2 }), { burn: 4, rally: 1, name: "waves it about" }, hit(11), hit(4, { all: true, burn: 2, name: "sets the curtains alight" })], home: ["halls", "cellars"], staff: true },
  paperwork: { name: "Paperwork", family: "flyer", type: "pierce", weak: ["fire", "pierce"], tough: ["crush"], hp: 26, turns: [up({ junk: 1, name: "files something" }), hit(4, { times: 3 }), up({ less: 1, name: "loses your place" }), hit(11, { name: "a rubber stamp" })], home: ["halls", "cellars"] },
  snuffer: { name: "Snuffer", family: "wolf", type: "dark", weak: ["lightning", "crush"], tough: ["fire"], hp: 34, turns: [hit(8, { chill: 1 }), hit(6, { drain: true, name: "drinks the light" }), hit(13, { hex: "coldfeet" })], home: ["halls", "cellars"] },
  boiler: { name: "Boiler Golem", family: "sleeper", type: "fire", weak: ["ice", "lightning"], tough: ["fire"], hp: 48, turns: [hit(16), hit(7, { all: true, burn: 2, name: "blows its lid" }), { block: 10, power: 1, name: "builds up steam" }], home: ["cellars"] },
  skeleton: { name: "Rattlebones", family: "bones", type: "dark", weak: ["crush"], tough: ["pierce"], hp: 24, turns: [hit(7), { block: 6, name: "holds himself together" }, hit(9, { over: true, name: "throws an arm" }), hit(4, { times: 2 })], home: ["desert", "cellars"] },
  echo: { name: "Echo", family: "echo", type: "dark", weak: ["growth", "ice"], tough: ["crush"], hp: 27, turns: [hit(7, { echo: true }), { shock: 2, block: 5, name: "says it back" }, hit(5, { echo: true, hex: "jinx" })], home: ["halls", "cellars"] },

  /* more for every place, dealt as they're drawn */
  hermit: { name: "Cannon Crab", family: "gunner", type: "crush", weak: ["crush", "lightning"], tough: ["fire"], hp: 34, turns: [{ block: 6, name: "loads" }, { charge: 9, block: 4, name: "takes aim" }, hit(24, { over: true, shot: true, name: "bang" }), hit(6, { name: "nips" })], home: ["seaside"], drawn: false },
  sailor: { name: "Drowned Sailor", family: "anchor", type: "ice", weak: ["lightning", "fire"], tough: ["ice"], hp: 44, alone: true, turns: [hit(12, { name: "drops the anchor" }), { block: 7, name: "winds it back in" }, hit(9, { all: true, name: "swings it round" }), { block: 7, name: "winds it back in" }], home: ["seaside"], drawn: false },
  eel: { name: "Sand Eel", family: "digger", type: "pierce", weak: ["ice", "pierce"], tough: ["fire"], hp: 30, turns: [{ up: true, under: true, name: "goes under" }, hit(13, { name: "comes up under you" }), { up: true, under: true, power: 1, name: "circles your feet" }, hit(5, { times: 3 })], home: ["desert"], drawn: false },
  beetle: { name: "Rolling Beetle", family: "roller", type: "crush", weak: ["pierce", "ice"], tough: ["crush"], hp: 34, alone: true, twin: "ball", turns: [hit(3, { ball: true, name: "rolls it at you" }), { block: 6, name: "finds more of it" }, hit(3, { ball: true, name: "rolls it at you" })], home: ["desert"], drawn: false },
  ball: { name: "The Ball", family: "ball", type: "crush", weak: ["crush", "growth"], tough: ["pierce"], hp: 18, turns: [{ name: "gets bigger" }], home: [], drawn: false },
  stag: { name: "Moss Stag", family: "ghost", type: "growth", weak: ["fire", "dark"], tough: ["growth"], hp: 34, turns: [{ chill: 2, name: "drifts through you" }, hit(8), hit(16, { open: true, name: "puts its head down" }), { heal: 6, name: "fades" }], home: ["forest"], drawn: false },
  acorns: { name: "Acorn Knight", family: "gang", type: "pierce", weak: ["crush", "fire"], tough: ["growth"], hp: 30, pack: 3, turns: [hit(5), { block: 6, name: "holds the line" }, hit(6, { name: "for the tree" })], home: ["forest"], drawn: false },
  hayboar: { name: "Hay Boar", family: "charger", type: "growth", weak: ["fire", "ice"], tough: ["crush"], hp: 38, turns: [{ block: 5, wind: true, name: "paws the ground" }, hit(18, { crash: true, name: "charges" }), hit(7)], home: ["field"], drawn: false },
  hive: { name: "The Hive", family: "hive", type: "pierce", weak: ["fire", "ice"], tough: ["pierce"], hp: 36, alone: true, turns: [hit(3, { times: 3, name: "lets some out" }), { block: 8, name: "hums" }, hit(4, { times: 3 })], home: ["field"], drawn: false },
  bee: { name: "Bee", family: "gang", type: "pierce", weak: ["fire", "ice"], tough: [], hp: 7, turns: [hit(3)], home: [], drawn: false },
  armour: { name: "Nobody", family: "bones", type: "crush", weak: ["crush", "lightning"], tough: ["dark"], hp: 32, turns: [hit(9, { block: 5 }), { power: 1, block: 6, name: "tightens a strap" }, hit(13, { name: "both hands" })], home: ["halls"], drawn: false, staff: true },
  mirror: { name: "The Mirror", family: "mirror", type: "ice", weak: ["crush", "dark"], tough: ["ice", "lightning"], hp: 32, turns: [hit(8, { name: "steps out of the frame" }), hit(4, { times: 2 }), { shock: 2, name: "looks better than you" }], home: ["halls"], drawn: false },
  barrel: { name: "Barrel", family: "shield", type: "pierce", weak: ["fire", "crush"], tough: ["pierce"], hp: 36, turns: [{ block: 10, name: "is a barrel" }, hit(17, { open: true, name: "isn't a barrel" }), hit(4, { times: 3, steal: 8, name: "chews" })], home: ["cellars"], drawn: false },
  ratking: { name: "The King of Rats", family: "rats", type: "dark", weak: ["fire", "growth"], tough: ["dark"], hp: 62, alone: true, turns: [hit(4, { times: 4, rats: true, name: "all of them at once" }), { power: 1, block: 6, name: "holds court" }, hit(5, { times: 4, rats: true, name: "all of them at once" }), { less: 1, junk: 1, name: "has your pockets" }], home: ["cellars"], drawn: false },

  /* living stone, for temples. Not dealt till they're drawn. */
  scree: { name: "Scree", family: "gang", type: "crush", weak: ["crush", "ice"], tough: ["fire"], hp: 22, turns: [hit(5), hit(3, { times: 2 }), { block: 5, rally: 1, name: "heaps itself up" }], home: ["forest", "desert"], temple: true, drawn: false },
  mossback: { name: "Mossback", family: "shield", type: "growth", weak: ["fire", "crush"], tough: ["pierce"], hp: 40, turns: [{ ward: 5, name: "pulls its head in" }, hit(9, { block: 5 }), hit(15, { open: true, name: "leans on you" })], home: ["forest", "field"], temple: true, drawn: false },
  idol: { name: "Old Idol", family: "stone", type: "fire", weak: ["crush", "lightning"], tough: ["fire", "pierce"], hp: 34, turns: [{ wind: true, name: "its eyes light up" }, hit(18, { over: true, name: "looks at you" }), { block: 8, name: "looks away" }], home: ["forest", "desert", "seaside"], temple: true, drawn: false },
  menhir: { name: "Standing Stone", family: "statue", type: "crush", weak: ["growth", "crush"], tough: ["pierce"], hp: 52, turns: [hit(12, { name: "is nearer than it was" }), hit(15, { name: "is right behind you" }), hit(9, { less: 1, name: "blocks out the light" })], home: ["forest", "field", "seaside"], temple: true, drawn: false },

  /* only in the tower */
  longshadow: { name: "Long Shadow", family: "wolf", type: "dark", weak: ["fire", "lightning"], tough: ["dark"], hp: 36, turns: [hit(11, { over: true }), hit(6, { shock: 2 }), hit(8, { drain: true, name: "swallows a bit of you" }), hit(6, { times: 2, hex: "jinx" })], home: ["dawnspire"] },
  nightwatch: { name: "Night Watch", family: "shield", type: "pierce", weak: ["crush", "dark"], tough: ["pierce"], hp: 34, turns: [hit(7, { ward: 4 }), hit(14, { open: true }), hit(6, { less: 1, name: "asks for your papers" })], home: ["dawnspire"], staff: true },
  lampmoths: { name: "Lamp Moths", family: "flyer", type: "fire", weak: ["dark", "ice"], tough: ["fire"], hp: 28, turns: [up({ burn: 4, name: "go up" }), hit(3, { times: 4 }), up({ chill: 2, name: "put the lights out" }), hit(12, { name: "come down all at once" })], home: ["dawnspire"] },
  // the Wardens. Wound up: two small things, then something very big, and you can count it down.
  lamplighter: { name: "The Lamplighter", family: "warden", type: "fire", weak: ["ice", "lightning"], tough: ["fire"], hp: 40, turns: [hit(6, { burn: 1 }), { burn: 3, name: "trims the wick" }, hit(15, { all: true, burn: 4, big: true, name: "lights every lamp" })], home: ["dawnspire"], drawn: false },
  bellringer: { name: "The Bell Ringer", family: "warden", type: "lightning", weak: ["crush", "lightning"], tough: ["pierce"], hp: 38, turns: [hit(6), hit(4, { times: 2 }), hit(22, { over: true, less: 1, big: true, name: "midnight" })], home: ["dawnspire"], drawn: false },
  sweeper: { name: "The Sweeper", family: "warden", type: "crush", weak: ["lightning", "growth"], tough: ["dark"], hp: 34, turns: [hit(3, { times: 2 }), { less: 1, block: 5, name: "tidies up" }, hit(7, { times: 3, big: true, name: "sweeps you out" })], home: ["dawnspire"], drawn: false },
  doorkeeper: { name: "The Doorkeeper", family: "warden", type: "crush", weak: ["fire", "crush"], tough: ["pierce"], hp: 48, turns: [{ block: 10, ward: 4, name: "shuts" }, hit(6, { block: 6 }), hit(26, { big: true, name: "falls on you" })], home: ["dawnspire"], drawn: false },

  /* the big ones. HP is given whole; hits still scale. One idea each. */
  // Rent. He takes a card every other turn, and gives them back when it hurts.
  landlord: {
    name: "The Landlord", place: "seaside", type: "ice", weak: ["crush", "lightning"], tough: ["pierce", "ice"], boss: true, hp: 140,
    turns: [{ deposit: true, name: "takes a deposit" }, hit(17), { deposit: true, block: 8, name: "takes another" }, hit(6, { times: 3 }), { block: 12, indoors: true, name: "goes indoors" }, hit(20)],
    rage: [{ charge: 24, name: "draws up a final notice" }, hit(30, { all: true, ult: true, name: "Rent Day" }), { deposit: true, power: 1, name: "puts the rent up" }, hit(7, { times: 3 }), hit(19)],
  },
  // Roots. More of your hand gets tied up all the time, until something cuts it loose.
  tangle: {
    name: "The Tangle", type: "growth", weak: ["fire", "pierce"], tough: ["growth", "crush"], boss: true, hp: 124, tie: true,
    turns: [hit(9), { block: 9, thorns: 1, name: "tightens" }, hit(4, { times: 3 }), hit(12)],
    rage: [{ charge: 26, quarters: true, name: "draws every root in" }, hit(26, { all: true, ult: true, name: "The Whole Wood" }), hit(4, { times: 3 }), { heal: 8, name: "grows over the hole" }, hit(12)],
  },
  // Ripples. Every card you play comes back at you.
  pondman: {
    name: "The Pond Man", type: "ice", weak: ["growth", "fire"], tough: ["crush"], boss: true, hp: 122, ripples: true,
    turns: [hit(3, { ripples: true, all: true, name: "sends the ripples back" }), hit(9, { chill: 1, name: "shakes off the rain" }), hit(3, { ripples: true, all: true, name: "sends the ripples back" }), { block: 12, heal: 4, name: "has a think" }],
    rage: [hit(3, { ripples: true, all: true, name: "sends the ripples back" }), { charge: 26, name: "starts to sit down" }, hit(27, { all: true, ult: true, name: "Sits Down" }), hit(10, { chill: 2, name: "shakes off the rain" })],
  },
  // One question a turn. Right, and she's open. Wrong, and it hurts.
  asker: {
    name: "The Asker", type: "crush", weak: ["growth", "crush"], tough: ["fire", "pierce"], boss: true, hp: 144, asker: true, drawn: false,
    turns: [hit(17, { name: "isn't pleased" }), hit(7, { times: 3, name: "taps her claws" }), hit(16, { less: 1, name: "breathes sand" })],
    rage: [hit(20, { name: "isn't pleased" }), hit(8, { times: 3, name: "taps her claws" }), hit(18, { hex: "doubt", name: "asks why you came" })],
  },
  // Both or neither. One's up again in two turns if the other's still standing.
  twokings: { name: "The Gold King", type: "crush", weak: ["crush", "dark"], tough: ["fire"], boss: true, hp: 64, pair: true, twin: "twoking", drawn: false, turns: [hit(9), { ward: 6, name: "stands in front of his brother" }, hit(4, { times: 3 }), hit(11)] },
  twoking: { name: "The Blue King", type: "ice", weak: ["growth", "lightning"], tough: ["ice"], boss: true, hp: 64, pair: true, drawn: false, turns: [{ chill: 2, name: "says something cold" }, hit(10), { rally: 1, name: "counts to two" }, hit(13)] },
  // Copycat. Whatever you do last, he does next.
  strawking: { name: "The Straw King", type: "growth", weak: ["fire", "pierce"], tough: ["growth", "dark"], boss: true, hp: 124, copies: true, drawn: false, turns: [hit(7)] },
  // Faster and faster, till you jam it.
  mill: { name: "The Mill", type: "crush", weak: ["fire", "lightning"], tough: ["pierce", "crush"], boss: true, hp: 124, jams: true, drawn: false, turns: [hit(5)] },
  // Never the same trick twice.
  captain: {
    name: "The Captain", type: "pierce", weak: ["ice", "dark"], tough: ["pierce", "crush"], boss: true, hp: 90, drill: true, staff: true,
    turns: [hit(8, { block: 5 }), hit(11), { call: "halberdier", name: "shouts for a guard" }, hit(5, { times: 3 })],
    rage: [{ count: 1, block: 6, name: "raises the great sword" }, hit(25, { over: true, ult: true, name: "Thirty Years of Service" }), hit(9, { block: 5 }), hit(5, { times: 3 })],
  },
  // Torn pages, in your deck. They're in the way, and you can throw them back.
  bookwyrm: {
    name: "The Bookwyrm", type: "dark", weak: ["fire", "ice"], tough: ["dark", "pierce"], boss: true, hp: 128, drawn: false,
    turns: [{ pages: 2, block: 6, name: "sheds" }, hit(9), hit(4, { reads: true, name: "reads you aloud" }), { pages: 2, name: "sheds" }, hit(4, { times: 3, name: "paper cuts" })],
    rage: [{ pages: 3, name: "sheds" }, { charge: 26, name: "takes a very deep breath" }, hit(25, { all: true, ult: true, name: "The Last Chapter" }), hit(5, { reads: true, name: "reads you aloud" }), hit(4, { times: 3, name: "paper cuts" })],
  },
  // The tide.
  undertow: {
    name: "The Undertow", type: "ice", weak: ["lightning", "growth"], tough: ["ice", "fire"], boss: true, hp: 110, tide: true,
    turns: [hit(10, { all: true }), { chill: 2, block: 8, name: "goes quiet" }, hit(14), hit(5, { times: 3 })],
    rage: [hit(10, { hex: "heavyheart" }), hit(5, { times: 3 }), { chill: 2, heal: 6, name: "goes quiet" }, hit(12)],
    flood: hit(8, { times: 2, all: true, ult: true, name: "High Tide" }),
  },
  // Eggs. Two turns, and then they aren't eggs.
  cellarmother: {
    name: "The Cellar Mother", type: "dark", weak: ["fire", "crush"], tough: ["dark", "growth"], boss: true, hp: 118, drawn: false,
    turns: [{ eggs: 2, block: 6, name: "tucks them in" }, hit(9), hit(4, { times: 3, name: "counts your fingers" }), hit(8, { less: 1, name: "wraps you up warm" })],
    rage: [{ eggs: 2, power: 1, name: "tucks them in" }, hit(7, { drain: true, name: "has a little sip" }), hit(4, { times: 4, name: "counts your fingers" }), hit(13)],
  },
  egg: { name: "Egg", family: "egg", type: "dark", weak: ["fire", "crush"], tough: [], hp: 11, hatches: "hatchling", turns: [{}], home: [], drawn: false },
  hatchling: { name: "Hatchling", family: "gang", type: "dark", weak: ["fire", "crush"], tough: ["dark"], hp: 14, turns: [hit(5), hit(3, { times: 2 })], home: [], drawn: false },
  // Lights out. His own castle.
  umber: {
    name: "Lord Umber", type: "dark", weak: ["lightning", "growth"], tough: ["dark"], boss: true, hp: 146, eats: true, dims: true,
    turns: [hit(9), hit(4, { times: 3 }), { block: 10, burn: 3, name: "does up a button" }, hit(13)],
    rage: [hit(10), hit(4, { times: 3 }), { charge: 28, name: "breathes in" }, hit(24, { all: true, ult: true, name: "Lights Out" }), hit(12, { hex: "heavyheart" })],
    coat: true,
  },
  // Clockwork. The whole round's on show. Hurt it on the turn a part's due and that part's gone.
  firstwarden: {
    name: "The First Warden", type: "lightning", weak: ["lightning", "crush"], tough: ["pierce", "dark"], boss: true, hp: 84, clockwork: true, then: "gloam", drawn: false,
    turns: [hit(14, { part: "arm", name: "the long arm" }), hit(6, { times: 3, part: "bell", name: "the bell" }), { burn: 5, block: 10, part: "lamp", name: "the lamp" }, hit(20, { part: "press", name: "the press" })],
  },
  // Toads. Your cards, mostly. A dark wizard, and not a tall one.
  gloam: {
    name: "Gloam", type: "dark", weak: ["pierce", "ice"], tough: ["dark", "lightning"], boss: true, hp: 92, toads: true, drawn: false,
    turns: [hit(5, { times: 2, name: "tips his hat" }), { shock: 3, block: 8, name: "rolls up a sleeve" }, hit(15, { name: "says a word" }), hit(7, { drain: true, name: "borrows a bit of you" })],
    rage: [hit(6, { times: 3 }), { charge: 26, name: "starts a long sentence" }, hit(24, { all: true, ult: true, name: "And That Was You" }), { less: 1, power: 1, name: "hides your place" }, hit(14)],
  },
  // Three stages, each beaten by itself: the arms folded, the arms loose, and Becalyn pulling back.
  becalyn: {
    name: "The Demon Princess", type: "dark", weak: ["fire", "growth"], tough: ["dark"], boss: true, hp: 60, princess: true, drawn: false,
    turns: [hit(8)],
    stages: [
      { hp: 60, turns: [{ block: 14, name: "folds its arms" }, hit(10, { all: true, name: "reaches" }), hit(5, { times: 2, block: 8, name: "keeps you off" }), hit(13, { all: true, name: "reaches further" })] },
      { hp: 70, turns: [hit(9, { power: 2, name: "finds another arm" }), { call: "shade", power: 1, name: "drips" }, hit(5, { times: 3, name: "hand over hand" }), hit(18, { over: true, ult: true, name: "All of Its Arms" })] },
      { hp: 66, turns: [hit(12, { name: "looks at you" }), hit(5, { times: 3, name: "hand over hand" }), hit(9, { drain: true, name: "holds on to her" }), hit(17, { all: true, ult: true, name: "The Light Was Calling" })] },
    ],
  },
  shade: { name: "Leftover", family: "wolf", type: "dark", weak: ["fire", "lightning"], tough: ["dark"], hp: 12, turns: [hit(4), hit(2, { times: 2 })], home: [] },
};
for (const [id, f] of Object.entries(FOES)) f.id = id;
export const FOE_IDS = Object.keys(FOES);
// Nobody's dealt till they've been drawn. ALL deals everybody, for the simulator.
export const DRAWN = { all: false };
export const isDrawn = (id) => DRAWN.all || FOES[id].drawn !== false;
export const WALKERS = FOE_IDS.filter((id) => !FOES[id].boss && FOES[id].home.length && !FOES[id].home.includes("dawnspire"));
export const TOWER = FOE_IDS.filter((id) => !FOES[id].boss && FOES[id].home.includes("dawnspire"));
// Who can be waiting at the end of each area. Two each, so runs differ.
export const ENDS = {
  desert: ["asker", "twokings"], seaside: ["landlord", "undertow"], forest: ["tangle", "pondman"], field: ["strawking", "mill"],
  halls: ["umber"], cellars: ["umber"], dawnspire: ["firstwarden"],
};
// The new road: Lord Umber's at home in his castle, always, and the tower's somebody else's. Off until the
// map's on it too. Then this is the only word to change.
export const NEW_ROAD = { on: true };
// While somebody isn't drawn yet, who stands in, in order. The Pond Man's still the end of the story until the
// demon princess is there.
const STANDINS = { desert: ["captain", "landlord"], field: ["captain", "tangle", "undertow"], halls: ["captain", "undertow", "landlord"], cellars: ["captain", "undertow", "landlord"], dawnspire: ["captain", "tangle", "landlord", "undertow"] };
export function endsAt(area) {
  const top = ["firstwarden", "gloam"].find(isDrawn);
  if (area === "dawnspire") return top ? [top] : NEW_ROAD.on ? STANDINS.dawnspire : ["umber"];
  if (["halls", "cellars"].includes(area)) return top || NEW_ROAD.on ? ENDS[area] : STANDINS[area];
  const l = ENDS[area].filter((id) => isDrawn(id) && (id !== "pondman" || isDrawn("becalyn")));
  return l.length ? l : STANDINS[area];
}
// The way home. Somebody has to be standing there.
export const lastOne = () => (isDrawn("becalyn") ? "becalyn" : "undertow");

// How much bigger everything is, by stop and not by area, since the areas
// come in any order. 1 to 3 are the road, 4 the castle, 5 Dawnspire, 6 the way home.
export const POWER = {
  hp: [1, 0.86, 1.06, 1.44, 1.95, 2.35, 2.35],
  hit: [1, 1.05, 1.28, 1.5, 1.8, 2.1, 2.2],
  boss: [1, 0.9, 1.15, 1.6, 2.1, 2.1, 2.2],
};

export const AREAS = {
  wick: { name: "Wick" }, desert: { name: "The Long Sand" }, seaside: { name: "The Seaside" }, forest: { name: "The Muttering Wood" },
  field: { name: "The Big Field" }, halls: { name: "The Halls" }, cellars: { name: "The Cellars" }, dawnspire: { name: "Dawnspire" },
};
export const SHRINK = [1, 1, 0.68, 0.52]; // HP by how many came

// The old map code still asks for this by name. The new one uses party() in run.js.
export const makeParty = (rng, _area, n) => Array.from({ length: Math.max(1, n) }, () => rng.pick(WALKERS));
