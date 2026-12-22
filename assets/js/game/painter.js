/*
  The Long Road to Dawnspire: painting the next room somewhere else.

  A whole room's ground takes most of a second on a phone. Done where the
  game runs, everything stops for it. So it's done over here, by a worker,
  while you walk, and all the page does is put the finished picture down.
  This file is both ends: the worker loads it too.
*/

import { paintGround, noise, rnd } from "./ground.js?v=k3";

const indoors = typeof document === "undefined";

// What Look.ground keeps for a room, minus the canvas (look.js, ground()).
function paint(r) {
  const p = paintGround(r);
  const rows = {};
  for (const b of p.blades) (rows[b[1]] ||= []).push(b);
  const glints = [];
  const G = rnd(`glint${r.seed}`);
  for (let i = 0; i < p.W * p.H; i += 1) if (p.water[i] && G() < 0.02) {
    const x = i % p.W;
    const y = (i / p.W) | 0;
    let ok = 1;
    for (let k = -5; k <= 6 && ok; k += 1) if (!p.water[y * p.W + x + k] || !p.water[Math.max(0, y - 5) * p.W + x + k] || !p.water[Math.min(p.H - 1, y + 1) * p.W + x + k]) ok = 0;
    if (ok) glints.push([x, y, noise(x / 3, y / 3, 7) * 6.3]);
  }
  return { d: p.px.d, rows, still: p.bloom, glints, look: p.look, W: p.W, H: p.H };
}

if (indoors) onmessage = ({ data }) => { const g = paint(data.room); postMessage({ id: data.id, g }, [g.d.buffer]); };

let hand = null;
let count = 0;
const jobs = new Map();
function worker() {
  if (hand !== null) return hand;
  try {
    hand = new Worker(new URL("./painter.js?v=k3", import.meta.url), { type: "module" });
    hand.onmessage = ({ data }) => { const j = jobs.get(data.id); jobs.delete(data.id); if (j) j(data.g); };
    hand.onerror = () => { hand = false; for (const j of jobs.values()) j(null); jobs.clear(); };
  } catch { hand = false; }
  return hand;
}

// Asks for a room's ground. Resolves true once it's on the room and
// Look.ground will find it there, or false if there's nobody to ask.
export function ahead(room) {
  if (room._look && room._look.stamp === room.stamp) return Promise.resolve(true);
  if (room.coming) return room.coming;
  const w = !indoors && typeof Worker !== "undefined" && worker();
  if (!w) return Promise.resolve(false);
  const id = (count += 1);
  const { stamp } = room;
  const job = new Promise((ok) => {
    jobs.set(id, (g) => {
      delete room.coming;
      if (!g) { ok(false); return; }
      if (!(room._look && room._look.stamp === room.stamp) && room.stamp === stamp) {
        const c = document.createElement("canvas");
        c.width = g.W; c.height = g.H;
        c.getContext("2d").putImageData(new ImageData(g.d, g.W, g.H), 0, 0);
        delete g.d;
        Object.defineProperty(room, "_look", { value: { ...g, stamp, c }, enumerable: false, configurable: true, writable: true });
      }
      ok(true);
    });
  });
  Object.defineProperty(room, "coming", { value: job, enumerable: false, configurable: true });
  w.postMessage({ id, room: { id: room.id, seed: room.seed || room.id, area: room.look || room.area, look: room.look, w: room.w, h: room.h, grid: room.kinds || room.grid, hour: room.hour } });
  return job;
}
