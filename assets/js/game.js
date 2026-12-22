/*
  The game page: Lamplight Below, and the page furniture around it.

  The game lives in assets/js/game/. This file starts it, feeds it keys
  and thumbs, sizes its picture to whole screen pixels, tells it whether
  it's day or night, and keeps the list of who has been met. The theme
  toggle, clock and keys legend are wired the way the music page wires
  them.
*/

import { createThemeScene } from "./theme-scene.js";
import { animateWordmark, setUpStaticWordmark } from "./wordmark.js";
import { runBoot, registerTask } from "./boot.js?v=20261122s";
import { Game } from "./game/play.js?v=g1";
import { Sound } from "./game/sound.js?v=g1";
import { SHADES } from "./game/cards.js?v=g1";
import { SHADE_IDS, shade } from "./game/art.js?v=g1";
import { paint, tables } from "./game/pixels.js?v=g1";

const bootT0 = performance.now();
let clockDone;
const clockTask = new Promise((r) => { clockDone = r; });
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- theme ---------- */

const MODES = ["system", "light", "dark"];
const storedMode = () => {
  try { const s = localStorage.getItem("theme"); return MODES.includes(s) ? s : "system"; } catch { return "system"; }
};
let mode = storedMode();
const isDark = () => mode === "dark" || (mode === "system" && systemDark.matches);
const themeWatchers = [];

function setUpTheme() {
  const work = registerTask("painting theme scene");
  let cycled = false;
  const controls = [...document.querySelectorAll("[data-theme-scene-control]")].map((el) => ({
    button: el.querySelector("[data-theme-scene-button]"),
    word: el.querySelector("[data-theme-scene-current]"),
    scene: createThemeScene(el.querySelector("[data-theme-scene]"), { dark: isDark() }),
    shown: false,
    timer: 0,
  }));
  const next = () => (!cycled && mode === "system" ? (isDark() ? "light" : "dark") : MODES[(MODES.indexOf(mode) + 1) % MODES.length]);
  const apply = () => {
    if (mode === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = mode;
    for (const c of controls) {
      c.word.textContent = mode;
      c.word.hidden = !c.shown;
      c.button.setAttribute("aria-label", `Theme: ${mode}. Activate to switch to ${next()}`);
      c.scene.setDark(isDark(), reduced.matches);
    }
    themeWatchers.forEach((f) => f());
  };
  systemDark.addEventListener("change", () => { if (mode === "system") apply(); });
  for (const c of controls) {
    c.button.addEventListener("click", () => {
      mode = next();
      cycled = true;
      c.shown = true;
      try { localStorage.setItem("theme", mode); } catch { /* holds for this visit */ }
      apply();
      clearTimeout(c.timer);
      c.timer = setTimeout(() => { c.shown = false; apply(); }, 2500);
    });
  }
  apply();
  work.complete();
}

/* ---------- clock ---------- */

function setUpClock() {
  const clock = document.querySelector("[data-clock]");
  if (!clock) { clockDone({ value: "no clock" }); return; }
  const hours = document.querySelector("[data-clock-hours]");
  const minutes = document.querySelector("[data-clock-minutes]");
  const time = document.querySelector("[data-clock-time]");
  const ottawa = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const tick = () => {
    const now = new Date();
    const p = Object.fromEntries(ottawa.formatToParts(now).map(({ type, value }) => [type, value]));
    hours.textContent = p.hour;
    minutes.textContent = p.minute;
    time.dateTime = `${p.hour}:${p.minute}`;
    clock.hidden = false;
    clockDone({ value: `ottawa ${p.hour}:${p.minute}` });
    setTimeout(tick, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()));
  };
  tick();
}

/* ---------- the page's own keys ---------- */

function setUpKeys() {
  const sections = document.querySelectorAll(".section");
  const keys = document.querySelector("[data-keys]");
  const toggle = document.querySelector("[data-keys-toggle]");
  let jumping = 0;
  const frame = (s) => sections.forEach((o) => o.classList.toggle("is-active", o === s));
  const line = new IntersectionObserver((entries) => {
    if (performance.now() < jumping) return;
    const now = entries.filter((e) => e.isIntersecting).pop();
    if (now) frame(now.target);
  }, { rootMargin: "-33.333% 0px -66.667% 0px" });
  sections.forEach((s) => line.observe(s));
  const show = (open) => { keys.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); };
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    if (/^(input|textarea|select)$/i.test(e.target.tagName)) return;
    const n = Number(e.key);
    if (e.key !== " " && Number.isInteger(n) && n >= 1 && n <= sections.length) {
      const s = sections[n - 1];
      s.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "start" });
      jumping = performance.now() + (reduced.matches ? 0 : 1000);
      frame(s);
      history.replaceState(null, "", `${location.search}#${s.querySelector("[id]").id}`);
    } else if (e.key === "t") document.querySelector("[data-theme-scene-button]")?.click();
    else if (e.key === "?") show(keys.hidden);
    else if (e.key === "Escape") show(false);
    else return;
    e.preventDefault();
  });
  toggle.addEventListener("click", () => show(keys.hidden));
}

/* ---------- the game ---------- */

function setUpGame() {
  const root = document.querySelector("[data-game]");
  const stage = root.querySelector("[data-game-stage]");
  const canvas = root.querySelector("[data-game-canvas]");
  const sound = new Sound();
  const game = new Game(root, sound);
  game.setNight(isDark(), true);
  themeWatchers.push(() => game.setNight(isDark(), reduced.matches));

  // Whole screen pixels to a cell, always, and as many cells as fit.
  const fit = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    const n = Math.max(1, Math.floor(Math.min((w * dpr) / 164, (h * dpr) / 126)));
    const vw = Math.min(400, Math.ceil((w * dpr) / n));
    const vh = Math.min(300, Math.ceil((h * dpr) / n));
    game.view.size(vw, vh);
    canvas.style.width = `${(vw * n) / dpr}px`;
    canvas.style.height = `${(vh * n) / dpr}px`;
    if (game.place && !game.meet && game.mode !== "title") [game.cam.x, game.cam.y] = game.camGoal();
  };
  new ResizeObserver(fit).observe(stage);
  fit();

  /* sound: on from the first press, unless it was turned off last time */
  const soundButton = root.querySelector("[data-game-sound]");
  let quiet = false;
  try { quiet = localStorage.getItem("lamplight-quiet") === "1"; } catch { /* default */ }
  const showSound = () => { soundButton.setAttribute("aria-pressed", String(!quiet)); soundButton.textContent = quiet ? "sound off" : "sound on"; };
  showSound();
  const wake = () => { if (!quiet) sound.start(); };
  root.addEventListener("pointerup", wake);
  root.addEventListener("keydown", wake);
  const flipSound = () => {
    quiet = !quiet;
    try { localStorage.setItem("lamplight-quiet", quiet ? "1" : "0"); } catch { /* this visit */ }
    showSound();
    if (quiet) sound.stop();
    else sound.start();
  };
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
  const WALK = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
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
    if (e.metaKey || e.ctrlKey || e.altKey || !mine()) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const ui = game.ui;
    ui.touch = false;
    const way = WALK[key];
    let used = true;
    if (way) {
      if (ui.lines) { /* a word in progress holds you where you are */ }
      else if (!ui.move(way)) { game.keys.add(way); game.stick = null; }
    } else if (key === "z" || key === "Enter" || key === " ") {
      const at = document.activeElement;
      const tray = at && at.closest && at.closest(".game__tray");
      if (tray) return;
      if (!e.repeat) ui.press();
    } else if (key === "x" || key === "Backspace") {
      if (game.mode === "walk" && !ui.open && !game.meet) game.keys.add("run");
      else if (!e.repeat) ui.cancel();
    } else if (key === "Escape") {
      if (ui.sheetOn && ui.back) ui.back();
      else if (root.classList.contains("is-big")) big(false);
      else used = false;
    } else if (key === "Shift") { game.keys.add("run"); used = false; }
    else if (key === "e" && game.meet) { if (!e.repeat) ui.endTurn(); }
    else if (key === "c") ui.bag();
    else if (key === "m") flipSound();
    else if (/^[1-9]$/.test(key) && game.meet && !ui.open) { ui.select(Number(key) - 1); ui.focusHand(Number(key) - 1); }
    else if (/^[1-9]$/.test(key)) used = root.contains(document.activeElement);
    else used = false;
    if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener("keyup", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (WALK[key]) game.keys.delete(WALK[key]);
    if (key === "x" || key === "Shift") game.keys.delete("run");
  });
  const letGo = () => { game.keys.clear(); game.stick = null; };
  window.addEventListener("blur", letGo);

  /* thumbs: the pad is one piece, so a thumb can roll round it */
  const pad = root.querySelector("[data-game-pad]");
  const steer = (e) => {
    const r = pad.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(x, y) < r.width * 0.1) { game.stick = null; pad.dataset.way = ""; return; }
    // Four ways, with narrow diagonals between them.
    const a = Math.atan2(y, x);
    const eighth = Math.PI / 8;
    const part = (centre, spread) => Math.abs(Math.atan2(Math.sin(a - centre), Math.cos(a - centre))) < spread;
    let way = [0, 0];
    if (part(0, eighth * 1.5)) way = [1, 0];
    else if (part(Math.PI, eighth * 1.5)) way = [-1, 0];
    else if (part(Math.PI / 2, eighth * 1.5)) way = [0, 1];
    else if (part(-Math.PI / 2, eighth * 1.5)) way = [0, -1];
    else way = [Math.sign(x), Math.sign(y)];
    game.stick = way;
    pad.dataset.way = way.join();
  };
  pad.addEventListener("pointerdown", (e) => { e.preventDefault(); if (pad.setPointerCapture) pad.setPointerCapture(e.pointerId); steer(e); });
  pad.addEventListener("pointermove", (e) => { if (game.stick || e.buttons) steer(e); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(n, () => { game.stick = null; pad.dataset.way = ""; });
  const a = root.querySelector("[data-game-a]");
  const b = root.querySelector("[data-game-b]");
  a.addEventListener("click", (e) => { e.stopPropagation(); game.ui.press(); });
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); game.keys.add("run"); b.classList.add("is-down"); });
  for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, () => { game.keys.delete("run"); b.classList.remove("is-down"); });
  for (const el of [pad, a, b, stage]) el.addEventListener("contextmenu", (e) => e.preventDefault());

  /* the clock it runs on */
  let seen = true;
  new IntersectionObserver((entries) => { seen = entries[entries.length - 1].isIntersecting; sound.pause(!seen || document.hidden); }).observe(root);
  document.addEventListener("visibilitychange", () => { sound.pause(document.hidden || !seen); letGo(); });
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
    if (moved) game.draw();
  };
  game.draw();
  requestAnimationFrame(loop);
  return game;
}

/* ---------- who has been met ---------- */

function setUpAlmanac(game) {
  const list = document.querySelector("[data-almanac]");
  const line = document.querySelector("[data-almanac-line]");
  const word = ["", "met", "lit", "wish granted"];
  const lit = tables({ below: true })[2];
  const hidden = lit.map((v, i) => (i ? 0xff6e2515 : v)); // one flat cobalt, the shape and no more
  let was = "";
  const show = () => {
    const met = game.past.met;
    const now = JSON.stringify(met);
    if (now === was) return;
    was = now;
    const count = SHADE_IDS.filter((id) => met[id]).length;
    const kind = SHADE_IDS.filter((id) => met[id] === 3).length;
    line.textContent = count ? `${count} of ${SHADE_IDS.length} met, ${kind} sent home happy.` : "Nobody you've met yet.";
    list.innerHTML = "";
    for (const id of SHADE_IDS) {
      const li = document.createElement("li");
      li.className = met[id] ? "is-met" : "";
      const c = document.createElement("canvas");
      paint(c, shade(id), met[id] ? lit : hidden);
      c.setAttribute("aria-hidden", "true");
      const name = document.createElement("b");
      name.textContent = met[id] ? SHADES[id].name : "?";
      const note = document.createElement("span");
      note.textContent = met[id] ? SHADES[id].note : SHADES[id].boss ? "Behind a big door." : `Somewhere on floor ${SHADES[id].floor + 1}.`;
      li.append(c, name, note);
      if (met[id]) { const how = document.createElement("small"); how.textContent = word[met[id]]; li.append(how); }
      list.append(li);
    }
  };
  show();
  setInterval(show, 2000);
}

/* ---------- go ---------- */

const wordmark = document.querySelector(".wordmark");
document.fonts.ready.then(() => wordmark?.classList.add("is-booting"));
animateWordmark(wordmark, reduced);
if (wordmark && !window.matchMedia("(hover: hover)").matches) setUpStaticWordmark(wordmark);
setUpTheme();
setUpClock();
setUpKeys();
const started = performance.now();
const game = setUpGame();
setUpAlmanac(game);
const took = performance.now() - started;
window.__lamplight = game; // for looking under the floor

runBoot(
  [
    { label: "digging temple", promise: Promise.resolve(took), format: (ms) => `${Math.round(ms)} ms` },
    { label: "syncing clock", promise: clockTask, format: (r) => r.value },
    { label: "self-hosted fonts", promise: Promise.resolve(), format: () => "loaded statically" },
  ],
  { t0: bootT0 }
);
