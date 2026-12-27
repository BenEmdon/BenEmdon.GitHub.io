/*
  What's new (changes.html). The words are in the page itself. This gives it the
  game's dots and boxes, paints a bit of night sky, and marks the version you
  last played, going by the log the game keeps on this device (log.js).
*/
import { kit, dotFor } from "./kit.js?v=k3";

const root = document.body;
const sky = root.querySelector("[data-sky]");
const NIGHT = ["#201830", "#18203c", "#26345c", "#3a5282", "#587aa8"];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const HIGH = 132; // dots
let was = "";

// Lightest along a line under the words, and gone into the page's own dark at both ends.
function paint(w, dot) {
  const c = sky.getContext("2d");
  sky.width = w;
  sky.height = HIGH;
  Object.assign(sky.style, { width: `${w * dot}px`, height: `${HIGH * dot}px` });
  for (let y = 0; y < HIGH; y += 1) {
    const glow = y < 96 ? (y / 96) ** 1.6 : 1 - (y - 96) / (HIGH - 96);
    for (let x = 0; x < w; x += 1) {
      const n = Math.min(NIGHT.length - 1, Math.floor(glow * (NIGHT.length - 1.4) + (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16));
      if (n > 0) { c.fillStyle = NIGHT[n]; c.fillRect(x, y, 1, 1); }
    }
  }
  let s = 7;
  const roll = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < w / 5; i += 1) {
    const x = Math.floor(roll() * w);
    const y = Math.floor(roll() ** 1.5 * 84);
    c.fillStyle = roll() < 0.25 ? "#f6ecd0" : "#86a6c8";
    c.fillRect(x, y, 1, 1);
    if (roll() < 0.12) { c.fillStyle = "#86a6c8"; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); c.fillStyle = "#f6ecd0"; c.fillRect(x, y, 1, 1); }
  }
}

function fit() {
  const w = document.documentElement.clientWidth;
  const it = dotFor(w, window.innerHeight);
  const now = `${w} ${it.dot}`;
  if (now === was) return; // a phone's bars sliding away isn't a new size
  was = now;
  kit(root, { k: it.k });
  paint(Math.ceil(w / it.dot), it.dot);
}

function mark() {
  let log = null;
  try { log = JSON.parse(localStorage.getItem("dawnspire.log")); } catch { /* private window */ }
  const last = log && [log.now, ...(log.old || [])].find((r) => r && /^v\d/.test(r.head));
  const at = last && document.getElementById(last.head.split(" ")[0]);
  if (!at) return;
  const tag = document.createElement("span");
  tag.className = "ch-you k-tag k-coral";
  tag.textContent = "you last played here";
  at.querySelector("time").after(tag);
}

// Every version's news is on a sheet of parchment of its own.
for (const u of root.querySelectorAll("section > ol > li > ul")) u.classList.add("k-box", "k-cream");
fit();
mark();
window.addEventListener("resize", fit);
