/* Walks every room every seed can deal, in every state its water, sand,
   boats, gates and mirrors can be in, and says where you could get stuck.
   node tools/dawnspire-rooms/check.mjs [seeds] [from] */
import * as Road from "../../assets/js/game/road.js?v=k3";
import * as C from "../../assets/js/game/castle.js?v=k3";
import * as R from "../../assets/js/game/rooms.js?v=k3";
import { dealRun } from "../../assets/js/game/run.js?v=k3";
import { look } from "./steps.mjs";

const bad = new Map();
const sailed = new Set();
const say = (key, word) => { if (!bad.has(key)) bad.set(key, word); };

// The maps themselves: every row as long as the first.
const each = (o, path = "") => { if (!o || typeof o !== "object") return; if (Array.isArray(o.map)) { o.map.forEach((r, i) => { if (typeof r !== "string" || r.length !== o.map[0].length) say(`${path} row ${i} is ${r.length}, not ${o.map[0].length}`, "map"); }); } for (const [k, v] of Object.entries(o)) if (typeof v === "object") each(v, `${path}/${k}`); };
each({ HOME: R.HOME, WICK: R.WICK, ROOMS: R.ROOMS, QUIET: R.QUIET, TOWNS: R.TOWNS, CAVE: R.CAVE, LAIRS: R.LAIRS, SECRETS: R.SECRETS, BYWAYS: R.BYWAYS });

export function walk(room, { torch = true } = {}) {
  const { floors } = room;
  // Every tile a boat ever covers counts as somewhere you can be, one at a time.
  const boats = {};
  for (const [n, p] of Object.entries(floors)) { boats[n] = new Set(); for (const b of p.boats) { let { x, y } = b; const put = () => { for (let i = 0; i < b.w; i += 1) boats[n].add(`${x + i},${y}`); }; put(); for (const c of b.go) if (c !== ".") { x += C.FACE[c][0]; y += C.FACE[c][1]; put(); if (p.t[y]?.[x] !== "~" || p.t[y]?.[x + b.w - 1] !== "~") say(`${room.stop.name}: a boat goes over ${p.t[y]?.[x]}${p.t[y]?.[x + b.w - 1]} at ${x},${y}`, "boat"); } if (x !== b.x || y !== b.y) say(`${room.stop.name}: a boat doesn't come back`, "boat"); } }
  let open = false;
  let seen;
  // Whoever's asleep stays put, and you shouldn't have to fight them to get by.
  const asleep = (p, x, y) => p.foes.some((f) => f.state === "asleep" && f.x === x && f.y === y);
  const go = () => {
    seen = new Map();
    const start = ["main", ...floors.main.start];
    if (room.stop.type === "home") { start[0] = "house"; start[1] = floors.house.start[0]; start[2] = floors.house.start[1]; }
    const edge = [start];
    seen.set(start.join(), null);
    while (edge.length) {
      const [f, x, y] = edge.shift();
      const p = floors[f];
      const k = p.t[y][x];
      if (k === "L") { const l = C.linkAt(p, x, y); if (l.to) { const [key] = Object.entries(p.links).find(([, o]) => o === l); const o = floors[l.to].links[key]; const n = [l.to, o.x, o.y]; if (!seen.has(n.join())) { seen.set(n.join(), [f, x, y].join()); edge.push(n); } } else say(`${room.stop.name}: a way down with no other end`, "link"); }
      for (const [dx, dy] of Object.values(C.FACE)) {
        const [nx, ny] = [x + dx, y + dy];
        const c = p.t[ny]?.[nx] ?? "#";
        const ok = [".", ":", ",", "=", "%", "w", "L", "D", "p", "q", "y", "z", "I", "A", ";"].includes(c) || (c === "~" && boats[f].has(`${nx},${ny}`)) || (c === "G" && open) || ["1", "2"].includes(c);
        if (!ok || !C.joins(p, x, y, nx, ny) || C.personAt(p, nx, ny) || asleep(p, nx, ny)) continue;
        const n = [f, nx, ny].join();
        if (!seen.has(n)) { seen.set(n, [f, x, y].join()); if (c !== "D") edge.push([f, nx, ny]); }
      }
    }
  };
  const by = (f, o) => { for (let j = -1; j <= o.h; j += 1) for (let i = -1; i <= o.w; i += 1) if ((i >= 0 && i < o.w) !== (j >= 0 && j < o.h) && seen.has([f, o.x + i, o.y + j].join())) return true; return false; };
  go();
  for (const [n, p] of Object.entries(floors)) {
    if (!p.t.some((r) => r.includes("G"))) continue;
    if (p.lamps) { if (p.things.filter((o) => o.name === "torch-stand").every((o) => by(n, o)) && torch) open = true; else say(`${room.stop.name}: a stand you can't reach`, "gate"); }
    if (p.eye) {
      const m = p.things.filter((o) => o.name === "mirror");
      let hit = false;
      for (let q = 0; q < 2 ** m.length; q += 1) { m.forEach((o, i) => { o.turn = (q >> i) & 1 ? "/" : "\\"; }); const a = C.sunbeam(p); if (a.hit) hit = true; }
      const start = p.things.filter((o) => o.name === "mirror").every((o) => by(n, o));
      if (hit && start) open = true; else say(`${room.stop.name}/${n}: the sun ${hit ? "mirrors can't be reached" : "never gets to the eye"}`, "sun");
    }
  }
  if (open) go();
  for (const e of floors.main.exits) if (!seen.has(["main", e.x, e.y].join())) say(`${room.stop.area} ${room.stop.way} map ${room.stop.map} ${room.stop.type}: can't get out at ${e.x}`, "exit");
  if (!Road.through(floors.main)) say(`${room.stop.area} ${room.stop.way} map ${room.stop.map} ${room.stop.type}: no way through`, "through");
  // The boats for real, held up now and then by somebody getting on: do any
  // two of them ever end up nose to nose for good?
  for (const [n, p] of Object.entries(floors)) {
    const key = `${room.stop.area} ${room.stop.way} map ${room.stop.map}/${n}`;
    if (p.boats.length < 2 || sailed.has(key)) continue;
    sailed.add(key);
    const last = p.boats.map(() => 0);
    let k = 7;
    for (let t = 1; t < 40000; t += 1) {
      C.weather(p);
      p.boats.forEach((b, i) => { if (b.move > 0) last[i] = t; else if (t - last[i] > 900) say(`${key}: a boat's stuck behind another`, "boats"); });
      if (t % 97 === 0) { k = (k * 73 + 11) % 1009; p.boats[k % p.boats.length].wait += k % 60; }
    }
  }
  // The water for real: where you can stand with it up, with it down, and
  // which levers you can get at from there. From anywhere you can get to,
  // you can still get out.
  for (const [n, p] of Object.entries(floors)) {
    if (!p.wet) continue;
    const levers = p.things.filter((o) => o.name === "lever");
    const next = ([x, y, l]) => {
      p.lever = l;
      const out = [];
      for (const [dx, dy] of Object.values(C.FACE)) if (!C.solid(p, x + dx, y + dy) && !asleep(p, x + dx, y + dy)) out.push([x + dx, y + dy, l]);
      if (levers.some((o) => Math.abs(o.x - x) + Math.abs(o.y - y) === 1)) out.push([x, y, l ? 0 : 1]);
      return out;
    };
    const from = (s) => { const got = new Map([[s.join(), s]]); const edge = [s]; while (edge.length) for (const q of next(edge.pop())) if (!got.has(q.join())) { got.set(q.join(), q); edge.push(q); } return got; };
    const all = from([...p.start, 0]);
    const outs = (g) => p.exits.every((e) => g.has([e.x, e.y, 0].join()) || g.has([e.x, e.y, 1].join()));
    if (!outs(all)) say(`${room.stop.area} ${room.stop.way} map ${room.stop.map}/${n}: the levers never let you out`, "levers");
    else for (const s of all.values()) if (p.t[s[1]][s[0]] !== "D" && levers.some((o) => Math.abs(o.x - s[0]) + Math.abs(o.y - s[1]) === 1) && !outs(from(s))) { say(`${room.stop.area} ${room.stop.way} map ${room.stop.map}/${n}: the levers can shut you in at ${s}`, "levers"); break; }
    for (const o of p.things) if (o.name === "chest" && ![...all.values()].some((s) => Math.abs(o.x - s[0]) + Math.abs(o.y - s[1]) === 1)) say(`${room.stop.area} ${room.stop.way} map ${room.stop.map}/${n}: no water gets you to the chest`, "levers");
    p.lever = 0;
  }
  for (const [n, p] of Object.entries(floors)) {
    for (const o of p.things) if (["chest", "hum-chest", "lamp", "bench", "well"].includes(o.name) && !by(n, o)) say(`${room.stop.area} ${room.stop.way} map ${room.stop.map} ${room.stop.type}/${n}: can't reach the ${o.name}`, "thing");
    for (const o of p.people) if (!by(n, { ...o, w: 1, h: 1 }) || !["."," :", ":", ",", ";"].includes(p.t[o.y][o.x]) && p.t[o.y][o.x] !== "=") say(`${room.stop.type} ${room.stop.area}: ${o.who} is standing on ${p.t[o.y][o.x]} or can't be reached`, "person");
    for (const f of p.foes) if (["#", "o", "b", "~", "X", "H", "K"].includes(p.t[f.y][f.x])) say(`${room.stop.area} ${room.stop.way} map ${room.stop.map}: ${f.lead} is standing in ${p.t[f.y][f.x]}`, "foe");
    for (const l of Object.values(p.links)) if (!seen.has([n, l.x, l.y].join())) say(`${room.stop.area} ${room.stop.way} map ${room.stop.map}/${n}: can't reach the ${l.name}`, "link");
  }
  return seen;
}

// How much there is to look at in one screenful. The calm is the point.
const MOST = { people: 3, foes: 4, things: 14 };
const SHELVES = new Set(["halls", "cellars", "dawnspire"]);
function crowd({ floors, stop }) {
  if (!Road.SIMPLE) return;
  for (const [n, p] of Object.entries(floors)) {
    const all = [...p.people.map((o) => [o.x, o.y, "people"]), ...p.foes.map((o) => [o.x, o.y, "foes"]), ...p.things.map((o) => [o.x, o.y, "things"])];
    if (!SHELVES.has(p.look) && p.look !== "inside") p.t.forEach((r, y) => r.forEach((k, x) => { if (k === "o" || k === "b") all.push([x, y, "things"]); }));
    for (let y = 0; y <= Math.max(0, p.h - 14); y += 1) for (let x = 0; x <= Math.max(0, p.w - 11); x += 1) {
      const c = { people: 0, foes: 0, things: 0 };
      for (const [a, b, k] of all) if (a >= x && a < x + 11 && b >= y && b < y + 14) c[k] += 1;
      for (const k of Object.keys(MOST)) if (c[k] > MOST[k]) say(`${stop.area} ${stop.way || stop.type} map ${stop.map}/${n}: ${c[k]} ${k} in one screenful`, "crowd");
    }
  }
}

const many = Number(process.argv[2]) || 300;
let rooms = 0;
let secrets = 0;
const shapes = new Set();
const from = Number(process.argv[3]) || 0;
for (let i = from; i < from + many; i += 1) {
  const seed = `check${i}`;
  const run = { seed, road: dealRun(seed, "normal") };
  const road = Road.plan(run);
  for (const stop of road.rows.flat()) {
    let r;
    try { r = Road.room(run, road, stop); } catch (e) { say(`${stop.type} ${stop.area} ${stop.way} ${stop.map}: ${e.stack.split("\n").slice(0, 3).join(" ")}`, "crash"); continue; }
    rooms += 1;
    if (stop.secret) secrets += 1;
    shapes.add(`${stop.type}${stop.area}${stop.way}${stop.map}${stop.top ?? ""}${stop.flip}${stop.byway ?? ""}`);
    walk(r);
    crowd(r);
    // Two squares wide everywhere, and no open ground you can't get to. How much
    // ground's drawn under each square takes longer: steps.mjs does that.
    for (const [n, p] of Object.entries(r.floors)) { const o = look(p, { paint: false }); const key = `${stop.type} ${stop.area} ${stop.way || ""}${stop.map ?? ""}/${n}`; if (o.thin.length > 2) say(`${key}: ${o.thin.length} squares one wide, ${seed} at ${o.thin[0]}`, "thin"); if (o.cut.length) say(`${key}: the way out's one wide, ${seed}`, "thin"); }
  }
}
console.log(`${many} roads, ${rooms} rooms, ${shapes.size} different ones, ${secrets} side trips`);
for (const [k, v] of bad) console.log(`${v}: ${k}`);
if (!bad.size) console.log("nothing wrong");
