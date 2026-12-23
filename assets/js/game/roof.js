/*
  The Long Road to Dawnspire: the last five turns.

  The Pond Man isn't fighting. He's a hill, he's come home, and he's
  trying to lie down round the tower you're standing on. He takes his turn
  like anybody else and it hurts because he's enormous. The last shadows
  run up the tower one a turn, and those you can hit.

  He only gets hit if you point at him. Cards that hit everybody, thorns
  and summons leave him alone, so nobody spoils the quiet ending by
  accident. Do hurt him, and what he does next is half as bad again.

  Each town you lit turns up on a turn of its own and does one of two
  things: throws everything it's got at whoever you're pointing at, or
  holds the roof. Each lamp also makes him bigger.
*/

import { Fight } from "./fight.js?v=k3";
import { POWER } from "./foes.js?v=k3";

export const TURNS = 5;
// What he does up here. In the wood he's a fight like any other (foes.js).
export const HILL = {
  name: "The Pond Man", type: null, weak: ["growth"], tough: [], boss: true, hp: 140, gentle: true, id: "pondman",
  turns: [{ hit: 8, all: true, name: "has a look at you" }, { hit: 11, all: true, name: "leans in" }, { hit: 4, times: 4, all: true, name: "shakes off the rain" }, { hit: 19, all: true, name: "turns round" }, { hit: 24, all: true, name: "lies down" }],
};
export const LAMP = { hp: 25, hit: 0.09, throw: 45, block: 20 };
export const FLINCH = 0.5;

export class Roof extends Fight {
  constructor(run, rng, towns = []) {
    super(["pondman", "shade"], run, rng, "seen");
    this.towns = towns.slice();
    const him = this.him;
    him.def = HILL;
    him.type = null;
    him.max = Math.round((HILL.hp + LAMP.hp * towns.length) * this.mode.hp);
    him.hp = him.max;
    this.was = him.hp;
    this.target = this.alive()[0].uid;
  }

  // The great lamp's burning, so anything can hit a shadow up here.
  isLit() { return true; }
  get him() { return this.foes[0]; }
  alive() { return this.foes.filter((f, i) => i > 0 && f.hp > 0); }
  get aim() { return this.foe(this.target) || this.alive()[0] || null; }
  get kind() { return this.him.hp === this.him.max; } // never touched him

  // Whoever's turn it is to come through the door. true: throw. false: hold.
  town(attack) {
    const who = this.towns.shift();
    if (!who) return;
    this.say("town", { id: who, attack });
    if (attack && this.aim) this.strike(this.aim, LAMP.throw, { flat: true, mine: false, type: null });
    else this.shield(LAMP.block);
  }

  forceOf(p) {
    const lamps = (this.him.max / this.mode.hp - HILL.hp) / LAMP.hp;
    return Math.round(p.hit * POWER.hit[1] * this.mode.hit * (1 + LAMP.hit * lamps) * (this.stung ? 1 + FLINCH : 1));
  }

  check() {
    if (this.over || !this.foes || !this.foes[0]) return;
    if (this.him.hp <= 0) { this.over = "won"; this.how2 = "driven"; } else if (this.turn > TURNS) { this.over = "won"; this.how2 = this.kind ? "home" : "driven"; }
  }

  finish() {
    if (this.over) return;
    this.extra = this.again; // a turn taken straight after this one is still the same one to him
    super.finish();
  }

  // He goes last, once the shadows have had their go.
  begin() {
    if (this.towns && this.extra) { this.extra = false; this.turn -= 1; } else if (this.towns) {
      const him = this.him;
      if (him.burn > 0) { him.hp = Math.max(0, him.hp - him.burn); him.burn -= 1; this.say("burned", { uid: him.uid, n: him.burn + 1 }); this.settle(); if (this.over) return; }
      this.stung = him.hp < this.was;
      this.was = him.hp;
      const p = HILL.turns[Math.min(TURNS, this.turn) - 1];
      this.say("act", { uid: him.uid, plan: p });
      const v = this.forceOf(p);
      for (let k = 0; k < (p.times || 1) && !this.over; k += 1) { for (const a of this.allies.slice()) this.hurtAlly(a, v); this.take(v, null); }
      if (this.over) return;
      if (this.turn >= TURNS) { this.turn += 1; this.settle(); return; }
      if (this.alive().length < 3) { const s = this.arrive("shade", 1, 0); s.step = this.turn % 2; this.say("call", { uid: s.uid, id: "shade" }); }
    }
    super.begin();
  }
}
