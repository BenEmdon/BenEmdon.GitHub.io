/*
  The fights on their own, in order, with no map between them. A whole
  run: ?seed=word&mode=story&bag=candle&who=him to choose, ?at=3 to start
  at a stop, ?fight=ogre,crow or ?roof=1 for one fight.
*/
import * as Fights from "./fights.js?v=k3";
import { beginRun, party, FIGHTS, TORCH_AT, MODES, LAST, needs } from "./run.js?v=k3";
import * as L from "./loot.js?v=k3";
import { AREAS, FOES } from "./foes.js?v=k3";
import { Sound } from "./sound.js?v=k3";
import { Sfx } from "./sfx.js?v=k3";

const q = new URLSearchParams(location.search);
const root = document.getElementById("game");
let sound = null;
try { sound = new Sfx(new Sound()); } catch { sound = null; }
const wake = () => { try { sound.mute(false); sound.wake(); } catch { /* quiet */ } };
addEventListener("pointerup", wake);
addEventListener("keydown", wake, { once: true });

async function note(title, text, go) {
  const s = document.createElement("div");
  s.className = "lf-sheet lf-note";
  s.innerHTML = `<div class="lf-sheet__in"><h2>${title}</h2><p>${text}</p><div class="lf-foot"><button type="button" class="lf-btn lf-btn--go">${go}</button></div></div>`;
  root.append(s);
  s.querySelector("button").focus();
  await new Promise((r) => { s.querySelector("button").onclick = r; });
  s.remove();
}

async function main() {
  await Fights.mount(root, { sound });
  const seed = q.get("seed") || Math.random().toString(36).slice(2, 8);
  const mode = q.get("mode") || "normal";
  const bag = q.get("bag") || await Fights.pickBag(seed);
  const run = beginRun({ seed, mode, bag, who: q.get("who") || "her" });
  window.run = run;
  const at = Number(q.get("at") || 1);
  if (q.has("weak")) for (const id of q.get("fight").split(",")) for (const d of [FOES[id], ...(FOES[id].stages || [])]) d.hp = Number(q.get("weak")) || 1; // to see how they go down
  if (q.get("fight")) { run.step = at; run.torch = at > 1; await Fights.start({ run, foes: q.get("fight").split(","), how: q.get("how") || "seen", name: "one", area: q.get("area"), sky: q.get("hour") || q.get("weather") || q.get("look") ? { look: q.get("look") || undefined, under: q.has("under"), dark: q.has("dark"), hour: q.get("hour") || "day", weather: q.get("weather") || "", under: false } : null }); location.reload(); return; }
  if (q.get("roof")) { run.step = 5; run.torch = true; run.lamps = ["desert", "field"]; const r = await Fights.roof({ run }); await note(r.ending === "home" ? "He's home" : r.result === "won" ? "He's gone" : "He carries you down", "", "Again"); location.reload(); return; }
  if (at === 1) await Fights.offer(run, { name: "home", title: "Something for the road" });
  for (let stop = at; stop <= LAST; stop += 1) {
    run.step = stop;
    const s = run.road.steps[stop];
    await note(AREAS[s.area].name, `${run.hp} of ${run.max} HP, ${run.coins} coins, ${run.deck.length} cards.`, "Off you go");
    const r = L.stream(run, `rooms${stop}`);
    for (let i = 0; i < FIGHTS[stop]; i += 1) {
      const z = r();
      const gift = i === 0 && needs(run, stop).length ? "cards" : ["cards", "cards", "cards", "anvil", "heart", "keep", "purge", "coins"][r.int(8)];
      const { result } = await Fights.start({ run, foes: party(r, run.road, stop), how: z < 0.3 ? "behind" : z < 0.3 + MODES[mode].ambush ? "ambush" : "seen", gift, name: `${stop}.${i}` });
      if (result === "lost") { await note("That's as far as you got", `Seed: ${seed}. Try it again with another bag.`, "Again"); location.reload(); return; }
      if (i === 0 && stop <= 3) await Fights.shop(run);
    }
    if (stop === TORCH_AT) { run.torch = true; await note("A lantern", "Shadows are easier to hit when you can see them. Raise it in a fight, every third turn.", "Take it"); }
    if (run.hp < run.max * 0.7) L.heal(run, MODES[mode].rest); else await Fights.post(run);
    const { result } = await Fights.start({ run, foes: [s.boss], boss: true, name: `boss${stop}` });
    if (result === "lost") { await note("That's as far as you got", `Seed: ${seed}. Try it again with another bag.`, "Again"); location.reload(); return; }
  }
  run.hp = run.max;
  const r = await Fights.roof({ run });
  await note(r.ending === "home" ? "He's home" : r.result === "won" ? "He's gone, and you don't feel good about it" : "He carries you down", `Seed: ${seed}`, "Again");
  location.reload();
}
main();
