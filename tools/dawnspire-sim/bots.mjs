// Three players who can't see the draw pile, and don't know what's coming next room.
const G = process.env.GAME || new URL("../../assets/js/game", import.meta.url).pathname;
const V = "?v=k3";
export const K = await import(`${G}/cards.js${V}`);
export const F = await import(`${G}/foes.js${V}`);
export const R = await import(`${G}/run.js${V}`);
export const { Fight } = await import(`${G}/fight.js${V}`);
export const { Roof, TURNS } = await import(`${G}/roof.js${V}`);
export const { mulberry32, hash } = await import(`${G}/pixels.js${V}`);

// Try other numbers without touching the game: TUNE='{"normal":{"crowd":0.9},"power":{"hit":[1,1,1.2,1.4,1.7,2]}}'
if (process.env.TUNE) { const t = JSON.parse(process.env.TUNE); for (const m of ["easy", "normal"]) Object.assign(R.MODES[m], t[m]); Object.assign(F.POWER, t.power); }

const sim = mulberry32(99);
const nul = () => {};
const quiet = (f) => { f.log.length = 0; };

/* ---------- careless: plays whatever, at whoever ---------- */
export function careless(f, { rng }) {
  let g = 0;
  while (!f.over && (g += 1) < 60) {
    if (f.towns && f.towns.length) f.town(rng() < 0.5);
    if (f.canRaise && rng() < 0.3) f.raise();
    for (let k = 0; k < 20 && !f.over; k += 1) {
      const can = f.hand.map((c, i) => i).filter((i) => f.canPlay(f.hand[i]));
      if (!can.length || rng() < 0.06) break;
      const t = rng.pick(f.alive().length ? f.alive() : [{ uid: null }]);
      f.play(rng.pick(can), t.uid);
      quiet(f);
    }
    if (!f.over) f.finish();
    quiet(f);
  }
  return f;
}

/* ---------- sensible: one good card at a time ---------- */
const incoming = (f) => f.alive().reduce((n, e) => { if (e.stun || e.asleep) return n; const p = f.plan(e); return n + (p.hit ? f.force(e, p.hit) * (p.times || 1) : 0); }, 0) + (f.towns ? f.forceOf(F.FOES.pondman.turns[Math.min(TURNS, f.turn) - 1]) * (f.turn === 3 ? 4 : 1) : 0);
function value(f, c) {
  const d = K.CARDS[c.id];
  const need = Math.max(0, incoming(f) - f.me.block - f.allies.reduce((s, a) => s + a.hp, 0));
  const low = f.run.hp < f.run.max * 0.4 ? 1.35 : 1;
  let best = [-1, null];
  const crowd = f.hunt ? [f.him, ...f.alive()] : f.alive().length ? f.alive() : f.towns ? [f.him] : [];
  for (const e of crowd) {
    let v = 0;
    for (const o of d.ops) {
      const n = typeof o.n === "function" ? 0 : K.num(o.n, c);
      const m = o.all ? crowd.length : 1;
      if (o.do === "hit") {
        const one = (t) => { const q = f.forecast(c, t); return q ? Math.min(t.hp + t.block, q.total) + (t.guard ? 3 : 0) : 0; };
        if (e.def.gentle && !f.hunt) continue;
        v += o.all ? crowd.reduce((s, t) => s + one(t), 0) : one(e);
        if (one(e) >= e.hp + e.block) v += 8 + (f.plan(e).hit || 0) + (e.eaten ? 6 : 0);
        if (e.charge > 0) v += Math.min(e.charge, one(e)) * 0.6;
      } else if (o.do === "block") v += (Math.min(n, need) * 1.25 + Math.max(0, n - need) * 0.1) * low;
      else if (o.do === "burn") v += m * n * 1.6; else if (o.do === "chill") v += m * n * 1.4; else if (o.do === "shock") v += m * n * 1.6;
      else if (o.do === "draw") v += n * 3.2; else if (o.do === "energy") v += n * 4.5; else if (o.do === "power") v += n * 5;
      else if (o.do === "heal") v += Math.min(n, f.run.max - f.run.hp) * 1.3; else if (o.do === "thorns") v += n * 1.8;
      else if (o.do === "ally") { const a = K.allyStats(o.n, c.up); v += a.hp * 0.7 + a.atk * (a.all ? crowd.length : 1) * 2.4; } else if (o.do === "place") v += d.rare === 4 ? 22 : f.turn < 4 ? 14 : 5;
      else if (o.do === "set") { const h = f.plan(e).hit; v += f.traps.some((t) => ["rug", "decoy"].includes(t.id)) ? 1.5 : h ? (["rug", "decoy"].includes(c.id) ? f.force(e, h) * (f.plan(e).times || 1) * 1.1 : n * 1.1) : 0; } else if (o.do === "charm") v += f.allies.length ? 9 : 0;
      else if (o.do === "fx") v += { smoke: e.def.boss ? 0 : (f.plan(e).hit ? f.force(e, f.plan(e).hit) : 0) * 1.2, stoke: e.burn * 1.6, whistle: f.allies.reduce((s, a) => s + a.def.atk, 0), encore: 5, firewater: 6, royalecho: 12, breakfast: 25, cheeseroll: f.run.hp < f.run.max * 0.4 ? 40 : -20 }[c.id] ?? 2;
    }
    if (d.kind === "curse") v = f.me.energy > 1 ? 1.5 : 0.5;
    v += sim() * 1.2;
    const cost = Math.max(0.6, f.costNow(c));
    if (v / cost > best[0]) best = [v / cost, e.uid];
  }
  return best;
}
// Somebody still learning: about one card in three is just whatever looked nice.
export const learning = (f, { rng }) => sensible(f, { slip: () => rng() < 0.33 });
export function sensible(f, { slip = () => false } = {}) {
  let g = 0;
  while (!f.over && (g += 1) < 60) {
    if (f.rent && f.rent.charge > 14) f.payUp();
    if (f.towns && f.towns.length) f.town(!!f.hunt && f.run.hp > f.run.max * 0.5);
    if (f.canRaise && f.alive().some((e) => (e.types.includes("shadow") && !f.isLit(e) && f.hand.some((c) => (K.CARDS[c.id].type || "plain") === "plain" && K.CARDS[c.id].ops.some((o) => o.do === "hit"))) || e.indoors)) f.raise();
    for (let k = 0; k < 40 && !f.over && (f.towns || f.alive().length); k += 1) {
      let b = [0.8, -1, null];
      f.hand.forEach((c, i) => { if (!f.canPlay(c)) return; const [v, t] = value(f, c); if (v > b[0]) b = [v, i, t]; });
      if (b[1] < 0) break;
      if (slip()) { const can = f.hand.map((c, i) => i).filter((i) => f.canPlay(f.hand[i])); b = [0, sim.pick(can), sim.pick(f.alive().length ? f.alive() : [{ uid: null }]).uid]; }
      f.play(b[1], b[2]);
      quiet(f);
    }
    if (!f.over) f.finish();
    quiet(f);
  }
  return f;
}

/* ---------- strong: every order of cards it can think of, then what happens next ---------- */
const card = (c) => (c.grown !== undefined || ["acorn", "oldsword"].includes(c.id) ? { ...c } : c);
export function clone(f, shuffle = false) {
  const g = Object.create(Object.getPrototypeOf(f));
  Object.assign(g, f);
  g.say = nul; g.log = []; g.rng = sim;
  g.run = { ...f.run, keeps: f.run.keeps.slice() };
  g.me = { ...f.me, kinds: f.me.kinds.slice() };
  g.allies = f.allies.map((a) => ({ ...a, def: { ...a.def } }));
  g.works = f.works.slice(); g.traps = f.traps.slice(); g.hexed = f.hexed.slice(); g.held = f.held.slice();
  if (f.towns) g.towns = f.towns.slice();
  g.foes = f.foes.map((o) => ({ ...o, types: o.types.slice() }));
  g.hand = f.hand.map(card); g.pile = shuffle ? sim.shuffle(f.pile) : f.pile.slice(); g.gone = f.gone.slice(); g.out = f.out.slice();
  return g;
}
function judge(f) {
  const g = clone(f);
  if (!g.over) g.finish();
  if (g.over === "lost") return -2000;
  let s = g.run.hp * (g.run.hp < g.run.max * 0.35 ? 1.75 : 1.2);
  if (g.run.caught && !f.run.caught) s -= 160;
  s -= (g.hexed.length - f.hexed.length) * 10;
  if (g.over === "won") return 400 + s - g.turn * 0.5 + g.run.coins * 0.05;
  for (const e of g.alive()) s -= 8 + (e.hp + e.block * 0.3) * 0.62 - e.burn * 1.6 - e.chill * 1.2 - e.shock * 1.4 + e.power * 2.5 + e.thorns * 1.2 + (e.charge || 0) * 0.5 + (e.eaten || 0) * 2 - (e.asleep ? 7 : 0) - (e.solid ? 10 : 0);
  if (g.hunt) s -= g.him.hp * 0.8;
  for (const a of g.allies) s += a.hp * 0.35 + a.def.atk * 1.6;
  for (const w of g.works) s += K.CARDS[w.id].rare === 4 ? 16 : 7;
  s += g.me.power * 3.5 + Math.min(12, g.me.thorns) * 1.3 + g.traps.length * 4 + g.me.nextEnergy * 4 - g.held.length * 5 - g.water * 3;
  if (f.canRaise) s += 1;
  return s;
}
const WIDE = Number(process.env.WIDE || 4);
export function strong(f) {
  let turns = 0;
  while (!f.over && (turns += 1) < 50) {
    if (f.towns && f.towns.length) { const a = clone(f); const b = clone(f); a.town(true); b.town(false); f.town(judge(a) > judge(b)); }
    for (let guard = 0; guard < 14 && !f.over; guard += 1) {
      const root = clone(f, true);
      let best = [judge(root), []];
      let front = [[root, []]];
      const seen = new Set();
      for (let d = 0; d < 9 && front.length; d += 1) {
        const next = [];
        for (const [s, path] of front) {
          const tried = new Set();
          const moves = [];
          if (s.canRaise && s.alive().some((e) => (e.types.includes("shadow") && !s.isLit(e)) || e.indoors)) moves.push([-1, null]);
          s.hand.forEach((c, i) => {
            if (!s.canPlay(c)) return;
            const key = `${c.id}${c.up || 0}${c.grown || ""}`;
            if (tried.has(key)) return;
            tried.add(key);
            for (const t of K.aims(c) && (s.hunt || s.alive().length > 1) ? [...s.alive(), ...(s.hunt ? [s.him] : [])].map((o) => o.uid) : [s.aim && s.aim.uid]) moves.push([i, t]);
          });
          for (const [i, t] of moves) {
            const g = clone(s);
            const c = s.hand[i];
            if (i < 0) g.raise(); else if (!g.play(i, t)) continue;
            const h = `${g.hand.map((o) => o.id).sort().join()}|${g.foes.map((o) => `${o.hp}.${o.block}.${o.burn}.${o.guard ? 1 : 0}`).join()}|${g.me.block}/${g.me.energy}/${g.lit}`;
            if (seen.has(h)) continue;
            seen.add(h);
            const v = judge(g);
            const p = [...path, i < 0 ? ["raise"] : [c.id, c.up || 0, t]];
            if (v > best[0] + 0.01) best = [v, p];
            if (!g.over) next.push([g, p, v + g.me.energy * 2.2]);
          }
        }
        next.sort((a, b) => b[2] - a[2]);
        front = next.slice(0, WIDE);
      }
      if (!best[1].length) break;
      let again = false;
      for (const [id, up, t] of best[1]) {
        if (id === "raise") { f.raise(); continue; }
        const i = f.hand.findIndex((c) => c.id === id && (c.up || 0) === up);
        if (i < 0 || !f.canPlay(f.hand[i])) { again = true; break; }
        const n = f.hand.length;
        f.play(i, t);
        quiet(f);
        if (f.over) return f;
        if (f.hand.length > n - 1) { again = true; break; }
      }
      if (!again) break;
    }
    if (!f.over) f.finish();
    quiet(f);
  }
  if (!f.over) f.over = "lost";
  return f;
}
