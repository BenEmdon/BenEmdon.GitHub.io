/*
  A small demo of the music maker, for the home page. One song,
  Saria's Song, drawn as a single piano roll with a play button.

  The machinery is the maker's own, imported from
  assets/js/music-engine.js: the same MML parser, instrument
  table, sample loading, voices and renderer, and the same
  catalogue song, so what plays here is what plays there.
  music.js itself is not loaded on this page; it wires the
  maker page's DOM and none of that exists here.

  Playback is the maker's pattern: the whole loop renders once
  into a buffer, and a single looping buffer source plays it.
  The roll shows a window of the song, not all of it: the
  window follows the playing song in discrete jumps, one step
  column at a time, on the fixed grid, and the playhead moves
  the way everything on this site moves, one 16th step at a
  time. Under reduced motion the window and the picture jump
  by whole bars instead. The controls are play, pause, and
  restart: pause holds the playback offset (the source stops,
  the position is remembered, and play resumes from exactly
  there, roll and sound reading from the same tracked
  position), while restart goes back to step zero and plays.
  The status line says what the render cost and that the
  song loops.

  The render comes from the persistent cache the maker uses
  (render-cache.js): both pages derive the same key from the
  parsed song, so a render stored by either is read back by
  both, and the status line then says "from cache" instead
  of quoting a render time.
*/

import { renderCacheKey, readRender, writeRender } from "./render-cache.js?v=11";
import { announceBootTask } from "./boot-tasks.js";
import { registerTask } from "./boot.js?v=20261122s";

/* ---------- the engine ---------- */

// The parser, the voices and the renderer are the music page's
// own, imported whole from music-engine.js, and the song is the
// catalogue's Saria's Song, so the mini player and the full
// maker sound the same and share each other's cached renders.
import { SONGS, parseSong, loadSamples, renderSongBest } from "./music-engine.js?v=1";

// The render, from the shared persistent cache when this
// exact song was rendered before, rendered and stored
// otherwise. onRendering runs only when a real render is
// about to happen, so a cache hit never shows a rendering
// state; the result's fromCache flag drives the status
// wording. The render reports as the demo's own one loader
// line (see ensureRender), so the engine's are kept quiet.
async function obtainRender(song, onRendering) {
  const key = renderCacheKey(song);
  const hit = await readRender(key);
  if (hit) {
    const stepDur = 60 / song.tempo / 4;
    return {
      buffer: hit.buffer, dur: hit.dur, stepDur,
      loopStart: hit.loopStart, loopDur: hit.dur - hit.loopStart,
      renderMs: 0, fromCache: true,
    };
  }
  if (onRendering) onRendering();
  const rendered = await renderSongBest(song, true);
  writeRender(key, rendered);
  return rendered;
}

/* ---------- the demo ---------- */

const roll = document.querySelector("[data-music-demo-roll]");
const playButton = document.querySelector("[data-music-demo-play]");
const restartButton = document.querySelector("[data-music-demo-restart]");
const status = document.querySelector("[data-music-demo-status]");

if (roll && playButton) {
  const song = parseSong(SONGS.saria.text + "\n");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  // One shade per channel, read from the page's own colours at
  // paint time, so the roll follows whatever theme the site
  // wears (the cobalt plate, light or dark) instead of a palette
  // fixed in code: the accent for the ocarina lead, the page's
  // text colour for the harp, and the muted colour, faded toward
  // the roll's background, for the two lower channels. A probe
  // element resolves the theme variables, light-dark() included.
  const probe = document.createElement("span");
  probe.hidden = true;
  roll.after(probe);
  const resolve = (value) => {
    probe.style.color = value;
    const m = getComputedStyle(probe).color.match(/[\d.]+/g) || ["0", "0", "0"];
    return m.slice(0, 3).map(Number);
  };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
  const css = (c) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  // Resolved once per repaint of the notes (load and theme flips),
  // and reused by the playhead on every frame.
  let currentPal = null;
  function palette() {
    const bg = resolve("var(--page-subtle)");
    const ink = resolve("var(--page-color)");
    const muted = resolve("var(--muted-color)");
    return {
      A: css(resolve("var(--accent-color)")),
      B: css(mix(ink, bg, 0.15)),
      C: css(mix(muted, bg, 0.35)),
      D: css(mix(muted, bg, 0.6)),
      head: css(ink),
      rule: css(resolve("var(--page-rule)")),
    };
  }

  // The roll is a window, not the whole song: WINDOW_STEPS of
  // the song are on screen at once, and the window follows the
  // playing song in discrete jumps, one step column at a time,
  // locked to the 16th-step grid like everything else here.
  // The playhead sits HEAD_OFFSET steps into the window while
  // steps remain on both sides. Under reduced motion the
  // window (and the picture with it) moves by whole bars.
  const STEP_W = 4, ROW_H = 3;
  const WINDOW_STEPS = 48, HEAD_OFFSET = 12, BAR_STEPS = 16;
  let lo = Infinity, hi = -Infinity;
  for (const ch of song.channels) {
    for (const n of ch.notes) {
      if (n.midi < lo) lo = n.midi;
      if (n.midi > hi) hi = n.midi;
    }
  }
  lo -= 1; hi += 1;
  const ROWS = hi - lo + 1;
  roll.width = WINDOW_STEPS * STEP_W;
  roll.height = ROWS * ROW_H;

  const notesLayer = document.createElement("canvas");
  notesLayer.width = song.steps * STEP_W;
  notesLayer.height = roll.height;

  function paintNotes() {
    const pal = currentPal = palette();
    const c = notesLayer.getContext("2d");
    c.clearRect(0, 0, notesLayer.width, notesLayer.height);
    // A faint line at each C, so the octaves read.
    c.fillStyle = pal.rule;
    for (let m = lo; m <= hi; m++) {
      if (m % 12 === 0) c.fillRect(0, (hi - m) * ROW_H + ROW_H - 1, notesLayer.width, 1);
    }
    for (const ch of song.channels) {
      c.fillStyle = pal[ch.letter] || pal.A;
      for (const n of ch.notes) {
        c.fillRect(
          n.step * STEP_W, (hi - n.midi) * ROW_H,
          Math.max(1, n.len * STEP_W - 1), ROW_H - 1);
      }
    }
  }

  function windowStart(step) {
    const maxStart = Math.max(0, song.steps - WINDOW_STEPS);
    if (step < 0) return 0;
    if (reducedMotion.matches) {
      const raw = step - HEAD_OFFSET;
      if (raw <= 0) return 0;
      return Math.min(maxStart, Math.floor(raw / BAR_STEPS) * BAR_STEPS);
    }
    return Math.min(maxStart, Math.max(0, step - HEAD_OFFSET));
  }

  function paint(step) {
    const c = roll.getContext("2d");
    const ws = windowStart(step);
    c.clearRect(0, 0, roll.width, roll.height);
    c.drawImage(
      notesLayer,
      ws * STEP_W, 0, WINDOW_STEPS * STEP_W, roll.height,
      0, 0, WINDOW_STEPS * STEP_W, roll.height);
    if (step >= 0) {
      c.fillStyle = currentPal.head;
      c.fillRect((step - ws) * STEP_W, 0, STEP_W, roll.height);
    }
  }

  // The maker's segment maths, minus the swap machinery: the
  // song never changes here, so one segment serves the visit.
  // A segment records the buffer-timeline offset it started
  // at, which is what makes pause possible: pausing reads the
  // current offset out of the segment before stopping the
  // source, and resuming starts a fresh segment at that
  // offset. pausedPos holds it between the two.
  const demo = {
    ctx: null, out: null, src: null, seg: null,
    rendered: null, renderPromise: null, playing: false, rendering: false, raf: 0,
    pausedPos: null,
  };

  // The one road to a rendered loop, shared by the background
  // preload below and by play(): whichever asks first starts the
  // work, and the other waits on the same promise instead of
  // rendering twice. A failure clears the promise, so a later press
  // of play retries rather than inheriting the preload's bad luck.
  function ensureRender(onRendering) {
    if (demo.rendered) return Promise.resolve(demo.rendered);
    if (demo.renderPromise) return demo.renderPromise;
    demo.renderPromise = (async () => {
      // The demo's render reports itself to the corner loader
      // the way the maker's do: samples first, then rendering
      // only when a real render is about to happen (the
      // obtainRender callback), "from cache" on a hit instead,
      // then done; a failure reaches the handle through the
      // catch. The loader only observes; the memoised promise
      // runs the work exactly as it did.
      const name = ((song.header || [])[0] || "")
        .replace(/^;\s*/, "").split(":")[0].trim() || "the demo song";
      const work = registerTask("rendering " + name);
      work.status("loading samples");
      try {
        await loadSamples();
        work.update(0.25);
        const rendered = await obtainRender(song, () => {
          work.status("rendering");
          work.update(0.5);
          if (onRendering) onRendering();
        });
        demo.rendered = rendered;
        if (rendered.fromCache) work.status("from cache");
        work.complete();
        return rendered;
      } catch (err) {
        work.fail(err && err.message ? err.message : "render failed");
        throw err;
      }
    })();
    demo.renderPromise.catch(() => {
      demo.renderPromise = null;
    });
    return demo.renderPromise;
  }

  // The position on the buffer's own timeline, in seconds:
  // the segment's start offset plus however long it has been
  // sounding, wrapped inside the loop once past the intro.
  // Sound and picture both read from this, so they cannot
  // disagree, playing or paused.
  function positionAt(now) {
    const { startCtxTime, offsetSec, rendered } = demo.seg;
    const t = offsetSec + Math.max(0, now - startCtxTime);
    const introDur = rendered.loopStart;
    if (t < introDur) return t;
    return introDur + ((t - introDur) % rendered.loopDur);
  }

  function stepFromPosition(pos) {
    const { rendered } = demo.seg || { rendered: demo.rendered };
    if (pos < rendered.loopStart) return Math.floor(pos / rendered.stepDur);
    return song.loopStep + Math.floor((pos - rendered.loopStart) / rendered.stepDur);
  }

  function stepAt(now) {
    return stepFromPosition(positionAt(now));
  }

  // The step the page should show right now: the live step
  // while playing, the held step while paused, and -1 (no
  // playhead) before the first play.
  function currentStep() {
    if (demo.playing && demo.seg) return stepAt(demo.ctx.currentTime);
    if (demo.pausedPos !== null) return stepFromPosition(demo.pausedPos);
    return -1;
  }

  function runPlayhead() {
    let lastStep = -1, lastWin = -1;
    const tick = () => {
      if (!demo.playing) return;
      const step = stepAt(demo.ctx.currentTime);
      const ws = windowStart(step);
      // Full motion: repaint as the step changes. Reduced
      // motion: repaint only when the window jumps a bar, so
      // the picture moves in bar-sized steps and no more.
      if (reducedMotion.matches ? ws !== lastWin : step !== lastStep) {
        lastStep = step;
        lastWin = ws;
        paint(step);
      }
      demo.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  // The two controls, kept honest about the state: the play
  // toggle reads pause while sounding and play otherwise, its
  // pressed state follows the sound, and during a render both
  // controls wait.
  function updateControls() {
    if (demo.rendering) {
      playButton.textContent = "rendering…";
      playButton.setAttribute("aria-pressed", "false");
      playButton.disabled = true;
      if (restartButton) restartButton.disabled = true;
      return;
    }
    playButton.textContent = demo.playing ? "pause" : "play";
    playButton.setAttribute("aria-pressed", String(demo.playing));
    playButton.disabled = false;
    if (restartButton) restartButton.disabled = false;
  }

  function renderNote() {
    if (status && demo.rendered) {
      status.textContent = demo.rendered.fromCache
        ? "from cache · loops"
        : `rendered in ${Math.round(demo.rendered.renderMs)} ms · loops`;
    }
  }

  function startSource(offsetSec) {
    if (demo.src) {
      try { demo.src.stop(); } catch { /* already stopped */ }
      demo.src.disconnect();
      demo.src = null;
    }
    cancelAnimationFrame(demo.raf);
    const src = demo.ctx.createBufferSource();
    src.buffer = demo.rendered.buffer;
    src.loop = true;
    src.loopStart = demo.rendered.loopStart;
    src.loopEnd = demo.rendered.dur;
    src.connect(demo.out);
    const startCtxTime = demo.ctx.currentTime + 0.08;
    src.start(startCtxTime, offsetSec);
    demo.src = src;
    demo.seg = { startCtxTime, offsetSec, rendered: demo.rendered };
    demo.playing = true;
    demo.pausedPos = null;
    updateControls();
    renderNote();
    runPlayhead();
  }

  function ensureCtx() {
    if (demo.ctx) return;
    demo.ctx = new AudioContext();
    demo.out = demo.ctx.createGain();
    demo.out.connect(demo.ctx.destination);
  }

  async function play() {
    if (demo.rendering || demo.playing) return;
    // Resuming from a pause starts where the pause held;
    // a first play starts at the top.
    const from = demo.pausedPos !== null ? demo.pausedPos : 0;
    if (demo.rendered) {
      // The background preload can land a buffer before any press of
      // play, in which case the playback context does not exist yet:
      // the first version of the preload missed this, and a press on a
      // preloaded demo threw inside startSource instead of playing.
      ensureCtx();
      await demo.ctx.resume();
      // A press of restart that landed while the context woke
      // has already started from the top; do not override it
      // with the resume this press was asked for.
      if (demo.playing) return;
      startSource(from);
      return;
    }
    demo.rendering = true;
    updateControls();
    try {
      ensureCtx();
      await demo.ctx.resume();
      if (!demo.rendered) {
        demo.rendered = await ensureRender(() => {
          if (status) status.textContent = "rendering the loop";
        });
      }
    } catch {
      demo.rendering = false;
      updateControls();
      if (status) status.textContent = "the loop did not render";
      return;
    }
    demo.rendering = false;
    startSource(0);
  }

  // Pause holds the position: the offset is read out of the
  // segment before the source stops, the roll freezes on the
  // held step, and the next play resumes from that offset.
  function pause() {
    if (!demo.playing) return;
    demo.pausedPos = positionAt(demo.ctx.currentTime);
    if (demo.src) {
      try { demo.src.stop(); } catch { /* already stopped */ }
      demo.src.disconnect();
      demo.src = null;
    }
    demo.playing = false;
    cancelAnimationFrame(demo.raf);
    updateControls();
    paint(stepFromPosition(demo.pausedPos));
  }

  async function restart() {
    if (demo.rendering) return;
    // Back to step 0 and playing from the top, from any state.
    // Before the first render this is simply play, which starts
    // at 0 too, and it builds the context a preloaded buffer
    // still needs before startSource can touch it.
    if (!demo.rendered) {
      play();
      return;
    }
    ensureCtx();
    await demo.ctx.resume();
    startSource(0);
  }

  function togglePlayPause() {
    if (demo.playing) pause();
    else play();
  }

  // A pointer press leaves the button holding the focus, and the
  // focus fill then outstays the press (Ben, 2026-11-22: both
  // buttons stayed lit after a tap). A click with a detail count
  // came from a pointer, so it hands the focus back once handled;
  // a keyboard click has detail 0 and keeps the focus, so the
  // focus-visible fill stays honest for keyboard users.
  function releasePointerFocus(event) {
    if (event.detail > 0) event.currentTarget.blur();
  }

  playButton.addEventListener("click", (event) => {
    togglePlayPause();
    releasePointerFocus(event);
  });
  restartButton?.addEventListener("click", (event) => {
    restart();
    releasePointerFocus(event);
  });

  // Repaint when the theme flips, from the toggle or the OS.
  // The picture keeps whatever step it is showing, so a flip
  // mid-play or mid-pause does not lose the position.
  new MutationObserver(() => { paintNotes(); paint(currentStep()); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  systemDark.addEventListener("change", () => { paintNotes(); paint(currentStep()); });

  paintNotes();
  paint(-1);

  // The render, started in the background at load rather than on the
  // first press of play: the samples fetch and decode while the
  // visitor reads, the OfflineAudioContext renders without blocking
  // the page's own work, and the finished buffer simply waits in
  // demo.rendered for play to pick up. The boot log's music task is
  // this promise, so its line resolves when the render (or the cache
  // read) truly finishes, and says which of the two it was. Deferred
  // one tick so the module's own first paint is not the thing it
  // delays. A failure is swallowed here on purpose: the demo stays
  // exactly as usable as it was when rendering waited for play, and
  // play itself will retry and report honestly if it fails again.
  const musicBootT0 = performance.now();
  announceBootTask(
    "music",
    new Promise((resolve, reject) => {
      setTimeout(() => {
        ensureRender().then(
          (rendered) =>
            resolve({
              fromCache: !!rendered.fromCache,
              renderMs: rendered.renderMs,
              ms: performance.now() - musicBootT0,
            }),
          reject
        );
      }, 0);
    })
  );

  // A handle for checking the demo end to end: the parsed song,
  // the rendered buffer once it exists, and the output node the
  // playback runs through.
  window.__musicDemo = {
    song,
    get rendered() { return demo.rendered; },
    get playing() { return demo.playing; },
    get ctx() { return demo.ctx; },
    get out() { return demo.out; },
    stepNow: () => currentStep(),
    winNow: () => windowStart(currentStep()),
    windowStart,
  };
}
