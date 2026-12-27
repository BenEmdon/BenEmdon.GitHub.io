/*
  The Long Road to Dawnspire: the rules of a fight.

  You, up to three allies in front of you, up to three enemies. No page,
  no clock: play() and finish() change the state and write down what
  happened, and the screen reads that back at its own pace. That also
  means a fight can be played a thousand times in a second, which is how
  the numbers were set.
*/

import { CARDS, KEEPS, ALLIES, CURSES, GROWS, matchup, bestAgainst, costOf, num, allyStats, bad } from "./cards.js?v=k3";
import { FOES, SHRINK, POWER, isDrawn } from "./foes.js?v=k3";
import { MODES } from "./run.js?v=k3";

const LATE = 16;
export const HAND = 9;
export const FRONT = 3;
export const RENT = 60;
export const RAISE = 3; // turns before the torch can go up again
// One rule each, and the same for everybody in the fight.
export const WEATHER = {
  rain: { name: "Rain", type: "lightning", say: "Lightning does double, for them too.", text: "Rain: Lightning does double, and nothing shrugs it off. Theirs too." },
  sun: { name: "Blazing sun", type: "fire", say: "Fire does double, for them too.", text: "Blazing sun: Fire does double, and nothing shrugs it off. Theirs too." },
  snow: { name: "Snow", type: "ice", say: "Ice does double, for them too.", text: "Snow: Ice does double, and nothing shrugs it off. Theirs too." },
  wind: { name: "Wind", type: null, say: "Burning jumps to whoever's next to them.", text: "Wind: if somebody's burning, whoever's next to them catches it too." },
};

// A whole copy, to try things on. Its luck is always the first thing in the bag.
const PLAIN = { pick: (l) => l[0], int: () => 0, chance: () => false, shuffle: (l) => l };
function twin(o, done = new Map(), key = "") {
  if (key === "rng") return Object.assign(() => 0.5, PLAIN);
  if (o === null || typeof o !== "object" || ["mode", "road"].includes(key)) return o;
  if (key === "def") return { ...o }; // a summon that grows would've grown for real each time somebody looked ahead
  if (done.has(o)) return done.get(o);
  if (o instanceof Set) return new Set(o);
  if (o instanceof Map) return new Map(o);
  const c = Array.isArray(o) ? [] : Object.create(Object.getPrototypeOf(o));
  done.set(o, c);
  for (const k of Object.keys(o)) c[k] = twin(o[k], done, k);
  return c;
}

export class Fight {
  // run: { hp, max, deck, keeps, coins, step, mode, torch }.
  // how: "seen", "ambush" (you jumped out) or "lurk" (they did).
  constructor(party, run, rng, how = "seen", { hard = false, sky = null, last = false } = {}) {
    this.hard = hard; // worth it, if you can
    this.run = run;
    this.mode = MODES[run.mode || "normal"];
    this.step = last ? 6 : run.step || 1; // the last one of all is past the end of the road
    this.rng = rng;
    this.weather = sky && !sky.under && WEATHER[sky.weather] ? sky.weather : null;
    this.log = [];
    this.turn = 0;
    this.over = null; // "won" | "lost"
    this.ids = 0;
    this.me = { block: 0, thorns: 0, power: 0, burn: 0, chill: 0, shock: 0, energy: 3, nextEnergy: 0, encore: 0, played: 0, total: 0, surge: 0, spells: 0, strikes: 0, kinds: [], by: {}, types: [] };
    this.guards = 0; // how many Guards you've played, all fight
    this.spent = []; // Status cards you've got rid of for good
    this.asks = []; // cards you're being asked to choose from
    this.allies = [];
    this.works = []; // artifacts on the table
    this.traps = []; // set and waiting
    this.hexed = []; // curses that got through, for the run to keep
    this.foes = [];
    this.last = 0; // your biggest hit last turn, for the Echo
    this.lit = 0; // the turn the torch was up
    this.torchAt = 1; // the turn it can next go up
    this.held = []; // what the Landlord's holding on to
    this.water = 0;
    party.forEach((id, i) => this.arrive(id, SHRINK[party.length], i));
    for (const f of this.foes.slice()) if (f.def.twin) this.arrive(f.def.twin, 1, f.def.boss ? 1 : 0); // some come as a pair
    if (how === "ambush") for (const f of this.foes) { f.guard = false; if (f.def.family === "warden") f.off = true; } // one part of it's switched off
    this.target = this.foes[0].uid;
    this.pile = rng.shuffle(run.deck.map((c) => ({ ...c })));
    this.hand = [];
    // Cornerstones are always there from the start.
    const firsts = this.pile.filter((c) => CARDS[c.id].rare === 4);
    this.pile = [...this.pile.filter((c) => CARDS[c.id].rare !== 4), ...firsts];
    this.mix();
    this.gone = [];
    this.out = [];
    this.how = how;
    const me = this.me;
    if (this.has("thimble")) me.block = 7;
    if (this.has("thistle")) me.thorns = 3;
    if (this.has("ledger")) me.power += Math.floor(run.coins / 60);
    if (this.has("bell")) this.join("cat");
    if (this.has("mapkit")) this.traps.push({ id: "vines", n: 7 });
    // Nobody meets one of the big ones on their last legs. It should be him who gets you, not the walk there.
    const rested = Math.ceil(run.max * 0.4) - run.hp;
    if (rested > 0 && this.foes.some((f) => f.def.boss)) { run.hp += rested; this.say("breath", { n: rested }); }
    // Somebody wished you luck, or didn't.
    for (const o of run.next || []) {
      for (const k of ["block", "power", "thorns", "burn", "chill", "shock"]) if (o[k]) me[k] += o[k];
      if (o.energy) me.nextEnergy += o.energy;
      if (o.draw) me.nextDraw = (me.nextDraw || 0) + o.draw;
      o.left -= 1;
    }
    if (run.next) run.next = run.next.filter((o) => o.left > 0);
    for (const c of run.deck) if (c.id === "penny") run.coins = Math.max(0, run.coins - 5);
    this.begin();
  }

  has(id) { return this.run.keeps.includes(id); }
  alive() { return this.foes.filter((f) => f.hp > 0); }
  foe(uid) { return this.foes.find((f) => f.uid === uid && f.hp > 0); }
  get aim() { return this.foe(this.target) || this.alive()[0] || null; }

  arrive(id, shrink = 1, i = 0) {
    const def = FOES[id];
    const hp = Math.round(def.hp * shrink * POWER[def.boss ? "boss" : "hp"][this.step] * this.mode.hp * (this.hard ? 1.6 : 1));
    const foe = { uid: `f${(this.ids += 1)}`, id, def, name: def.name, type: def.type, hp, max: hp, block: 0, power: 0, thorns: 0, burn: 0, chill: 0, shock: 0, stun: 0, step: def.boss ? 0 : i % def.turns.length, raging: false, soft: shrink < 0.8 ? 0.82 : 1 };
    if (def.family === "shield") foe.guard = true;
    if (def.family === "sleeper") { foe.asleep = 3; foe.step = 0; foe.woken = Math.round(hp * 0.3); }
    if (def.family === "flyer") foe.step = i % 2;
    if (def.jams) { foe.swings = 2; foe.jamAt = Math.round(hp * 0.13); }
    if (def.hatches) foe.hatch = 2;
    if (def.family === "ghost") foe.faded = true;
    if (def.stages) { foe.stage = 1; foe.block = Math.round(10 * this.mode.hp); }
    this.foes.push(foe);
    return foe;
  }

  // Everything the screen needs, as it stood when this happened.
  say(type, data = {}) {
    const s = (o) => ({ uid: o.uid, hp: o.hp, max: o.max, block: o.block || 0, burn: o.burn || 0, chill: o.chill || 0, shock: o.shock || 0, power: o.power || 0, thorns: o.thorns || 0, stun: o.stun || 0, type: o.type, charge: o.charge || 0, raging: !!o.raging, guard: !!o.guard, asleep: o.asleep || 0, up: !!o.up, down: o.down || 0, ripples: o.ripples || 0, swings: o.swings || 0, jam: o.def.jams ? Math.max(0, o.jamAt - (o.dealt || 0)) : o.def.clockwork ? Math.max(0, this.breaksAt(o) - (o.dealt || 0)) : 0, open: !!o.exposed, asks: o.ask ? o.ask.text : null, stage: o.stage || 0, front: o.front || null, eggs: o.hatch || 0, eaten: o.eaten || 0, faded: !!o.faded, under: !!o.under, parts: (o.gone || []).slice(), swift: o.def.clockwork ? o.power : 0, lit: this.isLit(o), coat: o.def.coat && o.raging ? (o.step % 2 === 0 ? "lit" : "dark") : null, wary: o.def.drill ? o.drilled || null : null, holding: o.id === "landlord" ? this.held.length : 0 });
    this.log.push({ type, ...data, now: { hp: this.run.hp, me: { ...this.me }, foes: this.foes.map(s), allies: this.allies.map(s), traps: this.traps.map((t) => t.id) } });
  }

  /* ---------- turns ---------- */

  // The first hand is never all one thing: something to hit with, something
  // to hide behind, and three kinds of card at least, if you own them.
  mix() {
    const at = Math.max(0, this.pile.length - 5);
    const top = () => this.pile.slice(at);
    const does = (what) => (c) => CARDS[c.id].ops.some((o) => what.includes(o.do));
    const bring = (wanted) => {
      const i = this.pile.findIndex((c, k) => k < at && wanted(c));
      const same = this.pile.findIndex((c, k) => k >= at && CARDS[c.id].rare !== 4 && top().filter((o) => o.id === c.id).length > 1);
      if (i >= 0 && same >= 0) [this.pile[i], this.pile[same]] = [this.pile[same], this.pile[i]];
      return i >= 0 && same >= 0;
    };
    for (const w of [does(["hit", "ally"]), does(["block"])]) if (!top().some(w)) bring(w);
    while (new Set(top().map((c) => c.id)).size < 3 && bring((c) => !top().some((o) => o.id === c.id)));
  }

  begin() {
    this.turn += 1;
    const me = this.me;
    const first = this.turn === 1;
    if (!first && !this.has("cloak")) {
      const keep = this.works.filter((w) => w.id === "window").reduce((n, w) => n + w.n, 0);
      me.block = Math.min(me.block, keep);
    }
    this.last = this.best || 0;
    this.best = 0;
    for (const f of this.alive()) f.hurt = false;
    me.energy = 3 + me.nextEnergy + (first && this.has("candle") ? 1 : 0) + (first ? { ambush: 1, lurk: -1 }[this.how] || 0 : 0) + (this.has("pocket") && this.run.deck.length <= 12 ? 1 : 0);
    me.energy = Math.max(1, me.energy);
    me.nextEnergy = 0;
    me.played = 0;
    this.reset = false;
    this.struck = false;
    me.encore = 0;
    me.surge = 0;
    me.kinds = [];
    me.by = {};
    me.types = [];
    me.strikes = 0;
    this.shielded = 0;
    this.mended = 0;
    this.lastPlayed = null;
    for (const c of [...this.pile, ...this.gone, ...this.hand]) if (c.less) c.less = 0;
    this.mine = true;
    this.laid = false;
    this.lensUsed = false;
    this.prisms = this.works.filter((w) => w.id === "prism").reduce((n, w) => n + w.n, 0);
    this.say("turn", { n: this.turn });
    for (const w of this.works) {
      if (["armour", "beacon", "brazier"].includes(w.id)) this.stir(w.id);
      if (w.id === "armour") this.shield(w.n);
      if (w.id === "beacon" && this.alive().length) this.strike(this.rng.pick(this.alive()), w.n, { type: "lightning", flat: true });
      if (w.id === "brazier") for (const f of this.alive()) this.afflict(f, "burn", w.n);
    }
    for (const a of this.allies) if (a.def.guard) this.shield(a.def.guard);
    if (this.turn > LATE) this.tire(this.turn - LATE);
    this.settle();
    if (this.over) return;
    let n = 5 + (first && this.has("wing") ? 2 : 0) + (first && this.has("mothcape") ? 2 : 0) + (first ? { ambush: 2, lurk: -1 }[this.how] || 0 : 0);
    if (this.has("hourglass")) n -= 1;
    if (this.has("cloak")) n -= 1;
    n += this.me.nextDraw || 0;
    this.me.nextDraw = 0;
    if (this.water >= 3) n -= 1;
    this.tied = [];
    this.draw(n);
    // The Tangle gets hold of more of your hand every other turn, till something cuts it loose.
    const root = this.alive().find((f) => f.def.tie);
    if (root && this.hand.length) {
      root.roots = Math.min(4, (root.roots || 0) + (this.turn % 2 ? 1 : 0));
      const list = this.rng.shuffle(this.hand.slice()).slice(0, root.roots);
      this.tied = list.map((c) => c.uid);
      if (list.length) this.say("tied", { id: list[0].id, n: list.length });
    }
    // The wizard gets one of your cards every turn. Pay the toad and it's your card again.
    if (this.alive().some((f) => f.def.toads) && this.hand.length) {
      const list = this.hand.filter((c) => !bad(c) && c.id !== "toad" && CARDS[c.id].rare !== 4);
      if (list.length) { const c = list.sort((a, b) => CARDS[b.id].rare - CARDS[a.id].rare)[this.rng.int(Math.min(3, list.length))]; const i = this.hand.indexOf(c); this.hand[i] = { id: "toad", up: 0, uid: `t${(this.ids += 1)}`, was: c }; this.say("toad", { id: c.id }); }
    }
    for (const f of this.alive()) { f.dealt = 0; if (f.def.asker) this.question(f); }
  }

  /* ---------- the torch ---------- */

  get canRaise() { return !!this.run.torch && !this.over && this.turn >= this.torchAt; }
  raise() {
    if (!this.canRaise) return false;
    this.lit = this.turn;
    this.torchAt = this.turn + RAISE;
    for (const f of this.alive()) if (f.indoors) { f.indoors = false; f.block = 0; this.say("smoked", { uid: f.uid }); }
    this.say("torch");
    return true;
  }

  // Whether there's light on it.
  isLit(f) { return this.lit === this.turn || f.burn > 0 || (f.raging && f.def.coat && f.step % 2 === 0); }
  matches(type, f) {
    let x = this.blind && this.blind(type, f.def) ? 1 : matchup(type, f.def); // a preview only knows what you know
    // The weather joins in. Double's still the most anything gets.
    if (type && this.weather && WEATHER[this.weather].type === type) x = 2;
    // The key opens anything, and with the torch up a dark thing has nowhere to hide: everything hurts it double.
    if (x < 1 && this.has("key")) x = 1;
    if (f.def.type === "dark" && this.lit === this.turn && this.lit) x = Math.max(2, x);
    return x;
  }

  // Whether something in the air can be reached.
  reaches(f, type, all) { return !f.up || all || type === (f.under ? "crush" : "lightning"); }
  turnWeather(what) { this.weather = what; this.say("weather", { what }); }

  curses() { return [...this.hand, ...this.pile, ...this.gone, ...this.out].filter((c) => bad(c) && !this.spent.includes(c.uid)).length; }
  stir(id) { this.say("stir", { id }); }
  works_(id) { return this.works.some((w) => w.id === id); }
  get room() { return this.works_("everybody") ? 5 : FRONT; }

  draw(n) {
    for (let i = 0; i < n; i += 1) {
      if (this.hand.length >= HAND) return;
      if (!this.pile.length) {
        if (!this.gone.length) return;
        this.pile = this.rng.shuffle(this.gone);
        this.gone = [];
        this.say("shuffle");
      }
      const c = this.pile.pop();
      if (bad(c) && this.has("halo") && !this.blessed) {
        this.blessed = true;
        this.out.push(c);
        this.say("blessed", { id: c.id });
        i -= 1;
        continue;
      }
      this.hand.push(c);
      this.say("draw");
      if (c.id === "doubt") { this.me.energy = Math.max(0, this.me.energy - 1); this.say("doubt"); }
      if (c.id === "butter" && this.hand.length > 1) {
        const [gone] = this.hand.splice(this.rng.int(this.hand.length - 1), 1);
        this.gone.push(gone);
        this.say("butter", { id: gone.id });
      }
    }
  }

  holding(id) { return this.hand.some((c) => c.id === id); }

  // Moonwater: everything bad you're carrying, for this fight.
  cleanse() {
    for (const pile of ["hand", "pile", "gone"]) this[pile] = this[pile].filter((c) => !bad(c));
    this.me.burn = 0;
    this.me.chill = 0;
    this.me.shock = 0;
    this.say("cleanse");
  }

  discardNew(c) { this.gone.push({ ...c, uid: `n${(this.ids += 1)}` }); }

  // A card that wasn't in the deck this morning, straight into your hand.
  handNew(c) { const o = { ...c, uid: `n${(this.ids += 1)}` }; if (this.hand.length < HAND) { this.hand.push(o); this.say("draw"); } else if (!CARDS[c.id].token) this.gone.push(o); }

  /* ---------- looking for a card ---------- */

  // Asks you to choose, and nothing else can be played till you have. answer(null) leaves them.
  seek({ from, top = null, want = null, less = 0 }) {
    const all = this[from];
    const list = (top ? all.slice(-top).reverse() : all.slice()).filter((c) => !want || CARDS[c.id].kind === want);
    if (!list.length) { this.say("nofind"); return; }
    this.asks.push({ from, less, uids: (top ? list : list.sort((a, b) => CARDS[b.id].rare - CARDS[a.id].rare || a.id.localeCompare(b.id))).map((c) => c.uid) });
  }
  get asking() {
    while (this.asks.length) {
      const a = this.asks[0];
      const cards = a.uids.map((u) => this[a.from].find((c) => c.uid === u)).filter(Boolean);
      if (cards.length) return { ...a, cards };
      this.asks.shift(); // they've all gone somewhere else since
    }
    return null;
  }
  answer(uid) {
    const a = this.asks.shift();
    if (!a) return;
    // Asked twice about the same pile, there may be nothing left in it.
    this.asks = this.asks.map((o) => ({ ...o, uids: o.uids.filter((u) => u !== uid) })).filter((o) => o.uids.length);
    const i = this[a.from].findIndex((c) => c.uid === uid);
    if (i < 0) return;
    const [c] = this[a.from].splice(i, 1);
    if (a.less) c.less = a.less;
    if (this.hand.length < HAND) this.hand.push(c); else this.gone.push(c);
    this.say("fetch", { card: c });
  }

  costNow(c) {
    if (this.has("bells") && this.me.total % 5 === 4) return 0;
    if (this.has("toolbox") && CARDS[c.id].kind === "charm") return 0;
    if (bad(c) && (this.works_("badcompany") || this.has("veil"))) return 0;
    if (CARDS[c.id].kind === "strike" && this.has("oddgloves") && !this.struck) return 0;
    return Math.max(0, costOf(c) + (this.tied && this.tied.includes(c.uid) ? 1 : 0) - (c.less || 0) - (CARDS[c.id].less ? CARDS[c.id].less(this) : 0) - (this.has("lantern") && CARDS[c.id].kind === "artifact" ? 1 : 0));
  }

  canPlay(c) {
    if (this.over || this.asking) return false;
    if (c.id === "penny" && this.run.coins < 15) return false;
    if (CARDS[c.id].kind === "summon" && this.allies.length >= this.room) return false;
    if (CARDS[c.id].kind === "charm" && !this.allies.length) return false;
    return this.costNow(c) <= this.me.energy;
  }

  // Why not, in words, for a card that won't go.
  why(c) {
    if (c.id === "penny" && this.run.coins < 15) return "You haven't got 15 coins.";
    if (CARDS[c.id].kind === "summon" && this.allies.length >= this.room) return `There's only room for ${this.room === 5 ? "five" : "three"} summons.`;
    if (CARDS[c.id].kind === "charm" && !this.allies.length) return "There's nobody to put it on.";
    return "Not enough energy.";
  }

  play(i, uid) {
    const c = this.hand[i];
    if (!c || !this.canPlay(c)) return false;
    if (uid && this.foe(uid)) this.target = uid;
    const d = CARDS[c.id];
    const me = this.me;
    me.energy -= this.costNow(c);
    this.hand.splice(i, 1);
    me.played += 1;
    me.total += 1;
    let times = 1;
    if (me.encore && c.id !== "encore") { times += 1; me.encore -= 1; }
    if (me.played === 1 && this.has("hourglass") && !bad(c)) times += 1;
    if (d.kind === "spell" && (me.spells += 1) % 3 === 0 && this.has("hat")) times += 1;
    if (!me.kinds.includes(d.kind)) me.kinds.push(d.kind);
    if (d.type === "fire") for (const a of this.allies) if (a.def.feeds) { a.def.atk += a.def.feeds; this.say("feed", { uid: a.uid, n: a.def.feeds }); }
    this.say("play", { card: c });
    me.by[d.kind] = (me.by[d.kind] || 0) + 1;
    if (d.type && !me.types.includes(d.type)) me.types.push(d.type);
    if (!bad(c)) this.lastPlayed = { id: c.id, up: c.up || 0 };
    for (const f of this.alive()) if (f.def.ripples) { f.ripples = (f.ripples || 0) + 1; this.say("ripple", { uid: f.uid, n: f.ripples }); }
    if (d.kind === "strike") this.struck = true;
    this.pushed = false;
    if (this.works_("oldstorm") && me.played % 2 === 0) { me.power += 1; this.stir("oldstorm"); }
    if (bad(c) && (this.works_("badcompany") || this.has("veil"))) this.draw(1);
    for (let k = 0; k < times && !this.over; k += 1) this.resolve(c, d);
    if (d.kind === "strike") me.strikes += 1;
    if (d.kind === "guard") this.guards += 1;
    if (c.was) { if (this.hand.length < HAND) this.hand.push(c.was); else this.gone.push(c.was); this.say("untoad", { id: c.was.id }); }
    if (d.kind === "junk") { this.spent.push(c.uid); this.say("rid", { id: c.id }); }
    if (c.less) c.less = 0;
    if (d.kind === "artifact" && this.has("lantern")) this.draw(1);
    if (d.kind === "potion" && this.has("cork") && !this.corked) { this.corked = true; this.gone.push(c); } else if (["summon", "artifact", "charm", "curse", "junk", "potion"].includes(d.kind) || d.once) { if (!c.home) this.out.push(c); c.home = false; }
    else this.gone.push(c);
    if (this.has("settings") && me.kinds.length >= 3 && !this.laid) { this.laid = true; me.energy += 2; this.say("energy", { n: 2 }); }
    for (const w of this.works) {
      if (w.id === "forge" && (d.type === "fire" || d.type === "crush") && w.card !== c) { this.stir("forge"); this.shield(w.n); }
      if (w.id === "metronome" && me.played % 4 === 0) { this.stir("metronome"); me.energy += w.n; this.say("energy", { n: w.n }); }
      if (w.id === "vane" && me.played % 3 === 0 && this.alive().length) this.stir("vane");
      if (w.id === "vane" && me.played % 3 === 0 && this.alive().length) this.strike(this.rng.pick(this.alive()), w.n, { type: "lightning", flat: true });
      if (w.id === "cairn" && d.kind === "guard" && this.alive().length) this.stir("cairn");
      if (w.id === "cairn" && d.kind === "guard" && this.alive().length) this.strike(this.rng.pick(this.alive()), w.n, { type: "crush", flat: true });
    }
    if (this.has("drum") && me.played === 5) for (const f of this.alive()) this.strike(f, 9, { flat: true });
    this.settle();
    return true;
  }

  // How much bigger a card has got: by being played, or, for Growth, by the fight going on.
  grown(c) { return (c.grown || 0) + (CARDS[c.id].type === "growth" ? Math.min(GROWS, Math.max(0, this.turn - 1)) : 0); }

  // Lightning goes on to whoever's next.
  nextTo(f) { const l = this.alive(); const i = l.indexOf(f); return l.length > 1 ? l[(i + 1) % l.length] : null; }
  jump(from, to, n, how) { if (this.over || to.hp <= 0) return; this.say("jump", { uid: to.uid, from: from.uid }); this.strike(to, n, { ...how, half: true }); }

  resolve(c, d) {
    this.lastDealt = 0;
    this.lastFell = false;
    const first = d.ops.some((o) => o.do === "hit") && this.prisms > 0;
    if (first) this.prisms -= 1;
    for (const o of d.ops) {
      if (this.over) return;
      const t = this.aim;
      const n = typeof o.n === "function" ? 0 : num(o.n, c);
      switch (o.do) {
        case "hit": {
          const times = typeof o.times === "function" ? o.times(this) : o.times || 1;
          const grown = this.grown(c);
          for (let k = 0; k < times; k += 1) {
            const list = o.all ? this.alive() : o.random ? (this.alive().length ? [this.rng.pick(this.alive())] : []) : [this.foe(t && t.uid)].filter(Boolean);
            for (const f of list) {
              const v = (typeof o.n === "function" ? o.n(this, c, f) : n) + grown;
              const next = d.type === "lightning" && !o.all && !o.random ? this.nextTo(f) : null;
              this.strike(f, v, { type: d.type, prism: first, all: !!o.all });
              if (next) this.jump(f, next, v, { type: d.type });
            }
          }
          break;
        }
        case "block": this.shield(Math.max(0, n - (this.holding("coldfeet") ? 3 : 0))); break;
        case "heal": this.heal(n); break;
        case "draw": this.draw(n); break;
        case "energy": this.me.energy += n; this.say("energy", { n }); break;
        case "burn": case "chill": case "shock":
          for (const f of o.all ? this.alive() : [this.foe(t && t.uid)].filter(Boolean)) this.afflict(f, o.do, n);
          break;
        case "thorns": this.me.thorns += n; this.say("thorns", { n }); break;
        case "power": this.me.power += n; this.say("power", { n }); break;
        case "ally": this.join(o.n, c.up, c); break;
        case "seek": this.seek({ ...o, top: o.top ? num(o.top, c) : null, less: o.less ? num(o.less, c) : 0 }); break;
        case "place":
          this.works.push({ id: c.id, n, card: c });
          this.say("place", { id: c.id });
          if (c.id === "longburn") this.everburn = true;
          if (c.id === "deadwinter") this.frozen = true;
          if (c.id === "whetstone") { this.me.power += n; this.say("power", { n }); }
          if (c.id === "prism") this.prisms += n;
          break;
        case "set": for (let k = 0; k < (this.has("toolbox") ? 2 : 1); k += 1) this.traps.push({ id: c.id, n, up: c.up }); this.say("set", { id: c.id }); break;
        case "charm": if (this.allies[0]) { o.go(this, this.allies[0], n); (this.allies[0].charms ||= []).push(c.id); this.say("charm", { uid: this.allies[0].uid, id: c.id }); } break;
        case "fx": o.go(this, c, this.foe(t && t.uid)); break;
        default:
      }
    }
  }

  // End your turn: allies go, then everybody else.
  finish() {
    if (this.over) return;
    this.asks = [];
    this.mine = false;
    this.alliesStrike();
    for (const a of this.allies) if (a.def.grows && (a.rings || 0) < GROWS) { const [atk, hp] = a.def.grows; a.def.atk += atk; a.hp += hp; a.max += hp; a.rings = (a.rings || 0) + 1; this.say("grow", { uid: a.uid, n: atk }); }
    if (this.works_("keep") && this.me.block > 0) this.stir("keep");
    if (this.works_("keep") && this.me.block > 0) for (const f of this.alive()) this.strike(f, this.me.block, { type: "crush", flat: true, all: true });
    for (const w of this.works) if (w.id === "hedge") { this.stir("hedge"); this.me.thorns += w.n; this.say("thorns", { n: w.n }); }
    if (this.holding("heavyheart")) this.lose(3, "heavyheart");
    this.gone.push(...this.hand.splice(0).filter((c) => !CARDS[c.id].token));
    for (const f of this.alive()) if (f.def.asker) this.answered(f);
    for (const f of this.alive()) if (f.stage === 3) this.reached(f);
    for (const f of this.alive()) f.exposed = f.opening || false, f.opening = false;
    this.shown = { block: this.me.block, thorns: this.me.thorns, power: this.me.power };
    this.say("end");
    this.fade(this.me);
    if (this.me.burn > 0) { this.lose(this.me.burn, "burn"); this.me.burn -= 1; this.say("fade"); }
    this.settle();
    if (this.over) return;
    if (this.again) { this.again = false; this.say("again-turn"); this.begin(); return; }
    for (const f of this.alive().slice()) {
      if (this.over) return;
      if (f.hp <= 0) continue;
      if (f.stage !== 1) f.block = 0; // its arms stay folded
      f.indoors = false;
      if (f.burn > 0) {
        f.hp = Math.max(0, f.hp - f.burn);
        this.say("burned", { uid: f.uid, n: f.burn });
        f.burn += this.everburn ? 1 : -1;
        if (this.weather === "wind") { const o = this.nextTo(f); if (o && !o.burn && !o.hatch) { o.burn = 2; this.say("burn", { uid: o.uid, n: 2, blown: true }); } }
        if (f.hp <= 0) this.felled(f);
        this.settle();
        if (f.hp <= 0) continue;
      }
      if (f.hatch) { f.hatch -= 1; if (!f.hatch) this.hatched(f); else this.say("snores", { uid: f.uid }); }
      else if (f.def.clockwork && f.dealt >= this.breaksAt(f) && f.def.turns.length - (f.gone || []).length > 1) { const q = this.plan(f); f.gone = [...(f.gone || []), q.part]; f.step -= 1; this.say("partoff", { uid: f.uid, part: q.part, name: q.name }); }
      else if (f.def.jams && f.dealt >= f.jamAt) { f.swings = 1; this.say("jam", { uid: f.uid }); }
      else if (f.held) { f.held = false; this.say("heldstill", { uid: f.uid }); }
      else if (f.def.family === "statue" && f.hurt) { f.step -= 1; this.say("stands", { uid: f.uid }); }
      else if (f.stun) { f.stun = 0; this.say("stunned", { uid: f.uid }); }
      else if (f.asleep) { f.asleep -= 1; f.step -= 1; this.say(f.asleep ? "snores" : "wakes", { uid: f.uid }); }
      else this.act(f);
      this.tricks(f);
      this.fade(f);
      f.step += 1;
      if (f.def.rage && !f.raging && f.hp > 0 && f.hp <= f.max / 2) this.rage(f);
      this.settle();
    }
    // One king's down. If the other's still standing, he'll be back.
    for (const f of this.foes) if (f.down && this.alive().length) { f.down -= 1; if (!f.down) { f.hp = Math.round(f.max * 0.5); f.fell = false; f.burn = f.chill = f.shock = 0; this.say("rises", { uid: f.uid }); } }
    if (!this.over) this.begin();
  }

  // What the fight did to your deck: the Status cards you've picked up are in it, and the ones you've played aren't.
  settleDeck(run = this.run) {
    run.deck = run.deck.filter((c) => !this.spent.includes(c.uid));
    return this.hexed.filter((o) => !this.spent.includes(o.uid) && !CARDS[o.id].brief).map((o) => o.id);
  }
  // Something gets into your deck. It's there from now on.
  afflictDeck(id, n = 1) {
    for (let i = 0; i < n; i += 1) { const c = { id, up: 0, uid: `h${(this.ids += 1)}` }; this.gone.push(c); this.hexed.push(c); }
    this.say("status", { id, n });
  }

  // The Landlord will take money instead.
  get rent() { const f = this.alive().find((o) => o.id === "landlord" && o.charge > 0); return f && !this.over && this.run.coins >= RENT ? f : null; }
  payUp() {
    const f = this.rent;
    if (!f) return false;
    this.run.coins -= RENT;
    f.charge = 0;
    f.step += 1;
    this.say("paid", { uid: f.uid, n: RENT });
    return true;
  }

  // Run for it. Everybody still standing gets one go at you on the way out.
  get canFlee() { return !this.over && !this.foes.some((f) => f.def.boss); }
  flee() {
    if (!this.canFlee) return false;
    this.say("run");
    for (const f of this.alive().slice()) { if (this.over) break; if (!f.stun && !f.asleep && this.plan(f).hit) this.act(f); }
    if (!this.over || this.over === "won") { this.over = "fled"; this.say("fled"); }
    return true;
  }

  // What its family does at the end of its turn.
  tricks(f) {
    if (f.hp <= 0 || this.over) return;
    if (f.def.family === "ball") { const n = Math.round(5 * POWER.hp[this.step] * this.mode.hp); f.hp += n; f.max = Math.max(f.max, f.hp); this.say("grows", { uid: f.uid }); }
    if (f.def.family === "mirror") { const k = POWER.hit[this.step]; f.block = Math.max(f.block, this.shown.block); f.thorns = this.shown.thorns; f.power = Math.min(6, Math.round(this.shown.power / k)); this.say("copies", { uid: f.uid }); }
    if (f.def.family === "rooted") { f.power += 2; this.say("grows", { uid: f.uid }); }
    if (f.def.clockwork) { const n = f.def.turns.length - (f.gone || []).length; f.ticks = (f.ticks || 0) + 1; if (f.ticks >= n) { f.ticks = 0; f.power += 2; this.say("faster", { uid: f.uid }); } }
    if (f.def.jams && f.hp > 0) f.swings = Math.min(6, f.swings + 1);
    if (f.stage === 3) { f.front = f.front === "her" ? "demon" : "her"; this.say("turns", { uid: f.uid, front: f.front }); }
    if ((f.def.family === "wolf" && !f.hurt) || (f.def.eats && this.turn % 2 === 0)) {
      if (this.me.nextEnergy > -1) { this.me.nextEnergy -= 1; f.eaten = (f.eaten || 0) + 1; this.say("swallow", { uid: f.uid }); }
    }
    if (f.def.tide) {
      this.water += 1;
      this.say("water", { uid: f.uid, n: this.water });
    }
    // The shield comes back up, unless that was the big swing.
    if (f.def.family === "shield") { f.guard = !f.opened && !f.smashed; f.opened = false; }
  }

  // Half gone, and it minds.
  rage(f) {
    f.raging = true;
    f.step = 0;
    f.charge = 0;
    this.say("rage", { uid: f.uid });
  }

  fade(o) {
    if (o.chill > 0 && !(this.frozen && o !== this.me)) o.chill -= 1;
    if (o.shock > 0) o.shock -= 1;
  }

  /* ---------- what you do ---------- */

  // What a hit would do to somebody, before block. The preview and the
  // rules both ask this.
  measure(f, n, { type = null, flat = false, prism = false, mine = true, all = false, half = false } = {}) {
    if (!this.reaches(f, type, all)) return { v: 0, x: 0 };
    let t = type;
    if (prism) t = bestAgainst(f.def) || t;
    let v = n + (flat ? 0 : this.me.power + this.me.surge);
    if (mine && !flat) v -= this.me.chill + (this.has("crown") ? 2 : 0);
    let x = this.matches(t, f);
    if (f.def.drill && t && t === f.drilled) x *= 0.5;
    if (f.def.coat && f.raging) x *= f.step % 2 === 0 ? 1.5 : 0.75;
    if (f.asleep) x *= 1.25;
    if (f.faded) x *= 0.5;
    if (f.solid) x *= 3;
    if (f.exposed) x *= f.def.asker ? 2 : 1.5;
    if (f.front === "her") x = 0; // she's in the way
    if (this.works_("badcompany") && !flat) v += 3 * this.curses();
    if (this.has("glass")) x = x > 1 ? x * 1.5 : x < 1 ? 0 : 1;
    v = Math.max(0, v) * x;
    if (mine && !flat && this.holding("jinx")) v = (v * 2) / 3;
    if (this.has("heart")) v *= 1.5;
    if (half) v /= 2;
    v = Math.floor(v);
    if (v > 0) v += f.shock;
    if (f.hatch && v > 0) v = Math.max(v, 1);
    return { v, x };
  }

  strike(f, n, how) {
    if (this.over || !f || f.hp <= 0) return;
    let { v, x } = this.measure(f, n, how);
    if (f.solid && v > 0) f.solid = false;
    // Whatever hits it first, the shield eats. Pierce goes past, and Crush leaves no shield for next time.
    if (f.guard && v > 0 && how.type !== "pierce") { f.guard = false; if (how.type === "crush" && !f.smashed) { f.smashed = true; this.say("smash", { uid: f.uid }); } this.say("clang", { uid: f.uid }); return; }
    if (!how.flat) this.best = Math.max(this.best || 0, v);
    const { through, left } = this.past(f, v, how.type);
    f.block = left;
    const lost = Math.min(f.hp, through);
    f.hp -= lost;
    this.lastDealt = (this.lastDealt || 0) + lost;
    if (lost > 0) f.hurt = true;
    f.dealt = (f.dealt || 0) + lost;
    if (f.def.tie && this.tied && this.tied.length && (how.type === "fire" || lost >= 14)) { this.tied = []; f.roots = 0; this.say("cut", { uid: f.uid }); }
    f.last = how.type || null;
    if (f.def.drill && how.type && how.mine !== false && !how.flat) f.drilled = how.type;
    if (f.def.tide && x > 1 && !this.pushed && this.water > 0) { this.pushed = true; this.water -= 1; this.say("water", { uid: f.uid, n: this.water }); }
    if (f.asleep && (f.woken -= lost) <= 0) { f.asleep = 0; this.say("wakes", { uid: f.uid }); }
    if (f.heldAt && f.hp <= f.heldAt) this.giveBack(f);
    this.say("hit", { uid: f.uid, n: v, lost, x, kind: how.type || null, by: how.by });
    if (f.charge > 0 && lost > 0) { f.charge = Math.max(0, f.charge - lost); if (f.cuts) f.quarters = Math.floor(4 * (1 - f.charge / f.full)); if (!f.charge) { f.broken = true; this.say("broken", { uid: f.uid }); } }
    const pal = how.by && this.allies.find((o) => o.uid === how.by);
    if (pal && pal.def.drink && lost > 0) this.heal(pal.def.drink);
    if (x > 1 && this.has("lens") && !this.lensUsed && how.mine !== false) { this.lensUsed = true; this.draw(1); }
    if (f.thorns && !how.flat && v > 0) {
      if (how.by) { const a = this.allies.find((o) => o.uid === how.by); if (a) this.hurtAlly(a, f.thorns); }
      else this.lose(f.thorns, "thorns");
    }
    if (f.hp <= 0) this.felled(f);
    else if (f.def.family === "hive") { while (f.hp > 0 && (f.out || 0) < 2 && f.hp <= (f.max * (2 - (f.out || 0))) / 3) { f.out = (f.out || 0) + 1; if (this.alive().length < 4) { const b = this.arrive("bee", 1); this.say("split", { uid: f.uid, two: b.uid }); } } }
    else if (f.def.family === "splitter" && !f.split && f.hp <= f.max / 2 && this.alive().length < 3) this.split(f);
    this.check();
  }

  // What gets by its block. Pierce doesn't notice block, and Crush knocks off two for one.
  past(f, v, type) {
    if (type === "pierce") return { through: v, left: f.block };
    const worth = type === "crush" ? 2 : 1;
    const used = Math.min(v, Math.ceil(f.block / worth));
    return { through: v - used, left: Math.max(0, f.block - used * worth) };
  }

  // One jelly, then two.
  split(f) {
    const each = Math.ceil(f.hp * 0.65);
    f.split = true;
    f.hp = each;
    f.soft = 0.75;
    const o = { ...f, uid: `f${(this.ids += 1)}`, step: f.step + 1, burn: 0, chill: 0, shock: 0 };
    this.foes.push(o);
    this.say("split", { uid: f.uid, two: o.uid });
  }

  giveBack(f) {
    f.heldAt = 0;
    this.gone.push(...this.held.splice(0));
    this.say("giveback", { uid: f.uid });
  }

  felled(f) {
    if (f.fell) return;
    // Three stages, and something to catch your breath on between them.
    if (f.stage && f.stage < 3) {
      f.stage += 1;
      f.max = Math.round(f.def.stages[f.stage - 1].hp * POWER.boss[this.step] * this.mode.hp);
      f.hp = f.max;
      f.step = -1;
      f.block = f.burn = f.chill = f.shock = 0;
      if (f.stage === 3) f.front = "her"; // it turns at the end of every one of its goes
      this.say("stage", { uid: f.uid, n: f.stage });
      this.heal(Math.round(this.run.max * 0.12));
      this.me.nextDraw = (this.me.nextDraw || 0) + 1;
      return;
    }
    if (f.def.pair) {
      f.fell = true;
      this.lastFell = true;
      if (this.foes.some((o) => o !== f && o.def.pair && o.hp > 0)) { f.down = 2; this.say("down", { uid: f.uid }); } else for (const o of this.foes) if (o.def.pair) { o.down = 0; this.say("fall", { uid: o.uid }); }
      return;
    }
    // Bones get up again, once. Not if they're in bits.
    if (f.def.family === "bones" && !f.rose && f.last !== "crush") { f.rose = true; f.hp = Math.max(1, Math.round(f.max * 0.35)); f.burn = 0; this.say("rises", { uid: f.uid }); return; }
    f.fell = true;
    this.lastFell = true;
    if (f.eaten) { this.me.energy += f.eaten; this.say("energy", { n: f.eaten }); f.eaten = 0; }
    this.say("fall", { uid: f.uid });
    if (f.def.then && isDrawn(f.def.then)) { const o = this.arrive(f.def.then); this.target = o.uid; this.heal(Math.round(this.run.max * 0.2)); this.say("climbsout", { uid: o.uid, id: o.id }); }
    for (const w of this.works) if (w.id === "urn" && this.alive().length) { this.stir("urn"); this.me.energy += 1; this.draw(w.n); }
  }

  // What the card in your hand would do to the enemy you're looking at.
  forecast(c, f) {
    const d = CARDS[c.id];
    const o = d.ops.find((q) => q.do === "hit");
    if (!o || !f) return null;
    const n = (typeof o.n === "function" ? o.n(this, c, f) : num(o.n, c)) + this.grown(c);
    // Counted as though it had already been played.
    this.me.played += 1;
    const times = typeof o.times === "function" ? o.times(this) : o.times || 1;
    this.me.played -= 1;
    const { v, x } = this.measure(f, n, { type: d.type, prism: this.prisms > 0, all: !!o.all });
    return { v, x, times, total: v * (f.guard && d.type !== "pierce" ? times - 1 : times), all: !!o.all, random: !!o.random };
  }

  afflict(f, what, n, raw = false) {
    if (!f || f.hp <= 0) return;
    let v = n;
    if (!raw) {
      if (what === "burn" && this.has("matchbox")) v += 2;
      if (what === "burn") v += this.works.filter((w) => w.id === "bellows").reduce((k, w) => k + w.n, 0);
      if (what === "chill" && this.has("tray")) v += 1;
      if (what === "shock" && this.has("rod")) v += 2;
    }
    f[what] += v;
    if (what === "chill" && f !== this.me) for (const w of this.works) if (w.id === "rimecoat") { this.stir("rimecoat"); this.shield(w.n); }
    if (what === "chill" && this.frozen && f.chill >= 6 && !f.def.boss) { f.chill = 0; f.solid = true; f.stun = 1; this.say("solid", { uid: f.uid }); }
    if (what === "chill" && this.frozen && f.def.boss && f.chill >= 10) { f.chill = 4; f.solid = true; this.say("solid", { uid: f.uid }); }
    this.say(what, { uid: f.uid, n: v });
  }

  stun(f) {
    if (f.def.boss) { this.say("shrug", { uid: f.uid }); return; }
    f.stun = 1;
    this.say("stun", { uid: f.uid });
  }

  shield(n) { this.me.block += n; this.shielded = (this.shielded || 0) + n; this.say("block", { n }); }

  heal(n) {
    const v = Math.min(n, this.run.max - this.run.hp);
    this.run.hp += v;
    this.mended = (this.mended || 0) + v;
    this.say("heal", { n: v });
  }

  join(id, up = false, card = null) {
    if (this.allies.length >= this.room) return;
    const def = { ...allyStats(id, up) }; // its own copy: charms change it
    const hp = def.hp + (this.has("treats") ? 2 : 0);
    const a = { uid: `a${(this.ids += 1)}`, id, def, hp, max: hp, type: def.type, card };
    this.allies.push(a);
    this.say("join", { uid: a.uid, id });
    if (this.works_("everybody") && this.turn) this.alliesStrike([a]);
    if (this.turn) for (const w of this.works) if (w.id === "opendoor") { this.stir("opendoor"); this.draw(1); }
  }

  // Home for tea. Its HP turns into block, and its card comes back.
  goHome(more = 0) {
    const a = this.allies.shift();
    if (!a) return;
    this.say("gohome", { uid: a.uid });
    this.shield(a.hp + more);
    if (a.card) { const c = a.card; const i = this.out.indexOf(c); if (i >= 0) this.out.splice(i, 1); else c.home = true; if (this.hand.length < HAND) this.hand.push(c); else this.gone.push(c); }
  }

  alliesStrike(who = this.allies.slice()) {
    const extra = this.works.filter((w) => w.id === "banner").reduce((n, w) => n + w.n, 0);
    for (let k = 0; k < (this.has("crown") ? 2 : 1); k += 1) {
      for (const a of who.flatMap((o) => (o.def.twice ? [o, o] : [o]))) {
        if (this.over) return;
        if (!this.allies.includes(a)) continue;
        this.say("lunge", { uid: a.uid });
        for (const f of a.def.all ? this.alive() : [this.aim]) {
          if (!f) continue;
          const next = a.type === "lightning" && !a.def.all ? this.nextTo(f) : null;
          this.strike(f, a.def.atk + extra, { type: a.type, flat: true, mine: false, by: a.uid });
          if (next) this.jump(f, next, a.def.atk + extra, { type: a.type, flat: true, mine: false, by: a.uid });
          if (f.hp > 0) for (const w of ["burn", "chill"]) if (a.def[w]) this.afflict(f, w, a.def[w]);
        }
      }
    }
  }

  /* ---------- what they do ---------- */

  plan(f) {
    if (f.asleep) return { asleep: true };
    if (f.def.flood && this.water >= 5) return f.def.flood;
    if (f.hatch) return { hatching: true };
    if (f.def.copies) return this.copied(f);
    if (f.def.jams) return { hit: 5, times: f.swings, name: f.swings > 4 ? "flat out" : "turns" };
    if (f.def.ripples && !(f.charge > 0)) { const p = f.def.turns[f.step % f.def.turns.length]; if (p.ripples) return { ...p, hit: 3, times: Math.max(1, f.ripples || 0) }; }
    if (f.def.clockwork) { const l = f.def.turns.filter((q) => !(f.gone || []).includes(q.part)); return l[Math.max(0, f.step) % l.length]; }
    if (f.stage) { const l = f.def.stages[f.stage - 1].turns; return l[Math.max(0, f.step) % l.length]; }
    const list = f.raging && f.def.rage ? f.def.rage : f.def.turns;
    const p = list[Math.max(0, f.step) % list.length];
    if (p.rats) return { ...p, times: Math.max(1, Math.ceil((p.times * f.hp) / f.max)) };
    if (p.big && f.off) return { block: 4, name: "whirrs, and nothing happens" };
    if (p.reads) return { ...p, hit: p.hit + 2 * [...this.hand, ...this.pile, ...this.gone].filter((c) => c.id === "page").length };
    return p;
  }

  // The Straw King does what you did last.
  copied(f) {
    const c = this.lastPlayed || f.kept;
    if (!c) return { hit: 8, name: "waits to see what you'll do" };
    const d = CARDS[c.id];
    const say = { name: `does your ${d.name}`, copy: c.id };
    const o = d.ops.find((q) => ["hit", "block", "burn", "chill", "shock", "heal", "thorns", "power", "ally", "place", "set", "draw"].includes(q.do));
    const n = o && typeof o.n !== "function" && o.n !== undefined ? num(o.n, c) : 6;
    switch (o ? o.do : "") {
      case "hit": return { ...say, hit: Math.max(8, Math.min(18, n + 2)), ...(typeof o.times === "number" ? { times: Math.min(3, o.times) } : {}), ...(["burn", "chill", "shock"].includes(d.type) ? {} : {}) };
      case "block": return { ...say, hit: 8, block: Math.min(18, n) };
      case "burn": case "chill": case "shock": return { ...say, hit: 8, [o.do]: Math.min(4, n) };
      case "heal": return { ...say, hit: 8, heal: n * 2 };
      case "thorns": return { ...say, hit: 8, thorns: 1 };
      case "power": case "place": return { ...say, hit: 8, power: 1 };
      case "ally": return { ...say, hit: 8, call: "crow" };
      default: return { ...say, hit: 8 };
    }
  }

  /* ---------- the Asker ---------- */

  // One thing you could do this turn, out of what's in your hand.
  question(f) {
    const hand = this.hand.map((c) => CARDS[c.id]);
    const n = (fn) => hand.filter(fn).length;
    const cheap = this.hand.map((c) => this.costNow(c)).sort((a, b) => a - b);
    let e = this.me.energy;
    const could = cheap.filter((c) => (e -= c) >= 0).length;
    const list = [
      ["few", "Play no more than 2 cards.", 1], ["still", "Don't touch me this turn.", 1],
      ["strikes", "Show me 2 Strikes.", n((d) => d.kind === "strike" && (Array.isArray(d.cost) ? d.cost[0] : d.cost) < 2) >= 2],
      ["guard", "Hide. 8 block at least.", n((d) => d.kind === "guard") >= 2],
      ["many", `Play ${Math.min(5, could)} cards.`, could >= 3], ["kinds", "Play 3 different sorts of card.", new Set(hand.filter((d) => !["curse", "junk"].includes(d.kind)).map((d) => d.kind)).size >= 3 && could >= 3],
      ["spare", "Leave 1 energy.", 1],
    ].filter((q) => q[2] && (!f.ask || f.ask.id !== q[0]));
    const [id, text] = this.rng.pick(list);
    f.ask = { id, text, n: Math.min(5, could) };
    this.say("asks", { uid: f.uid, text });
  }
  right(f) {
    const { me } = this;
    return !!f.ask && { few: me.played <= 2, still: !f.dealt, strikes: (me.by.strike || 0) >= 2, guard: me.block >= 8, many: me.played >= f.ask.n, kinds: me.kinds.length >= 3, spare: me.energy >= 1 }[f.ask.id];
  }
  answered(f) {
    const ok = this.right(f);
    f.pleased = ok;
    if (ok) f.opening = true;
    this.say("answered", { uid: f.uid, ok });
  }

  // Third stage: the eye's shut, and that's Becalyn holding it. Block, healing and light get through to her.
  reached(f) {
    if (f.front !== "her") return;
    const n = (this.shielded || 0) + (this.mended || 0) * 2 + (this.lit === this.turn && this.lit ? 12 : 0);
    if (n >= 12) { f.held = true; f.opening = true; this.say("reached", { uid: f.uid }); }
  }

  // How much it takes in one turn to break off the part that's due.
  breaksAt(f) { return Math.round(f.max * 0.17); }

  hatched(f) {
    const def = FOES[f.def.hatches];
    Object.assign(f, { id: def.id, def, name: def.name, type: def.type, max: Math.round(def.hp * POWER.hp[this.step] * this.mode.hp), step: 0, hatch: 0 });
    f.hp = f.max;
    this.say("hatches", { uid: f.uid, id: def.id });
  }

  // Every trap at once, without waiting for anybody to walk into it.
  boo(t) {
    for (let k = this.traps.length; k > 0 && this.traps.length && !this.over; k -= 1) {
      const f = t && t.hp > 0 ? t : this.aim;
      if (!f) return;
      const { id } = this.traps[0];
      const stops = this.spring(f, null);
      if (id === "rug" && stops) this.stun(f);
      if (id === "decoy") this.shield(8);
    }
  }

  // Something you left lying about. True if it stops the attack.
  spring(f, p) {
    let t = this.traps.shift();
    if (!t) return false;
    if (this.works_("perfectplan") && !this.reset) { this.stir("perfectplan"); this.reset = true; this.traps.push({ ...t }); }
    t = { ...t };
    this.say("spring", { uid: f.uid, id: t.id });
    const more = this.works.filter((w) => w.id === "mischief").reduce((k, w) => k + w.n, 0);
    t.n = (t.n || 0) + (["rug", "decoy"].includes(t.id) ? 0 : more);
    const on = (n, type) => this.strike(f, n, { type, flat: true, mine: false, trap: true });
    if (t.id === "tripwire") { on(t.n, "pierce"); this.me.nextDraw = (this.me.nextDraw || 0) + 1; }
    if (t.id === "bucket") { on(t.n, "ice"); this.afflict(f, "chill", 3); }
    if (t.id === "jaws") on(t.n, "pierce");
    if (t.id === "vines") { on(t.n, "growth"); this.me.thorns += 4; this.say("thorns", { n: 4 }); }
    if (t.id === "cracker") for (const o of this.alive()) { this.strike(o, t.n, { type: "fire", flat: true, mine: false, trap: true }); this.afflict(o, "burn", 2); }
    if (t.id === "rug") { if (t.n) on(t.n, null); if (!f.def.boss) return true; f.tripped = true; }
    if (t.id === "decoy") { if (t.up) this.me.nextDraw = (this.me.nextDraw || 0) + 1; return true; }
    void p;
    return false;
  }

  force(f, n) {
    const p = this.plan(f);
    let v = n;
    if (p.echo) v = Math.max(n, Math.min(18, Math.round(this.last * 0.6)));
    if (f.def.family === "gang") v += 2 * (this.alive().length - 1);
    if (p.ball) { const b = this.alive().find((o) => o.def.family === "ball"); v = b ? 4 + Math.round((b.hp / POWER.hp[this.step]) * 0.6) : 4; }
    // The big one is already big: the area's extra bite only goes so far on it.
    const bite = this.mode[f.def.boss ? "bosses" : "walkers"][this.step] * (this.hard ? 1.2 : 1);
    v = Math.round((v + f.power) * f.soft * POWER.hit[this.step] * this.mode.hit * (p.ult ? Math.min(1.25, bite) : bite));
    if (p.ult) v = Math.round(v * this.mode.ult);
    if (f.def.coat && f.raging) v = Math.round(v * (f.step % 2 === 0 ? 0.85 : 1.2));
    if (p.ult && f.quarters) v = Math.round(v * (1 - f.quarters * 0.2));
    if (f.broken && (p.ult || p.shot)) v = Math.round(v / 2);
    if (this.weather && f.type && WEATHER[this.weather].type === f.type) v *= 2;
    if (f.tripped) v = Math.round(v / 2);
    if (f.def.asker && f.pleased) v = Math.round(v / 3);
    return Math.max(0, v - f.chill) + (this.me.shock || 0);
  }

  act(f) {
    const p = this.plan(f);
    this.say("act", { uid: f.uid, plan: p });
    if (f.off && f.def.family === "warden" && f.step % 3 === 2) f.off = false;
    f.up = !!p.up;
    f.under = !!p.under;
    if (f.def.family === "ghost") f.faded = !p.open;
    if (f.def.copies && this.lastPlayed) f.kept = this.lastPlayed;
    if (p.calls) f.lured = true;
    if (p.open) f.opened = true;
    if (p.indoors) f.indoors = true;
    if (p.deposit) {
      const from = this.pile.length ? this.pile : this.gone;
      if (from.length) { const [c] = from.splice(this.rng.int(from.length), 1); this.held.push(c); f.heldAt = f.hp - Math.round(f.max * 0.2); this.say("deposit", { uid: f.uid, id: c.id }); }
    }
    if (p.charge) { f.charge = Math.round(p.charge * POWER[f.def.boss ? "boss" : "hp"][this.step] * this.mode.hp); f.full = f.charge; f.cuts = !!p.quarters; f.broken = false; this.say("charge", { uid: f.uid, n: f.charge }); }
    // Up to two go off at once, until something stops them.
    let stopped = false;
    if (p.hit) for (let k = Math.min(2, this.traps.length); k > 0 && !stopped && f.hp > 0 && !this.over; k -= 1) stopped = this.spring(f, p);
    if (f.hp <= 0 || this.over) return;
    if (p.ult) this.say("ult", { uid: f.uid, name: p.name, broken: !!f.broken });
    let hurt = 0;
    if (p.hit && !stopped) {
      const before = this.run.hp;
      for (let k = 0; k < (p.times || 1) && !this.over && f.hp > 0; k += 1) {
        const v = this.force(f, p.hit);
        if (p.all) {
          for (const a of this.allies.slice()) this.hurtAlly(a, v, f);
          this.take(v, f);
        } else if (p.over || !this.allies.length) this.take(v, f);
        else {
          const spill = this.hurtAlly(this.allies[0], v, f);
          if (spill > 0) this.take(spill, f);
        }
      }
      hurt = before - this.run.hp;
    }
    if (p === f.def.flood) this.water = 0;
    if (p.ripples) f.ripples = 0;
    if (p.drain && hurt > 0) { const v = Math.min(hurt, f.max - f.hp); f.hp += v; if (v) this.say("foeheal", { uid: f.uid, n: v }); }
    if (p.ult && !f.broken && hurt > 0 && !f.cursed) { f.cursed = true; const id = this.rng.pick(CURSES); const c = { id, up: 0, uid: `h${(this.ids += 1)}` }; this.hexed.push(c); this.gone.push(c); this.say("hex", { uid: f.uid, id }); }
    if (hurt > 0 && f.def.family === "anchor") { this.me.nextDraw = (this.me.nextDraw || 0) - 1; this.say("curse", { what: "less", n: 1 }); }
    if (p.crash && !stopped && hurt <= 0 && f.hp > 0) { f.stun = 1; f.crashed = true; this.say("crash", { uid: f.uid }); }
    if (p.shot) { f.broken = false; f.charge = 0; }
    if (p.ult) { f.broken = false; f.charge = 0; f.quarters = 0; }
    f.tripped = false;
    if (f.hp <= 0 || this.over) return;
    // It got through, and it left something behind.
    if (p.hex && hurt > 0 && !f.hexed && this.step > 1) { // nobody curses you in the first place you come to
      f.hexed = true;
      const c = { id: p.hex, up: 0, uid: `h${(this.ids += 1)}` };
      this.hexed.push(c);
      this.gone.push(c);
      this.say("hex", { uid: f.uid, id: p.hex });
    }
    if (p.steal && hurt > 0 && this.run.coins > 0) { const n = Math.min(p.steal, this.run.coins); this.run.coins -= n; this.say("steal", { uid: f.uid, n }); }
    if (p.block) { f.block += Math.round(p.block * f.soft); this.say("foeblock", { uid: f.uid, n: p.block }); }
    if (p.ward) for (const o of this.alive()) { o.block += p.ward; this.say("foeblock", { uid: o.uid, n: p.ward }); }
    if (p.power) { f.power += p.power; this.say("foepower", { uid: f.uid, n: p.power }); }
    if (p.thorns) { f.thorns += p.thorns; this.say("foethorns", { uid: f.uid, n: p.thorns }); }
    if (p.heal) { const v = Math.min(p.heal, f.max - f.hp); f.hp += v; this.say("foeheal", { uid: f.uid, n: v }); }
    for (const w of ["burn", "chill", "shock"]) if (p[w]) { this.me[w] += p[w]; this.say("curse", { what: w, n: p[w] }); }
    // Once a fight each: it's in your deck for good, so it doesn't take many.
    if (p.junk && !f.junked) { f.junked = true; this.afflictDeck("bruise", p.junk); }
    if (p.pages) this.afflictDeck("page", p.pages);
    if (p.rally) for (const o of this.alive()) { o.power += p.rally; this.say("foepower", { uid: o.uid, n: p.rally }); }
    if (p.less) { this.me.nextDraw = (this.me.nextDraw || 0) - p.less; this.say("curse", { what: "less", n: p.less }); }
    if (p.eggs) for (let i = 0; i < p.eggs && this.alive().length < 3; i += 1) { const n = this.arrive("egg", 1); this.say("lays", { uid: n.uid }); }
    if (p.call && f.def.boss && this.step === 1) this.say("call", { uid: f.uid, id: null }); // nobody comes
    else if (p.call && this.alive().length < 3) { const n = this.arrive(p.call, p.call === "shade" ? 1.6 : 0.5); n.block = 0; n.step = 0; n.late = true; this.say("call", { uid: n.uid, id: p.call }); }
    else if (p.call) { f.power += 1; this.say("foepower", { uid: f.uid, n: 1 }); }
  }

  // An ally takes a hit. What it can't hold comes back as the spill.
  hurtAlly(a, n, f) {
    const v = Math.max(0, n - (a.def.hard || 0));
    const lost = Math.min(a.hp, v);
    a.hp -= lost;
    this.say("allyhit", { uid: a.uid, n: lost, x: 1, from: f && f.uid });
    if (f && a.def.thorns && f.hp > 0) this.prick(f, a.def.thorns);
    if (a.hp <= 0) { this.allies = this.allies.filter((o) => o !== a); this.say("allyfall", { uid: a.uid }); }
    return Math.max(0, v - lost);
  }

  prick(f, n) {
    f.last = null;
    f.hp = Math.max(0, f.hp - n);
    this.say("prick", { uid: f.uid, n });
    if (f.hp <= 0) this.felled(f);
    this.check();
  }

  take(n, f) {
    const me = this.me;
    const through = Math.max(0, n - me.block);
    me.block = Math.max(0, me.block - n);
    this.run.hp = Math.max(0, this.run.hp - through);
    this.say("ouch", { n: through, all: n, from: f && f.uid });
    const sharp = me.thorns * (this.has("bramblecape") && me.block <= 0 ? 2 : 1);
    if (f && sharp && f.hp > 0) { if (this.works_("rosequeen")) this.stir("rosequeen"); if (this.works_("rosequeen")) for (const o of this.alive()) this.prick(o, sharp); else this.prick(f, sharp); }
    if (through > 0 && this.has("rosethorn")) for (const o of this.alive()) this.strike(o, 6, { flat: true });
    this.fallen();
  }

  lose(n, how) {
    this.run.hp = Math.max(0, this.run.hp - n);
    this.say("ouch", { n, all: n, how });
    this.fallen();
    if (n > 0 && this.mine && !this.over) for (const w of this.works) if (w.id === "spite") { this.stir("spite"); for (const o of this.alive().slice()) this.strike(o, w.n, { type: "dark", flat: true, all: true }); }
  }

  // No fight goes on for ever. Past a dozen or so turns everybody tires, them twice as fast as you, and no shield helps.
  tire(n) {
    this.say("late", { n: n * 2, first: n === 1 });
    for (const f of this.alive().slice()) { f.hp = Math.max(0, f.hp - n * 2); if (f.hp <= 0) this.felled(f); }
    this.settle();
    if (!this.over) this.lose(n, "late");
  }

  fallen() {
    if (this.run.hp > 0 || this.over) return;
    if (this.has("wick")) {
      this.run.keeps = this.run.keeps.filter((k) => k !== "wick");
      this.run.hp = Math.ceil(this.run.max / 2);
      this.say("again");
      return;
    }
    // In Story mode you go down like anybody else. You just don't stay there.
    if (this.mode.story) {
      this.run.falls = (this.run.falls || 0) + 1;
      this.run.hp = this.run.max;
      this.say("nevermind", { n: this.run.falls });
      return;
    }
    this.over = "lost";
    this.say("lost");
  }

  check() {
    if (this.over || this.alive().length) return;
    this.over = "won";
  }

  settle() {
    if (this.over === "fled") return;
    this.check();
    if (this.over === "won" && !this.told) { this.told = true; this.say("won"); }
  }

  /* ---------- in words ---------- */

  // The plan over somebody's head: what kind, how much, and a sentence.
  // If you ended your turn now, how much of you would be left out of it.
  // Not a guess: the monsters' turn, played out on a copy. Only what luck
  // decides (who a random curse picks, say) can come out differently.
  coming() {
    if (this.alive().some((o) => this.planOf(o).hidden)) return { hits: 0, lost: 0, pals: new Map(), last: false, hidden: true };
    const f = twin(this);
    f.ghost = true;
    f.log = [];
    const { falls } = f.run;
    f.finish();
    let [hits, lost] = [0, 0];
    for (const e of f.log) { if (e.type === "turn") break; if (e.type === "ouch") { hits += e.all; lost += e.n; } }
    const pals = new Map(this.allies.map((a) => [a.uid, (f.allies.find((o) => o.uid === a.uid) || { hp: 0 }).hp]));
    return { hits, lost, pals, last: f.over === "lost" || f.run.falls !== falls };
  }

  // Wound up, so you can see what's coming after this. The next few plans, soonest first.
  ahead(f, n = 3) {
    if (!(f.def.family === "warden" || f.def.clockwork) || f.hp <= 0) return [];
    const was = f.step;
    const l = f.def.clockwork ? f.def.turns.length - (f.gone || []).length : n;
    const out = Array.from({ length: l }, (_, i) => { f.step = was + i; const { icon, short, name } = this.planOf(f); return { icon, short, name }; });
    f.step = was;
    return out;
  }

  planOf(f) {
    if (f.asleep) return { icon: "sleep", short: `${f.asleep}`, text: `${f.name} is asleep for ${f.asleep} more ${f.asleep === 1 ? "turn" : "turns"}, unless you wake it.` };
    if (f.stun) return { icon: "stun", short: "skips", text: `${f.name} skips this turn.` };
    if (f.hatch) return { icon: "sleep", short: `${f.hatch}`, text: `It hatches in ${f.hatch} ${f.hatch === 1 ? "turn" : "turns"}. Break it first.` };
    // Every third turn he's got the light, and you can't see what he's up to.
    if (f.def.dims && this.turn % 3 === 0 && this.lit !== this.turn) return { icon: "odd", short: "?", hidden: true, text: `${f.name} has put the lights out. ${this.run.torch ? "The lantern would show you what's coming." : "You can't see what's coming."}` };
    if (f.def.clockwork && f.dealt >= this.breaksAt(f) && f.def.turns.length - (f.gone || []).length > 1) return { icon: "stun", short: "broken", text: `That part's coming off. ${f.name} won't do it again.` };
    if (f.def.jams && f.dealt >= f.jamAt) return { icon: "stun", short: "jammed", text: `${f.name}'s sails are jammed. It stops, and starts slowly again.` };
    const p = this.plan(f);
    const bits = [];
    let icon = "odd";
    let short = "";
    if (p.hit) {
      const v = this.force(f, p.hit);
      icon = p.ult || p.big || p.shot ? "ult" : "attack";
      short = `${v}${p.times ? ` x${p.times}` : ""}`;
      bits.push(`hits ${p.all ? "you and all your summons" : p.over ? "you, straight past your summons," : this.allies.length ? "whoever's in front" : "you"} for ${v}${p.times ? `, ${p.times} times` : ""}`);
      if (p.hex && !f.hexed && this.step > 1) bits.push(`puts ${CARDS[p.hex].name} in your deck if it gets through`);
      if (p.steal) bits.push(`takes ${p.steal} coins if it gets through`);
    }
    if (p.charge) { icon = "charge"; short = "gathers"; bits.push(f.def.boss ? "starts gathering for something enormous" : `aims for next turn. Do ${Math.round(p.charge * POWER.hp[this.step] * this.mode.hp)} damage while it does and it misses by half`); }
    if (p.block) { bits.push(`gets ${Math.round(p.block * f.soft)} block`); if (!p.hit) { icon = "block"; short = `${Math.round(p.block * f.soft)}`; } }
    if (p.ward) { bits.push(`gives everyone ${p.ward} block`); if (!p.hit) { icon = "block"; short = `${p.ward} all`; } }
    if (p.power) { bits.push(`gets ${p.power} stronger for good`); if (!p.hit && !p.block && !p.ward) { icon = "power"; short = `+${p.power}`; } }
    if (p.thorns) { bits.push(`grows ${p.thorns} thorns`); if (!short) { icon = "thorns"; short = `${p.thorns}`; } }
    if (p.heal) { bits.push(`heals ${p.heal}`); if (icon === "thorns" || !short) { icon = "heal"; short = `+${p.heal}`; } }
    if (p.rally) { bits.push(`makes them all ${p.rally} stronger`); if (!p.hit) { icon = "power"; short = `+${p.rally} all`; } }
    if (p.less) { bits.push(`leaves you ${p.less} card short next turn`); if (!p.hit) { icon = "junk"; short = `-${p.less} card`; } }
    if (p.pages) { bits.push(`stuffs ${p.pages} torn pages in your deck`); if (!p.hit) { icon = "junk"; short = `${p.pages}`; } }
    if (p.eggs) { bits.push("lays eggs"); if (!p.hit) { icon = "call"; short = "eggs"; } }
    if (p.drain) bits.push("heals by what gets through");
    if (f.def.family === "anchor" && p.hit) bits.push("costs you a card if it gets through");
    if (p.crash) bits.push("knocks itself silly if you block it all");
    if (f.def.family === "ball") { bits.push("gets bigger"); icon = "power"; short = "grows"; }
    if (p.wind) { bits.push(`${p.name || "gets ready"}, and the next one's big`); icon = "charge"; short = "winds up"; }
    for (const w of ["burn", "chill", "shock"]) if (p[w]) { bits.push(`gives you ${w} ${p[w]}`); if (!p.hit) { icon = w; short = `${p[w]}`; } }
    if (p.junk && !f.junked) { bits.push(`puts ${p.junk} ${p.junk === 1 ? "bruise" : "bruises"} in your deck`); if (!p.hit) { icon = "junk"; short = `${p.junk}`; } }
    if (p.call) { bits.push("calls for help"); icon = "call"; short = "help"; }
    if (p.up) { bits.push(p.under ? "goes under the sand, where only Crush and hits on everybody reach" : "goes up out of reach"); if (!short) { icon = "up"; short = p.under ? "under" : "up"; } }
    if (p.deposit) { bits.push("takes one of your cards until you hurt him"); icon = "junk"; short = "1 card"; }
    if (p.open) bits.push(f.def.family === "ghost" ? "is all there for a turn" : "drops its guard");
    if (!bits.length) bits.push(p.name || "waits");
    const last = bits.pop();
    if (p.ult) return { icon, short, name: p.name, ult: true, text: `${p.name}: ${f.name} ${bits.length ? `${bits.join(", ")} and ` : ""}${last}.${f.broken ? " You broke it, so it's only half as big." : f.charge > 0 ? ` Do ${f.charge} more damage first and it'll be half as big.` : ""}` };
    return { icon, short, name: p.name, text: `${f.name} ${bits.length ? `${bits.join(", ")} and ` : ""}${last}.` };
  }
}

export { ALLIES, KEEPS, CURSES };
