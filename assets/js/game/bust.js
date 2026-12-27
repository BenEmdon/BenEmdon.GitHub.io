/*
  The Long Road to Dawnspire: whoever's talking, close up. Everybody has
  one: a drawing of their own, or their figure from the fights, cut off at
  the chest. They look right, towards the words.
*/

import { Look } from "./look.js?v=k3";
import { artName } from "./figures.js?v=k3";
import { bayer } from "./places.js?v=k3";

export const [BW, BH] = [92, 76];
// Which drawing, and where the top of the head is in it, for the ones that aren't cut to size already.
export function drawing(o) {
  const id = o.who || o.lead || (o.cargo || o.state ? "sand-merchant" : "");
  if (id === "becalyn") return { name: "fight/becalyn", x: 44, top: 0, flip: true, talk: "talk" };
  if (id === "hero-her") return { name: `fight/${id}`, x: 44, top: 0, flip: true, talk: "talk" };
  if (id === "hero-him") return { name: `fight/${id}`, x: 44, top: 0, flip: true, talk: "talk" };
  if (Look.has(`bust/${id}`)) return { name: `bust/${id}`, x: 43, top: 0, talk: "talk" };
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
  const act = talking ? q.talk : t % 3700 > 3570 && q.name.startsWith("bust/") ? "blink" : "idle", s = Look.size(q.name);
  x.clearRect(0, 0, c.width, c.height);
  if (q.top !== null) { Look.draw(x, q.name, q.flip ? BW - q.x : q.x, s.ay, { act, t, flip: q.flip }); return true; }
  const m = measure(q.name); if (!m) return false;
  // Small ones stand on the edge of the box; tall ones are cut off by it.
  Look.draw(x, q.name, Math.round(BW / 2 + (m.mid - m.ax)) - (ALONG[q.name] || 0), m.tall < BH - 4 ? BH + 1 : 4 + m.ay - m.top - (LOWER[q.name] || 0), { act, t, flip: true });
  thin(x);
  return true;
}
export function closeup(o, more) {
  const c = document.createElement("canvas"); [c.width, c.height] = [BW, BH]; c.className = "dw-bust";
  if (!drawing(o)) return null;
  const go = () => paint(c, o, more); if (!go()) { let n = 0; const w = setInterval(() => { if (go() || (n += 1) > 40) clearInterval(w); }, 80); }
  Look.want([drawing(o).name]).then(go);
  return c;
}
