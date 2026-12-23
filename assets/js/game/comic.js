/*
  The Long Road to Dawnspire: the comic pages.

  COMIC.<id>(view, { panel, age, all, who, wear, neck, fade }): panel is how
  many show, age is frames since the last one came, all is frames since the
  page opened. The words and the order are in story.js (PAGES). Any page that
  isn't here yet gets a plain picture from cuts.js.

  A page is a sheet (tools/dawnspire-art/comic): each panel once, and the bits
  of it that move. It's laid over the stage at its own size, with the biggest
  whole dots that fit. SPEAK says where each panel's words go.
*/

import { PAGES } from "./story.js?v=k3";

const ART = {
  tower: {"w":280,"h":528,"q":[[127,203,269,129,6,6],[539,643,5,5,225,80],[516,643,10,9,223,80],[370,513,155,95,6,140],[137,643,119,54,35,142],[377,643,119,50,35,144],[257,643,119,53,35,142],[0,0,146,202,129,133],[147,0,126,188,147,133],[527,643,11,9,228,133],[0,203,126,179,147,142],[0,643,136,95,6,240],[497,643,11,20,71,273],[509,643,6,14,72,273],[274,0,269,183,6,340],[0,383,184,129,89,392],[185,383,184,129,89,392],[370,383,184,129,89,392],[0,513,184,129,89,392],[185,513,184,129,89,392]],"p":[{"b":0,"s":[null,1,2,null]},{"b":3,"s":[null,4,5,6]},{"b":7,"s":[null,8,9,10]},{"b":11,"s":[null,12,null,13]},{"b":14,"s":[null,15,16,17,18,19,18,17,16,15]}]},
};
// at: the corner of the box. wide: how wide it may get. tail: where a bubble points.
const SPEAK = {
  tower: [{ at: [11, 11], wide: 120 }, null, null, { at: [20, 331], wide: 100, up: true }, { at: [269, 517], wide: 170, right: true, up: true }],
};
const FPS = { tower: [6, 6, 8, 5, 3] };

const pics = new Map();
const picture = (id) => { if (!pics.has(id)) { const im = new Image(); im.src = new URL(`../../img/game/comic-${id}.png`, import.meta.url).href; im.decode().then(() => { im.ok = true; }, () => { im.ok = im.complete; }); pics.set(id, im); } return pics.get(id); };
export const ready = (id) => { if (ART[id]) picture(id); };
const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

// The game's own checker, coming in a step at a time.
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], masks = [];
const mask = (ctx, n) => { if (!masks[n]) { const c = make(4, 4), x = c.getContext("2d"); B4.forEach((b, i) => { if (b < n) x.fillRect(i & 3, i >> 2, 1, 1); }); masks[n] = c; } return ctx.createPattern(masks[n], "repeat"); };

// Letters as whole dots, whatever the browser does to their edges.
function letters(text, color, wide) {
  const c = make(280, 80), x = c.getContext("2d", { willReadFrequently: true }); x.font = '12px "Dawnspire Big", monospace'; x.textBaseline = "alphabetic";
  const rows = []; for (const w of text.split(" ")) { const last = rows[rows.length - 1]; if (last && x.measureText(`${last} ${w}`).width <= wide) rows[rows.length - 1] = `${last} ${w}`; else rows.push(w); }
  x.fillStyle = color; rows.forEach((r, i) => x.fillText(r, 0, 10 + i * 13));
  const w = Math.ceil(Math.max(...rows.map((r) => x.measureText(r).width))), h = rows.length * 13, d = x.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0;
  const o = make(w, h); o.getContext("2d").putImageData(d, 0, 0); return o;
}
const said = new Map();
function balloon(id, i) {
  const key = `${id}${i}`; if (said.has(key)) return said.get(key);
  const line = PAGES[id][i], at = (SPEAK[id] || [])[i]; let r = null;
  if (at && (line.words || line.says)) {
    const talk = !!line.says, t = letters(talk ? line.says[1] : line.words, "#17112a", at.wide), w = t.width + (talk ? 14 : 11), h = t.height + (talk ? 8 : 5), c = make(w + 2, h + 14), x = c.getContext("2d"), top = at.tail && at.tail[1] < at.at[1] ? 8 : 0;
    const box = (k, a, b, m, n) => { x.fillStyle = k; x.fillRect(a, b, m, n); }, [X, Y] = [at.right ? at.at[0] - w : at.at[0], at.up ? at.at[1] - h : at.at[1]];
    if (talk) { // round, with a point to it
      const round = (k, e) => { for (let y = e; y < h - e; y += 1) { const q = Math.min(y - e, h - e - 1 - y), n = [5, 3, 2, 1, 1][q] || 0; box(k, e + n, top + y, w - e * 2 - n * 2, 1); } };
      round("#17112a", 0); round("#fffaf0", 1);
      if (at.tail) { const a = Math.max(8, Math.min(w - 14, at.tail[0] - X)); for (let y = 0; y < 8; y += 1) { const m = Math.round((y / 7) * 5); box("#17112a", a, top ? y : h + 6 - y, m + 3, 1); if (y) box("#fffaf0", a + 1, top ? y + 1 : h + 5 - y, m + 1, 1); } }
    } else { box("#17112a", 0, 0, w, h); box("#fff0c4", 1, 1, w - 2, h - 2); box("#f0c878", 1, h - 2, w - 2, 1); }
    x.drawImage(t, talk ? 7 : 6, top + (talk ? 4 : 3)); r = { c, x: X, y: Y - top };
  }
  said.set(key, r); return r;
}

let el = null, own = null, bye = 0, last = "";
function show(id, view, cut) {
  const A = ART[id], im = picture(id), home = view.canvas.parentElement; if (!home) return;
  view.ctx.fillStyle = "#0d0a1a"; view.ctx.fillRect(0, 0, view.w, view.h);
  if (!el) { el = make(A.w, A.h); own = make(A.w, A.h); el.className = "dw-comic"; el.setAttribute("aria-hidden", "true"); el.style.cssText = "position:absolute;z-index:30;pointer-events:none;image-rendering:pixelated;left:50%;top:50%;transform:translate(-50%,-50%)"; }
  if (el.parentElement !== home) home.append(el);
  const cw = home.clientWidth, ch = home.clientHeight, dpr = window.devicePixelRatio || 1, fit = Math.min((cw - 6) / A.w, (ch - 6) / A.h) * dpr, k = Math.floor(fit) / fit > 0.86 ? Math.floor(fit) / dpr : fit / dpr, size = `${A.w * k}px`;
  if (el.style.width !== size) { el.style.width = size; el.style.height = `${A.h * k}px`; }
  el.hidden = false; el.style.opacity = String(1 - Math.round((cut.fade || 0) / 4) / 4);
  clearTimeout(bye); bye = setTimeout(() => { el.hidden = true; last = ""; }, 160);
  // Only when something on it has changed.
  const step = (i) => Math.floor((cut.all / 60) * FPS[id][i]) % A.p[i].s.length, come = Math.min(8, cut.age >> 1), sig = `${id}${cut.panel}${come}${im.ok}${A.p.map((_, i) => (i < cut.panel ? step(i) : "")).join()}`;
  if (sig === last) return; last = sig;
  const x = el.getContext("2d"), bit = (c, n) => { if (n === null) return; const [a, b, w, h, px, py] = A.q[n]; c.drawImage(im, a, b, w, h, px, py, w, h); };
  x.fillStyle = "#f4e8d0"; x.fillRect(0, 0, A.w, A.h); if (!im.ok) return;
  const order = A.p.map((_, i) => i).filter((i) => i < cut.panel); if (id === "tower") order.sort((a, b) => (a === 2) - (b === 2));
  for (const i of order) {
    const fresh = i === cut.panel - 1 && come < 8, c = fresh ? own.getContext("2d") : x;
    if (fresh) c.clearRect(0, 0, A.w, A.h);
    bit(c, A.p[i].b); bit(c, A.p[i].s[step(i)]);
    if (fresh) { c.globalCompositeOperation = "destination-in"; c.fillStyle = mask(c, come * 2 + 1); c.fillRect(0, 0, A.w, A.h); c.globalCompositeOperation = "source-over"; x.drawImage(own, 0, 0); }
  }
  for (let i = 0; i < cut.panel; i += 1) { const b = balloon(id, i); if (b && (i < cut.panel - 1 || come >= 8)) x.drawImage(b.c, b.x, b.y); }
}

export const COMIC = Object.fromEntries(Object.keys(ART).map((id) => [id, (view, cut) => show(id, view, cut)]));
