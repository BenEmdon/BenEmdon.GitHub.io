/*
  The Long Road to Dawnspire: the rules of a fight.

  You, up to three allies in front of you, up to three enemies. No page,
  no clock: play() and finish() change the state and write down what
  happened, and the screen reads that back at its own pace. That also
  means a fight can be played a thousand times in a second, which is how
  the numbers were set.
*/

import { CARDS, KEEPS, ALLIES, CURSES, GROWS, matchup, bestAgainst, costOf, num, allyStats } from "./cards.js?v=k3";
import { FOES, SHRINK, POWER } from "./foes.js?v=k3";
import { MODES } from "./run.js?v=k3";

const LATE = 16;
export const HAND = 9;
export const FRONT = 3;
export const RENT = 60;
export const RAISE = 3; // turns before the torch can go up again

// A whole copy, to try things on. Its luck is always the first thing in the bag.
const PLAIN = { pick: (l) => l[0], int: () => 0, chance: () => false, shuffle: (l) => l };
function twin(o, done = new Map(), key = "") {
  if (key === "rng") return Object.assign(() => 0.5, PLAIN);
  if (o === null || typeof o !== "object" || ["def", "mode", "road"].includes(key)) return o;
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
  constructor(party, run, rng, how = "seen", { hard = false } = {}) {
    this.hard = hard; // worth it, if you can
    this.run = run;
    this.mode = MODES[run.mode || "normal"];
    this.step = run.step || 1;
    this.rng = rng;
    this.log = [];
    this.turn = 0;
    this.over = null; // "won" | "lost"
    this.ids = 0;
    this.me = { block: 0, thorns: 0, power: 0, burn: 0, chill: 0, shock: 0, energy: 3, nextEnergy: 0, encore: 0, played: 0, total: 0, surge: 0, spells: 0, kinds: [] };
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
    if (how === "ambush") for (const f of this.foes) f.guard = false;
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
    for (const c of run.deck) if (c.id === "penny") run.coins = Math.max(0, run.coins - 10);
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
    this.foes.push(foe);
    return foe;
  }

  // Everything the screen needs, as it stood when this happened.
  say(type, data = {}) {
    const s = (o) => ({ uid: o.uid, hp: o.hp, max: o.max, block: o.block || 0, burn: o.burn || 0, chill: o.chill || 0, shock: o.shock || 0, power: o.power || 0, thorns: o.thorns || 0, stun: o.stun || 0, type: o.type, charge: o.charge || 0, raging: !!o.raging, guard: !!o.guard, asleep: o.asleep || 0, up: !!o.up, eaten: o.eaten || 0, lit: this.isLit(o), coat: o.def.coat && o.raging ? (o.step % 2 === 0 ? "lit" : "dark") : null, wary: o.def.drill ? o.drilled || null : null, holding: o.id === "landlord" ? this.held.length : 0 });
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
      const keep = Math.max(0, ...this.works.filter((w) => w.id === "window").map((w) => w.n));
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
    let n = 5 + (first && this.has("wing") ? 2 : 0) + (first && this.has("mothcape") ? 2 : 0) + (first ? { ambush: 2, lurk: -2 }[this.how] || 0 : 0);
    if (this.has("hourglass")) n -= 1;
    if (this.has("cloak")) n -= 1;
    n += this.me.nextDraw || 0;
    this.me.nextDraw = 0;
    if (this.water >= 3) n -= 1;
    this.tied = null;
    this.draw(n);
    if (this.hand.length && this.alive().some((f) => f.def.tie)) { const c = this.rng.pick(this.hand); this.tied = c.uid; this.say("tied", { id: c.id }); }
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
    // The key opens anything, and with the torch up a dark thing has nowhere to hide: everything hurts it double.
    if (x < 1 && this.has("key")) x = 1;
    if (f.def.type === "dark" && this.lit === this.turn && this.lit) x = Math.max(2, x);
    return x;
  }

  // Whether something in the air can be reached.
  reaches(f, type, all) { return !f.up || all || type === "lightning"; }

  curses() { return this.run.deck.filter((c) => CARDS[c.id].kind === "curse").length; }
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
      if (CARDS[c.id].kind === "curse" && this.has("halo") && !this.blessed) {
        this.blessed = true;
        this.out.push(c);
        this.say("blessed", { id: c.id });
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
    const bad = (c) => ["curse", "junk"].includes(CARDS[c.id].kind);
    for (const pile of ["hand", "pile", "gone"]) this[pile] = this[pile].filter((c) => !bad(c));
    this.me.burn = 0;
    this.me.chill = 0;
    this.me.shock = 0;
    this.say("cleanse");
  }

  discardNew(c) { this.gone.push({ ...c, uid: `n${(this.ids += 1)}` }); }

  costNow(c) {
    if (this.has("bells") && this.me.total % 4 === 3) return 0;
    if (this.has("toolbox") && CARDS[c.id].kind === "charm") return 0;
    if (CARDS[c.id].kind === "curse" && (this.works_("badcompany") || this.has("veil"))) return 0;
    if (CARDS[c.id].kind === "strike" && this.has("oddgloves") && !this.struck) return 0;
    return Math.max(0, costOf(c) + (this.tied && this.tied === c.uid ? 1 : 0) - (this.has("lantern") && CARDS[c.id].kind === "artifact" ? 1 : 0));
  }

  canPlay(c) {
    if (this.over || CARDS[c.id].kind === "junk") return false;
    if (CARDS[c.id].kind === "summon" && this.allies.length >= this.room) return false;
    if (CARDS[c.id].kind === "charm" && !this.allies.length) return false;
    return this.costNow(c) <= this.me.energy;
  }

  // Why not, in words, for a card that won't go.
  why(c) {
    if (CARDS[c.id].kind === "junk") return "It can't be played.";
    if (CARDS[c.id].kind === "summon" && this.allies.length >= this.room) return "There's only room for three summons.";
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
    if (me.played === 1 && this.has("hourglass") && d.kind !== "curse") times += 1;
    if (d.kind === "spell" && (me.spells += 1) % 3 === 0 && this.has("hat")) times += 1;
    if (!me.kinds.includes(d.kind)) me.kinds.push(d.kind);
    if (d.type === "fire") for (const a of this.allies) if (a.def.feeds) { a.def.atk += a.def.feeds; this.say("feed", { uid: a.uid, n: a.def.feeds }); }
    this.say("play", { card: c });
    if (d.kind === "strike") this.struck = true;
    if (d.kind === "guard") this.guarded = true;
    this.pushed = false;
    if (this.works_("oldstorm") && me.played % 2 === 0) { me.power += 1; this.stir("oldstorm"); }
    if (d.kind === "curse" && (this.works_("badcompany") || this.has("veil"))) this.draw(1);
    for (let k = 0; k < times && !this.over; k += 1) this.resolve(c, d);
    if (d.kind === "artifact" && this.has("lantern")) this.draw(1);
    if (d.kind === "potion" && this.has("cork") && !this.corked) { this.corked = true; this.gone.push(c); } else if (["summon", "artifact", "charm", "curse", "potion"].includes(d.kind) || d.once) this.out.push(c);
    else this.gone.push(c);
    if (this.has("settings") && me.kinds.length >= 3 && !this.laid) { this.laid = true; me.energy += 2; this.say("energy", { n: 2 }); }
    for (const w of this.works) {
      if (w.id === "forge" && (d.type === "fire" || d.type === "crush") && w.card !== c) { this.stir("forge"); this.shield(w.n); }
      if (w.id === "vane" && me.played % 3 === 0 && this.alive().length) this.stir("vane");
      if (w.id === "vane" && me.played % 3 === 0 && this.alive().length) this.strike(this.rng.pick(this.alive()), w.n, { type: "lightning", flat: true });
      if (w.id === "cairn" && d.kind === "guard" && this.alive().length) this.stir("cairn");
      if (w.id === "cairn" && d.kind === "guard" && this.alive().length) this.strike(this.rng.pick(this.alive()), w.n, { type: "crush", flat: true });
    }
    if (!this.hand.length) this.emptied = (this.emptied || 0) + 1;
    if (this.has("drum") && me.played === 5) for (const f of this.alive()) this.strike(f, 12, { flat: true });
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
        case "ally": this.join(o.n, c.up); break;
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
    if (this.me.energy > 0) this.spare = (this.spare || 0) + 1;
    this.alliesStrike();
    for (const a of this.allies) if (a.def.grows && (a.rings || 0) < GROWS) { const [atk, hp] = a.def.grows; a.def.atk += atk; a.hp += hp; a.max += hp; a.rings = (a.rings || 0) + 1; this.say("grow", { uid: a.uid, n: atk }); }
    if (this.works_("keep") && this.me.block > 0) this.stir("keep");
    if (this.works_("keep") && this.me.block > 0) for (const f of this.alive()) this.strike(f, this.me.block, { type: "crush", flat: true, all: true });
    for (const w of this.works) if (w.id === "hedge") { this.stir("hedge"); this.me.thorns += w.n; this.say("thorns", { n: w.n }); }
    if (this.holding("heavyheart")) this.lose(3, "heavyheart");
    this.gone.push(...this.hand.splice(0));
    this.say("end");
    this.fade(this.me);
    if (this.me.burn > 0) { this.lose(this.me.burn, "burn"); this.me.burn -= 1; this.say("fade"); }
    this.settle();
    if (this.over) return;
    if (this.again) { this.again = false; this.say("again-turn"); this.begin(); return; }
    for (const f of this.alive().slice()) {
      if (this.over) return;
      if (f.hp <= 0) continue;
      f.block = 0;
      f.indoors = false;
      if (f.burn > 0) {
        f.hp = Math.max(0, f.hp - f.burn);
        this.say("burned", { uid: f.uid, n: f.burn });
        f.burn += this.everburn ? 1 : -1;
        if (f.hp <= 0) this.felled(f);
        this.settle();
        if (f.hp <= 0) continue;
      }
      if (f.stun) { f.stun = 0; this.say("stunned", { uid: f.uid }); }
      else if (f.asleep) { f.asleep -= 1; f.step -= 1; this.say(f.asleep ? "snores" : "wakes", { uid: f.uid }); }
      else this.act(f);
      this.tricks(f);
      this.fade(f);
      f.step += 1;
      if (f.def.rage && !f.raging && f.hp > 0 && f.hp <= f.max / 2) this.rage(f);
      this.settle();
    }
    if (!this.over) this.begin();
  }

  // A curse has a way out besides paying somebody. The ones you've just earned.
  get lifted() {
    if (this.over !== "won") return [];
    const done = { coldfeet: !this.guarded, heavyheart: (this.healed || 0) >= 15, butter: (this.emptied || 0) >= 3, doubt: (this.spare || 0) >= 3, jinx: (this.unlucky || 0) >= 3, penny: this.run.coins <= 0 };
    return [...new Set(this.run.deck.map((c) => c.id))].filter((id) => done[id]);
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
    const k = this.mode.tricks;
    if (f.def.family === "rooted") { f.power += k < 1 ? 1 : 2; this.say("grows", { uid: f.uid }); }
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
    if (f.solid) x *= 3;
    if (this.works_("badcompany") && !flat) v += 3 * this.curses();
    if (this.has("glass")) x = x > 1 ? x * 1.5 : x < 1 ? 0 : 1;
    v = Math.max(0, v) * x;
    if (mine && !flat && this.holding("jinx")) v = (v * 2) / 3;
    if (this.has("heart")) v *= 1.5;
    if (half) v /= 2;
    v = Math.floor(v);
    if (v > 0) v += f.shock;
    return { v, x };
  }

  strike(f, n, how) {
    if (this.over || !f || f.hp <= 0) return;
    let { v, x } = this.measure(f, n, how);
    if (f.solid && v > 0) f.solid = false;
    // Whatever hits it first, the shield eats. Pierce goes past, and Crush leaves no shield for next time.
    if (f.guard && v > 0 && how.type !== "pierce") { f.guard = false; if (how.type === "crush" && !f.smashed) { f.smashed = true; this.say("smash", { uid: f.uid }); } if (this.mode.tricks < 1) v = Math.floor(v / 2); else { this.say("clang", { uid: f.uid }); return; } }
    if (!how.flat) this.best = Math.max(this.best || 0, v);
    const { through, left } = this.past(f, v, how.type);
    f.block = left;
    const lost = Math.min(f.hp, through);
    f.hp -= lost;
    this.lastDealt = (this.lastDealt || 0) + lost;
    if (lost > 0) f.hurt = true;
    f.last = how.type || null;
    if (f.def.drill && how.type && how.mine !== false && !how.flat) f.drilled = how.type;
    if (f.def.tide && x > 1 && !this.pushed && this.water > 0) { this.pushed = true; this.water -= 1; this.say("water", { uid: f.uid, n: this.water }); }
    if (f.asleep && (f.woken -= lost) <= 0) { f.asleep = 0; this.say("wakes", { uid: f.uid }); }
    if (x > 1 && !how.flat && this.holding("jinx")) this.unlucky = (this.unlucky || 0) + 1;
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
    const each = Math.ceil(f.hp * (this.mode.tricks < 1 ? 0.5 : 0.65));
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
    // Bones get up again, once. Not if they're in bits.
    if (f.def.family === "bones" && !f.rose && f.last !== "crush") { f.rose = true; f.hp = Math.max(1, Math.round(f.max * (this.mode.tricks < 1 ? 0.2 : 0.35))); f.burn = 0; this.say("rises", { uid: f.uid }); return; }
    f.fell = true;
    this.lastFell = true;
    if (f.eaten) { this.me.energy += f.eaten; this.say("energy", { n: f.eaten }); f.eaten = 0; }
    this.say("fall", { uid: f.uid });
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
    return { v, x, times, total: v * (f.guard && d.type !== "pierce" && this.mode.tricks >= 1 ? times - 1 : times), all: !!o.all, random: !!o.random };
  }

  afflict(f, what, n, raw = false) {
    if (!f || f.hp <= 0) return;
    let v = n;
    if (!raw) {
      if (what === "burn" && this.has("matchbox")) v += 2;
      if (what === "chill" && this.has("tray")) v += 1;
      if (what === "shock" && this.has("rod")) v += 2;
    }
    f[what] += v;
    if (what === "chill" && this.frozen && f.chill >= 6 && !f.def.boss) { f.chill = 0; f.solid = true; f.stun = 1; this.say("solid", { uid: f.uid }); }
    if (what === "chill" && this.frozen && f.def.boss && f.chill >= 10) { f.chill = 4; f.solid = true; this.say("solid", { uid: f.uid }); }
    this.say(what, { uid: f.uid, n: v });
  }

  stun(f) {
    if (f.def.boss) { this.say("shrug", { uid: f.uid }); return; }
    f.stun = 1;
    this.say("stun", { uid: f.uid });
  }

  shield(n) { this.me.block += n; this.say("block", { n }); }

  heal(n) {
    const v = Math.min(n, this.run.max - this.run.hp);
    this.run.hp += v;
    this.healed = (this.healed || 0) + v;
    this.say("heal", { n: v });
  }

  join(id, up = false) {
    if (this.allies.length >= this.room) return;
    const def = { ...allyStats(id, up) }; // its own copy: charms change it
    const hp = def.hp + (this.has("treats") ? 3 : 0);
    const a = { uid: `a${(this.ids += 1)}`, id, def, hp, max: hp, type: def.type };
    this.allies.push(a);
    this.say("join", { uid: a.uid, id });
    if (this.works_("everybody") && this.turn) this.alliesStrike([a]);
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
    const list = f.raging ? f.def.rage : f.def.turns; return list[f.step % list.length];
  }

  // Something you left lying about. True if it stops the attack.
  spring(f, p) {
    const t = this.traps.shift();
    if (!t) return false;
    if (this.works_("perfectplan") && !this.reset) { this.stir("perfectplan"); this.reset = true; this.traps.push({ ...t }); }
    this.say("spring", { uid: f.uid, id: t.id });
    const on = (n, type) => this.strike(f, n, { type, flat: true, mine: false, trap: true });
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
    if (f.def.family === "gang") v += (this.mode.tricks < 1 ? 1 : 2) * (this.alive().length - 1);
    // The big one is already big: the area's extra bite only goes so far on it.
    const bite = this.mode[f.def.boss ? "bosses" : "walkers"][this.step] * (this.hard ? 1.2 : 1);
    v = Math.round((v + f.power) * f.soft * POWER.hit[this.step] * this.mode.hit * (p.ult ? Math.min(1.25, bite) : bite));
    if (p.ult) v = Math.round(v * this.mode.ult);
    if (f.def.coat && f.raging) v = Math.round(v * (f.step % 2 === 0 ? 0.85 : 1.2));
    if (p.ult && f.quarters) v = Math.round(v * (1 - f.quarters * 0.2));
    if (f.broken && p.ult) v = Math.round(v / 2);
    if (f.tripped) v = Math.round(v / 2);
    return Math.max(0, v - f.chill) + (this.me.shock || 0);
  }

  act(f) {
    const p = this.plan(f);
    this.say("act", { uid: f.uid, plan: p });
    f.up = !!p.up;
    if (p.open) f.opened = true;
    if (p.indoors) f.indoors = true;
    if (p.deposit) {
      const from = this.pile.length ? this.pile : this.gone;
      if (from.length) { const [c] = from.splice(this.rng.int(from.length), 1); this.held.push(c); f.heldAt = f.hp - Math.round(f.max * 0.2); this.say("deposit", { uid: f.uid, id: c.id }); }
    }
    if (p.charge) { f.charge = Math.round(p.charge * POWER.boss[this.step] * this.mode.hp); f.full = f.charge; f.cuts = !!p.quarters; f.broken = false; this.say("charge", { uid: f.uid, n: f.charge }); }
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
    if (p.ult && !f.broken && hurt > 0 && this.mode.hexes && !f.cursed) { f.cursed = true; const id = this.rng.pick(CURSES); this.hexed.push(id); this.say("hex", { uid: f.uid, id }); }
    if (p.ult) { f.broken = false; f.charge = 0; f.quarters = 0; }
    f.tripped = false;
    if (f.hp <= 0 || this.over) return;
    // It got through, and it left something behind.
    if (p.hex && hurt > 0 && !f.hexed && this.mode.hexes && this.step > 1) { // nobody curses you in the first place you come to
      f.hexed = true;
      this.hexed.push(p.hex);
      this.gone.push({ id: p.hex, uid: `h${(this.ids += 1)}` });
      this.say("hex", { uid: f.uid, id: p.hex });
    }
    if (p.steal && hurt > 0 && this.run.coins > 0) { const n = Math.min(p.steal, this.run.coins); this.run.coins -= n; this.say("steal", { uid: f.uid, n }); }
    if (p.block) { f.block += Math.round(p.block * f.soft); this.say("foeblock", { uid: f.uid, n: p.block }); }
    if (p.ward) for (const o of this.alive()) { o.block += p.ward; this.say("foeblock", { uid: o.uid, n: p.ward }); }
    if (p.power) { f.power += p.power; this.say("foepower", { uid: f.uid, n: p.power }); }
    if (p.thorns) { f.thorns += p.thorns; this.say("foethorns", { uid: f.uid, n: p.thorns }); }
    if (p.heal) { const v = Math.min(p.heal, f.max - f.hp); f.hp += v; this.say("foeheal", { uid: f.uid, n: v }); }
    for (const w of ["burn", "chill", "shock"]) if (p[w]) { this.me[w] += p[w]; this.say("curse", { what: w, n: p[w] }); }
    if (p.junk) { for (let i = 0; i < p.junk; i += 1) this.gone.push({ id: "bruise", uid: `j${(this.ids += 1)}` }); this.say("junk", { n: p.junk }); }
    if (p.call && f.def.boss && this.step === 1) this.say("call", { uid: f.uid, id: null }); // nobody comes
    else if (p.call && this.alive().length < 3) { const n = this.arrive(p.call, 0.5); n.block = 0; n.step = 0; n.late = true; this.say("call", { uid: n.uid, id: p.call }); }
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
    // The first time a run would end, something offers you a way back up.
    if (!this.run.caught) {
      this.run.caught = true;
      const gentle = this.mode.catch === "gentle";
      this.run.hp = gentle ? Math.ceil(this.run.max * 0.5) : 15;
      if (!gentle) for (let i = 0; i < 2; i += 1) { const id = this.rng.pick(CURSES); this.hexed.push(id); this.gone.push({ id, uid: `h${(this.ids += 1)}` }); }
      this.say(gentle ? "caught" : "bargain");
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
    const f = twin(this);
    f.ghost = true;
    f.log = [];
    const { caught } = f.run;
    f.finish();
    let [hits, lost] = [0, 0];
    for (const e of f.log) { if (e.type === "turn") break; if (e.type === "ouch") { hits += e.all; lost += e.n; } }
    const pals = new Map(this.allies.map((a) => [a.uid, (f.allies.find((o) => o.uid === a.uid) || { hp: 0 }).hp]));
    return { hits, lost, pals, last: f.over === "lost" || f.run.caught !== caught };
  }

  planOf(f) {
    if (f.asleep) return { icon: "sleep", short: `${f.asleep}`, text: `${f.name} is asleep for ${f.asleep} more ${f.asleep === 1 ? "turn" : "turns"}, unless you wake it.` };
    if (f.stun) return { icon: "stun", short: "skips", text: `${f.name} skips this turn.` };
    const p = this.plan(f);
    const bits = [];
    let icon = "odd";
    let short = "";
    if (p.hit) {
      const v = this.force(f, p.hit);
      icon = p.ult ? "ult" : "attack";
      short = `${v}${p.times ? ` x${p.times}` : ""}`;
      bits.push(`hits ${p.all ? "you and all your summons" : p.over ? "you, straight past your summons," : this.allies.length ? "whoever's in front" : "you"} for ${v}${p.times ? `, ${p.times} times` : ""}`);
      if (p.hex && !f.hexed && this.mode.hexes && this.step > 1) bits.push("curses you if it gets through");
      if (p.steal) bits.push(`takes ${p.steal} coins if it gets through`);
    }
    if (p.charge) { icon = "charge"; short = "gathers"; bits.push("starts gathering for something enormous"); }
    if (p.block) { bits.push(`gets ${Math.round(p.block * f.soft)} block`); if (!p.hit) { icon = "block"; short = `${Math.round(p.block * f.soft)}`; } }
    if (p.ward) { bits.push(`gives everyone ${p.ward} block`); if (!p.hit) { icon = "block"; short = `${p.ward} all`; } }
    if (p.power) { bits.push(`gets ${p.power} stronger for good`); if (!p.hit && !p.block && !p.ward) { icon = "power"; short = `+${p.power}`; } }
    if (p.thorns) { bits.push(`grows ${p.thorns} thorns`); if (!short) { icon = "thorns"; short = `${p.thorns}`; } }
    if (p.heal) { bits.push(`heals ${p.heal}`); if (icon === "thorns" || !short) { icon = "heal"; short = `+${p.heal}`; } }
    for (const w of ["burn", "chill", "shock"]) if (p[w]) { bits.push(`gives you ${w} ${p[w]}`); if (!p.hit) { icon = w; short = `${p[w]}`; } }
    if (p.junk) { bits.push(`puts ${p.junk} ${p.junk === 1 ? "bruise" : "bruises"} in your deck`); if (!p.hit) { icon = "junk"; short = `${p.junk}`; } }
    if (p.call) { bits.push("calls for help"); icon = "call"; short = "help"; }
    if (p.up) { bits.push("goes up out of reach"); if (!short) { icon = "up"; short = "up"; } }
    if (p.deposit) { bits.push("takes one of your cards until you hurt him"); icon = "junk"; short = "1 card"; }
    if (p.open) bits.push("drops its guard");
    if (!bits.length) bits.push(p.name || "waits");
    const last = bits.pop();
    if (p.ult) return { icon, short, name: p.name, ult: true, text: `${p.name}: ${f.name} ${bits.length ? `${bits.join(", ")} and ` : ""}${last}.${f.broken ? " You broke it, so it's only half as big." : f.charge > 0 ? ` Do ${f.charge} more damage first and it'll be half as big.` : ""}` };
    return { icon, short, name: p.name, text: `${f.name} ${bits.length ? `${bits.join(", ")} and ` : ""}${last}.` };
  }
}

export { ALLIES, KEEPS, CURSES };
