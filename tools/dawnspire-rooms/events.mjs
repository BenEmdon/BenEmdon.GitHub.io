// Every event, on a lot of roads: that its choices make sense, that there's
// always something you can do with nothing in your pockets, and that the
// words fit. node tools/dawnspire-rooms/events.mjs [roads]
import * as E from "../../assets/js/game/events.js?v=k3";
import * as FX from "../../assets/js/game/effects.js?v=k3";
import * as Run from "../../assets/js/game/run.js?v=k3";
import { CARDS } from "../../assets/js/game/cards.js?v=k3";
import { FOES } from "../../assets/js/game/foes.js?v=k3";
import { stream } from "../../assets/js/game/road.js?v=k3";

const say = [];
const bad = (id, what) => { const t = `${id}: ${what}`; if (!say.includes(t)) say.push(t); };
const all = { ...E.EVENTS, bakes: E.BAKES, charms: E.CHARMS };
const KNOWN = ["bless", "coins", "hp", "max", "card", "give", "cut", "better", "copy", "swap", "curse", "lift", "keep", "lose", "bounty", "steer", "steerkeep", "next", "fight", "wheel"];
const flat = (does) => does.flatMap((e) => [e, ...(e.pays || []), ...(e.wheel || []).flatMap(([, ...w]) => w)]);
let n = 0;
for (let i = 0; i < (Number(process.argv[2]) || 40); i += 1) {
  const run = Run.beginRun({ seed: `ev${i}`, mode: "normal", who: "her", bag: "tin" });
  run.step = 1 + (i % 4);
  for (const [id, ev] of Object.entries(all)) {
    const list = ev.choices(stream(run.seed, `event/${id}`), run);
    n += 1;
    if (list.length < 2 || list.length > 3) bad(id, `${list.length} choices`);
    if (!ev.odd && !ev.hail) bad(id, "nothing to call out");
    if (ev.hail && ev.hail.length > 60) bad(id, `calls out ${ev.hail.length} letters`);
    if (ev.words.join(" ").length > 130) bad(id, `${ev.words.join(" ").length} letters`);
    for (const c of list) {
      if (c.say.length > 34) bad(id, `"${c.say}" is long`);
      const w = FX.says(c.does, run);
      if (/undefined|NaN|null/.test(w)) bad(id, w);
      if (w.length > 105 && !c.hide) bad(id, `"${w}" is long (${w.length})`);
      if (c.after && c.after.length > 100) bad(id, `"${c.after}" is long`);
      if (!c.does.length && c.after) bad(id, "says something for nothing");
      for (const e of flat(c.does)) {
        const k = Object.keys(e).filter((q) => q !== "rare" && q !== "n" && q !== "pays" && q !== "hard");
        if (k.length !== 1 || !KNOWN.includes(k[0])) bad(id, `what's ${JSON.stringify(e)}`);
        if (e.fight) for (const f of e.fight) if (!FOES[f]) bad(id, `who's ${f}`);
        if (e.bounty && !FOES[e.bounty]) bad(id, `who's ${e.bounty}`);
        if (typeof e.curse === "string" && !CARDS[e.curse]) bad(id, `no curse ${e.curse}`);
        if (e.card && !FX.openFor(run, e.card, e.rare || 1).length) bad(id, `no card of ${e.card} ${e.rare || ""}`);
        if (e.give && !CARDS[e.give] && !FX.openFor(run, e.give).length) bad(id, `no ${e.give} to give`);
      }
      const gives = c.does.some((e) => e.keep) && !c.does.some((e) => e.curse || e.lose || e.coins < 0 || e.fight);
      if (gives) bad(id, "gives a passive item for nothing");
    }
  }
}
console.log(`${Object.keys(all).length} events, ${n} times over`);
console.log(say.length ? say.join("\n") : "nothing wrong");
