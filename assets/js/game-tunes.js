/*
  Every tune in the game on one page, on the game's own player, so what
  you hear here is what you hear there. Each one's drawn as its melody:
  a square for every note anybody plays, higher for higher, the tune
  brightest. Press the drawing to hear it from there. While one's on, it
  says who's playing.

  There are two of everything for now, a full band and a few players. The
  switch swaps them, on the same beat if one's playing.
*/

import { setUpPage, themeWatchers } from "./game/page.js?v=k1";
import { Sound } from "./game/sound.js?v=m4";
import { TUNES, find, tuneSteps } from "./game/tunes.js?v=m4";

const GROUPS = [
  ["the road", ["kingdom", "town", "seaside", "desert", "forest", "field"]],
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
      <canvas class="tunes__roll" data-roll height="40" aria-hidden="true"></canvas>
      <p class="tunes__band" data-band></p>
    </li>`).join("")}</ul>`).join("");

  let simple = false;
  const take = (id) => (simple ? `${id} simple` : id);
  const fill = () => {
    for (const li of root.querySelectorAll("li")) {
      const { id } = li.dataset;
      const t = find(take(id));
      const lead = t.parts.flatMap((p) => p.notes.filter((n) => n.lead));
      const rest = t.parts.filter((p) => p.on !== "drum").flatMap((p) => p.notes.filter((n) => !n.lead));
      const midis = lead.concat(rest).map((n) => n.midi);
      rows.set(id, { li, t, lead, rest, band: li.querySelector("[data-band]"), said: "", low: Math.min(...midis), high: Math.max(...midis), steps: tuneSteps(t), seconds: secs(t), roll: li.querySelector("[data-roll]"), time: li.querySelector("[data-time]"), at: -1 });
    }
  };
  fill();

  const draw = (row, at) => {
    const { roll, lead, rest, low, high, steps } = row;
    const wide = Math.max(60, Math.round(roll.clientWidth / 2)); // two screen pixels to one of these
    if (roll.width !== wide) roll.width = wide;
    const c = roll.getContext("2d");
    const css = getComputedStyle(roll);
    c.clearRect(0, 0, wide, roll.height);
    const gap = (roll.height - 2) / Math.max(1, high - low);
    const put = (n, colour) => {
      const x = Math.floor((n.step / steps) * wide);
      const w = Math.max(1, Math.floor(((n.step + n.len) / steps) * wide) - x - (n.len > 2 ? 1 : 0));
      c.fillStyle = colour(x / wide <= at);
      c.fillRect(x, Math.round((high - n.midi) * gap), w, 1);
      return [x, w];
    };
    for (const n of rest) put(n, (gone) => (gone ? css.columnRuleColor : css.textDecorationColor));
    for (const n of lead) { const [x, w] = put(n, (gone) => (gone ? css.outlineColor : css.color)); c.fillRect(x, Math.round((high - n.midi) * gap) + 1, w, 1); }
  };
  const drawAll = () => { for (const [id, row] of rows) draw(row, id === on ? row.at : -1); };

  // Everybody in this section, whoever has the tune first.
  const NAMES = { pan: "pan pipe", squeeze: "squeezebox", glass: "glass bells", tower: "tower bell", kettle: "kettledrum", pizz: "plucked viola", ghosts: "ghosts", drum: "drums", gurdy: "hurdy-gurdy", chip: "square wave" };
  const name = (on) => NAMES[on] || on;
  const playing = (row, step) => {
    const s = row.t.sections.find((x) => step < x.from + x.bars * row.t.bar) || row.t.sections[0];
    const here = (p, lead) => p.notes.some((n) => n.step >= s.from && n.step < s.from + s.bars * row.t.bar && !!n.lead === lead);
    const front = row.t.parts.filter((p) => here(p, true)).map((p) => name(p.on));
    const back = [...new Set(row.t.parts.filter((p) => here(p, false)).map((p) => name(p.on)))].filter((n) => !front.includes(n));
    return `${front.length ? `<b>${front.join(", ")}</b> with ` : ""}${back.join(", ")}`;
  };

  const show = () => {
    for (const [id, { li, t, seconds, time: small }] of rows) {
      const mine = id === on;
      const play = li.querySelector("[data-play]");
      li.classList.toggle("is-on", mine);
      play.textContent = mine ? "stop" : "play";
      play.setAttribute("aria-pressed", String(mine));
      play.setAttribute("aria-label", `${mine ? "Stop" : "Play"} ${t.name}`);
      if (!mine) small.textContent = time(seconds);
      if (!mine) { rows.get(id).band.textContent = ""; rows.get(id).said = ""; }
    }
  };
  const start = (id, at = 0) => {
    on = id;
    sound.wake();
    sound.jump(take(id), at);
    show();
    drawAll();
  };
  // The join is a little way into the second time round.
  const now = (row) => { const t = sound.where(); return t < row.seconds ? t : t - row.seconds * (1 - row.t.loop / row.steps); };

  const picks = [...document.querySelectorAll("[data-band-size]")];
  const press = () => picks.forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.bandSize === "few") === simple)));
  picks.forEach((b) => b.addEventListener("click", () => {
    const few = b.dataset.bandSize === "few";
    if (few === simple) return;
    const row = rows.get(on);
    const at = row && sound.deck && sound.deck.id === take(on) ? now(row) : 0;
    simple = few;
    fill();
    press();
    if (row) start(on, at); else { show(); drawAll(); }
  }));
  press();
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

  let other = null;
  const tick = () => {
    requestAnimationFrame(tick);
    const row = rows.get(on);
    if (!row) return;
    const live = sound.deck && sound.deck.id === take(on);
    // Have the other one ready, so the switch doesn't miss a beat.
    if (live && other !== take(on)) { other = take(on); sound.make(simple ? on : `${on} simple`, true).catch(() => {}); }
    const t = live ? now(row) : 0;
    row.time.textContent = live ? `${time(t)} / ${time(row.seconds)}` : "one moment";
    const at = live ? t / row.seconds : -1;
    const who = live ? playing(row, at * row.steps) : "";
    if (who !== row.said) { row.said = who; row.band.innerHTML = who; }
    if (Math.abs(at - row.at) > 0.002) { row.at = at; draw(row, at); }
  };
  show();
  drawAll();
  new ResizeObserver(drawAll).observe(root);
  themeWatchers.push(drawAll);
  tick();
  window.__tunes = sound;
});
