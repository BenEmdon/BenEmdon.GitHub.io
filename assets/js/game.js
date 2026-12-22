/*
  The game page: Lamplight Keep.

  The game lives in assets/js/game/. This file starts it, feeds it keys
  and taps, sizes its picture to whole screen pixels, keeps the list of who has been met.
*/

import { setUpPage } from "./game/page.js?v=k2";
import { Game } from "./game/play.js?v=k2";
import { Sound } from "./game/sound.js?v=k2";
import { FOES, FOE_IDS, AREAS } from "./game/foes.js?v=k2";
import { TYPES, weakTo } from "./game/cards.js?v=k2";
import { draw, trim } from "./game/beasts.js?v=k2";
import { paint, tables } from "./game/pixels.js?v=k2";

/* ---------- the game ---------- */

function setUpGame() {
  const root = document.querySelector("[data-game]");
  const stage = root.querySelector("[data-game-stage]");
  const canvas = root.querySelector("[data-game-canvas]");
  const sound = new Sound();
  const game = new Game(root, sound);

  // Whole screen pixels to a cell, always. A room wants to be big enough
  // to tap, a fight wants to be wide enough for three.
  const fit = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    const fighting = !!(game.fight && game.stand);
    const [cw, ch] = game.cut ? [170, 118] : fighting ? [176, 126] : [176, 150];
    const n = Math.max(1, Math.floor(Math.min((w * dpr) / cw, (h * dpr) / ch)));
    const vw = Math.min(480, Math.ceil((w * dpr) / n));
    const vh = Math.min(480, Math.ceil((h * dpr) / n));
    const scale = n / dpr;
    if (game.view.buf.w === vw && game.view.buf.h === vh && game.view.scale === scale) return;
    game.view.size(vw, vh);
    game.view.scale = scale;
    canvas.style.width = `${vw * scale}px`;
    canvas.style.height = `${vh * scale}px`;
    if (fighting) game.ui.fightPaint();
    else if (game.place) game.snapCam();
    if (fighting && game.view.walls) game.view.walls.clear();
  };
  new ResizeObserver(fit).observe(stage);
  fit();

  /* sound: from the first press, unless it was turned off last time */
  const soundButton = root.querySelector("[data-game-sound]");
  try { sound.quiet = localStorage.getItem("lamplight-quiet") === "1"; } catch { /* default */ }
  const showSound = () => { soundButton.setAttribute("aria-pressed", String(!sound.quiet)); soundButton.textContent = sound.quiet ? "sound off" : "sound on"; };
  showSound();
  const flipSound = () => {
    sound.mute(!sound.quiet);
    try { localStorage.setItem("lamplight-quiet", sound.quiet ? "1" : "0"); } catch { /* this visit */ }
    showSound();
  };
  root.addEventListener("pointerup", () => sound.wake());
  root.addEventListener("click", () => sound.wake());
  soundButton.addEventListener("click", (e) => { e.stopPropagation(); flipSound(); });
  soundButton.addEventListener("pointerup", (e) => e.stopPropagation());

  /* full size: fills the window, since a phone won't give a page the screen */
  const bigButton = root.querySelector("[data-game-big]");
  const big = (on) => {
    root.classList.toggle("is-big", on);
    document.documentElement.classList.toggle("has-big-game", on);
    bigButton.setAttribute("aria-pressed", String(on));
    bigButton.textContent = on ? "back to page" : "full size";
    fit();
    root.focus({ preventScroll: true });
  };
  bigButton.addEventListener("click", (e) => { e.stopPropagation(); big(!root.classList.contains("is-big")); });

  /* keys */
  const WALK = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", w: "u", s: "d", a: "l", d: "r" };
  const LONG = { u: "up", d: "down", l: "left", r: "right" };
  // The game has the keyboard when it's focused, or when nothing is and
  // it's what you're looking at.
  const mine = () => {
    const at = document.activeElement;
    if (root.contains(at)) return true;
    if (at && at !== document.body) return false;
    if (root.classList.contains("is-big")) return true;
    const r = stage.getBoundingClientRect();
    return game.mode !== "title" && r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4;
  };
  document.addEventListener("keydown", (e) => {
    if (e.target.matches && e.target.matches("input")) { if (e.key !== "Enter" && e.key !== "Escape") { e.stopPropagation(); return; } e.target.blur(); root.focus({ preventScroll: true }); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || !mine()) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const { ui } = game;
    ui.touch = false;
    const way = WALK[key];
    let used = true;
    if (way) {
      if (ui.lines) { /* somebody's talking */ }
      else if (!ui.move(LONG[way])) { if (!e.repeat) game.press(way); }
    } else if (key === "z" || key === "Enter" || key === " ") {
      const at = document.activeElement;
      if (at && at.closest && at.closest(".game__tray, .game__walk")) { sound.wake(); return; }
      if (!e.repeat) ui.press();
    } else if (key === "x" || key === "Backspace") {
      if (game.mode === "walk" && !ui.open && !game.fight) game.running = true;
      else if (!e.repeat) ui.cancel();
    } else if (key === "Escape") {
      if (ui.sheetOn && ui.back) ui.back();
      else if (game.throwing) game.aimPebble();
      else if (root.classList.contains("is-big")) big(false);
      else used = false;
    } else if (key === "Shift") { game.running = true; used = false; }
    else if (key === "e" && game.fight) { if (!e.repeat) ui.endTurn(); }
    else if (key === "v" && !game.fight) { if (!e.repeat) game.pebbleAhead(); }
    else if (key === "l" && !game.fight) { if (!e.repeat) game.flipLantern(); }
    else if (key === "c") { if (!e.repeat) ui.showBag(); }
    else if (key === "m") flipSound();
    else if (/^[1-9]$/.test(key) && game.fight && !ui.open) ui.focusHand(Number(key) - 1);
    else if (/^[1-9]$/.test(key)) used = root.contains(document.activeElement);
    else used = false;
    if (used) { if (key !== "m") sound.wake(); e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener("keyup", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (WALK[key]) game.lift(WALK[key]);
    if (key === "x" || key === "Shift") game.running = false;
  });
  window.addEventListener("blur", () => game.letGo());

  /* arrows on the screen, for anybody who'd rather */
  const pad = root.querySelector("[data-game-pad]");
  const padButton = root.querySelector("[data-game-arrows]");
  const showPad = (on) => { pad.hidden = !on; root.classList.toggle("has-pad", on); padButton.setAttribute("aria-pressed", String(on)); };
  let padOn = false;
  try { padOn = localStorage.getItem("lamplight-arrows") === "1"; } catch { /* default */ }
  showPad(padOn);
  padButton.addEventListener("click", (e) => { e.stopPropagation(); padOn = !padOn; showPad(padOn); try { localStorage.setItem("lamplight-arrows", padOn ? "1" : "0"); } catch { /* this visit */ } });
  let held = null;
  const hold = (way) => { if (way === held) return; if (held) game.lift(held); held = way; pad.dataset.way = way || ""; if (way && !game.ui.open && !game.fight) game.press(way); };
  const steer = (e) => {
    const r = pad.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(x, y) < r.width * 0.1) { hold(null); return; }
    hold(Math.abs(x) > Math.abs(y) ? (x > 0 ? "r" : "l") : y > 0 ? "d" : "u");
  };
  pad.addEventListener("pointerdown", (e) => { e.preventDefault(); if (pad.setPointerCapture) pad.setPointerCapture(e.pointerId); steer(e); });
  pad.addEventListener("pointermove", (e) => { if (held || e.buttons) steer(e); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(n, () => hold(null));
  for (const el of [pad, stage]) el.addEventListener("contextmenu", (e) => e.preventDefault());

  /* the clock it runs on */
  let seen = true;
  new IntersectionObserver((entries) => { seen = entries[entries.length - 1].isIntersecting; sound.look(!seen || document.hidden); }).observe(root);
  document.addEventListener("visibilitychange", () => { sound.look(document.hidden || !seen); game.letGo(); });
  let last = 0;
  let owed = 0;
  const STEP = 1000 / 60;
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (!seen || document.hidden) { last = now; return; }
    owed = Math.min(owed + now - (last || now), STEP * 6);
    last = now;
    let moved = false;
    while (owed >= STEP - 0.5) { game.update(); game.ui.step(); owed -= STEP; moved = true; }
    if (moved) { fit(); game.draw(); }
  };
  game.draw();
  requestAnimationFrame(loop);
  return game;
}

/* ---------- who has been met ---------- */

const lit = tables({})[2];

function setUpAlmanac(game) {
  const list = document.querySelector("[data-almanac]");
  const line = document.querySelector("[data-almanac-line]");
  const hidden = lit.map((v, i) => (i ? 0xff6e2515 : v)); // one flat cobalt, the shape and no more
  const home = (id) => AREAS.find((a) => a.foes.includes(id) || a.boss === id) || AREAS[0];
  let was = "";
  const show = () => {
    const { met } = game.past;
    const now = JSON.stringify(met);
    if (now === was) return;
    was = now;
    const count = FOE_IDS.filter((id) => met[id]).length;
    line.textContent = count ? `${count} of ${FOE_IDS.length} met.` : "Nobody you've met yet.";
    list.innerHTML = "";
    for (const id of FOE_IDS) {
      const f = FOES[id];
      const li = document.createElement("li");
      li.className = met[id] ? "is-met" : "";
      const c = document.createElement("canvas");
      paint(c, trim(draw(id, { t: 0.1, type: f.type }, f.boss ? 0.4 : 0.52)), met[id] ? lit : hidden);
      c.style.width = `${c.width * 2}px`;
      c.setAttribute("aria-hidden", "true");
      const name = document.createElement("b");
      name.textContent = met[id] ? f.name : "?";
      const note = document.createElement("span");
      note.textContent = met[id] ? f.note : f.boss ? "Behind a big door." : `Somewhere in ${home(id).name.replace("The", "the")}.`;
      li.append(c, name, note);
      if (met[id]) { const how = document.createElement("small"); how.textContent = f.types.map((t) => TYPES[t].name).join(" and ") + (weakTo(f.types).length ? `, weak to ${weakTo(f.types).map((t) => TYPES[t].name.toLowerCase()).join(", ")}` : ""); li.append(how); }
      list.append(li);
    }
  };
  show();
  setInterval(show, 2000);
  const chart = document.querySelector("[data-chart]");
  if (chart) { chart.innerHTML = game.ui.chart(); game.ui.icons(chart); }
}

/* ---------- go ---------- */

window.__lamplight = setUpPage("raising the castle", () => { // for looking under the floor
  const game = setUpGame();
  setUpAlmanac(game);
  return game;
});
