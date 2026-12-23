window.__bot = async (C) => {
  const g = window.__dawnspire; const { ui } = g; const most = 900000; const log = (x) => window.__log.push(x);
  const out = { rooms: [], stuck: [], ticks: 0, fights: 0, talked: 0 }; window.__out = out; const noop = () => {};
  const chan = new MessageChannel(); let wake = null; chan.port1.onmessage = () => { const w = wake; wake = null; if (w) w(); }; const tickle = () => new Promise((r) => { wake = r; chan.port2.postMessage(0); });
  const over = ui.over.bind(ui); ui.over = (o) => { out.over = true; out.end = o.end; over(o); };
  const F = await import("/assets/js/game/fights.js?v=k3"); void F;
  const upd = async (n) => { for (let i = 0; i < n; i += 1) { g.update(); ui.step(); out.ticks += 1; if (i % 4 === 3) await tickle(); } if (out.ticks > most) throw new Error(`too long: ${g.stop.name}/${g.room.at} at ${g.hero.x},${g.hero.y} doing ${out.doing}`); };
  const slow = () => g.mode === 'fight' || document.querySelector('.lf-sheet, .lf, .dw-sheet:not([hidden])');
  const until = async (f, max) => { let pause = 0; for (let i = 0; i < max; i += 1) { if (f()) return true; while (slow() && !out.over) { await new Promise((r) => setTimeout(r, 120)); g.update(); if (f()) return true; } await upd(1); if ((g.busy || g.fade >= 16) && i % 30 === 29 && pause < 40) { pause += 1; i -= 24; await new Promise((r) => setTimeout(r, 500)); } } return f(); };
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
        { const q = who('smith') || g.place.things.find((o) => o.name === 'shed'); if (q && !g.w.flags.bag) { await go(q, true); await until(idle, 300); g.shed(); for (let k = 0; k < 400 && !g.w.flags.bag; k++) { await upd(4); await new Promise((r) => setTimeout(r, 60)); } await until(idle, 600); } }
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
        await until(idle, 300);
        if (s.type === "town" && !did.has("town")) { did.add("town"); for (const q of p.people) { if (!await go(q, true)) out.stuck.push(`${q.who} can't be got to: ${what}`); else { g.meet(q); g.fish = null; } } }
        if (s.type === "quiet" && !did.has("sit")) { did.add("sit"); const q = p.things.find((o) => o.sit); if (q && !q.flat) { if (await go(q, true)) { g.sit(q); await until(idle, 600); } else out.stuck.push(`sit: ${what}`); } }
        if (s.type === "lair") { const b = p.foes[0]; if (b && !b.gone) { await go(b, true); if (!b.gone && idle()) g.strike(b); if (!await until(() => (b.gone && idle()) || out.over, 8000)) out.stuck.push(`boss: ${what}`); } }
        // Side trips first, then out, then whichever ladder's been used least.
        const L = Object.entries(p.links).filter(([, l]) => l.to && !l.shut && way(l)).sort((a, b) => (been.get(f + a[0]) || 0) - (been.get(f + b[0]) || 0));
        const side = L.find(([k, l]) => ["secret", "side"].includes(l.to) && !been.has(f + k));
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
        if (g.room.at !== f) been.set(g.room.at + pick[0], (been.get(g.room.at + pick[0]) || 0) + 1);
      }
      const shut = Object.values(room.floors).flatMap((q) => q.things).filter((t) => t.name === "chest" && !t.open).length;
      if (shut) out.left = (out.left || []).concat(`${s.way || s.type}${s.map ?? ""}`);
      (out.all = out.all || []).push(`${s.way || s.type}${s.map ?? ""}`);
      out.rooms.push(`${String(out.ticks - t0).padStart(6)}  ${s.type.padEnd(7)}${what}${shut ? `, ${shut} chest left` : ""}`);
      if (!left()) { out.stuck.push(`no way out: ${what} ${s.id} on ${g.room.at}`); break; }
      if (out.over) { out.done = true; break; }
      if (log) log(out.rooms[out.rooms.length - 1]);
    }
  } catch (e) { out.err = e; }
  return out;
};
// screens and fights, by clicking what's there
window.__log = []; window.__err = []; addEventListener('error', (e) => __err.push(e.message + ' ' + (e.filename||'').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', (e) => __err.push(String(e.reason && e.reason.stack || e.reason).slice(0, 300)));
window.__seen = {}; let turn = 0;
window.__hands = () => { const vis = (e) => e.offsetParent && !e.disabled; const Q = (s, r = document) => [...r.querySelectorAll(s)].filter(vis);
  const g = window.__dawnspire; if (window.__cheat && g.run) { g.run.max = 900; if (g.run.hp < 600) g.run.hp = 900; }
  const s = Q('.lf-sheet').pop() || Q('.dw-sheet').pop();
  if (s) { const c = s.className.replace(/is-\w+/g, '').trim(); __seen[c] = (__seen[c] || 0) + 1; if (/is-title|is-over|is-who/.test(s.className)) return 'stop'; const isEv = /ev|ask|choice/i.test(c); const b = Q('button', s).filter((e) => !/Your deck|deck \(|keepsakes|types/i.test(e.textContent)); const take = Q('[data-take]:not([data-take="no"]),[data-bag],[data-one]', s); const go = (take[turn++ % (take.length || 1)]) || Q('[data-shut],[data-buy="no"],[data-out]', s)[0] || (isEv ? b[turn++ % b.length] : b[b.length - 1]); if (go) go.click(); return c; }
  const f = document.querySelector('.lf'); if (!f) return '';
  const hand = Q('.lf-hand [data-hand]'); const key = (k) => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const now = hand.map((e) => e.getAttribute('aria-label')).join(); if (now !== window.__h) { window.__h = now; window.__n = 0; }
  const n = window.__n++; if (n < hand.length) { const k = String(((n * 7 + 3) % hand.length) + 1 > 9 ? 1 : ((n * 7 + 3) % hand.length) + 1); key(k); key(k); } else { window.__n = 0; const e = document.querySelector('[data-do="end"]'); if (e && !e.disabled) e.click(); }
  return 'fight'; };
