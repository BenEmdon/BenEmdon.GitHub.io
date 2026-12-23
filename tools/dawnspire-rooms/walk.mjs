/*
  Walks whole journeys with nobody watching: the real game with a
  pretend page under it. Every fight's won and every screen's skipped,
  so what's left is the walking: can you always get there, open it,
  light it and leave?

    node tools/dawnspire-rooms/walk.mjs 40        forty seeds
    node tools/dawnspire-rooms/walk.mjs w12       one, room by room
*/

const noop = () => {};
const fake = () => new Proxy(function f() {}, {
  get: (o, k) => {
    if (k in o && !["name", "length"].includes(k)) return o[k];
    if (k === Symbol.toPrimitive) return () => 0;
    if (k === Symbol.iterator) return function* none() { /* nobody */ };
    if (k === "querySelectorAll" || k === "children") return k === "children" ? [] : () => [];
    if (["clientWidth", "offsetWidth", "width"].includes(k)) return 320;
    if (["clientHeight", "offsetHeight", "height"].includes(k)) return 240;
    if (k === "then") return undefined;
    o[k] = fake();
    return o[k];
  },
  set: (o, k, v) => { o[k] = v; return true; },
  apply: () => fake(),
});
const shelf = new Map();
Object.assign(globalThis, {
  document: fake(), localStorage: { getItem: (k) => shelf.get(k) ?? null, setItem: (k, v) => shelf.set(k, v), removeItem: (k) => shelf.delete(k) },
  window: Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener: noop }), location: { search: "", origin: "", pathname: "/" }, addEventListener: noop }),
});
const at = "../../assets/js/game/";
const { Game } = await import(`${at}play.js?v=k3`);
const C = await import(`${at}castle.js?v=k3`);
const FX = await import(`${at}effects.js?v=k3`);
const { stream } = await import(`${at}road.js?v=k3`);

export async function walk(seed, { most = 400000, log = null } = {}) {
  shelf.clear();
  const quiet = new Proxy({}, { get: () => noop });
  const g = new Game(fake(), { band: quiet, sfx: quiet });
  Object.assign(g.view, { ready: noop, warm: noop, draw: noop, w: 200, h: 200 });
  const out = { seed, rooms: [], stuck: [], ticks: 0, fights: 0, swims: 0, bites: 0, talked: 0, events: 0, shops: 0 };
  const { ui } = g;
  Object.assign(ui, { place: noop, signs: noop, refresh: noop, title: noop, toast: noop, quietly: noop });
  ui.letter = (l, done) => { out.talked += 1; if (done) done(); };
  ui.over = () => { out.over = true; };
  const talk = ui.talk.bind(ui);
  ui.talk = (l, o) => { out.talked += l.length; talk(l, o); };
  g.eventWith = async (run, e, { name }) => {
    const i = e.choices.findIndex((c) => FX.can(run, c.does) && c.does.length);
    out.events += 1;
    if (i >= 0) for (const w of FX.inOrder(e.choices[i].does)) FX.quietly(run, w, stream(run.seed, `walk/${name}`));
    return i < 0 ? e.choices.length - 1 : i;
  };
  g.shopWith = async () => { out.shops += 1; };
  g.fightWith = async () => { out.fights += 1; return { result: "won" }; };
  g.away = async (fn) => (/eventWith|shopWith/.test(String(fn)) ? fn() : null);
  g.roofWith = async () => { out.roof = true; return { result: "won", ending: seed.length % 2 ? "home" : "driven" }; };
  const { swept, bitten } = g;
  g.swept = function s() { if (!this.busy) out.swims += 1; return swept.call(g); };
  g.bitten = function s(f) { out.bites += 1; return bitten.call(g, f); };
  g.begin({ who: "her", neck: "#d9594c", mode: "normal", seed });
  g.run.w.flags.bag = "candle";

  const upd = async (n) => { for (let i = 0; i < n; i += 1) { g.update(); ui.step(); out.ticks += 1; for (let k = 0; k < 6; k += 1) await null; } if (out.ticks > most) throw new Error(`too long: ${g.stop.name}/${g.room.at} at ${g.hero.x},${g.hero.y} doing ${out.doing}`); };
  const until = async (f, max) => { for (let i = 0; i < max; i += 1) { if (f()) return true; await upd(1); } return f(); };
  const idle = () => !g.busy && !g.cut && g.mode === "walk" && g.fade === 0;
  const h = g.hero;
  const beside = (t) => Math.max(t.x - h.x, 0, h.x - (t.x + (t.w || 1) - 1)) + Math.max(t.y - h.y, 0, h.y - (t.y + (t.h || 1) - 1)) === 1;
  const way = (t, near) => { if (near && beside(t)) return true; for (let j = 0; j < (t.h || 1); j += 1) for (let i = 0; i < (t.w || 1); i += 1) if (C.route(g.place, [h.x, h.y], [t.x + i, t.y + j], { near, foes: false })) return true; return false; };
  const low = () => !g.place.tide || (g.place.tide.state === "low" && g.place.tide.clock < 90);
  const go = async (t, near = false, max = 1400) => {
    out.doing = `${t.name || t.who || t.lead || "tile"} ${t.x},${t.y}`;
    await until(idle, 2500);
    const p = g.place;
    if (!way(t, near)) return false;
    await until(() => low() && idle(), 1800);
    let left = max;
    while (left > 0 && g.place === p && g.mode === "walk") {
      if (h.go === 0 && idle()) {
        if (near ? beside(t) : h.x === t.x && h.y === t.y) { g.halt(); return true; }
        if (!g.goal) { g.goTo(t.x, t.y + (near ? (t.h || 1) - 1 : 0)); if (!g.goal) { left -= 40; await upd(40); continue; } }
      }
      await upd(3);
      left -= 3;
    }
    return g.place !== p || g.mode !== "walk";
  };
  // Over the water: tap a boat, ride it, tap where you're going.
  const ferry = async (t, near) => {
    const p = g.place;
    if (way(t, near)) return true;
    const been = new Map();
    for (let n = 0; n < 20 && g.place === p; n += 1) {
      await until(() => idle() && h.go === 0, 600);
      if (way(t, near) && !C.boatAt(p, h.x, h.y)) return true;
      if (!C.boatAt(p, h.x, h.y)) {
        for (const k of n ? [] : C.reachable(p, [h.x, h.y]).keys()) been.set(`${k % p.w},${Math.floor(k / p.w)}`, 1);
        const b = p.boats[n % p.boats.length];
        g.goTo(b.x, b.y);
        await until(() => C.boatAt(p, h.x, h.y) || !g.goal, 1200);
        if (!C.boatAt(p, h.x, h.y)) { g.halt(); continue; }
      }
      // Aboard. Get off somewhere new, nearest to where you want to be.
      const far = (x, y) => Math.abs(x - t.x) + Math.abs(y - t.y) + 40 * (been.get(`${x},${y}`) || 0);
      let best = null;
      const seen = new Set();
      const lap = Math.max(...p.boats.map((b) => b.go.length * (b.pace || 30))) > 640 ? 900 : 330;
      for (let k = 0; k < lap * 2 && C.boatAt(p, h.x, h.y); k += 1) {
        await upd(1);
        if (h.go !== 0) continue;
        if (way(t, near)) { g.goTo(t.x, t.y); await until(() => !g.goal, 500); break; }
        const on = C.boatAt(p, h.x, h.y);
        for (let i = 0; i < on.w; i += 1) for (const [dx, dy] of Object.values(C.FACE)) { const [x, y] = [on.x + i + dx, on.y + dy]; if (C.solid(p, x, y) || C.boatAt(p, x, y)) continue; seen.add(`${x},${y}`); if (!best || far(x, y) < best[0]) best = [far(x, y), x, y]; }
        if (k > lap && best) { g.goTo(best[1], best[2]); if (g.goal) await until(() => !g.goal && h.go === 0, 700); break; }
      }
      if (!C.boatAt(p, h.x, h.y)) for (const k of C.reachable(p, [h.x, h.y]).keys()) { const q = `${k % p.w},${Math.floor(k / p.w)}`; been.set(q, (been.get(q) || 0) + 1); }
    }
    return way(t, near);
  };
  const reach = async (t, near) => { if (g.place.boats.length && !way(t, near)) await ferry(t, near); return go(t, near); };

  try {
    for (let n = 0; n < 40; n += 1) {
      const s = g.stop;
      const t0 = out.ticks;
      const { room } = g;
      const left = () => g.stop !== s || out.over;
      const what = `${s.name}${s.way && s.map !== undefined ? ` (${s.way}${s.map}${s.flip ? " flipped" : ""})` : ""}`;
      if (!await until(idle, 3000)) { out.stuck.push(`busy for ever: ${what}`); break; }
      if (s.type === "home") {
        const who = (id) => g.place.people.find((q) => q.who === id);
        if (g.room.at === "house") { await go(Object.values(g.place.links)[0]); await until(() => g.room.at === "main" && idle(), 600); }
        if (!g.w.flags.roll) await go(who("baker"), true);
        const d = g.place.things.find((q) => q.name === "plate");
        if (!g.w.flags.bird) { await go({ x: d.x, y: d.y + 1 }); await until(() => g.w.flags.bird, 1200); }
        await go(who("pip"), true);
        await until(() => g.w.flags.map, 600);
        await until(() => !g.place.exits[0].shut, 4000);
      }
      const did = new Set();
      const been = new Map();
      for (let round = 0; round < 24 && !left(); round += 1) {
        const p = g.place;
        const f = g.room.at;
        for (const t of p.things.filter((q) => q.name === "torch" && !q.off)) { for (let k = 0; k < 6 && !g.run.torch; k += 1) await go(t); await until(() => idle() && g.run.torch, 3000); if (!g.run.torch) out.stuck.push(`torch: ${what}`); }
        if (g.run.torch) for (const t of p.things.filter((q) => q.name === "torch-stand" && !q.lit)) if (await go(t, true)) { g.use(t); await upd(40); }
        if (p.sun && p.sun.beam && !p.opened) { for (let k = 0; k < 4 && !p.opened; k += 1) for (const m of p.things.filter((q) => q.name === "mirror")) if (!p.opened && await go(m, true)) { g.turn(m); await upd(30); } if (!p.opened) out.stuck.push(`sun: ${what}`); }
        for (const t of p.things.filter((q) => q.name === "chest" && !q.open)) if (g.place === p && await reach(t, true) && !t.open) await g.openChest(t).constructor;
        for (const t of p.things.filter((q) => q.name === "odd" && !q.done)) { if (!await reach(t, true)) out.stuck.push(`${t.id} can't be got to: ${what}`); await until(idle, 600); if (!t.done && idle()) { g.use(t); await until(idle, 600); } }
        await until(idle, 300);
        if (s.type === "town" && !did.has("town")) {
          did.add("town");
          for (const q of [...p.people, p.things.find((o) => o.name === "bonfire")]) { if (!await go(q, true)) out.stuck.push(`${q.who || q.name} can't be got to: ${what}`); await until(idle, 600); }
          g.run.coins += 40; // enough for the wood, if there wasn't
          const f = p.things.find((o) => o.name === "bonfire");
          for (let k = 0; k < 2; k += 1) { g.use(f); await until(idle, 600); await upd(60); }
          if (!f.lit || g.uses(f)) out.stuck.push(`the fire: ${what}`);
          for (const q of p.people) if (q.role !== "shop" && !q.done && !g.isFor(q)) out.stuck.push(`${q.who} has nothing for you: ${what}`);
        }
        if (s.type === "quiet" && !did.has("sit")) { did.add("sit"); const q = p.things.find((o) => o.sit); if (q && !q.flat) { if (await go(q, true)) { g.sit(q); await until(idle, 600); } else out.stuck.push(`sit: ${what}`); } }
        if (s.type === "lair") { const b = p.foes[0]; if (b && !b.gone) { await go(b, true); if (!b.gone && idle()) g.strike(b); if (!await until(() => (b.gone && idle()) || out.over, 8000)) out.stuck.push(`boss: ${what}`); } }
        // Side trips first, then out, then whichever ladder's been used least.
        const L = Object.entries(p.links).filter(([, l]) => l.to && !l.shut && way(l)).sort((a, b) => (been.get(f + a[0]) || 0) - (been.get(f + b[0]) || 0));
        const side = L.find(([k, l]) => ["well", "side"].includes(l.to) && !been.has(f + k));
        const out2 = async () => { const E = p.exits; for (let k = 0; k < E.length; k += 1) { const e = E[(n + k) % E.length]; if (!e.shut && await reach(e)) { if (await until(left, 1200)) return true; } } return false; };
        if (!side && f === "main" && (been.size || !L.length || s.type !== "danger") && await out2()) break;
        // Shut out by the water: pull whichever lever you haven't lately.
        const V = p.things.filter((q) => q.name === "lever" && way(q, true)).sort((a, b) => (been.get(`v${a.x},${a.y}`) || 0) - (been.get(`v${b.x},${b.y}`) || 0) || a.y - b.y)[0];
        if (p.wet && p.exits.some((e) => way(e))) { await until(idle, 3000); continue; }
        if (p.wet && V) { been.set(`v${V.x},${V.y}`, (been.get(`v${V.x},${V.y}`) || 0) + 1); const was = p.lever; if (await go(V, true)) { await until(idle, 3000); if (p.lever === was && beside(V)) g.use(V); await upd(20); } continue; }
        const pick = side || L[0];
        if (!pick) { await upd(150); continue; }
        been.set(f + pick[0], (been.get(f + pick[0]) || 0) + 1);
        await go(pick[1]);
        await until(() => g.room.at !== f && idle(), 300);
        // Somebody got in the way. Have another go.
        if (side && g.room.at === f && been.get(f + pick[0]) < 4) { const k = f + pick[0]; const n2 = been.get(k); been.delete(k); if ((out.tries = (out.tries || 0) + 1) > 60 || n2 > 3) been.set(k, 9); continue; }
        if (g.room.at !== f) been.set(g.room.at + pick[0], (been.get(g.room.at + pick[0]) || 0) + 1);
      }
      const shut = Object.values(room.floors).flatMap((q) => q.things).filter((t) => t.name === "chest" && !t.open).length;
      if (shut) out.left = (out.left || []).concat(`${s.way || s.type}${s.map ?? ""}`);
      (out.all = out.all || []).push(`${s.way || s.type}${s.map ?? ""}`);
      out.rooms.push(`${String(out.ticks - t0).padStart(6)}  ${s.type.padEnd(7)}${what}${shut ? `, chest left in ${Object.entries(room.floors).filter(([, q]) => q.things.some((t) => t.name === "chest" && !t.open)).map(([k]) => k).join(" and ")}` : ""}`);
      if (!left()) { out.stuck.push(`no way out: ${what} ${s.id} on ${g.room.at}`); break; }
      if (out.over) { out.done = true; break; }
      if (log) log(out.rooms[out.rooms.length - 1]);
    }
  } catch (e) { out.err = e; }
  return out;
}

const arg = process.argv[2] || "10";
if (/^\d+$/.test(arg)) {
  const from = Number(process.argv[3] || 0);
  const all = { done: 0, ticks: 0, fights: 0, swims: 0, events: 0, shops: 0 };
  const why = new Map();
  const missed = new Map();
  const of = new Map();
  for (let i = from; i < from + Number(arg); i += 1) {
    const o = await walk(`w${i}`);
    if (o.done) all.done += 1;
    for (const k of ["ticks", "fights", "swims", "events", "shops"]) all[k] += o[k];
    for (const w of o.all || []) of.set(w, (of.get(w) || 0) + 1);
    for (const w of o.left || []) missed.set(w, (missed.get(w) || 0) + 1);
    for (const w of [...o.stuck, ...(o.err ? [String(o.err.message).split("\n")[0]] : [])]) { if (!why.has(w)) why.set(w, []); why.get(w).push(o.seed); }
  }
  console.log(`${all.done} of ${arg} got to the end. ${Math.round(all.ticks / arg / 3600 * 10) / 10} minutes of walking each, ${Math.round(all.fights / arg * 10) / 10} fights, ${Math.round(all.events / arg * 10) / 10} events, ${Math.round(all.shops / arg * 10) / 10} shops, ${Math.round(all.swims / arg * 10) / 10} swims.`);
  console.log(`Chests not got: ${[...missed].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([w, n]) => `${w} ${n}/${of.get(w)}`).join(", ")}`);
  for (const [w, s] of why) console.log(`  ${w}  [${s.slice(0, 4).join(" ")}${s.length > 4 ? ` and ${s.length - 4} more` : ""}]`);
} else {
  const o = await walk(arg);
  console.log(o.rooms.join("\n"));
  console.log(o.done ? "Got to the end." : "Didn't get there.", o.stuck.join("; "), o.err ? o.err.stack : "");
}
process.exit(0);
