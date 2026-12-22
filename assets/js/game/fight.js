/*
  Lamplight Keep: the rules of a fight.

  You, up to three allies in front of you, up to three enemies. No page,
  no clock: play() and finish() change the state and write down what
  happened, and the screen reads that back at its own pace. That also
  means a fight can be played a thousand times in a second, which is how
  the numbers were set.
*/

import { CARDS, KEEPS, ALLIES, TYPES, matchup, beatenBy, costOf, num, allyStats } from "./cards.js?v=k1";
import { FOES, SHRINK } from "./foes.js?v=k1";

export const HAND = 9;
export const FRONT = 3;

export class Fight {
  // run: { hp, max, deck, keeps, coins, level }. how: "seen" | "ambush".
  constructor(party, run, rng, how = "seen") {
    this.run = run;
    this.rng = rng;
    this.log = [];
    this.turn = 0;
    this.over = null; // "won" | "lost"
    this.ids = 0;
    this.me = { block: 0, thorns: 0, power: 0, burn: 0, chill: 0, shock: 0, energy: 3, nextEnergy: 0, encore: 0, played: 0, total: 0 };
    this.allies = [];
    this.works = []; // artifacts on the table
    this.foes = [];
    party.forEach((id, i) => this.arrive(id, SHRINK[party.length], i));
    this.target = this.foes[0].uid;
    this.pile = rng.shuffle(run.deck.map((c) => ({ ...c })));
    this.hand = [];
    this.gone = [];
    this.out = [];
    this.how = how;
    const me = this.me;
    if (this.has("thimble")) me.block = 7;
    if (this.has("thistle")) me.thorns = 3;
    if (this.has("ledger")) me.power += Math.floor(run.coins / 60);
    if (this.has("bell")) this.join("cat");
    this.begin();
  }

  has(id) { return this.run.keeps.includes(id); }
  alive() { return this.foes.filter((f) => f.hp > 0); }
  foe(uid) { return this.foes.find((f) => f.uid === uid && f.hp > 0); }
  get aim() { return this.foe(this.target) || this.alive()[0] || null; }

  arrive(id, shrink = 1, i = 0) {
    const def = FOES[id];
    const hp = Math.round(def.hp * shrink * (1 + 0.09 * ((this.run.level || 1) - 1)));
    const foe = { uid: `f${(this.ids += 1)}`, id, def, name: def.name, type: def.type, hp, max: hp, block: 0, power: 0, thorns: 0, burn: 0, chill: 0, shock: 0, stun: 0, step: i % def.turns.length, soft: shrink < 0.8 ? 0.8 : 1 };
    this.foes.push(foe);
    return foe;
  }

  // Everything the screen needs, as it stood when this happened.
  say(type, data = {}) {
    const s = (o) => ({ uid: o.uid, hp: o.hp, max: o.max, block: o.block || 0, burn: o.burn || 0, chill: o.chill || 0, shock: o.shock || 0, power: o.power || 0, thorns: o.thorns || 0, stun: o.stun || 0, type: o.type });
    this.log.push({ type, ...data, now: { hp: this.run.hp, me: { ...this.me }, foes: this.foes.map(s), allies: this.allies.map(s) } });
  }

  /* ---------- turns ---------- */

  begin() {
    this.turn += 1;
    const me = this.me;
    const first = this.turn === 1;
    if (!first && !this.has("cloak")) {
      const keep = Math.max(0, ...this.works.filter((w) => w.id === "window").map((w) => w.n));
      me.block = Math.min(me.block, keep);
    }
    me.energy = 3 + me.nextEnergy + (first && this.has("candle") ? 1 : 0) + (first && this.how === "ambush" ? 1 : 0) + (this.has("pocket") && this.run.deck.length <= 12 ? 1 : 0);
    me.nextEnergy = 0;
    me.played = 0;
    me.encore = 0;
    this.lensUsed = false;
    this.prisms = this.works.filter((w) => w.id === "prism").reduce((n, w) => n + w.n, 0);
    this.say("turn", { n: this.turn });
    for (const w of this.works) {
      if (w.id === "armour") this.shield(w.n);
      if (w.id === "brazier") for (const f of this.alive()) this.afflict(f, "burn", w.n);
    }
    for (const a of this.allies) if (a.def.guard) this.shield(a.def.guard);
    let n = 5 + (first && this.has("wing") ? 2 : 0) + (first && this.how === "ambush" ? 2 : 0);
    if (this.has("hourglass")) n -= 1;
    if (this.has("cloak")) n -= 1;
    this.draw(n);
  }

  draw(n) {
    for (let i = 0; i < n; i += 1) {
      if (this.hand.length >= HAND) return;
      if (!this.pile.length) {
        if (!this.gone.length) return;
        this.pile = this.rng.shuffle(this.gone);
        this.gone = [];
        this.say("shuffle");
      }
      this.hand.push(this.pile.pop());
      this.say("draw");
    }
  }

  discardNew(c) { this.gone.push({ ...c, uid: `n${(this.ids += 1)}` }); }

  costNow(c) {
    if (this.has("bells") && this.me.total % 4 === 3) return 0;
    return Math.max(0, costOf(c) - (this.has("lantern") && CARDS[c.id].kind === "artifact" ? 1 : 0));
  }

  canPlay(c) {
    if (this.over || CARDS[c.id].kind === "junk") return false;
    if (CARDS[c.id].kind === "ally" && this.allies.length >= FRONT) return false;
    return this.costNow(c) <= this.me.energy;
  }

  // Why not, in words, for a card that won't go.
  why(c) {
    if (CARDS[c.id].kind === "junk") return "It can't be played.";
    if (CARDS[c.id].kind === "ally" && this.allies.length >= FRONT) return "There's only room for three allies.";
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
    if (me.played === 1 && this.has("hourglass")) times += 1;
    this.say("play", { card: c });
    for (let k = 0; k < times && !this.over; k += 1) this.resolve(c, d);
    if (d.kind === "artifact" && this.has("lantern")) this.draw(1);
    if (d.kind === "ally" || d.kind === "artifact" || d.once) this.out.push(c);
    else this.gone.push(c);
    for (const w of this.works) {
      if (w.id === "forge" && (d.type === "fire" || d.type === "steel") && w.card !== c) this.shield(w.n);
      if (w.id === "vane" && me.played % 3 === 0 && this.alive().length) this.strike(this.rng.pick(this.alive()), w.n, { type: "storm", flat: true });
    }
    if (this.has("drum") && me.played === 5) for (const f of this.alive()) this.strike(f, 12, { flat: true });
    this.settle();
    return true;
  }

  resolve(c, d) {
    this.lastDealt = 0;
    const first = d.kind === "attack" && d.ops.some((o) => o.do === "hit") && this.prisms > 0;
    if (first) this.prisms -= 1;
    for (const o of d.ops) {
      if (this.over) return;
      const t = this.aim;
      const n = typeof o.n === "function" ? 0 : num(o.n, c);
      switch (o.do) {
        case "hit": {
          const times = typeof o.times === "function" ? o.times(this) : o.times || 1;
          const grown = c.grown || 0;
          for (let k = 0; k < times; k += 1) {
            const list = o.all ? this.alive() : o.random ? (this.alive().length ? [this.rng.pick(this.alive())] : []) : [this.foe(t && t.uid)].filter(Boolean);
            for (const f of list) this.strike(f, (typeof o.n === "function" ? o.n(this, c, f) : n) + grown, { type: d.type, prism: first });
          }
          break;
        }
        case "block": this.shield(n); break;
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
          if (c.id === "whetstone") { this.me.power += n; this.say("power", { n }); }
          if (c.id === "prism") this.prisms += n;
          break;
        case "fx": o.go(this, c, this.foe(t && t.uid)); break;
        default:
      }
    }
  }

  // End your turn: allies go, then everybody else.
  finish() {
    if (this.over) return;
    this.alliesStrike();
    for (const w of this.works) if (w.id === "hedge") { this.me.thorns += w.n; this.say("thorns", { n: w.n }); }
    this.gone.push(...this.hand.splice(0));
    this.say("end");
    this.fade(this.me);
    if (this.me.burn > 0) { this.lose(this.me.burn, "burn"); this.me.burn -= 1; this.say("fade"); }
    this.settle();
    if (this.over) return;
    for (const f of this.alive().slice()) {
      if (this.over) return;
      if (f.hp <= 0) continue;
      f.block = 0;
      if (f.burn > 0) {
        f.hp = Math.max(0, f.hp - f.burn);
        this.say("burned", { uid: f.uid, n: f.burn });
        f.burn -= 1;
        this.settle();
        if (f.hp <= 0) continue;
      }
      if (f.stun) { f.stun = 0; this.say("stunned", { uid: f.uid }); }
      else this.act(f);
      this.fade(f);
      f.step += 1;
      this.settle();
    }
    if (!this.over) this.begin();
  }

  fade(o) {
    if (o.chill > 0) o.chill -= 1;
    if (o.shock > 0) o.shock -= 1;
  }

  /* ---------- what you do ---------- */

  // What a hit would do to somebody, before block. The preview and the
  // rules both ask this.
  measure(f, n, { type = null, flat = false, prism = false, mine = true } = {}) {
    let t = type;
    if (!t && mine && this.has("key")) t = beatenBy(f.type);
    if (prism) t = beatenBy(f.type);
    let v = n + (flat ? 0 : this.me.power);
    if (mine && !flat) v -= this.me.chill + (this.has("crown") ? 2 : 0);
    let x = matchup(t, f.type);
    if (this.has("glass")) x = x === 2 ? 3 : x === 0.5 ? 0 : 1;
    v = Math.max(0, v) * x;
    if (this.has("heart")) v *= 1.5;
    v = Math.floor(v);
    if (v > 0) v += f.shock;
    return { v, x };
  }

  strike(f, n, how) {
    if (this.over || !f || f.hp <= 0) return;
    const { v, x } = this.measure(f, n, how);
    const through = Math.max(0, v - f.block);
    f.block = Math.max(0, f.block - v);
    const lost = Math.min(f.hp, through);
    f.hp -= lost;
    this.lastDealt = (this.lastDealt || 0) + lost;
    this.say("hit", { uid: f.uid, n: v, lost, x, kind: how.type || null, by: how.by });
    if (x > 1 && this.has("lens") && !this.lensUsed && how.mine !== false) { this.lensUsed = true; this.draw(1); }
    if (f.thorns && !how.flat && v > 0) {
      if (how.by) { const a = this.allies.find((o) => o.uid === how.by); if (a) this.hurtAlly(a, f.thorns); }
      else this.lose(f.thorns, "thorns");
    }
    if (f.hp <= 0) this.say("fall", { uid: f.uid });
    this.check();
  }

  // What the card in your hand would do to the enemy you're looking at.
  forecast(c, f) {
    const d = CARDS[c.id];
    const o = d.ops.find((q) => q.do === "hit");
    if (!o || !f) return null;
    const n = (typeof o.n === "function" ? o.n(this, c, f) : num(o.n, c)) + (c.grown || 0);
    // Counted as though it had already been played.
    this.me.played += 1;
    const times = typeof o.times === "function" ? o.times(this) : o.times || 1;
    this.me.played -= 1;
    const { v, x } = this.measure(f, n, { type: d.type, prism: this.prisms > 0 });
    return { v, x, times, total: v * times, all: !!o.all, random: !!o.random };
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
    this.say("heal", { n: v });
  }

  join(id, up = false) {
    if (this.allies.length >= FRONT) return;
    const def = allyStats(id, up);
    const hp = def.hp + (this.has("treats") ? 5 : 0);
    const a = { uid: `a${(this.ids += 1)}`, id, def, hp, max: hp, type: def.type };
    this.allies.push(a);
    this.say("join", { uid: a.uid, id });
  }

  alliesStrike() {
    const extra = this.works.filter((w) => w.id === "banner").reduce((n, w) => n + w.n, 0);
    for (let k = 0; k < (this.has("crown") ? 2 : 1); k += 1) {
      for (const a of this.allies.slice()) {
        if (this.over) return;
        if (!this.allies.includes(a)) continue;
        this.say("lunge", { uid: a.uid });
        for (const f of a.def.all ? this.alive() : [this.aim]) {
          if (!f) continue;
          this.strike(f, a.def.atk + extra, { type: a.type, flat: true, mine: false, by: a.uid });
          if (f.hp > 0) for (const w of ["burn", "chill"]) if (a.def[w]) this.afflict(f, w, a.def[w]);
        }
      }
    }
  }

  /* ---------- what they do ---------- */

  plan(f) { return f.def.turns[f.step % f.def.turns.length]; }

  force(f, n) {
    const v = Math.round((n + f.power) * f.soft * (0.88 + 0.06 * ((this.run.level || 1) - 1)));
    return Math.max(0, v - f.chill) + (this.me.shock || 0);
  }

  act(f) {
    const p = this.plan(f);
    this.say("act", { uid: f.uid, plan: p });
    if (p.type && p.type !== f.type) { f.type = p.type; this.say("turncoat", { uid: f.uid, to: p.type }); }
    if (p.hit) {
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
    }
    if (f.hp <= 0 || this.over) return;
    if (p.block) { f.block += Math.round(p.block * f.soft); this.say("foeblock", { uid: f.uid, n: p.block }); }
    if (p.ward) for (const o of this.alive()) { o.block += p.ward; this.say("foeblock", { uid: o.uid, n: p.ward }); }
    if (p.power) { f.power += p.power; this.say("foepower", { uid: f.uid, n: p.power }); }
    if (p.thorns) { f.thorns += p.thorns; this.say("foethorns", { uid: f.uid, n: p.thorns }); }
    if (p.heal) { const v = Math.min(p.heal, f.max - f.hp); f.hp += v; this.say("foeheal", { uid: f.uid, n: v }); }
    for (const w of ["burn", "chill", "shock"]) if (p[w]) { this.me[w] += p[w]; this.say("curse", { what: w, n: p[w] }); }
    if (p.junk) { for (let i = 0; i < p.junk; i += 1) this.gone.push({ id: "bruise", uid: `j${(this.ids += 1)}` }); this.say("junk", { n: p.junk }); }
    if (p.call && this.alive().length < 3) { const n = this.arrive(p.call, 0.55); n.block = 0; n.step = 0; n.late = true; this.say("call", { uid: n.uid, id: p.call }); }
    else if (p.call) { f.power += 1; this.say("foepower", { uid: f.uid, n: 1 }); }
  }

  // An ally takes a hit. What it can't hold comes back as the spill.
  hurtAlly(a, n, f) {
    const lost = Math.min(a.hp, n);
    a.hp -= lost;
    this.say("allyhit", { uid: a.uid, n: lost, from: f && f.uid });
    if (f && a.def.thorns && f.hp > 0) this.prick(f, a.def.thorns);
    if (a.hp <= 0) { this.allies = this.allies.filter((o) => o !== a); this.say("allyfall", { uid: a.uid }); }
    return n - lost;
  }

  prick(f, n) {
    f.hp = Math.max(0, f.hp - n);
    this.say("prick", { uid: f.uid, n });
    if (f.hp <= 0) this.say("fall", { uid: f.uid });
    this.check();
  }

  take(n, f) {
    const me = this.me;
    const through = Math.max(0, n - me.block);
    me.block = Math.max(0, me.block - n);
    this.run.hp = Math.max(0, this.run.hp - through);
    this.say("ouch", { n: through, all: n, from: f && f.uid });
    if (f && me.thorns && f.hp > 0) this.prick(f, me.thorns);
    if (through > 0 && this.has("rosethorn")) for (const o of this.alive()) this.strike(o, 6, { flat: true });
    this.fallen();
  }

  lose(n, how) {
    this.run.hp = Math.max(0, this.run.hp - n);
    this.say("ouch", { n, all: n, how });
    this.fallen();
  }

  fallen() {
    if (this.run.hp > 0 || this.over) return;
    if (this.has("wick")) {
      this.run.keeps = this.run.keeps.filter((k) => k !== "wick");
      this.run.hp = Math.ceil(this.run.max / 2);
      this.say("again");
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
    this.check();
    if (this.over === "won" && !this.told) { this.told = true; this.say("won"); }
  }

  /* ---------- in words ---------- */

  // The plan over somebody's head: what kind, how much, and a sentence.
  planOf(f) {
    if (f.stun) return { icon: "stun", short: "skips", text: `${f.name} skips this turn.` };
    const p = this.plan(f);
    const bits = [];
    let icon = "odd";
    let short = "";
    if (p.hit) {
      const v = this.force(f, p.hit);
      icon = "attack";
      short = `${v}${p.times ? ` x${p.times}` : ""}`;
      bits.push(`hits ${p.all ? "you and all your allies" : p.over ? "you, straight past your allies," : this.allies.length ? "whoever's in front" : "you"} for ${v}${p.times ? `, ${p.times} times` : ""}`);
    }
    if (p.block) { bits.push(`gets ${Math.round(p.block * f.soft)} block`); if (!p.hit) { icon = "block"; short = `${Math.round(p.block * f.soft)}`; } }
    if (p.ward) { bits.push(`gives everyone ${p.ward} block`); if (!p.hit) { icon = "block"; short = `${p.ward} all`; } }
    if (p.power) { bits.push(`gets ${p.power} stronger for good`); if (!p.hit && !p.block && !p.ward) { icon = "power"; short = `+${p.power}`; } }
    if (p.thorns) { bits.push(`grows ${p.thorns} thorns`); if (!short) { icon = "thorns"; short = `${p.thorns}`; } }
    if (p.heal) { bits.push(`heals ${p.heal}`); if (icon === "thorns" || !short) { icon = "heal"; short = `+${p.heal}`; } }
    for (const w of ["burn", "chill", "shock"]) if (p[w]) { bits.push(`gives you ${w} ${p[w]}`); if (!p.hit) { icon = w; short = `${p[w]}`; } }
    if (p.junk) { bits.push(`puts ${p.junk} ${p.junk === 1 ? "bruise" : "bruises"} in your deck`); if (!p.hit) { icon = "junk"; short = `${p.junk}`; } }
    if (p.call) { bits.push("calls for help"); icon = "call"; short = "help"; }
    if (p.type && p.type !== f.type) bits.push(`turns into a ${TYPES[p.type].name} type`);
    const last = bits.pop();
    return { icon, short, name: p.name, text: `${f.name} ${bits.length ? `${bits.join(", ")} and ` : ""}${last}.` };
  }
}

export { ALLIES, KEEPS };
