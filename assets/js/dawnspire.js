/*
  The Long Road to Dawnspire: starting it up.

  Sizes the picture to whole screen pixels, feeds the game its keys and
  taps, and runs its clock. The game itself is in assets/js/game/.
*/

import { Game } from "./game/play.js?v=k3";
import * as F from "./game/fights.js?v=k3";
import { Look } from "./game/look.js?v=k3";
import { ready as moment } from "./game/comic.js?v=k3";
import { Sound } from "./game/sound.js?v=k3";
import { Sfx } from "./game/sfx.js?v=k3";
import { kit, grain, wordsOn } from "./game/kit.js?v=k3";

const Fights = F.Fights || F.default || F;
const root = document.querySelector("[data-game]");
const q = (n) => root.querySelector(`[data-${n}]`);
const stage = q("stage");
const canvas = q("canvas");

const band = new Sound();
if (band.attach) band.attach(document);
const sfx = new Sfx(band);
// One thing to call for both: noises from one, everything about tunes from the other.
const both = new Proxy(sfx, { get: (o, k) => { const v = k in o ? o[k] : band[k]; return typeof v === "function" ? v.bind(k in o ? o : band) : v; } });

// The title comes up as soon as its own pictures are here. The rest follows while you look at it, and whoever's quicker than that waits for it.
const pictures = [Look.load(), Look.wantBack("title")]; // asked for before anything's drawn
// And its letters, or a button comes up with no word on it. A line that never brings them doesn't hold the game up for ever.
const letters = Promise.race([Promise.all(["Small", "Big", "Mid", "Tall", "Huge", "Giant"].map((f) => document.fonts.load(`12px "Dawnspire ${f}"`, "Set off"))), new Promise((ok) => { setTimeout(ok, 6000); })]).catch(() => {});
pictures.push(letters);
const rest = Fights.mount(root, { sound: both });
let here = false; rest.then(() => { here = true; });
await Promise.all([...pictures, new URLSearchParams(window.location.search).has("moment") ? rest : null]);
const game = new Game(root, { band, sfx });
// Then what's needed first once you set off: whoever paints the ground, and the first morning's pictures if you haven't seen them.
rest.then(() => { Look.wake(); if (!game.past.wokeOnce) moment("opening"); });
for (const [o, k] of [[game, "resume"], [game, "begin"], [game.ui, "who"]]) { const go = o[k].bind(o); o[k] = (...a) => (here ? go(...a) : rest.then(() => go(...a))); }

/* ---------- the picture ---------- */

// A whole number of screen pixels to each of ours, as big as leaves
// eleven tiles across and twelve down. One size of dot, everywhere.
const painted = () => game.mode === "title" || !!game.cut;
let was = null;
let mine = 0; // the size of a dot on the map
const fit = () => {
  was = painted();
  // The dot's size comes from the whole page, never from what the bar leaves: the bar is
  // made of dots too, and the two would keep nudging each other.
  let [w, h] = [root.clientWidth, root.clientHeight];
  if (!w || !h || !stage.clientHeight) return;
  const dpr = window.devicePixelRatio || 1;
  // A big window shows more of the place, not bigger dots: about a whole room (grain() in kit.js).
  // The picture has three dots to two of the code's units, so a unit is one and a half of them, and the words are made of the very same dots.
  const p = grain(w, h, { real: dpr, whole: was }), n = 1.5 * p;
  const scale = n / dpr, k = wordsOn(p, dpr);
  // A fight can pick its own size, so it comes back after it.
  mine = k / dpr;
  if (!root.querySelector(".lf") && root.dot !== mine) kit(root, { k });
  [w, h] = [stage.clientWidth, stage.clientHeight];
  game.ui.wide = w;
  game.ui.tall = h;
  const [vw, vh] = [Math.ceil((w * dpr) / n), Math.ceil((h * dpr) / n)];
  if (game.view.w === vw && game.view.h === vh && game.ui.scale === scale) return;
  game.view.size(vw, vh);
  game.ui.scale = scale;
  // As many screen pixels as it has dots, a whole number to each. An odd number of units has half a dot over, and a picture squeezed by that much would lose a row.
  canvas.style.width = `${(canvas.width * p) / dpr}px`;
  canvas.style.height = `${(canvas.height * p) / dpr}px`;
  game.snapCam();
  // A picture that's changed size has been wiped, so it's drawn again before anybody sees it empty.
  if (game.view.ctx && game.mode && game.mode !== "fight") game.draw();
};
new ResizeObserver(fit).observe(stage);
fit();

// A pointer over anything that does something.
let over = null;
stage.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const r = canvas.getBoundingClientRect();
  const hot = game.over((e.clientX - r.left) / game.ui.scale, (e.clientY - r.top) / game.ui.scale);
  if (hot !== over) { over = hot; canvas.style.cursor = hot ? "pointer" : ""; }
});

/* ---------- sound ---------- */

const button = q("sound");
const say = () => { button.setAttribute("aria-pressed", String(!band.quiet)); button.textContent = band.quiet ? "sound off" : "sound on"; };
const flip = () => { both.mute(!band.quiet); try { localStorage.setItem("dawnspire-quiet", band.quiet ? "1" : "0"); } catch { /* this visit */ } say(); };
try { const s = localStorage.getItem("dawnspire-quiet"); if (s) band.mute(s === "1"); } catch { /* default */ }
say();
button.addEventListener("click", (e) => { e.stopPropagation(); flip(); root.focus({ preventScroll: true }); });
root.addEventListener("pointerup", () => sfx.wake());

/* ---------- keys ---------- */

const WAY = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", w: "u", s: "d", a: "l", d: "r" };
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
  if (e.target.matches && e.target.matches("input")) { if (e.key === "Escape") e.target.blur(); return; }
  if (root.querySelector(".lf, .lf-sheet")) return; // the fights have their own
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const { ui } = game;
  sfx.wake();
  if (key === "m") { flip(); return; }
  if (ui.open) {
    const list = [...q("sheetin").querySelectorAll("button:not(:disabled), input")];
    const i = list.indexOf(document.activeElement);
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[key];
    if (by && list.length) { list[(i + by + list.length) % list.length].focus(); e.preventDefault(); } else if (key === "Escape" && ui.back) ui.back();
    else if (key === "z" && document.activeElement && document.activeElement.click) { document.activeElement.click(); e.preventDefault(); }
    return;
  }
  const way = WAY[key];
  if (way) { ui.touch = false; if (!e.repeat) game.press(way); } else if (key === "z" || key === "Enter" || key === " ") {
    if (document.activeElement && document.activeElement !== root && document.activeElement.matches("button")) return;
    if (!e.repeat) game.act();
  } else if (key === "x" || key === "Shift") game.running = true;
  else if (key === "t") game.flipTorch();
  else if (key === "c") ui.showBag();
  else if (key === "p") ui.showMap();
  else if (key === "Escape") ui.showMenu(flip, () => band.quiet); else return;
  e.preventDefault();
});
document.addEventListener("keyup", (e) => { const key = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (WAY[key]) game.lift(WAY[key]); if (key === "x" || key === "Shift") game.running = false; });
window.addEventListener("blur", () => game.letGo());
stage.addEventListener("contextmenu", (e) => e.preventDefault());

/* ---------- the clock ---------- */

const FRAME = 1000 / 60;
let last = 0;
let owed = 0;
const loop = (now) => {
  requestAnimationFrame(loop);
  if (document.hidden) { last = now; return; }
  if (painted() !== was || (root.dot !== mine && !root.querySelector(".lf"))) fit();
  owed = Math.min(owed + now - (last || now), FRAME * 6);
  last = now;
  let moved = false;
  while (owed >= FRAME - 0.5) { game.update(); owed -= FRAME; moved = true; }
  if (moved && game.mode !== "fight") { game.ui.step(); game.draw(); } else if (moved && game.fade > 0) game.draw();
};
document.addEventListener("visibilitychange", () => { if (document.hidden) game.letGo(); });
window.addEventListener("pagehide", () => game.save());
game.title();
requestAnimationFrame(loop);
window.__dawnspire = game; // for looking under the floor
document.documentElement.classList.add("is-up");
