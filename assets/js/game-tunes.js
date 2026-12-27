/*
  Every tune in the game on one page, on the game's own player, so what
  you hear here is what you hear there. Each one's drawn as its melody:
  a square for every note anybody plays, higher for higher, the tune
  brightest. Press the drawing to hear it from there. While one's on, it
  says who's playing.

  The two buttons are what the game does with danger(): the tune as it is,
  and the same one gone into the minor. A fight grows by itself after a
  while here. In the game it does when it matters.
*/

import { setUpPage, themeWatchers } from "./game/page.js?v=k3";
import { Sound } from "./game/sound.js?v=k3";
import { TUNES, JINGLES, tuneSteps } from "./game/tunes.js?v=k3";

// A walk, for hearing how one tune gives way to the next: when, what's
// happening, and what the game says.
const seen = (s) => (s.caught ? s.caught() : s.heat(1));
const WALK = [
  [0, "On the beach", (s) => s.scene("seaside")],
  [14, "Up into the forest", (s) => s.scene("forest")],
  [28, "Something's about", (s) => s.danger(1)],
  [38, "It's seen you", (s) => { seen(s); s.energy(1); s.danger(0); }],
  [52, "Nearly got it", (s) => s.energy(2)],
  [61, "That's that. And back to the forest", (s) => { s.heat(0); s.jingle("cheer"); }],
  [79, "Out on the big field", (s) => s.scene("meadow")],
  [93, "Another one", (s) => { seen(s); s.energy(1); }],
  [103, "Won again, and the field carries on", (s) => { s.heat(0); s.jingle("cheer"); }],
  [121, "", (s) => s.scene(null)],
];

const GROUPS = [
  ["home: each run has one of these", ["homeD", "homeE", "homeF"]],
  ["the big field: each run has one of these", ["roadF", "roadD", "roadE"]],
  ["the tower, lit: whichever home you left", ["lit", "litE", "litF"]],
  ["the exciting ones", ["becalyn", "warden", "wizard", "templewood", "templesea", "templesand", "templefield"]],
  ["a boss each", ["landlord", "undertow", "tangle", "pondman", "asker", "twokings", "strawking", "mill", "captain", "bookwyrm", "cellarmother", "umber"]],
  ["everywhere else on the road", ["town", "seaside", "desert", "forest", "cave"]],
  ["the castle", ["grounds", "halls", "cellars", "tower"]],
  ["any other boss", ["boss"]],
  ["fights", ["fight", "duel"]],
  ["the story", ["title", "story", "camp", "roof"]],
  ["not in the game any more", ["kingdom", "field", "meadow", "homeA", "homeB", "homeC", "roadA", "roadB", "roadC"]],
  ["the endings", ["cured", "rest", "gone", "won"]],
];

setUpPage("tuning up", () => {
  const root = document.querySelector("[data-tunes]");
  const fresh = new Sound();
  let sound = fresh;
  const rows = new Map();
  let on = null;
  const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const secs = (t) => (tuneSteps(t) * 60) / t.tempo / 4;

  root.innerHTML = `<h3 class="tunes__group">how they change</h3>
    <ul class="tunes"><li data-walk>
      <button type="button" class="gbtn tunes__play" data-play aria-pressed="false" aria-label="Play a walk">play</button>
      <div><b>A two-minute walk</b><span>Beach, forest, a fight, back to the forest, the big field, another fight</span></div>
      <p class="tunes__band" data-now role="status"></p>
    </li></ul>` + GROUPS.map(([title, ids]) => `<h3 class="tunes__group">${title}</h3>
    <ul class="tunes">${ids.map((id) => `<li data-id="${id}">
      <button type="button" class="gbtn tunes__play" data-play></button>
      <div><b>${TUNES[id].name}</b><span>${TUNES[id].where}${TUNES[id].by === "New" ? "" : `. ${TUNES[id].by}`}</span></div>
      <small data-time></small>
      <canvas class="tunes__roll" data-roll height="40" aria-hidden="true"></canvas>
      <p class="tunes__band" data-band></p>
    </li>`).join("")}</ul>`).join("") + `<h3 class="tunes__group">short ones</h3>
    <ul class="tunes">${Object.keys(JINGLES).map((id) => `<li>
      <button type="button" class="gbtn tunes__play" data-bit="${id}" aria-label="Play ${JINGLES[id].name}">play</button>
      <div><b>${JINGLES[id].name}</b><span>${JINGLES[id].where}</span></div>
    </li>`).join("")}<li>
      <button type="button" class="gbtn tunes__play" data-bell aria-label="Ring the bell">ring</button>
      <div><b>A bell, a long way off</b><span>Nearer every time you ring it. Try it over a tune</span></div>
    </li></ul>`;

  const moods = [...document.querySelectorAll("[data-mood]")];
  const says = document.querySelector("[data-mood-says]");
  let mood = "quiet";
  let near = 1; // how close the monster's got
  let creeping = 0;
  let grown = 0; // whether the fight matters yet
  let growing = 0;
  let rung = 0;
  const HOLD = fresh.hold;
  fresh.hold = 0.2; // no waiting about to hear them leave, not here
  fresh.stay = 0;
  // On staging there's a copy of how it all sounded last time, to hold it
  // up against. Anywhere else there isn't, and nor are the buttons.
  const ages = document.querySelector("[data-ages]");
  let was = null;
  let had = null; // what there was back then
  if (ages) fetch(new URL("./game/was/sound.js", import.meta.url), { method: "HEAD" }).then((x) => { ages.hidden = !x.ok; }).catch(() => {});
  const swapTo = async (old) => {
    if (old && !was) { const m = await import("./game/was/sound.js?v=k3"); had = new Set((await import("./game/was/tunes.js?v=k3")).TUNE_IDS); for (const li of root.querySelectorAll("li[data-id]")) li.toggleAttribute("data-new", !had.has(li.dataset.id)); was = new m.Sound(); was.hold = 0.2; was.bridge = false; }
    const next = old ? was : fresh;
    if (next === sound) return;
    const again = walking.length > 0;
    const at = on && sound.deck && sound.deck.id === on ? now(rows.get(on)) : 0;
    stay();
    sound.heat(0);
    sound.scene(null);
    sound = next;
    for (const b of ages.querySelectorAll("button")) b.setAttribute("aria-pressed", String((b.dataset.age === "was") === !!old));
    if (again) off();
    else if (on && (next === fresh || had.has(on))) start(on, at);
    else if (on) { on = null; show(); drawAll(); }
    root.classList.toggle("is-was", next === was);
  };
  if (ages) ages.addEventListener("click", (e) => { const b = e.target.closest("[data-age]"); if (b) swapTo(b.dataset.age === "was"); });
  const takeOf = (id) => { const t = TUNES[id]; return t.grows ? Math.min(grown, t.takes.length - 1) : mood === "monster" && t.takes.length > 1 ? near : 0; };
  const tell = () => {
    sound.energy(1 + grown);
    sound.danger(mood === "monster" ? near : 0);
  };
  const fill = () => {
    for (const li of root.querySelectorAll("li[data-id]")) {
      const { id } = li.dataset;
      const t = TUNES[id].takes[takeOf(id)];
      const lead = t.parts.flatMap((p) => p.notes.filter((n) => n.lead));
      const rest = t.parts.filter((p) => p.on !== "drum").flatMap((p) => p.notes.filter((n) => !n.lead));
      const midis = TUNES[id].takes.flatMap((k) => k.parts).filter((p) => p.on !== "drum").flatMap((p) => p.notes.map((n) => n.midi)); // the same scale for all of them
      rows.set(id, { li, t, lead, rest, band: li.querySelector("[data-band]"), said: null, low: Math.min(...midis), high: Math.max(...midis), steps: tuneSteps(t), seconds: secs(t), roll: li.querySelector("[data-roll]"), time: li.querySelector("[data-time]"), at: rows.has(id) ? rows.get(id).at : -1 });
    }
    for (const b of moods) b.setAttribute("aria-pressed", String(b.dataset.mood === mood));
    says.textContent = mood === "monster" ? (near > 1 ? "right behind you" : "somewhere about") : "";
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
  const NAMES = { pan: "pan pipe", squeeze: "squeezebox", glass: "glass bells", tower: "tower bell", oldpiano: "a piano out of tune", felt: "soft piano", guitar: "soft guitar", kettle: "kettledrum", pizz: "plucked viola", ghosts: "ghosts", drum: "drums", gurdy: "hurdy-gurdy", chip: "square wave", keys: "piano", low: "piano, left hand" };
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
      if (!mine) { rows.get(id).band.textContent = ""; rows.get(id).said = null; }
    }
  };
  const walk = root.querySelector("[data-walk]");
  let walking = [];
  const stay = () => {
    const were = walking.length;
    walking.forEach(clearTimeout);
    walking = [];
    sound.stay = 0;
    sound.hold = 0.2;
    if (sound === was) sound.bridge = false;
    walk.classList.remove("is-on");
    walk.querySelector("[data-now]").textContent = "";
    const b = walk.querySelector("[data-play]");
    b.textContent = "play";
    b.setAttribute("aria-pressed", "false");
    return were;
  };
  const off = () => {
    stay();
    on = null;
    grown = 0;
    clearTimeout(growing);
    show();
    drawAll();
    sound.wake();
    sound.heat(0);
    sound.scene(null);
    sound.left.clear();
    sound.stay = 8; // on a walk they wait as long as they do in the game
    sound.hold = HOLD;
    if (sound === was) sound.bridge = true;
    walk.classList.add("is-on");
    const b = walk.querySelector("[data-play]");
    b.textContent = "stop";
    b.setAttribute("aria-pressed", "true");
    walking = WALK.map(([when, what, go]) => setTimeout(() => {
      walk.querySelector("[data-now]").textContent = what;
      go(sound);
      if (!what) stay();
    }, when * 1000 + 60));
  };
  const start = (id, at = 0) => {
    stay();
    sound.heat(0);
    on = id;
    grown = 0;
    clearTimeout(growing);
    if (TUNES[id].grows) {
      const more = () => { grown += 1; turn(); if (grown < TUNES[id].takes.length - 1) growing = setTimeout(more, 16000); };
      growing = setTimeout(more, 12000);
    }
    fill();
    sound.wake();
    sound.jump(id, at);
    tell();
    show();
    drawAll();
  };
  // The join is a little way into the second time round.
  const now = (row) => { const t = sound.where(); return t < row.seconds ? t : t - row.seconds * (1 - row.t.loop / row.steps); };
  const turn = () => { fill(); if (on) tell(); show(); drawAll(); };
  for (const b of moods) b.addEventListener("click", () => {
    if (b.dataset.mood === mood) return;
    mood = b.dataset.mood;
    near = 1;
    clearTimeout(creeping);
    if (mood === "monster") creeping = setTimeout(() => { near = 2; turn(); }, 10000);
    turn();
  });
  root.addEventListener("click", (e) => {
    const bit = e.target.closest("[data-bit]");
    if (bit) { sound.wake(); sound.jingle(bit.dataset.bit); return; }
    if (e.target.closest("[data-bell]")) { sound.wake(); sound.bell((rung % 5) / 4); rung += 1; return; }
    if (e.target.closest("[data-walk] [data-play]")) { if (stay()) { sound.heat(0); sound.scene(null); } else off(); return; }
    const li = e.target.closest("li[data-id]");
    if (!li) return;
    const { id } = li.dataset;
    if (sound === was && !had.has(id)) return; // it's new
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
