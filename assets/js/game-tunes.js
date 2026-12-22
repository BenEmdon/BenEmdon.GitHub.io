/*
  Every tune in the game on one page, on the game's own player, so what
  you hear here is what you hear there. Each one's drawn as its melody:
  a square for every note, higher for higher. Press the drawing to hear
  it from there.
*/

import { setUpPage, themeWatchers } from "./game/page.js?v=k1";
import { Sound } from "./game/sound.js?v=m1";
import { TUNES, tuneSteps } from "./game/tunes.js?v=m1";

const GROUPS = [
  ["the road", ["kingdom", "seaside", "desert", "forest", "field"]],
  ["the castle", ["grounds", "halls", "cellars", "tower"]],
  ["fights", ["fight", "duel", "boss", "umber"]],
  ["the story", ["title", "story", "camp", "roof", "won"]],
];

setUpPage("tuning up", () => {
  const root = document.querySelector("[data-tunes]");
  const sound = new Sound();
  const rows = new Map();
  let on = null;
  const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const secs = (t) => (tuneSteps(t) * 60) / t.tempo / 4;

  root.innerHTML = GROUPS.map(([title, ids]) => `<h3 class="tunes__group">${title}</h3>
    <ul class="tunes">${ids.map((id) => `<li data-id="${id}">
      <button type="button" class="gbtn tunes__play" data-play></button>
      <div><b>${TUNES[id].name}</b><span>${TUNES[id].where}${TUNES[id].by === "New" ? "" : `. ${TUNES[id].by}`}</span></div>
      <small data-time></small>
      <canvas class="tunes__roll" data-roll height="26" aria-hidden="true"></canvas>
    </li>`).join("")}</ul>`).join("");

  for (const li of root.querySelectorAll("li")) {
    const t = TUNES[li.dataset.id];
    const lead = t.parts.flatMap((p) => p.notes.filter((n) => n.lead));
    const low = Math.min(...lead.map((n) => n.midi));
    const high = Math.max(...lead.map((n) => n.midi));
    rows.set(li.dataset.id, { li, t, lead, low, high, steps: tuneSteps(t), seconds: secs(t), roll: li.querySelector("[data-roll]"), time: li.querySelector("[data-time]"), at: -1 });
  }

  const draw = (row, at) => {
    const { roll, lead, low, high, steps } = row;
    const wide = Math.max(60, Math.round(roll.clientWidth / 2)); // two screen pixels to one of these
    if (roll.width !== wide) roll.width = wide;
    const c = roll.getContext("2d");
    const css = getComputedStyle(roll);
    c.clearRect(0, 0, wide, roll.height);
    const gap = (roll.height - 2) / Math.max(1, high - low);
    for (const n of lead) {
      const x = Math.floor((n.step / steps) * wide);
      const w = Math.max(1, Math.floor(((n.step + n.len) / steps) * wide) - x - (n.len > 2 ? 1 : 0));
      c.fillStyle = css.getPropertyValue(x / wide <= at ? "--gold" : "--ink-soft");
      c.fillRect(x, Math.round((high - n.midi) * gap), w, 2);
    }
  };
  const drawAll = () => { for (const [id, row] of rows) draw(row, id === on ? row.at : -1); };

  const show = () => {
    for (const [id, { li, t, seconds, time: small }] of rows) {
      const mine = id === on;
      const play = li.querySelector("[data-play]");
      li.classList.toggle("is-on", mine);
      play.textContent = mine ? "stop" : "play";
      play.setAttribute("aria-pressed", String(mine));
      play.setAttribute("aria-label", `${mine ? "Stop" : "Play"} ${t.name}`);
      if (!mine) small.textContent = time(seconds);
    }
  };
  const start = (id, at = 0) => {
    on = id;
    sound.wake();
    sound.jump(id, at);
    show();
    drawAll();
  };
  root.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    const { id } = li.dataset;
    if (e.target.closest("[data-play]")) {
      if (on === id) { on = null; sound.scene(null); show(); drawAll(); } else start(id);
    } else if (e.target.closest("[data-roll]")) {
      const box = e.target.getBoundingClientRect();
      start(id, Math.max(0, Math.min(0.999, (e.clientX - box.left) / box.width)) * rows.get(id).seconds);
    }
  });

  const tick = () => {
    requestAnimationFrame(tick);
    const row = rows.get(on);
    if (!row) return;
    const live = sound.deck && sound.deck.id === on;
    row.time.textContent = live ? `${time(sound.where())} / ${time(row.seconds)}` : "one moment";
    const at = live ? sound.where() / row.seconds : -1;
    if (Math.abs(at - row.at) > 0.002) { row.at = at; draw(row, at); }
  };
  show();
  drawAll();
  new ResizeObserver(drawAll).observe(root);
  themeWatchers.push(drawAll);
  tick();
  window.__tunes = sound;
});
