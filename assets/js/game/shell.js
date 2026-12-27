/*
  The Long Road to Dawnspire: what a room with walls round it tells its
  painter. Where the ways out are, where the carpet runs, which walls have
  windows, and what's stood against the far one. In squares of the map.
*/
import { INSIDE } from "./castle.js?v=k3";
export const isGarden = (p) => p.way === "garden" && p.type === "garden";

export const housed = (p) => INSIDE.has(p.look) || p.look === "inside";
const wide = (o) => o.w || 1;
// When any of it changes, the room wants painting again.
export const marks = (p) => (housed(p) ? `${p.exits.map((e) => (e.shut ? 1 : 0)).join("")}${p.glim ? "g" : ""}${p.things.filter((o) => o.name === "window").length}` : "");

export function shellOf(p, { PX, PY }) {
  if (!housed(p)) return null;
  const main = p.exits[0], s = p.start, palace = p.look === "palace", temple = p.look.startsWith("temple-"), home = p.look === "inside", mid = s ? (palace && main ? main.x + 1 : home && p.door !== undefined ? p.door + 1 : s[0] + 0.5) : null;
  const straight = main && s && Math.abs(main.x + wide(main) / 2 - 0.5 - s[0]) < 1.1, row = (y) => (p.t[y] || [])[s[0]];
  const out = { look: p.look, px: PX, py: PY, w: p.w, h: p.h, dim: !!(p.under || p.glim || p.look === "temple-wardens"), exits: home ? [] : p.exits.map((e) => ({ x: e.x, w: wide(e), shut: !!e.shut })), gaps: Object.values(p.links).filter((l) => l.name === "gap").map((l) => ({ left: l.x <= 1, y: l.y, h: l.h || 1 })), start: s && p.type !== "side" ? mid : null, doorW: 2, panes: p.panes || [], windows: p.things.filter((o) => o.name === "window").map((o) => o.x), tall: p.things.filter((o) => o.y <= 3 && !["window", "rug", "plate"].includes(o.name)).map((o) => [o.x - 0.2, o.x + (o.w || 1) + 0.2]), busy: p.foes.map((f) => f.home).filter(Boolean) };
  // One carpet, from the door you came in by up to the stairs. It stops at anything in the way.
  if (!temple && !home && main && s) {
    let y0 = p.h - 1; for (let y = p.h - 2; y >= (straight ? 2 : p.h - 3); y -= 1) { if ("#oS~%b".includes(row(y)) || p.things.some((o) => o.name === "torch-stand" && o.x === s[0] && o.y === y)) { y0 = Math.min(p.h - 2, y0 + 1); break; } y0 = y; }
    if (p.h - 1 - y0 >= 1) out.carpet = [mid - 1, 2, y0, p.h - 1, y0 > 2];
  }
  // In a temple it's slabs, and they stop at the foot of the steps and go on from the top of them.
  if (temple && main && s) {
    out.way = []; let end = p.h - 1; const stop = (y) => "#KoS~b".includes(row(y)) || p.things.some((o) => o.name === "torch-stand" && o.x === s[0] && o.y === y);
    for (let y = p.h - 2; y >= 1; y -= 1) { if (!(y === 1 || stop(y) || row(y) === "I")) continue; if (end > y + 1) out.way.push([s[0] - 0.5, y + 1, end]); end = y; if (!straight && y < p.h - 3 && stop(y)) break; }
  }
  if (p.look === "temple-wardens" && main) {
    const m = main.x + (wide(main) - 1) / 2, still = p.foes.filter((f) => f.still); out.plates = still.map((f) => f.home);
    out.wires = still.map((f) => { const [x, y] = f.home, q = m + (x < m ? -1.45 : 1.45); return [[x, y], [q, y], [q, 1.6]]; }).filter((L) => L[0][1] > 2);
  }
  return out;
}
export function gardenOf(p, { PX, PY }) {
  if (!isGarden(p)) return null;
  const f = p.things.find((o) => o.name === "fountain");
  return { cx: p.w / 2 + PX, top: PY, end: p.h - 1 + PY + 0.2, l: PX + 0.62, r: p.w + PX - 0.62, fy: f ? f.y + PY + 1.25 : -99 };
}
