/*
  Lamplight Below: the cards, the shades, and the rules between them.

  No drawing and no DOM in here, so the whole game of cards can be run
  from a script, which is how the numbers were tuned.

  A meeting with a shade ends one of two ways. Light takes its gloom to
  nothing, or its wish is granted and it goes on its own. Neither one is
  a fight: nothing down there is trying to win.
*/

/* ---------- cards ---------- */

// v is the card's numbers, up the same numbers once trimmed. In text,
// L() is light after everything that changes it, so a card in the hand
// always says what it will actually do. tool names what the card can do
// out in the temple, where using it lays it aside until the next floor.
export const CARDS = {
  match: { name: "Match", cost: 1, icon: "match", v: [6], up: [9], text: (v, L) => `Light ${L(v[0])}.`, play: (e, v) => e.light(v[0]) },
  hands: { name: "Cupped Hands", cost: 1, icon: "hands", v: [5], up: [8], text: (v) => `Shelter ${v[0]}.`, play: (e, v) => e.shield(v[0]) },

  /* common */
  longmatch: { name: "Long Match", rare: 1, cost: 1, icon: "match", v: [9], up: [12], text: (v, L) => `Light ${L(v[0])}.`, play: (e, v) => e.light(v[0]) },
  twin: { name: "Twin Wicks", rare: 1, cost: 1, icon: "twin", v: [4], up: [6], text: (v, L) => `Light ${L(v[0])}, twice.`, play: (e, v) => { e.light(v[0]); e.light(v[0]); } },
  toss: { name: "Cinder Toss", rare: 1, cost: 1, icon: "toss", v: [5, 3], up: [7, 4], tool: "toss", text: (v, L) => `Light ${L(v[0])}. Ember ${v[1]}.`, play: (e, v) => { e.light(v[0]); e.burn(v[1]); } },
  coals: { name: "Banked Coals", rare: 1, cost: 1, icon: "coals", v: [5], up: [7], text: (v) => `Ember ${v[0]}.`, play: (e, v) => e.burn(v[0]) },
  flint: { name: "Flint", rare: 1, cost: 0, icon: "flint", v: [3], up: [6], text: (v, L) => `Light ${L(v[0])}.`, play: (e, v) => e.light(v[0]) },
  hood: { name: "Hood Up", rare: 1, cost: 1, icon: "hood", v: [8], up: [11], text: (v) => `Shelter ${v[0]}.`, play: (e, v) => e.shield(v[0]) },
  hum: { name: "Hum", rare: 1, cost: 1, icon: "hum", v: [5, 1], up: [8, 1], text: (v) => `Shelter ${v[0]}. Draw ${v[1]}.`, play: (e, v) => { e.shield(v[0]); e.draw(v[1]); } },
  step: { name: "Long Step", rare: 1, cost: 1, icon: "step", v: [6, 1], up: [9, 1], tool: "step", text: (v) => `Shelter ${v[0]}. ${v[1]} more spark next turn.`, play: (e, v) => { e.shield(v[0]); e.me.nextSpark += v[1]; } },
  heave: { name: "Heave", rare: 1, cost: 2, icon: "heave", v: [15], up: [20], tool: "heave", text: (v, L) => `Light ${L(v[0])}.`, play: (e, v) => e.light(v[0]) },
  shutter: { name: "Shutter", rare: 1, cost: 1, icon: "shutter", v: [5, 5], up: [7, 7], text: (v, L) => `Light ${L(v[0])}. Shelter ${v[1]}.`, play: (e, v) => { e.light(v[0]); e.shield(v[1]); } },
  breath: { name: "Deep Breath", rare: 1, cost: 1, icon: "breath", v: [2], up: [3], text: (v) => `Draw ${v[0]}. The next card this turn is free.`, play: (e, v) => { e.draw(v[0]); e.me.free += 1; } },
  glance: { name: "Sidelong Glance", rare: 1, cost: 1, icon: "glance", v: [2, 4], up: [3, 6], text: (v) => `Dazzle ${v[0]}. Shelter ${v[1]}.`, play: (e, v) => { e.dazzle(v[0]); e.shield(v[1]); } },

  /* uncommon */
  kindling: { name: "Kindling", rare: 2, cost: 1, rite: true, icon: "kindling", v: [2], up: [3], text: (v) => `Kindle ${v[0]}: every light is ${v[0]} brighter from now on.`, play: (e, v) => { e.me.kindle += v[0]; } },
  smoke: { name: "Smoke Veil", rare: 2, cost: 1, once: true, icon: "smoke", v: [13], up: [18], tool: "slip", text: (v) => `Shelter ${v[0]}. Burns up.`, play: (e, v) => e.shield(v[0]) },
  bellows: { name: "Bellows", rare: 2, cost: 1, cost2: 0, icon: "bellows", v: [], up: [], text: () => "Its ember flares now, and stays.", play: (e) => e.flare() },
  swing: { name: "Lantern Swing", rare: 2, cost: 2, icon: "swing", v: [5, 3], up: [6, 3], text: (v, L) => `Light ${L(v[0])}, three times.`, play: (e, v) => { for (let i = 0; i < v[1]; i += 1) e.light(v[0]); } },
  song: { name: "Old Song", rare: 2, cost: 1, icon: "song", v: [3], up: [4], text: (v) => `Shelter ${v[0]} for each card played this turn, this one too.`, play: (e, v) => e.shield(v[0] * e.me.played) },
  flask: { name: "Oil Flask", rare: 2, cost: 1, once: true, icon: "flask", v: [6], up: [9], tool: "oil", text: (v) => `Oil ${v[0]}. Burns up.`, play: (e, v) => e.heal(v[0]) },
  wind: { name: "Second Wind", rare: 2, cost: 0, once: true, icon: "wind", v: [2], up: [3], text: (v) => `${v[0]} sparks. Burns up.`, play: (e, v) => { e.me.spark += v[0]; } },
  steady: { name: "Steady Hands", rare: 2, cost: 1, rite: true, icon: "steady", v: [3], up: [4], text: (v) => `Shelter ${v[0]} at the start of every turn.`, play: (e, v) => { e.me.steady += v[0]; } },
  pilot: { name: "Pilot Light", rare: 2, cost: 1, rite: true, icon: "pilot", v: [2], up: [3], text: (v) => `Ember ${v[0]} at the start of every turn.`, play: (e, v) => { e.me.pilot += v[0]; } },
  back: { name: "Backdraft", rare: 2, cost: 1, cost2: 0, icon: "back", v: [], up: [], text: (v, L, e) => `Light equal to your shelter${e ? ` (${L(e.me.shelter)})` : ""}.`, play: (e) => e.light(e.me.shelter) },
  candles: { name: "One for Each", rare: 2, cost: 1, icon: "candles", v: [3], up: [4], text: (v, L, e) => `Light ${v[0]} for each other card in hand${e ? ` (${L(v[0] * Math.max(0, e.hand.length - 1))})` : ""}.`, play: (e, v) => e.light(v[0] * e.hand.length) },
  shard: { name: "Mirror Shard", rare: 2, cost: 1, icon: "shard", v: [6, 5], up: [8, 8], text: (v) => `Shelter ${v[0]}. This turn, any dark thrown at you gives back light ${v[1]}.`, play: (e, v) => { e.shield(v[0]); e.me.mirror += v[1]; } },
  snuff: { name: "Clear the Air", rare: 2, cost: 1, icon: "snuff", v: [8], up: [12], text: (v, L) => `Blow its murk away, then light ${L(v[0])}.`, play: (e, v) => { e.it.murk = 0; e.light(v[0]); } },
  borrow: { name: "Borrowed Light", rare: 2, cost: 1, icon: "borrow", v: [14], up: [19], text: (v, L) => `Light ${L(v[0])}. Leaves a Soot in your discards.`, play: (e, v) => { e.light(v[0]); e.soot(1); } },
  wishbone: { name: "Wishbone", rare: 2, cost: 1, cost2: 0, once: true, icon: "wishbone", v: [], up: [], text: () => "Its wish comes one step closer. Burns up.", play: (e) => e.wishStep("bone") },

  /* rare */
  bonfire: { name: "Bonfire", rare: 3, cost: 3, icon: "bonfire", v: [30], up: [40], text: (v, L) => `Light ${L(v[0])}.`, play: (e, v) => e.light(v[0]) },
  night: { name: "The Long Night", rare: 3, cost: 2, cost2: 1, rite: true, icon: "night", v: [], up: [], text: () => "Your shelter no longer falls away between turns.", play: (e) => { e.me.keep = true; } },
  allatonce: { name: "All at Once", rare: 3, cost: 0, icon: "allatonce", v: [8], up: [11], text: (v, L) => `Spend every spark you have left. Light ${L(v[0])} for each.`, play: (e, v) => { const n = e.me.spark; e.me.spark = 0; for (let i = 0; i < n; i += 1) e.light(v[0]); } },
  listener: { name: "Good Listener", rare: 3, cost: 1, cost2: 0, rite: true, icon: "listener", v: [6], up: [6], text: (v) => `Whenever its wish moves, shelter ${v[0]} and draw 1.`, play: (e, v) => { e.me.listen += v[0]; } },
  echo: { name: "Say It Again", rare: 3, cost: 1, cost2: 0, icon: "echo", v: [], up: [], text: (v, L, e) => `Do whatever your last card did${e && e.me.last ? ` (${CARDS[e.me.last.id].name})` : ""}.`, play: (e) => { const c = e.me.last; if (c) CARDS[c.id].play(e, c.up ? CARDS[c.id].up : CARDS[c.id].v); } },
  daybreak: { name: "Daybreak", rare: 3, cost: 2, icon: "daybreak", v: [8, 2, 1], up: [11, 3, 1], text: (v) => `Ember ${v[0]}. Dazzle ${v[1]}. Draw ${v[2]}.`, play: (e, v) => { e.burn(v[0]); e.dazzle(v[1]); e.draw(v[2]); } },
  hoard: { name: "Hoard of Flints", rare: 3, cost: 1, once: true, icon: "hoard", v: [3], up: [3], text: (v, L, e, up) => `${v[0]} ${up ? "trimmed " : ""}Flints to your hand. Burns up.`, play: (e, v, up) => { for (let i = 0; i < v[0]; i += 1) e.toHand({ id: "flint", up, brief: true }); } },

  /* in the way */
  soot: { name: "Soot", rare: 0, cost: 1, once: true, icon: "soot", v: [], up: [], text: () => "Only in the way. Burns up.", play: () => {} },
};

export const costOf = (c) => (c.up && CARDS[c.id].cost2 !== undefined ? CARDS[c.id].cost2 : CARDS[c.id].cost);
export const numbersOf = (c) => (c.up ? CARDS[c.id].up : CARDS[c.id].v);
export const nameOf = (c) => CARDS[c.id].name + (c.up ? "+" : "");
export const canTrim = (c) => !c.up && c.id !== "soot";
export function textOf(c, e = null) {
  return CARDS[c.id].text(numbersOf(c), e ? (n) => e.brightness(n) : (n) => n, e, c.up);
}

export const TOOLS = {
  toss: { name: "Light something far off", text: "Lights a cold brazier across the room." },
  step: { name: "Step across a gap", text: "Carries you over a gap, in the direction you face." },
  heave: { name: "Shift rubble", text: "Clears the rubble in front of you." },
  slip: { name: "Slip past a shade", text: "The shade in this room dozes off. The doors open." },
  oil: { name: "Top up the lantern", text: "Oil 8, here and now." },
};

export const SATCHELS = {
  bold: { name: "The warm one", line: "Matches, and plenty of them.", icon: "match", deck: ["match", "match", "match", "match", "hands", "hands", "hands", "hands", "twin", "toss"] },
  calm: { name: "The heavy one", line: "Wool, wax, and patience.", icon: "hood", deck: ["match", "match", "match", "match", "hands", "hands", "hands", "hood", "shutter", "step"] },
  odd: { name: "The one that rattles", line: "Nobody remembers packing it.", icon: "flint", deck: ["match", "match", "match", "hands", "hands", "hands", "flint", "flint", "coals", "breath", "heave"] },
};

/* ---------- keepsakes ---------- */

export const KEEPS = {
  thimble: { name: "Brass thimble", icon: "thimble", text: "Begin every meeting with shelter 6." },
  spareflint: { name: "Spare flint", icon: "flint", text: "Begin every meeting with a trimmed Flint in hand." },
  wing: { name: "Moth's wing", icon: "wing", text: "Draw 2 more cards on the first turn of a meeting." },
  whistle: { name: "Tin whistle", icon: "whistle", text: "The first time a wish moves in a meeting, it moves twice." },
  lens: { name: "Cracked lens", icon: "lens", text: "Your first light each turn is 4 brighter." },
  warmstone: { name: "Warm stone", icon: "stone", text: "Oil 4 after every meeting." },
  thread: { name: "Red thread", icon: "thread", text: "The fourth card you play each turn gives back a spark." },
  coin: { name: "Old coin", icon: "coin", text: "Shades leave half as many wicks again." },
  shell: { name: "Snail shell", icon: "shell", text: "Sparks you don't spend become shelter 3 each." },
  acorn: { name: "Glass acorn", icon: "acorn", text: "Your lantern holds 12 more oil." },
  copperbell: { name: "Copper bell", icon: "copper", text: "Ember you set burns 2 hotter." },
  boat: { name: "Paper boat", icon: "boat", text: "Soot floats away when you draw it, and you draw again." },
  smallmoon: { name: "Small moon", icon: "moon", text: "Cards used as tools come back after one meeting." },
  spoon: { name: "Long spoon", icon: "spoon", text: "One more spark on the first turn of a meeting." },
  mug: { name: "Chipped mug", icon: "mug", text: "Resting by a fire gives 12 more oil." },
};

/* ---------- shades ---------- */

// A wish has a kind (what the rules check), how many times it has to
// happen, the shade's own words for it, and the plain version.
const WISH = {
  sheltered: (n) => ({ kind: "sheltered", need: n, rule: "Let none of its dark reach you on its turn." }),
  pair: (n) => ({ kind: "pair", need: n, rule: "Play the same card twice in one turn." }),
  empty: (n) => ({ kind: "empty", need: n, rule: "End a turn with no cards in hand." }),
  quiet: (n) => ({ kind: "quiet", need: n, rule: "End a turn without lighting it." }),
  busy: (n) => ({ kind: "busy", need: n, rule: "Play four cards in one turn." }),
  tall: (n) => ({ kind: "tall", need: n, rule: "End a turn with shelter 12 or more." }),
  gentle: (n) => ({ kind: "gentle", need: n, rule: "Give it a light of 6 or less." }),
  spare: (n) => ({ kind: "spare", need: n, rule: "End a turn with a spark to spare." }),
};

const dark = (n, times = 1) => ({ do: "dark", n, times });
const gather = (n) => ({ do: "gather", n });
const sootI = (n) => ({ do: "soot", n });
const damp = (n) => ({ do: "damp", n });
const murk = (n, also) => ({ do: "murk", n, also });

export const SHADES = {
  /* the roots */
  mudlump: { name: "Mudlump", floor: 0, gloom: 38, turns: [dark(8), dark(9), gather(2)], wish: WISH.sheltered(3), want: "It would like to be wrong about you.", note: "Heavy, slow, and convinced you're about to step on its flower." },
  branch: { name: "Stale Branch", floor: 0, gloom: 42, turns: [gather(2), dark(7), dark(9)], wish: WISH.pair(3), want: "It misses the other one.", note: "Grew out of something years ago. Everyone meant to come back for it." },
  looseend: { name: "Loose End", floor: 0, gloom: 34, turns: [dark(4, 2), sootI(1), dark(5, 2)], wish: WISH.empty(3), want: "It wants something, anything, finished.", note: "Pull it and see. Go on." },
  moths: { name: "Moth Parliament", floor: 0, gloom: 36, turns: [dark(3, 3), damp(2), dark(3, 3)], wish: WISH.quiet(3), want: "Order! Order! Would the light please be seated.", note: "Has met every night since the lamp went out. Agrees on nothing but lamps." },
  tangle: { name: "The Tangle", boss: true, floor: 0, gloom: 100, turns: [dark(10), sootI(1), murk(10, dark(6)), dark(5, 3), gather(2)], wish: WISH.busy(5), want: "Every root of it believes it is the main one.", note: "It was tidy once. Then everybody helped." },

  /* the cistern */
  draft: { name: "Cold Draft", floor: 1, gloom: 60, turns: [dark(12), damp(2), dark(7, 2)], wish: WISH.tall(3), want: "It wants to be let in, and shut up somewhere warm.", note: "Four thousand words long and still no ending." },
  eel: { name: "Ink Eel", floor: 1, gloom: 66, turns: [dark(6, 2), sootI(2), dark(16)], wish: WISH.gentle(4), want: "Not so bright, it says. Its eyes are new.", note: "Lives in the inkwell. Is most of the inkwell." },
  drownedbell: { name: "Drowned Bell", floor: 1, gloom: 74, turns: [gather(3), dark(9), dark(9), dark(17)], wish: WISH.spare(4), want: "It rang and rang. It would like you to stop when you could go on.", note: "Rang for help until the water got into it. Still rings, mostly bubbles." },
  undertow: { name: "The Undertow", boss: true, floor: 1, gloom: 158, turns: [murk(12, dark(7)), dark(13), sootI(2), dark(5, 3), dark(20)], wish: WISH.sheltered(5), want: "It wants to be stood up to, kindly.", note: "Doesn't pull. Just makes everywhere else slightly uphill." },

  /* the quiet */
  echo: { name: "Orphan Echo", floor: 2, gloom: 86, turns: [dark(9, 2), gather(2), dark(16)], wish: WISH.pair(4), want: "It wants to hear something said twice.", note: "Nothing points to it any more. It would be gone by now if anyone had swept." },
  blankpage: { name: "Blank Page", floor: 2, gloom: 92, turns: [sootI(2), dark(18), murk(14, dark(9))], wish: WISH.busy(3), want: "It wants you to just start.", note: "Has ended more evenings than the dark ever did." },
  snuffer: { name: "The Snuffer", floor: 2, gloom: 94, turns: [damp(2), dark(18), dark(8, 2)], wish: WISH.empty(4), want: "It wants everything put away before bed.", note: "Only doing its job. Nobody ever told it the job was over." },
  longshadow: { name: "Long Shadow", floor: 2, gloom: 104, turns: [gather(3), dark(12), dark(12), dark(5, 3)], wish: WISH.quiet(4), want: "Lower the lamp. It gets longer when you stare.", note: "Whose is it? It has started asking that too." },
  quiet: { name: "The Quiet", boss: true, floor: 2, gloom: 262, turns: [dark(15), murk(16, damp(2)), dark(7, 3), sootI(2), gather(3), dark(24)], wishes: ["busy", "sheltered", "pair", "spare", "empty", "quiet"], want: "It has six small wishes. Nobody ever stayed for the second one.", note: "Not wicked. Just what was left when everybody went home." },
};
SHADES.quiet.wish = { kind: "busy", need: 6, rule: WISH.busy(1).rule };

/* ---------- a meeting ---------- */

export const HAND_LIMIT = 9;

export class Meeting {
  // run: { oil, maxOil, deck, keeps, night }. rng: a seeded stream.
  constructor(id, run, rng, aside = []) {
    const def = SHADES[id];
    const night = run.night || 1;
    this.id = id;
    this.def = def;
    this.run = run;
    this.rng = rng;
    this.log = [];
    this.turn = 0;
    this.over = null; // "lit" | "granted" | "out"
    const gloom = Math.round(def.gloom * (1 + 0.1 * (night - 1)));
    this.it = { gloom, max: gloom, murk: 0, gather: Math.floor((night - 1) / 2), dazzle: 0, ember: 0, step: 0 };
    this.wish = { ...def.wish, done: 0, doubled: false };
    this.me = { spark: 3, shelter: 0, kindle: 0, steady: 0, pilot: 0, listen: 0, mirror: 0, damp: 0, keep: false, nextSpark: 0, free: 0, played: 0, last: null };
    this.pile = rng.shuffle(run.deck.filter((c) => !aside.includes(c.uid)).map((c) => ({ ...c })));
    this.hand = [];
    this.gone = [];
    this.burnt = [];
    if (this.has("thimble")) this.me.shelter = 6;
    this.begin();
  }

  has(id) { return this.run.keeps.includes(id); }

  // Every event carries the numbers as they stood, so the screen can be a
  // beat behind the rules and still never be wrong.
  say(type, data = {}) {
    const now = { gloom: this.it.gloom, murk: this.it.murk, ember: this.it.ember, oil: this.run.oil, shelter: this.me.shelter, spark: this.me.spark, wish: this.wish.done };
    this.log.push({ type, ...data, now });
  }

  get intent() { return this.def.turns[this.it.step % this.def.turns.length]; }

  // What its dark will do as things stand.
  force(n) {
    const v = Math.round((n + this.it.gather) * (1 + 0.05 * ((this.run.night || 1) - 1)));
    return this.it.dazzle > 0 ? Math.floor((v * 2) / 3) : v;
  }

  brightness(n) {
    let v = n + this.me.kindle;
    if (this.has("lens") && !this.litThisTurn) v += 4;
    if (this.me.damp > 0) v = Math.floor(v * 0.75);
    return Math.max(0, v);
  }

  begin() {
    this.turn += 1;
    const me = this.me;
    me.spark = 3 + me.nextSpark + (this.turn === 1 && this.has("spoon") ? 1 : 0);
    me.nextSpark = 0;
    me.played = 0;
    me.free = 0;
    me.mirror = 0;
    me.last = null;
    this.litThisTurn = false;
    this.names = new Map();
    this.moved = false;
    if (this.turn > 1 && !me.keep) me.shelter = 0;
    if (me.steady) this.shield(me.steady);
    if (me.pilot) this.burn(me.pilot);
    this.say("turn", { n: this.turn });
    this.draw(5 + (this.turn === 1 && this.has("wing") ? 2 : 0));
    if (this.turn === 1 && this.has("spareflint")) this.toHand({ id: "flint", up: true, brief: true });
  }

  draw(n) {
    for (let i = 0; i < n; i += 1) {
      if (this.hand.length >= HAND_LIMIT) return;
      if (!this.pile.length) {
        if (!this.gone.length) return;
        this.pile = this.rng.shuffle(this.gone);
        this.gone = [];
        this.say("shuffle");
      }
      const c = this.pile.pop();
      if (c.id === "soot" && this.has("boat")) {
        this.burnt.push(c);
        this.say("float");
        i -= 1;
        continue;
      }
      this.hand.push(c);
      this.say("draw", { card: c });
    }
  }

  toHand(c) {
    if (this.hand.length < HAND_LIMIT) {
      c.uid = c.uid || `brief${(this.briefs = (this.briefs || 0) + 1)}`;
      this.hand.push(c);
      this.say("draw", { card: c });
    }
  }

  light(n) {
    if (this.over) return;
    let v = this.brightness(n);
    this.litThisTurn = true;
    const small = v > 0 && v <= 6;
    const through = Math.max(0, v - this.it.murk);
    this.it.murk = Math.max(0, this.it.murk - v);
    this.it.gloom = Math.max(0, this.it.gloom - through);
    this.say("light", { n: v, through });
    if (this.it.gloom === 0) { this.end("lit"); return; }
    if (small) this.wishStep("gentle");
  }

  // Ember goes straight through murk: it is already inside.
  burn(n) { this.it.ember += n + (this.has("copperbell") ? 2 : 0); this.say("ember", { n }); }

  flare() {
    if (!this.it.ember) return;
    this.it.gloom = Math.max(0, this.it.gloom - this.it.ember);
    this.say("light", { n: this.it.ember, through: this.it.ember, ember: true });
    if (this.it.gloom === 0) this.end("lit");
  }

  shield(n) { this.me.shelter += n; this.say("shelter", { n }); }
  dazzle(n) { this.it.dazzle += n; this.say("dazzle", { n }); }
  heal(n) {
    const was = this.run.oil;
    this.run.oil = Math.min(this.run.maxOil, this.run.oil + n);
    this.say("oil", { n: this.run.oil - was });
  }
  soot(n) {
    for (let i = 0; i < n; i += 1) this.gone.push({ id: "soot", up: false, brief: true, uid: `soot${(this.briefs = (this.briefs || 0) + 1)}` });
    this.say("soot", { n });
  }

  costNow(c) { return this.me.free > 0 ? 0 : costOf(c); }
  canPlay(c) { return !this.over && this.costNow(c) <= this.me.spark; }

  play(index) {
    const c = this.hand[index];
    if (!c || !this.canPlay(c)) return false;
    const def = CARDS[c.id];
    const cost = this.costNow(c);
    if (this.me.free > 0) this.me.free -= 1;
    this.me.spark -= cost;
    this.hand.splice(index, 1);
    this.me.played += 1;
    this.say("play", { card: c });
    def.play(this, numbersOf(c), c.up);
    if (c.id !== "echo") this.me.last = c;
    if (def.rite || def.once || c.brief) this.burnt.push(c);
    else this.gone.push(c);
    const count = (this.names.get(c.id) || 0) + 1;
    this.names.set(c.id, count);
    if (this.has("thread") && this.me.played === 4) { this.me.spark += 1; this.say("spark", { n: 1 }); }
    if (!this.over && count === 2) this.wishStep("pair");
    if (!this.over && this.me.played === 4) this.wishStep("busy");
    return true;
  }

  // A wish moves at most once a turn on its own. A wishbone always works.
  wishStep(kind) {
    if (this.over) return;
    const w = this.wish;
    if (kind !== "bone") {
      if (w.kind !== kind || this.moved) return;
      this.moved = true;
    }
    let by = 1;
    if (this.has("whistle") && !w.doubled) { by = 2; w.doubled = true; }
    w.done = Math.min(w.need, w.done + by);
    if (this.def.wishes && w.done < w.need) {
      w.kind = this.def.wishes[w.done];
      w.rule = WISH[w.kind](1).rule;
    }
    this.say("wish", { done: w.done, need: w.need });
    if (w.done >= w.need) { this.end("granted"); return; }
    if (this.me.listen) { this.shield(this.me.listen); this.draw(1); }
  }

  end(how) {
    if (this.over) return;
    this.over = how;
    this.say(how);
  }

  // The rest of the round: your hand goes down, it takes its turn.
  finish() {
    if (this.over) return;
    if (this.has("shell") && this.me.spark > 0) this.shield(this.me.spark * 3);
    const checks = {
      empty: this.hand.length === 0,
      quiet: !this.litThisTurn,
      tall: this.me.shelter >= 12,
      spare: this.me.spark > 0,
    };
    if (checks[this.wish.kind]) this.wishStep(this.wish.kind);
    if (this.over) return;
    for (const c of this.hand) (c.brief && c.id !== "soot" ? this.burnt : this.gone).push(c);
    this.hand = [];
    this.say("rest");

    if (this.it.ember > 0) {
      this.it.gloom = Math.max(0, this.it.gloom - this.it.ember);
      this.say("light", { n: this.it.ember, through: this.it.ember, ember: true });
      this.it.ember -= 1;
      if (this.it.gloom === 0) { this.end("lit"); return; }
    }

    this.it.murk = 0;
    this.hurt = 0;
    this.act(this.intent);
    if (this.over) return;
    if (this.hurt === 0) this.wishStep("sheltered");
    if (this.over) return;
    this.it.step += 1;
    if (this.it.dazzle > 0) this.it.dazzle -= 1;
    if (this.me.damp > 0 && !this.dampNew) this.me.damp -= 1;
    this.dampNew = false;
    this.begin();
  }

  act(i) {
    if (i.do === "dark") {
      for (let k = 0; k < i.times; k += 1) {
        const v = this.force(i.n);
        const stopped = Math.min(this.me.shelter, v);
        this.me.shelter -= stopped;
        const through = v - stopped;
        this.run.oil = Math.max(0, this.run.oil - through);
        this.hurt += through;
        this.say("dark", { n: v, through });
        if (this.run.oil === 0) { this.end("out"); return; }
        if (this.me.mirror) {
          this.it.gloom = Math.max(0, this.it.gloom - this.me.mirror);
          this.say("light", { n: this.me.mirror, through: this.me.mirror });
          if (this.it.gloom === 0) { this.end("lit"); return; }
        }
      }
    } else if (i.do === "gather") {
      this.it.gather += i.n;
      this.say("gather", { n: i.n });
    } else if (i.do === "soot") {
      this.soot(i.n);
    } else if (i.do === "damp") {
      this.me.damp += i.n;
      this.dampNew = true;
      this.say("damp", { n: i.n });
    } else if (i.do === "murk") {
      this.it.murk += i.n;
      this.say("murk", { n: i.n });
      if (i.also) this.act(i.also);
    }
  }

  // Its plan for the turn, in words short enough to sit over its head.
  plan() {
    const words = (i) => {
      if (i.do === "dark") return `dark ${this.force(i.n)}${i.times > 1 ? ` ×${i.times}` : ""}`;
      if (i.do === "gather") return "gathers itself";
      if (i.do === "soot") return `soot ×${i.n}`;
      if (i.do === "damp") return "damp";
      return `murk ${i.n}${i.also ? `, ${words(i.also)}` : ""}`;
    };
    return words(this.intent);
  }

  planNote() {
    const i = this.intent;
    const note = {
      dark: "takes that much oil, less your shelter",
      gather: "its dark gets heavier for good",
      soot: "slips Soot into your discards",
      damp: "your light is a quarter weaker for a while",
      murk: "murk soaks up light until its next turn",
    };
    return note[i.do];
  }
}

/* ---------- rewards ---------- */

export function offerCards(rng, count, floor = 0) {
  const pool = (r) => Object.keys(CARDS).filter((id) => CARDS[id].rare === r);
  const out = [];
  while (out.length < count) {
    const roll = rng();
    const r = roll < 0.05 + floor * 0.04 ? 3 : roll < 0.38 + floor * 0.08 ? 2 : 1;
    const id = rng.pick(pool(r));
    if (out.some((c) => c.id === id)) continue;
    out.push({ id, up: floor > 0 && rng() < 0.1 * floor });
  }
  return out;
}

export function offerKeeps(rng, count, owned) {
  return rng.shuffle(Object.keys(KEEPS).filter((id) => !owned.includes(id))).slice(0, count);
}
