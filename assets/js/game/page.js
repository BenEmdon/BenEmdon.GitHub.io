/*
  What the game page and its tunes page share with the rest of the site:
  the theme toggle, the clock, the keys legend, the wordmark and the boot
  lines, wired the way the music page wires them.
*/

import { createThemeScene } from "../theme-scene.js";
import { animateWordmark, setUpStaticWordmark } from "../wordmark.js";
import { runBoot, registerTask } from "../boot.js?v=20261122s";

const bootT0 = performance.now();
let clockDone;
const clockTask = new Promise((r) => { clockDone = r; });
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- theme ---------- */

const MODES = ["system", "light", "dark"];
const storedMode = () => {
  try { const s = localStorage.getItem("theme"); return MODES.includes(s) ? s : "system"; } catch { return "system"; }
};
let mode = storedMode();
export const isDark = () => mode === "dark" || (mode === "system" && systemDark.matches);
export const themeWatchers = [];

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

/* ---------- all of it ---------- */

export function setUpPage(label, work) {
  const wordmark = document.querySelector(".wordmark");
  document.fonts.ready.then(() => wordmark?.classList.add("is-booting"));
  animateWordmark(wordmark, reduced);
  if (wordmark && !window.matchMedia("(hover: hover)").matches) setUpStaticWordmark(wordmark);
  setUpTheme();
  setUpClock();
  setUpKeys();
  const started = performance.now();
  const made = work();
  const took = performance.now() - started;
  runBoot(
    [
      { label, promise: Promise.resolve(took), format: (ms) => `${Math.round(ms)} ms` },
      { label: "syncing clock", promise: clockTask, format: (r) => r.value },
      { label: "self-hosted fonts", promise: Promise.resolve(), format: () => "loaded statically" },
    ],
    { t0: bootT0 }
  );
  return made;
}
