/*
  The Long Road to Dawnspire: whoever's talking, close up. Everybody has
  one: a drawing of their own, or their figure from the fights, cut off at
  the chest. They look right, towards the words.
*/

import { Look } from "./look.js?v=k3";
import { artName } from "./figures.js?v=k3";
import { bayer } from "./places.js?v=k3";

export const [BW, BH] = [100, 90];
// How somebody can look. A drawing that hasn't got one borrows the nearest it has.
export const MOODS = ["idle", "talk", "blink", "glad", "laugh", "sad", "cry", "shock", "dizzy", "tired", "hit", "cross"];
const NEAR = { laugh: ["glad"], cry: ["sad"], shock: ["surprised"], surprised: ["shock"], dizzy: ["shock", "sad"], tired: ["sad"], hit: ["shock", "sad"], cross: ["idle"], glad: ["idle"], sad: ["idle"], calm: ["idle"] };
function mood(acts, m) { if (!acts || acts[m]) return m; for (const n of NEAR[m] || []) if (acts[n]) return n; return "idle"; }
// Which drawing, and where the top of the head is in it, for the ones that aren't cut to size already.
export function drawing(o) {
  const id = o.who || o.lead || (o.cargo || o.state ? "sand-merchant" : "");
  if (Look.has(`bust/${id}`)) return { name: `bust/${id}`, x: 50, top: 0, talk: "talk" };
  const wee = [artName(id), `wee/${id}`].find((n) => Look.has(n));
  if (wee) return { name: wee, x: 46, top: null, flip: true, talk: "trick" };
  return null;
}
// How far down to start on somebody with a house on their back, and how far along when the face isn't in the middle.
const LOWER = { "wee/landlord": 46, "wee/gloam": 4, "wee/mill": 78, "wee/bookwyrm": 10 };
const ALONG = { "wee/bookwyrm": 41, "wee/cellarmother": 14 };
const tops = new Map();
// The first row and the middle of a figure from the fights, measured once.
function measure(name) {
  if (tops.has(name)) return tops.get(name);
  const s = Look.size(name), c = document.createElement("canvas"); [c.width, c.height] = [s.w, s.h];
  const x = c.getContext("2d", { willReadFrequently: true }); Look.draw(x, name, s.ax, s.ay, { act: "idle", t: 0, flip: false });
  const d = x.getImageData(0, 0, s.w, s.h).data; let top = -1, a = s.w, b = 0;
  for (let j = 0; j < s.h; j += 1) for (let i = 0; i < s.w; i += 1) if (d[(j * s.w + i) * 4 + 3] > 200) { if (top < 0) top = j; if (j < top + 60) { a = Math.min(a, i); b = Math.max(b, i); } }
  if (top < 0) return null; // still on its way
  const m = { top, mid: (a + b) / 2, ax: s.ax, ay: s.ay, tall: s.ay - top }; tops.set(name, m); return m;
}
// An arm or a tail that goes on past the side of the picture thins out in dots there.
let rim = null;
function thin(x) {
  if (!rim) { rim = document.createElement("canvas"); [rim.width, rim.height] = [BW, BH]; const k = rim.getContext("2d"); for (let i = 0; i < 9; i += 1) for (let j = 0; j < BH; j += 1) { if (16 - i * 1.8 > bayer(i, j)) k.fillRect(i, j, 1, 1); if (16 - i * 1.8 > bayer(BW - 1 - i, j)) k.fillRect(BW - 1 - i, j, 1, 1); } }
  x.globalCompositeOperation = "destination-out"; x.drawImage(rim, 0, 0); x.globalCompositeOperation = "source-over";
}
// Draws them into a canvas of BW by BH. t in ms. False if there's nothing to draw yet.
export function paint(c, o, { talking = false, t = 0 } = {}) {
  const q = drawing(o); if (!q) return false;
  Look.want([q.name]);
  const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
  const s = Look.size(q.name), acts = q.name.startsWith("bust/") && s.d && s.d.acts, feels = mood(acts, o.feels || "idle");
  const act = talking ? (acts && acts[`talk-${feels}`] ? `talk-${feels}` : acts && (feels === "laugh" || feels === "hit" || feels === "dizzy") ? feels : q.talk) : t % 3700 > 3570 && acts && feels === "idle" ? "blink" : feels;
  x.clearRect(0, 0, c.width, c.height);
  if (q.top !== null) { Look.draw(x, q.name, q.x, BH, { act, t }); return true; }
  const m = measure(q.name); if (!m) return false;
  // Small ones stand on the edge of the box; tall ones are cut off by it. The new ones have two dots to a unit, so they go down dot for dot at twice the size.
  const D = s.d && s.d.d ? 2 : 1, w = BW / D, h = BH / D;
  x.save(); x.scale(D, D);
  Look.draw(x, q.name, Math.round(w / 2 + (m.mid - m.ax)) - (ALONG[q.name] || 0), m.tall < h - 4 ? h + 1 : Math.round(4 / D) + m.ay - m.top - (LOWER[q.name] || 0), { act, t, flip: true });
  x.restore();
  thin(x);
  return true;
}
export function closeup(o, more) {
  const c = document.createElement("canvas"); [c.width, c.height] = [BW, BH]; c.className = "dw-bust"; c.style.width = `calc(var(--d) * ${BW})`; c.style.height = `calc(var(--d) * ${BH})`;
  if (!drawing(o)) return null;
  const go = () => paint(c, o, more); if (!go()) { let n = 0; const w = setInterval(() => { if (go() || (n += 1) > 40) clearInterval(w); }, 80); }
  Look.want([drawing(o).name]).then(go);
  return c;
}
