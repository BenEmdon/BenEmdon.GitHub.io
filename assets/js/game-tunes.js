/*
  Every tune in the game on one page, on the game's own player, so what
  you hear here is what you hear there.
*/

import { setUpPage } from "./game/page.js?v=k1";
import { Sound } from "./game/sound.js?v=k1";
import { TUNES } from "./game/tunes.js?v=k1";

setUpPage("tuning up", () => {
  const list = document.querySelector("[data-tunes]");
  const sound = new Sound();
  let on = null;
  let hot = false;
  const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  list.innerHTML = Object.entries(TUNES).map(([id, t]) => `<li data-id="${id}">
      <button type="button" class="gbtn tunes__play" data-play="${id}" aria-pressed="false">play</button>
      <div><b>${t.name}</b><span>${t.where}</span><span class="tunes__at"><i></i></span></div>
      <small data-time></small>
      ${t.parts.some((p) => p.fight) ? `<button type="button" class="gbtn" data-hot="${id}" aria-pressed="false">fight</button>` : ""}
    </li>`).join("");
  const show = () => {
    for (const li of list.children) {
      const { id } = li.dataset;
      const mine = id === on;
      const play = li.querySelector("[data-play]");
      const h = li.querySelector("[data-hot]");
      li.classList.toggle("is-on", mine);
      play.textContent = mine ? "stop" : "play";
      play.setAttribute("aria-pressed", String(mine));
      play.setAttribute("aria-label", `${mine ? "Stop" : "Play"} ${TUNES[id].name}`);
      if (h) { h.setAttribute("aria-pressed", String(mine && hot)); h.setAttribute("aria-label", `Fight layer for ${TUNES[id].name}`); }
    }
  };
  const start = (id) => {
    if (id !== on) sound.left.delete(id); // from the top, here
    on = id;
    sound.scene(id);
    sound.wake();
    sound.heat(hot ? 1 : 0);
    show();
  };
  list.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.play) {
      if (on === b.dataset.play) { on = null; hot = false; sound.scene(null); show(); return; }
      hot = false;
      start(b.dataset.play);
    } else if (b.dataset.hot) {
      hot = on === b.dataset.hot ? !hot : true;
      start(b.dataset.hot);
    }
  });
  const tick = () => {
    requestAnimationFrame(tick);
    for (const li of list.children) {
      const mine = li.dataset.id === on;
      const d = sound.deck;
      const live = mine && d && d.id === on;
      li.querySelector("i").style.width = live ? `${(sound.where() / d.seconds) * 100}%` : "0";
      li.querySelector("[data-time]").textContent = live ? `${time(sound.where())} / ${time(d.seconds)}` : mine ? "one moment" : "";
    }
  };
  tick();
  show();
  window.__tunes = sound;
});
