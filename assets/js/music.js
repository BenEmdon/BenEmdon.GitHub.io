/*
  The music maker, rebuilt. Songs are MML: the text notation game
  music was actually composed in, one line per channel. The grid and
  the text are two views of one song; editing either rewrites the
  other.

  There is no live scheduler. The whole loop is rendered once with
  OfflineAudioContext into a single buffer, and playback is that
  buffer on loop, so the phone's main thread does nothing per note
  and cannot stutter it. An edit re-renders and swaps in at the
  loop boundary. Finished renders are kept in a persistent cache
  (render-cache.js, shared with the home page demo), so a repeat
  play on a later visit reads instead of rendering; a heavy song
  (a thousand notes or more) renders its channels in parallel
  across several offline contexts and mixes them, which the
  linearity of the chain makes exact.

  Two voice families. The chip voices are the fixed channels the
  old hardware had: pulse waves at real duty cycles (PeriodicWave,
  not plain square), a stepped 32-step triangle, and LFSR noise,
  with stepped envelopes and no reverb; they carry the DS battle
  theme's square leads, bass and drums. The rest is sample-based,
  as the N64 was: short recordings from VSCO-2 CE
  (Versilian Studios, CC0), trimmed and encoded to small MP3s under
  assets/audio/, pitch-shifted by playbackRate, with one generated
  -impulse convolver for the N64's space. Sample roots were set by
  measuring the recordings, not by trusting their file names: the
  VSCO wind and string folders label an octave below sounding pitch
  (their "C5" flute sounds C6), so each file here is named for the
  pitch it actually sounds.

  main.js is not loaded here: it assumes the home page's DOM. The
  theme toggle below is the same miniature main.js uses on the home page, same
  localStorage key, so a choice made on any page holds on all.
*/

import { createThemeScene } from "./theme-scene.js";
import { animateWordmark, setUpStaticWordmark } from "./wordmark.js";
import { renderCacheKey, readRender, writeRender, verifyRenderData } from "./render-cache.js?v=11";
import {
  AUDIO_BASE,
  INSTRUMENTS,
  LENGTH_STEPS,
  NOTE_PC,
  PARALLEL_MIN_NOTES,
  PARALLEL_SEED,
  PC_NAME,
  QUIET_TASK,
  SONGS,
  STEP_TOKENS,
  binLabel,
  buildBinGraph,
  buildOfflineGraph,
  channelToMML,
  chipEnvelope,
  dutyWave,
  expandTokens,
  freqOf,
  lengthChunks,
  lengthSteps,
  loadSamples,
  makeImpulse,
  mixBuffers,
  mulberry32,
  noiseBuffer,
  noiseDrawsBefore,
  parseSong,
  pianoRingCap,
  planBins,
  pluckBuffer,
  pluckCache,
  pluckEnvelope,
  readLength,
  renderResult,
  renderSong,
  renderSongBest,
  renderSongParallel,
  sampleSets,
  samplesPromise,
  samplesReady,
  scheduleChip,
  scheduleSample,
  scheduleSynth,
  shapedWave,
  songName,
  songToText,
  tokenizeMML,
  triWave,
} from "./music-engine.js?v=1";
import { runBoot, registerTask } from "./boot.js?v=20261122s";

/* ---------- boot ---------- */

// The boot's zero: this page's task durations and the follow-up
// indicator's total both measure from the top of the module.
const bootT0 = performance.now();

/* ----- editing switch ----- */
// Editing was switched off on 2026-11-23 while it was not
// ready; it is back on now that an edit is heard within a
// step instead of at the loop's end. Every editing path
// below (grid clicks, the notes text input, live-note
// preview, and the pending and ghost note states) still
// checks this one switch, so false makes the page
// play-and-listen only again.
const MAKER_EDITING_ENABLED = true;

// The clock's first tick, handed to the boot where the page
// starts up below.
let resolveClockTask;
const clockTask = new Promise((resolve) => { resolveClockTask = resolve; });

/* ---------- theme ---------- */

const THEME_KEY = "theme";
const MODES = ["system", "light", "dark"];
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function storedMode() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return MODES.includes(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

const nextMode = (mode) => MODES[(MODES.indexOf(mode) + 1) % MODES.length];

function setUpThemeToggle() {
  const controlEls = document.querySelectorAll("[data-theme-scene-control]");
  if (!controlEls.length) return;
  // The theme scenes' first paint is loader work, registered
  // like every other scene on the site: the task completes
  // when the setup below has painted them (the applyMode at
  // the end of this function).
  const sceneWork = registerTask("painting theme scene");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let mode = storedMode();
  let sceneCycleStarted = false;

  const resolvedDark = () =>
    mode === "dark" || (mode === "system" && systemDark.matches);

  // The same little landscape the home page masthead wears, drawn by
  // the same module: day in light, night in dark, swapped cell by
  // cell. It lives twice on the page, masthead and footer system
  // line, and one mode drives both. Each control keeps its own
  // painter and its own word window: the mode word beside a scene is
  // a tap's receipt, not a permanent readout, and the receipt shows
  // where the tap landed. The theme does not revert when the word
  // hides, and a fresh tap restarts the window on the control that
  // was tapped.
  const controls = [...controlEls].map((controlEl) => {
    const canvas = controlEl.querySelector("[data-theme-scene]");
    return {
      button: controlEl.querySelector("[data-theme-scene-button]"),
      current: controlEl.querySelector("[data-theme-scene-current]"),
      scene: canvas
        ? createThemeScene(canvas, { dark: resolvedDark() })
        : null,
      revealed: false,
      revealTimer: undefined,
    };
  });

  function persistMode() {
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // Private-mode Safari refuses writes; the choice holds this visit.
    }
  }

  // Where a scene click goes. The plain cycle is light, dark, system,
  // and back to light. One exception: the first click out of system
  // mode jumps to the opposite of whatever system is resolving to, so
  // the click always lands on a visible change; after that the plain
  // cycle runs from wherever it landed.
  function nextSceneMode() {
    if (!sceneCycleStarted && mode === "system") {
      return resolvedDark() ? "light" : "dark";
    }
    return nextMode(mode);
  }

  function applyMode() {
    if (mode === "system") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = mode;
    }
    for (const control of controls) {
      if (control.current) {
        control.current.textContent = mode;
        control.current.hidden = !control.revealed;
      }
      control.button?.setAttribute(
        "aria-label",
        `Theme: ${mode}. Activate to switch to ${nextSceneMode()}`
      );
      control.scene?.setDark(resolvedDark(), reduced.matches);
    }
  }

  systemDark.addEventListener("change", () => {
    if (mode === "system") applyMode();
  });

  // The picture is the control: clicking it advances the cycle, shows
  // the word beside that picture, and restarts that word's window on
  // every tap.
  for (const control of controls) {
    control.button?.addEventListener("click", () => {
      mode = nextSceneMode();
      sceneCycleStarted = true;
      control.revealed = true;
      persistMode();
      applyMode();
      clearTimeout(control.revealTimer);
      control.revealTimer = setTimeout(() => {
        control.revealed = false;
        applyMode();
      }, 2500);
    });
  }

  applyMode();
  sceneWork.complete();
}

/* ---------- clock ---------- */

// The footer system line is the same on every page, this one
// included: Ottawa, and Ottawa's time. Mirrors the home page's clock
// in main.js: his time, not the reader's (the footer says Ottawa),
// and landed on the minute rather than drifting a second past it.
function setUpClock() {
  const clock = document.querySelector("[data-clock]");
  const clockTime = document.querySelector("[data-clock-time]");
  const hours = document.querySelector("[data-clock-hours]");
  const minutes = document.querySelector("[data-clock-minutes]");
  if (!clock || !clockTime || !hours || !minutes) return;

  const inOttawa = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  function tick() {
    const now = new Date();
    const parts = Object.fromEntries(
      inOttawa.formatToParts(now).map(({ type, value }) => [type, value])
    );
    hours.textContent = parts.hour;
    minutes.textContent = parts.minute;
    clockTime.dateTime = `${parts.hour}:${parts.minute}`;
    clock.hidden = false;
    resolveClockTask?.({ value: `ottawa ${parts.hour}:${parts.minute}` });
    setTimeout(tick, 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds()));
  }

  tick();
}

/* ---------- keys ---------- */

// The site's interaction model, in miniature, mirroring main.js on the home page:
// digit keys jump to sections and frame them, t works the theme
// toggle, ? opens the keys legend.
function setUpKeys() {
  const sections = document.querySelectorAll(".section");
  const keys = document.querySelector("[data-keys]");
  const keysToggle = document.querySelector("[data-keys-toggle]");
  const themeToggle = document.querySelector("[data-theme-scene-button]");
  if (!sections.length || !keys || !keysToggle) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  let jumpingUntil = 0;

  function frame(section) {
    for (const other of sections) {
      other.classList.toggle("is-active", other === section);
    }
  }

  // The frame's scroll source: a zero-height band a third of
  // the way down the viewport, two-thirds toward the top
  // (Ben's call, 2026-11-22). Insetting the root 33.333% from
  // the top and 66.667% from the bottom leaves no box, so a
  // section "intersects" exactly while it straddles that
  // line, and the framed section sits in the upper part of
  // the screen with more of what follows in view. On a
  // desktop the pointer is the frame's source instead: the
  // hover rule in layout.css stands this one down while the
  // mouse is over any section. Dead centre was the old line.
  const focusLine = new IntersectionObserver(
    (entries) => {
      if (performance.now() < jumpingUntil) return;
      const arrived = entries.findLast((entry) => entry.isIntersecting);
      if (arrived) frame(arrived.target);
    },
    { rootMargin: "-33.333% 0px -66.667% 0px" }
  );
  for (const section of sections) focusLine.observe(section);

  function showKeys(open) {
    keys.hidden = !open;
    keysToggle.setAttribute("aria-expanded", String(open));
  }

  function jump(section) {
    section.scrollIntoView({
      behavior: reduced.matches ? "auto" : "smooth",
      block: "start",
    });
    jumpingUntil = performance.now() + (reduced.matches ? 0 : 1000);
    frame(section);
    history.replaceState(null, "", `#${section.querySelector("[id]").id}`);
  }

  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const el = event.target;
    if (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName)) return;

    const digit = Number(event.key);
    if (Number.isInteger(digit) && digit >= 1 && digit <= sections.length) {
      jump(sections[digit - 1]);
    } else if (event.key === "t") {
      themeToggle?.click();
    } else if (event.key === "?") {
      showKeys(keys.hidden);
    } else if (event.key === "Escape") {
      showKeys(false);
    } else {
      return;
    }
    event.preventDefault();
  });

  keysToggle.addEventListener("click", () => showKeys(keys.hidden));
}

/* ----- obtaining a render: the gate ----- */

// Every playable buffer passes through here, and a buffer is
// playable only when all three are true: the samples have
// loaded, the render promise has fully settled, and the
// result passes verifyRenderData. A cache hit is gated the
// same way as a fresh render (readRender has already checked
// its stored signature; the sanity band is re-run here), so
// nothing reaches the player, or the cache, on the strength
// of having been stored once.
//
// One render at a time per song: the boot preload, the play
// button and the background re-render after an edit all ask
// through this map, keyed by the cache key, so a heavy song
// is never rendered twice at once however many callers ask.
//
// The status line hears the difference through the result's
// fromCache flag, so a cache hit never claims a render time.
// announce is for the foreground play path; a background
// re-render while a loop is playing leaves the status alone.
const rendersInFlight = new Map();

async function obtainRender(song, { announce = true, quiet = false } = {}) {
  const key = renderCacheKey(song);
  const shared = rendersInFlight.get(key);
  if (shared) return shared;
  const pending = obtainVerifiedRender(song, key, announce, quiet);
  rendersInFlight.set(key, pending);
  try {
    return await pending;
  } finally {
    if (rendersInFlight.get(key) === pending) {
      rendersInFlight.delete(key);
    }
  }
}

async function obtainVerifiedRender(song, key, announce, quiet = false) {
  // The gate registers no task of its own: each step of the
  // work reports itself to the corner loader as its own
  // task, so the batch for one render reads as the steps it
  // really took. The samples load registers inside
  // loadSamples, a parallel render registers one task per
  // bin inside renderSongParallel, a single render registers
  // one inside renderSong, and verification registers its
  // own below. The loader only observes; the gate runs
  // exactly as it did, and each failure reaches the task
  // that owns the step that failed. A quiet render mutes
  // every one of those per-step tasks through QUIET_TASK:
  // the gate's steps are the same steps, unreported.
  if (announce && !samplesReady) setStatus("loading samples\u2026");
  await loadSamples();
  const hit = await readRender(key);
  if (hit && checkBuffer(hit.buffer, song).ok) {
    // A cache hit renders nothing, but the stored buffer
    // still passes the band above before it may play, so
    // verification is the step that ran: its task completes
    // on the spot, carrying the honest label.
    const stepDur = 60 / song.tempo / 4;
    const work = quiet ? QUIET_TASK : registerTask("verifying " + songName(song));
    work.status("from cache");
    work.complete();
    return {
      buffer: hit.buffer, dur: hit.dur, stepDur,
      loopStart: hit.loopStart, loopDur: hit.dur - hit.loopStart,
      renderMs: 0, fromCache: true,
    };
  }
  if (announce) setStatus("rendering\u2026");
  let rendered = await renderSongBest(song, quiet);
  const work = quiet ? QUIET_TASK : registerTask("verifying " + songName(song));
  if (announce) setStatus("verifying\u2026");
  let check = checkBuffer(rendered.buffer, song);
  if (!check.ok) {
    // A wrong-but-complete render, the failure the parallel
    // path can produce without throwing, earns exactly one
    // retry through the plain single render, which registers
    // its own task like any single render. The verification
    // task stays open across the retry: verification is not
    // done until a buffer passes. If the retry fails
    // verification too, nothing is stored and nothing plays,
    // the task fails with the check's reason, and the throw
    // tells every caller so.
    if (announce) setStatus("rendering\u2026");
    rendered = await renderSong(song, quiet);
    check = checkBuffer(rendered.buffer, song);
    if (!check.ok) {
      const err = verifyError(check.reason);
      work.fail(err.message);
      if (announce) {
        setStatus(renderFailureText(err, "so nothing was played."), true);
      }
      throw err;
    }
  }
  work.complete();
  writeRender(key, rendered);
  return rendered;
}

// The display name the details block derives from the first
// header line, "Name: Game (System, Year)": the part before
// the colon, with the comment marker stripped.

// The full band (render-cache.js) holds a catalogue song to
// what a finished arrangement sounds like: loud enough, both
// sides present, no long flat runs. A song being written
// fails that honestly (one note in eight bars of silence is
// a long flat run), so an edited or new song gets the checks
// that catch a broken render and nothing that judges the
// music: the right length, finite samples, not too loud.
const EDIT_MAX_PEAK = 2.0;
function checkBuffer(buffer, song) {
  const data = [buffer.getChannelData(0), buffer.getChannelData(1)];
  if (!song || song.catalogue) return verifyRenderData(data);
  const [a, b] = data;
  if (!a.length || a.length !== b.length) return { ok: false, reason: "length" };
  let peak = 0;
  for (const arr of data) {
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      if (!Number.isFinite(v)) return { ok: false, reason: "garbage" };
      const m = v < 0 ? -v : v;
      if (m > peak) peak = m;
    }
  }
  if (peak > EDIT_MAX_PEAK) return { ok: false, reason: "peak" };
  return { ok: true, peak };
}

// Verification failures carry the check's own reason, so
// the status line can say what actually failed instead of
// giving every rejection the same words. A render that
// threw carries no reason, and the status says the render
// itself failed: the two stop looking identical.
const VERIFY_REASON_TEXT = {
  length: "came out the wrong length",
  garbage: "came out with bad data in it",
  stuck: "came out stuck on one value",
  peak: "came out too loud",
  silent: "came out silent",
  imbalance: "came out with one side missing",
};

function verifyError(reason) {
  const err = new Error(`render failed verification: ${reason}`);
  err.verifyReason = reason;
  return err;
}

function renderFailureText(err, tail) {
  if (err && err.verifyReason) {
    const what = VERIFY_REASON_TEXT[err.verifyReason] || "did not check out";
    return `The render ${what}, ${tail}`;
  }
  return `The render itself failed, ${tail}`;
}


/* ---------- player ---------- */

// Playhead maths lives here and nowhere else: a segment is
// {startCtxTime, rendered, song}; the loop region is the tail of
// the buffer after the intro (loopStep), and swaps re-base the
// segment at the boundary so the formula never changes shape.
const player = {
  ctx: null, src: null, outSrc: null, seg: null, playing: false,
  rendered: null, song: null, dirty: true, pending: null, raf: 0,
};

// A start is async: it waits on samples and a render before
// it can make a sound, so a stop pressed mid-start cannot
// reach it through the source alone. The generation is the
// latest word on whether sound may exist at all: a start
// takes the next number, stopPlayback raises it, and a start
// that resumes from a wait to find its number stale stands
// down instead of starting. A stop therefore lands in every
// state, and nothing already in flight can produce sound
// after it; the next sound needs a fresh start.
let playGeneration = 0;

function stepAt(now) {
  const { startCtxTime, rendered, song } = player.seg;
  const elapsed = now - startCtxTime;
  const introDur = rendered.loopStart;
  if (elapsed < introDur) return Math.floor(elapsed / rendered.stepDur);
  const inLoop = (elapsed - introDur) % rendered.loopDur;
  return song.loopStep + Math.floor(inLoop / rendered.stepDur);
}

// One looping source per recording, each through its own
// gain, so a swap can cross-fade the outgoing recording into
// the incoming one over a few milliseconds instead of
// cutting between them.
function loopSource(rendered, when, offset) {
  const gain = player.ctx.createGain();
  gain.connect(player.ctx.destination);
  const src = player.ctx.createBufferSource();
  src.buffer = rendered.buffer;
  src.loop = true;
  src.loopStart = rendered.loopStart;
  src.loopEnd = rendered.dur;
  src.connect(gain);
  src.gainNode = gain;
  src.start(when, offset);
  return src;
}

function killSource(src) {
  if (!src) return;
  try { src.stop(); } catch { /* already stopped */ }
  src.disconnect();
  src.gainNode?.disconnect();
}

// Stage a verified render as the one play would start.
function stageRender(song, rendered) {
  player.rendered = rendered;
  player.dirty = false;
  player.pending = null;
  renderedKeys = keySetOf(song);
  pendingRenderKeys = null;
  window.__lastRender = rendered;
}

async function startPlayback() {
  const gen = ++playGeneration;
  if (!player.ctx) player.ctx = new AudioContext();
  await player.ctx.resume();
  await loadSamples();
  if (gen !== playGeneration) return; // a stop landed while starting
  // The song can change while its render runs (a pick or an
  // edit during the wait), so the loop renders whatever the
  // song is when the last render lands, never a song that
  // has already been replaced.
  while (player.dirty || !player.rendered) {
    const song = player.song;
    if (!player.rendered || player.dirty) {
      setStatus(`loading ${songName(song)}…`);
    }
    const rendered = await obtainRender(song);
    if (player.song !== song) continue; // replaced mid-render
    if (gen !== playGeneration) {
      // A stop landed while rendering. The render is
      // verified and paid for, and its song is still the
      // current one, so stage it: play is ready at once.
      stageRender(song, rendered);
      refreshNoteStates();
      refreshPlayGate();
      setStatus(readyText());
      return;
    }
    stageRender(song, rendered);
  }
  if (gen !== playGeneration) return;
  stopSource();
  const startCtxTime = player.ctx.currentTime + 0.08;
  player.src = loopSource(player.rendered, startCtxTime, 0);
  player.seg = { startCtxTime, rendered: player.rendered, song: player.song };
  player.playing = true;
  setPlayUI(true);
  refreshNoteStates();
  refreshPlayGate();
  setStatus(readyText());
  runPlayhead();
}

function stopSource() {
  killSource(player.src);
  player.src = null;
  // A swap keeps the outgoing source reachable through its
  // fade: a stop inside that window silences it at once.
  killSource(player.outSrc);
  player.outSrc = null;
}

function stopPlayback() {
  playGeneration++;
  stopSource();
  player.pending = null;
  player.playing = false;
  player.seg = null;
  cancelAnimationFrame(player.raf);
  setPlayUI(false);
  clearPlayhead();
  refreshPlayGate();
  setStatus(readyText());
}

// A pick while a song plays: the old song stops at once, so
// it never plays on under the new song's grid, and the new
// one starts as soon as its render is ready.
function restartPlayback() {
  cancelAnimationFrame(player.raf);
  stopSource();
  player.seg = null;
  player.pending = null;
  clearPlayhead();
  startPlayback().catch((err) => {
    player.playing = false;
    setPlayUI(false);
    refreshPlayGate();
    setStatus(renderFailureText(err, "so nothing was played."), true);
  });
}

// Where a segment is at a context time, in steps (fractional).
// The buffer position maps straight to a step: the intro is
// steps 0 to loopStep, the loop region the steps after it.
function segStepAt(seg, t) {
  const { startCtxTime, rendered } = seg;
  const elapsed = Math.max(0, t - startCtxTime);
  const introDur = rendered.loopStart;
  const bufTime = elapsed < introDur
    ? elapsed
    : introDur + ((elapsed - introDur) % rendered.loopDur);
  return bufTime / rendered.stepDur;
}

// When the song changes under a playing loop (an edit or a
// tempo change), the new recording takes over on the next
// step, at the same place in the song, cross-fading over
// SWAP_FADE seconds. Both recordings hold every note's tail,
// so the new one starting mid-song already rings with what
// came before; only the change itself is new.
const SWAP_LEAD = 0.05;
const SWAP_FADE = 0.03;
function maybeSwap() {
  if (!player.pending || !player.seg) return;
  const ctx = player.ctx;
  const next = player.pending;
  // The song this recording was made from: the steps and the
  // loop point have to be its, even if a newer edit has come
  // in since and is still rendering.
  const song = player.pendingSong || player.song;
  player.pending = null;
  player.pendingSong = null;
  const cur = player.seg;
  const t0 = ctx.currentTime + SWAP_LEAD;
  const stepF = segStepAt(cur, t0);
  let step = Math.ceil(stepF);
  const at = t0 + (step - stepF) * cur.rendered.stepDur;
  // The step past the end of the old loop is the new loop's
  // start; a step the shorter new song no longer has wraps
  // there too.
  if (step >= cur.song.steps || step >= song.steps) step = song.loopStep;
  const offset = step * next.stepDur;
  const src = loopSource(next, at, offset);
  src.gainNode.gain.setValueAtTime(0, at);
  src.gainNode.gain.linearRampToValueAtTime(1, at + SWAP_FADE);
  const out = player.src;
  out.gainNode.gain.setValueAtTime(1, at);
  out.gainNode.gain.linearRampToValueAtTime(0, at + SWAP_FADE);
  out.stop(at + SWAP_FADE + 0.01);
  killSource(player.outSrc);
  player.outSrc = out;
  player.src = src;
  player.rendered = next;
  renderedKeys = pendingRenderKeys;
  pendingRenderKeys = null;
  refreshNoteStates();
  player.seg = { startCtxTime: at - offset, rendered: next, song };
  if (song === player.song) player.dirty = false;
  setStatus(readyText());
}

function runPlayhead() {
  cancelAnimationFrame(player.raf);
  let lastStep = -1;
  const tick = () => {
    if (!player.playing || !player.seg) return;
    maybeSwap();
    const step = stepAt(player.ctx.currentTime);
    if (step !== lastStep) {
      lastStep = step;
      paintPlayhead(step);
      followPlayhead(step);
    }
    player.raf = requestAnimationFrame(tick);
  };
  tick();
}

/* ----- background render scheduling ----- */

// A pick renders at once: the pick is the intent. An edit
// waits EDIT_SETTLE_MS first, so a run of quick taps on the
// grid renders once, for the last of them, instead of once
// per tap. Each song change takes a generation number, and a
// render whose generation has been superseded before it
// starts never starts at all.
const EDIT_SETTLE_MS = 180;
let bgGeneration = 0;

function settle(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// A song change: if it parses, it becomes the song. While
// playing, a pick restarts on the new song and an edit
// renders in the background and takes over on the next step;
// while stopped, the render runs in the background so play
// is ready, and play pressed sooner simply waits for it.
function songChanged(parsed, { restart = false, pick = false } = {}) {
  player.song = parsed;
  player.dirty = true;
  refreshPlayGate();
  const gen = ++bgGeneration;
  if (player.playing && restart) {
    restartPlayback();
    return;
  }
  setStatus(pick ? `loading ${songName(parsed)}…` : "rendering…");
  // Samples first: a render without them would miss every
  // sampled voice.
  loadSamples()
    .then(() => (pick ? null : settle(EDIT_SETTLE_MS)))
    .then(() => {
      if (gen !== bgGeneration || player.song !== parsed) return null;
      return obtainRender(parsed, { announce: false });
    })
    .then((rendered) => {
      if (!rendered || player.song !== parsed) return;
      if (player.playing && player.seg) {
        player.pending = rendered;
        player.pendingSong = parsed;
        pendingRenderKeys = keySetOf(parsed);
        window.__lastRender = rendered;
        return;
      }
      if (!player.playing) {
        stageRender(parsed, rendered);
        refreshNoteStates();
        refreshPlayGate();
        setStatus(readyText());
      }
      // Playing but not yet sounding (a start still waiting
      // on its render): startPlayback's own loop picks up
      // this song, and the shared in-flight render, itself.
    })
    .catch((err) => {
      // A failed render leaves the notes pending, which is
      // the truth; the status line says so, naming what
      // failed. While a loop plays, the last good recording
      // simply plays on.
      if (player.song === parsed) {
        setStatus(
          renderFailureText(err, player.playing
            ? "so the last version keeps playing."
            : "so this song cannot play yet."), true);
      }
    });
}

/* ---------- page ---------- */

const textEl = document.querySelector("[data-song-text]");
const gridEl = document.querySelector("[data-grid]");
const panelEl = document.querySelector(".music-panel");
const songSelectEl = document.querySelector("[data-song-select]");
const songMetaEl = document.querySelector("[data-song-meta]");
const tabsEl = document.querySelector("[data-channel-tabs]");
const textPanelEl = document.querySelector("[data-text-panel]");
const textToggleBtn = document.querySelector("[data-text-toggle]");
const statusEl = document.querySelector("[data-status]");
const textStatusEl = document.querySelector("[data-text-status]");
const playBtn = document.querySelector("[data-play]");
// The gate starts closed: no render is staged yet, so there
// is nothing a press of play could honestly start.
playBtn.disabled = true;
const tempoValueEl = document.querySelector("[data-tempo-value]");

function setStatus(msg, isError = false) {
  for (const el of [statusEl, textStatusEl]) {
    if (!el) continue;
    el.textContent = msg;
    el.classList.toggle("is-error", isError);
  }
}

// The status line stays empty while all is well: the page
// speaks only when something is loading or wrong. A catalogue
// song's transcription quirks are not the visitor's to fix,
// so only an edited or new song shows its first warning.
function readyText() {
  const s = player.song;
  if (!s) return "";
  return s.warnings.length && !s.catalogue ? s.warnings[0] : "";
}

function showIssues(parsed) {
  if (!parsed.ok) {
    setStatus(parsed.errors[0], true);
    return;
  }
  setStatus(readyText());
}

// The play gate. It used to stay shut until a render was
// staged, which left play greyed out for the whole render
// after every pick and read as broken; now a press simply
// waits for the render that is already running.
function refreshPlayGate() {
  // Play is open whenever there is a song: pressed before
  // the song's render lands, it waits for that render (the
  // same one already running, never a second) and then
  // plays. Only a song that failed to parse closes it.
  playBtn.disabled = !player.playing && !player.song;
}

function setPlayUI(playing) {
  playBtn.textContent = playing ? "stop" : "play";
  playBtn.setAttribute("aria-pressed", String(playing));
}

function updateTempoUI() {
  if (player.song) tempoValueEl.textContent = `${player.song.tempo} bpm`;
}

/* ----- grid ----- */

const gridState = { letter: null, noteLen: 2, all: false };

// The channel tabs: one key per channel, named for its voice,
// and an "all" key that stacks every channel. Picking one
// redraws the grid and keeps the scroll position.
function instName(ch) {
  const i = ch.notes.length ? ch.notes[0].inst : (ch.inst ?? 1);
  return INSTRUMENTS[i]?.name ?? "";
}

function renderTabs() {
  if (!tabsEl) return;
  const song = player.song;
  tabsEl.innerHTML = "";
  if (!song) return;
  const make = (label, sub, selected, onPick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "music-tab";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(selected));
    b.innerHTML = `<span class="music-tab__letter"></span><span class="music-tab__inst"></span>`;
    b.firstChild.textContent = label;
    b.lastChild.textContent = sub;
    b.addEventListener("click", () => {
      const x = panelEl ? panelEl.scrollLeft : 0;
      onPick();
      buildGrid();
      if (panelEl) panelEl.scrollLeft = x;
    });
    tabsEl.appendChild(b);
  };
  for (const ch of song.channels) {
    make(ch.letter, instName(ch), !gridState.all && ch.letter === gridState.letter,
      () => { gridState.all = false; gridState.letter = ch.letter; });
  }
  if (song.channels.length > 1) {
    make("all", "", gridState.all, () => { gridState.all = true; });
  }
}

// Each channel's lanes, as last drawn. An edit keeps them, so
// placing or removing a note never shifts the rows under the
// finger; picking or typing a song draws them afresh.
const laneHold = new Map();

// The labels a person reads: E♭4, not the MML spelling e-4.
const pitchName = (midi) =>
  PC_NAME[midi % 12].replace(/^./, (c) => c.toUpperCase())
    .replace("-", "\u266d") +
  (Math.floor(midi / 12) - 1);

function currentChannel() {
  if (!player.song) return null;
  return (
    player.song.channels.find((c) => c.letter === gridState.letter) ||
    player.song.channels[0]
  );
}

/* ----- the grid view: blocks in a sliding window ----- */

// The song data is the state; this view is a projection of it.
// Nothing here reads state back from the page: a note's block
// gets its position and its state class from the song and the
// render key sets at the moment it is materialised, and the
// playhead step and the window live in JS variables, never in
// the DOM. The grid used to build one button per step per
// pitch row, about 100,000 elements for the longest song,
// which is what smeared and blanked this page on a phone.
// Now the strip's background draws the step and lane lines,
// one block element stands for each note, and only the notes
// inside the visible window, plus a buffer on each side, get
// elements at all. The strip keeps the song's full width, so
// the panel scrolls exactly as far as it did.
//
// The geometry constants mirror music.css (the .gstrip
// vars): a cell is 14px, or 22px under the coarse-pointer
// media query, with a 1px gap after each step and 4px more
// before each beat step; lanes sit on a 25px pitch over a
// 24px line. The pure functions take the cell size as an
// argument so the test harness can run them without a page.

/* [view-math: pure] */
const LANE_H = 24;
const LANE_PITCH = 25;
const WINDOW_BUFFER_STEPS = 24;
const WINDOW_SLACK_STEPS = 8;

function cellPitch(cell) { return cell + 1; }
function groupWidth(cell) { return 4 * cellPitch(cell) + 4; }

// The left edge of a step, in px from the note layer's left.
function stepX(step, cell) {
  return cellPitch(cell) * step + 4 * Math.floor(step / 4);
}

// The step a layer x falls in: the inverse of stepX. The
// wider gap before a beat step belongs to the step before it.
function stepAtX(x, cell) {
  if (x <= 0) return 0;
  const g = Math.floor(x / groupWidth(cell));
  const r = x - g * groupWidth(cell);
  return g * 4 + Math.min(3, Math.floor(r / cellPitch(cell)));
}

// A note's block: left edge and width in px. The width runs
// to the note's last step's right edge, so the gaps inside a
// long note are part of the block, as they were part of its
// cells.
function noteSpan(note, cell) {
  const left = stepX(note.step, cell);
  return { left, width: stepX(note.step + note.len - 1, cell) + cell - left };
}

// A block's top edge within its strip: lanes sit on the
// pitch, each lane's line is LANE_H tall, and the block
// centres in it.
function blockTop(lane, cell) {
  return lane * LANE_PITCH + 1 + (LANE_H - cell) / 2;
}

// The pitch lanes of a channel, highest first, with one
// spare lane above and below the used pitches: the same rows
// the cell grid built.
// Every semitone between the channel's lowest and highest
// note gets a lane, with LANE_SPARE more above and below, so
// a note can go on any pitch in the channel's range and a
// little past it, not only on pitches the song already uses.
// An empty channel gets two octaves up from its own octave.
const LANE_SPARE = 2;
// A song being written (one with a length header, as every
// new song has) keeps at least two octaves of lanes per
// channel, centred on its notes, so a channel with one note
// in it still has room to write the next one anywhere near.
const LANE_MIN_SPAN = 24;
function laneRows(ch, wide = false) {
  let hi, lo;
  if (ch.notes.length) {
    const pitches = ch.notes.map((n) => n.midi);
    const top = Math.max(...pitches);
    const bottom = Math.min(...pitches);
    hi = top + LANE_SPARE;
    lo = bottom - LANE_SPARE;
    if (wide && hi - lo < LANE_MIN_SPAN) {
      const mid = Math.round((top + bottom) / 2);
      lo = Math.min(lo, mid - LANE_MIN_SPAN / 2);
      hi = Math.max(hi, mid + LANE_MIN_SPAN / 2);
    }
  } else {
    lo = ((ch.oct ?? 4) + 1) * 12;
    hi = lo + 24;
  }
  const rows = [];
  for (let m = Math.min(96, hi); m >= Math.max(24, lo); m--) rows.push(m);
  return rows;
}

// The steps the viewport shows, as [lo, hi): originX is the
// note layer's left edge in the panel's scroll coordinates.
function visibleSteps(originX, scrollLeft, clientWidth, cell) {
  return [
    stepAtX(scrollLeft - originX, cell),
    stepAtX(scrollLeft - originX + clientWidth, cell) + 1,
  ];
}

// The window to materialise, or null when the visible steps
// sit comfortably inside the one already built: the window
// recentres only when the view nears its edge, so ordinary
// scrolling and the playhead's follow do not rebuild blocks
// on every step.
function materialWindow(win, originX, scrollLeft, clientWidth, steps, cell, force) {
  const [lo, hi] = visibleSteps(originX, scrollLeft, clientWidth, cell);
  if (!force && win.start >= 0 &&
      lo >= win.start + WINDOW_SLACK_STEPS && hi <= win.end - WINDOW_SLACK_STEPS) {
    return null;
  }
  return [
    Math.max(0, lo - WINDOW_BUFFER_STEPS),
    Math.min(steps, hi + WINDOW_BUFFER_STEPS),
  ];
}

// Ghost spans: notes in the sounding render but no longer
// in the song, rebuilt from their keys. A key is
// letter|midi|step|len|inst|vol (see noteKey).
function ghostSpans(rendered, current) {
  const spans = [];
  if (!rendered) return spans;
  for (const k of rendered) {
    if (current.has(k)) continue;
    const [letter, midi, step, len] = k.split("|");
    spans.push({ letter, midi: Number(midi), step: Number(step), len: Number(len) });
  }
  return spans;
}
/* [/view-math: pure] */

// The view's own state, all of it JS: the strips built for
// the current song, the materialised window, the note
// layer's left edge in scroll coordinates, and the playhead
// step on show.
const view = {
  strips: [],
  start: -1,
  end: -1,
  originX: 0,
  step: -1,
  framed: false,
};

// A block's note, held in JS: a keyboard press on a block
// arrives with no coordinates, so the block's identity comes
// from here, never from the element.
const blockNote = new WeakMap();

// The cell size follows the same media query the CSS vars
// follow; the size is a fact about the environment, read
// from the query, never measured off an element.
const coarseCells = window.matchMedia("(max-width: 34rem), (pointer: coarse)");
function cellSize() { return coarseCells.matches ? 22 : 14; }

// Every channel gets its own strip, stacked in the one
// panel: the whole song is as wide as it ever was, and
// because all the strips live in the same scrolling panel,
// they share the one scrollLeft and the playhead line lines
// up down the stack.
//
// The scaffold build runs in slices, as the cell build did:
// each slice spends a few milliseconds building strips, then
// yields, so even the heaviest song never blocks the page's
// first paint or a scroll. A build a newer song supersedes
// stops at its next slice, by token; the window materialises
// when the last slice lands.
let gridBuildToken = 0;

function scheduleGridSlice(fn) {
  if (window.requestIdleCallback) {
    window.requestIdleCallback(() => fn(), { timeout: 60 });
  } else {
    setTimeout(fn, 0);
  }
}

function buildGrid() {
  const token = ++gridBuildToken;
  gridEl.innerHTML = "";
  view.strips = [];
  view.start = -1;
  view.end = -1;
  const song = player.song;
  if (!song) return;
  if (!song.channels.some((c) => c.letter === gridState.letter)) {
    gridState.letter = song.channels[0]?.letter ?? null;
  }
  renderTabs();
  panelEl?.classList.toggle("is-all", gridState.all);
  // One channel at a time, picked from the tabs above the
  // grid, or every channel stacked under "all".
  const shown = gridState.all ? song.channels : [currentChannel()].filter(Boolean);
  const builders = shown.map((ch) => channelStripSteps(ch, song));
  let idx = 0;
  const slice = () => {
    if (token !== gridBuildToken) return;
    const t0 = performance.now();
    while (idx < builders.length && performance.now() - t0 < 12) {
      if (builders[idx].next().done) idx++;
    }
    if (idx < builders.length) {
      scheduleGridSlice(slice);
      return;
    }
    calibrateView();
    materialiseWindow(true);
    paintPlayhead(view.step);
  };
  slice();
}

// One channel's scaffold, built as a generator: the header
// first, then the strip with its pitch labels and its empty
// note layer. Blocks arrive with the window, not the
// scaffold, so building a song never builds its notes.
function* channelStripSteps(ch, song) {
  const head = document.createElement("div");
  head.className = "gchan";
  const insts = ch.notes.length
    ? [...new Set(ch.notes.map((n) => n.inst))]
    : [ch.inst ?? 1];
  const used = insts.map((i) => INSTRUMENTS[i].name).join(", ");
  head.innerHTML =
    `<span class="gchan__name">${ch.letter}</span>` +
    `<span class="gchan__inst">${used}</span>`;
  gridEl.appendChild(head);

  let rows = laneRows(ch, !!song?.minSteps);
  const held = laneHold.get(ch.letter);
  if (held && ch.notes.every((n) => held.includes(n.midi))) rows = held;
  laneHold.set(ch.letter, rows);
  const entry = {
    ch, rows,
    laneOf: new Map(rows.map((m, i) => [m, i])),
    strip: null, layer: null, play: null, blocks: [],
  };
  view.strips.push(entry);
  if (!rows.length) return;

  const cell = cellSize();
  const layerW = stepX(song.steps - 1, cell) + cell;
  const strip = document.createElement("div");
  strip.className = "gstrip";
  strip.style.width = `calc(3.4rem + 1px + ${layerW}px)`;
  strip.style.height = `${rows.length * LANE_PITCH}px`;
  const layer = document.createElement("div");
  layer.className = "glayer";
  layer.style.width = `${layerW}px`;
  strip.appendChild(layer);
  const play = document.createElement("div");
  play.className = "gplay";
  play.hidden = true;
  layer.appendChild(play);
  // The pitch labels are in-flow sticky spans (see .glabel
  // in music.css): one per lane, stacked down the strip in
  // row order, each a lane pitch tall, and stuck to the
  // panel's left edge while the layer scrolls under them.
  // No per-label position is set here; the stack is the
  // position.
  for (let i = 0; i < rows.length; i++) {
    const label = document.createElement("span");
    label.className = "glabel";
    label.textContent = pitchName(rows[i]);
    strip.appendChild(label);
  }
  entry.strip = strip;
  entry.layer = layer;
  entry.play = play;
  gridEl.appendChild(strip);
  yield;
}

// The note layer's left edge in the panel's scroll
// coordinates, measured from the layout (a measurement of
// the environment, not state): every strip's layer shares
// the one offset.
function calibrateView() {
  const first = view.strips.find((s) => s.layer);
  if (!first || !panelEl) { view.originX = 0; return; }
  const pr = panelEl.getBoundingClientRect();
  const lr = first.layer.getBoundingClientRect();
  view.originX = lr.left - pr.left - panelEl.clientLeft + panelEl.scrollLeft;
}

// Build the current window's blocks from the song data:
// the notes intersecting it, each wearing the state the
// data says (pending when its key is not in the sounding
// render), plus ghost blocks for spans the render still
// sounds. The blocks already on the page are removed and
// rebuilt from the data every time; nothing is read back
// from them.
function materialiseWindow(force = false) {
  const song = player.song;
  if (!song || !panelEl || !view.strips.length) return;
  const cell = cellSize();
  const win = materialWindow(view, view.originX,
    panelEl.scrollLeft, panelEl.clientWidth, song.steps, cell, force);
  if (!win) return;
  const [start, end] = win;
  view.start = start;
  view.end = end;
  const cur = keySetOf(song);
  const ghosts = MAKER_EDITING_ENABLED ? ghostSpans(renderedKeys, cur) : [];
  for (const entry of view.strips) {
    for (const b of entry.blocks) b.remove();
    entry.blocks = [];
    if (!entry.layer) continue;
    const frag = document.createDocumentFragment();
    const addBlock = (midi, step, len, cls, note) => {
      const lane = entry.laneOf.get(midi);
      if (lane === undefined) return;
      if (step + len <= start || step >= end) return;
      const span = noteSpan({ step, len }, cell);
      const el = document.createElement(MAKER_EDITING_ENABLED ? "button" : "div");
      if (MAKER_EDITING_ENABLED) el.type = "button";
      el.className = "gblock " + cls;
      el.style.left = `${span.left}px`;
      el.style.width = `${span.width}px`;
      el.style.top = `${blockTop(lane, cell)}px`;
      el.setAttribute("aria-label",
        `${pitchName(midi)}, step ${step + 1}, channel ${entry.ch.letter}`);
      if (note) blockNote.set(el, { ch: entry.ch, note });
      frag.appendChild(el);
      entry.blocks.push(el);
    };
    for (const n of entry.ch.notes) {
      const pending = MAKER_EDITING_ENABLED && renderedKeys && !renderedKeys.has(noteKey(entry.ch.letter, n));
      addBlock(n.midi, n.step, n.len, pending ? "c-on c-pending" : "c-on", n);
    }
    for (const g of ghosts) {
      if (g.letter === entry.ch.letter) {
        addBlock(g.midi, g.step, g.len, "c-ghost", null);
      }
    }
    entry.layer.appendChild(frag);
    if (entry.play) entry.layer.appendChild(entry.play);
  }
}

// Scrolling and the playhead's follow both move the
// viewport; the window follows on the next frame, and only
// when the visible steps near the materialised edge (see
// materialWindow).
function scheduleMaterialise() {
  if (view.framed) return;
  view.framed = true;
  requestAnimationFrame(() => {
    view.framed = false;
    materialiseWindow(false);
  });
}

if (panelEl) {
  panelEl.addEventListener("scroll", scheduleMaterialise, { passive: true });
}
window.addEventListener("resize", () => {
  calibrateView();
  materialiseWindow(true);
});
coarseCells.addEventListener?.("change", () => buildGrid());

function paintPlayhead(step) {
  // One line per strip, moved by transform. The step lives
  // in view.step, so a strip rebuilt under a playing song
  // can be handed its line back (buildGrid does).
  view.step = step;
  for (const entry of view.strips) {
    if (!entry.play) continue;
    if (step < 0) {
      entry.play.hidden = true;
      continue;
    }
    entry.play.hidden = false;
    entry.play.style.transform = `translateX(${stepX(step, cellSize()) - 1}px)`;
  }
}

function clearPlayhead() {
  paintPlayhead(-1);
}

// How far in from the panel's left edge the playhead sits
// while the grid follows it, as a fraction of the visible
// panel: a quarter in, the same spot the home page demo's
// playhead holds (12 of its 48 window steps). A fraction,
// not a step count, because this grid's cells change width
// with the window (wider cells on a phone), so no fixed
// step count holds the quarter at every size. In steps it
// works out to about 4 on a phone and about 10 on desktop.
const PLAYHEAD_LEAD_FRACTION = 0.25;

function followPlayhead(step) {
  // While a song plays, the grid panel follows the playhead the
  // way the home page demo's window does: on every step the panel
  // scrolls so the step sits PLAYHEAD_LEAD_FRACTION of the
  // visible panel in from its left edge, so the playhead holds
  // still and the grid moves under it, one step at a time. (The
  // old policy only scrolled when the step was about to leave
  // the panel, which read as a long stillness and then a page-
  // sized lurch.) The scroll is a plain assignment on the step
  // change: no animated scrolling, and the panel only ever
  // moves sideways. At the song's start and end the scroll
  // clamps, and the playhead crosses the first or last stretch
  // itself, again like the demo. When playback stops the panel
  // stays where it is.

  if (!panelEl || step < 0) return;
  const x = view.originX + stepX(step, cellSize());
  const lead = PLAYHEAD_LEAD_FRACTION * panelEl.clientWidth;
  const maxScroll = Math.max(0, panelEl.scrollWidth - panelEl.clientWidth);
  const target = Math.min(Math.max(0, x - lead), maxScroll);
  if (panelEl.scrollLeft !== target) {
    panelEl.scrollLeft = target;
  }
}


// A tap on an empty cell only ever adds: one new note of the
// length picked under "new notes", stopping short of the next
// note at its pitch and of the song's end. Nothing else on the
// grid moves, shrinks or goes away, and the song keeps its
// length. A tap on a note's first cell removes it; a tap
// further in trims it to end there.
function gridEdit(ch, step, midi) {
  const song = player.song;
  const notes = ch.notes;
  const hit = notes.find(
    (n) => n.midi === midi && step >= n.step && step < n.step + n.len);
  if (hit) {
    if (step === hit.step) notes.splice(notes.indexOf(hit), 1);
    else hit.len = step - hit.step;
  } else {
    const before =
      [...notes].reverse().find((n) => n.step <= step) || notes[0];
    const next = notes
      .filter((n) => n.midi === midi && n.step > step)
      .sort((a, b) => a.step - b.step)[0];
    let len = Math.min(gridState.noteLen, song.steps - step);
    if (next) len = Math.min(len, next.step - step);
    notes.push({
      step, len: Math.max(1, len), midi,
      inst: before ? before.inst : (ch.inst ?? 1),
      vol: before ? before.vol : (ch.vol ?? 12),
    });
    notes.sort((a, b) => a.step - b.step || a.midi - b.midi);
  }
  ch.steps = notes.reduce((mx, n) => Math.max(mx, n.step + n.len), 0);
  // The grid keeps its length through every edit: the song
  // carries it in its header from now on, so neither a note
  // at the end nor a note taken away changes it. Only the
  // grid length picker does.
  song.header = withLength(song.header, song.steps);
  song.minSteps = song.steps;
  commitEdit();
}

// Rewrites the text from the notes and takes the result as
// the song, keeping each channel's lanes where they were.
function commitEdit() {
  const text = songToText(player.song);
  textEl.value = notesText(player.song);
  const parsed = parseSong(text);
  if (parsed.ok) { adoptSong(parsed, { keepLanes: true }); saveMine(); }
}

// The header with its "; length: N steps" line set to steps,
// in place, or added under the title line.
function withLength(header, steps) {
  const re = /^\s*;\s*length:\s*\d+\s*steps\b/i;
  const out = [...(header || [])];
  const at = out.findIndex((l) => re.test(l));
  if (at >= 0) {
    out[at] = `; length: ${steps} steps`;
    return out;
  }
  const title = out.findIndex((l) => l.trim().startsWith(";"));
  out.splice(title < 0 ? 0 : title + 1, 0, `; length: ${steps} steps`);
  return out;
}

gridEl.addEventListener("click", (event) => {
  if (!MAKER_EDITING_ENABLED) return;
  const song = player.song;
  if (!song) return;
  let ch, step, midi;
  // A tap computes its step and pitch from its position in
  // the strip: the page holds no per-cell identity to read.
  // A keyboard press on a note block arrives with no
  // position (detail 0); the block's note comes from the
  // JS-held map instead.
  const hit = event.detail === 0 ? blockNote.get(event.target) : undefined;
  if (hit) {
    ch = hit.ch;
    step = hit.note.step;
    midi = hit.note.midi;
  } else {
    const layerEl = event.target.closest(".glayer");
    if (!layerEl) return;
    const entry = view.strips.find((s) => s.layer === layerEl);
    if (!entry) return;
    const rect = layerEl.getBoundingClientRect();
    step = Math.min(song.steps - 1,
      stepAtX(event.clientX - rect.left, cellSize()));
    const lane = Math.floor((event.clientY - rect.top - 1) / LANE_PITCH);
    if (lane < 0 || lane >= entry.rows.length) return;
    midi = entry.rows[lane];
    ch = entry.ch;
  }
  gridState.letter = ch.letter;
  const before = ch.notes.find(
    (n) => n.midi === midi && step >= n.step && step < n.step + n.len);
  gridEdit(ch, step, midi);
  // Live feedback: a tap that creates a note hears that
  // note at once, through the same
  // voice the render uses. A tap that deletes or shortens a
  // note stays silent: there is no new note to hear.
  const after = ch.notes.find(
    (n) => n.midi === midi && step >= n.step && step < n.step + n.len);
  if (after && !before) {
    previewNote(after, 60 / player.song.tempo / 4);
  }
});

/* ----- live note feedback + pending colour (experiment) ----- */

// A note's identity, for telling the song being edited apart
// from the song the current render was made from. Two renders
// of the same text share every key; any edit moves at least
// one key.
const noteKey = (letter, n) =>
  [letter, n.midi, n.step, n.len, n.inst, n.vol].join("|");

function keySetOf(song) {
  const set = new Set();
  if (!song) return set;
  for (const ch of song.channels) {
    for (const n of ch.notes) set.add(noteKey(ch.letter, n));
  }
  return set;
}

// The keys inside the render a listener would hear right now
// (or, while stopped, the render waiting for the next play),
// and inside the render waiting at the loop boundary. A note
// in the edited song but not in renderedKeys has not been
// heard yet: it wears the pending colour until the swap or
// the background render actually lands. A note in renderedKeys
// but no longer in the song is still sounding: it shows as a
// ghost until the same moment. Neither state ever clears on
// a timer.
let renderedKeys = null;
let pendingRenderKeys = null;

function refreshNoteStates() {
  if (!player.song || !gridEl) return;
  // A note's state is a fact about the data: pending when
  // its key is not in the sounding render's key set, a ghost
  // when a key in that set has left the song. The blocks are
  // a projection of those facts, rebuilt by the window's
  // materialisation, so a state change is a
  // re-materialisation; nothing is scanned or read back from
  // the page to decide a state.
  materialiseWindow(true);
}

// One graph builder for every live voice: the same chain the
// offline render wires (master gain 0.9, one convolver send at
// 0.5, the same chip kit), so a tapped note sounds like the
// loop it is about to join. The offline measurement path in
// the test harness builds the identical graph on an offline
// context through this same function.
function buildVoiceGraph(ctx) {
  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  const verb = ctx.createConvolver();
  verb.buffer = makeImpulse(ctx, 1.8, 2.8);
  const verbOut = ctx.createGain();
  verbOut.gain.value = 0.5;
  verb.connect(verbOut).connect(master);
  const kit = {
    duties: {
      0.125: dutyWave(ctx, 0.125), 0.25: dutyWave(ctx, 0.25),
      0.5: dutyWave(ctx, 0.5), 0.75: dutyWave(ctx, 0.75),
    },
    waves: { lead: shapedWave(ctx, 9), soft: shapedWave(ctx, 8) },
    tri: triWave(ctx),
    noise: noiseBuffer(ctx),
  };
  return { master, kit, outs: { dry: master, verb } };
}

let liveGraph = null;
function ensureLiveGraph() {
  if (!player.ctx) player.ctx = new AudioContext();
  if (liveGraph && liveGraph.ctx === player.ctx) return liveGraph;
  const g = buildVoiceGraph(player.ctx);
  liveGraph = { ctx: player.ctx, ...g };
  return liveGraph;
}

// Play one note now, through the render's own voice functions,
// unchanged. Works stopped or playing: the loop is a separate
// buffer source on the same context and never notices.
async function previewNote(n, stepDur) {
  await loadSamples();
  if (!player.ctx) player.ctx = new AudioContext();
  await player.ctx.resume();
  const g = ensureLiveGraph();
  const t = player.ctx.currentTime + 0.01;
  const dur = Math.max(1, n.len) * stepDur;
  if (INSTRUMENTS[n.inst].kind === "sample") {
    scheduleSample(player.ctx, g.outs, n, t, dur);
  } else if (INSTRUMENTS[n.inst].kind === "synth") {
    scheduleSynth(player.ctx, g.outs, n, t, dur);
  } else {
    scheduleChip(player.ctx, g.master, g.kit, n, t, dur);
  }
}

// Debug and measurement hooks, in the spirit of __lastRender:
// the verification harness drives the tap path and reads the
// pending state through here.
window.__liveNotes = {
  player, previewNote, ensureLiveGraph, buildVoiceGraph,
  scheduleSample, scheduleChip, keySetOf, refreshNoteStates,
  INSTRUMENTS, parseSong, renderSongBest,
  get renderedKeys() { return renderedKeys; },
  get pendingRenderKeys() { return pendingRenderKeys; },
};

/* ----- song adoption ----- */

function adoptSong(parsed, { restart = false, pick = false, keepLanes = false } = {}) {
  if (!keepLanes) laneHold.clear();
  songChanged(parsed, { restart, pick });
  if (!gridState.letter ||
      !parsed.channels.some((c) => c.letter === gridState.letter)) {
    gridState.letter = parsed.channels[0]?.letter ?? null;
  }
  buildGrid();
  updateTempoUI();
  updateLengthUI();
  updateSongFacts(parsed);
  fitText();
  showIssues(parsed);
}

function markSongButton(key) {
  if (songSelectEl && key) songSelectEl.value = `song:${key}`;
}

// The notes box shows the channel lines only. The header
// comments stay with the song (the details block shows their
// music facts), so the text here is the listing itself.
function notesText(song) {
  const lines = songToText(song).split("\n");
  const first = lines.findIndex((l) => /^\s*[A-L](\s|$)/.test(l));
  return lines.slice(first < 0 ? lines.length : first).join("\n");
}

// The notes box never scrolls: its height is fitted to its
// full content, wrapped lines and all, the way code areas
// elsewhere on the site show everything and scroll nothing.
function fitText() {
  if (!textEl) return;
  textEl.style.height = "auto";
  textEl.style.height = textEl.scrollHeight + "px";
  for (let i = 0; i < 2; i++) {
    const short = textEl.scrollHeight - textEl.clientHeight;
    if (short <= 0) break;
    textEl.style.height = textEl.offsetHeight + short + "px";
  }
}

// The details block: the music facts from the song's header.
// Line one is "Name: Game (System, Year)" in every song; line
// two leads with the key and time in most, and where it does
// not (it goes straight to where the transcription came from)
// there is no key line to show. The rest of the header prose
// stays out of the panel.
function updateSongFacts(song) {
  if (!songMetaEl) return;
  const head = (song.header || [])
    .map((l) => l.replace(/^;\s*/, "").trim())
    .filter((l) => l.length);
  const m = (head[0] || "").match(
    /^(.+?):\s*(.+?)\s*\(([^,]+),\s*(\d{4})\)\s*$/);
  if (!m) { songMetaEl.textContent = ""; return; }
  if (currentMine) { songMetaEl.textContent = "your song · saved in this browser"; return; }
  const game = m[2].replace(/^The Legend of Zelda:\s*/, "").replace(/^Pok\u00e9mon\s+/, "Pok\u00e9mon ");
  const km = (head[1] || "").match(/^([A-G][#b]? (?:major|minor))/);
  songMetaEl.textContent = [game, `${m[3]} ${m[4]}`, km && km[1]].filter(Boolean).join(" · ");
}

function loadSong(key, { restart = false } = {}) {
  const song = SONGS[key];
  if (!song) return;
  const parsed = parseSong(song.text + "\n");
  // A catalogue song as written: held to the full render
  // check, and its transcription warnings kept quiet. Any
  // edit re-parses it into a song without this mark.
  parsed.catalogue = key;
  currentMine = null;
  markSongButton(key);
  updateMineUI();
  if (panelEl) panelEl.scrollLeft = 0;
  // A pick is a new song, not an edit of the old one: no ghosts
  // of the old song's notes, no pending marks on the new one.
  renderedKeys = null;
  if (parsed.ok) adoptSong(parsed, { restart, pick: true });
  else showIssues(parsed);
  textEl.value = notesText(parsed);
  fitText();
}

songSelectEl?.addEventListener("change", () => {
  const [kind, id] = songSelectEl.value.split(":");
  if (kind === "mine") loadMine(id, { restart: player.playing });
  else loadSong(id, { restart: player.playing });
  songSelectEl.blur();
});

// The text panel: the song as text, for anyone who wants it,
// folded away until asked for.
textToggleBtn?.addEventListener("click", () => {
  const open = textPanelEl.hidden;
  textPanelEl.hidden = !open;
  textToggleBtn.setAttribute("aria-expanded", String(open));
  textToggleBtn.setAttribute("aria-pressed", String(open));
  if (open) fitText();
});

/* ----- your songs ----- */

// A new song starts empty, with one line per channel of the
// song on screen and each line keeping that channel's
// instrument, volume and octave, at the same tempo: the
// same band, a blank page. Songs made here are kept in this
// browser's localStorage, listed under "your songs" at the
// top of the song list, and saved again on every edit.
const MINE_KEY = "music-maker:songs";
const NEW_SONG_STEPS = 128; // eight bars of 4/4
const mineGroupEl = document.querySelector("[data-mine-group]");
const newSongBtn = document.querySelector("[data-new-song]");
const deleteSongBtn = document.querySelector("[data-delete-song]");
let currentMine = null;

function readMine() {
  try {
    const list = JSON.parse(localStorage.getItem(MINE_KEY) || "[]");
    return Array.isArray(list)
      ? list.filter((m) => m && typeof m.id === "string" && typeof m.text === "string")
      : [];
  } catch {
    return [];
  }
}

function writeMine(list) {
  try {
    localStorage.setItem(MINE_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function mineName(text) {
  const first = (text.split("\n").find((l) => l.trim().startsWith(";")) || "")
    .replace(/^\s*;\s*/, "");
  return first.split(":")[0].trim() || "untitled";
}

function renderMineList() {
  if (!mineGroupEl) return;
  const list = readMine();
  mineGroupEl.innerHTML = "";
  // An empty group stays out of the picker entirely; some
  // browsers still list a hidden one.
  mineGroupEl.hidden = false;
  if (!list.length) { mineGroupEl.remove(); return; }
  if (songSelectEl && mineGroupEl.parentNode !== songSelectEl) songSelectEl.prepend(mineGroupEl);
  for (const m of list) {
    const opt = document.createElement("option");
    opt.value = `mine:${m.id}`;
    opt.textContent = mineName(m.text);
    mineGroupEl.appendChild(opt);
  }
  if (currentMine && songSelectEl) songSelectEl.value = `mine:${currentMine}`;
}

function updateMineUI() {
  if (deleteSongBtn) deleteSongBtn.hidden = !currentMine;
  if (currentMine && songSelectEl) songSelectEl.value = `mine:${currentMine}`;
}

function loadMine(id, { restart = false } = {}) {
  const m = readMine().find((x) => x.id === id);
  if (!m) return;
  const parsed = parseSong(m.text);
  currentMine = id;
  markSongButton(null);
  updateMineUI();
  if (panelEl) panelEl.scrollLeft = 0;
  // A pick is a new song, not an edit of the old one: no ghosts
  // of the old song's notes, no pending marks on the new one.
  renderedKeys = null;
  if (parsed.ok) adoptSong(parsed, { restart, pick: true });
  else showIssues(parsed);
  textEl.value = notesText(parsed);
  fitText();
}

// Save the song on screen, if it is one of yours: its
// header plus the notes box, which every edit path has
// already brought up to date by the time this runs.
function saveMine() {
  if (!currentMine || !player.song) return;
  const list = readMine();
  const m = list.find((x) => x.id === currentMine);
  if (!m) return;
  const head = (player.song.header || []).filter((l) => l.trim()).join("\n");
  m.text = (head ? head + "\n" : "") + textEl.value.trim() + "\n";
  if (!writeMine(list)) setStatus("Could not save: this browser's storage is full or off.", true);
}

function newSongText(from) {
  const list = readMine();
  let n = list.length + 1;
  const names = new Set(list.map((m) => mineName(m.text)));
  while (names.has(`My song ${n}`)) n++;
  const year = new Date().getFullYear();
  const lines = [
    `; My song ${n}: your song (this browser, ${year})`,
    `; length: ${NEW_SONG_STEPS} steps`,
  ];
  from.channels.forEach((ch, i) => {
    const first = ch.notes[0];
    const inst = first ? first.inst : (ch.inst ?? 1);
    const vol = first ? first.vol : (ch.vol ?? 12);
    const mids = ch.notes.map((x) => x.midi).sort((a, b) => a - b);
    const mid = mids.length ? mids[Math.floor(mids.length / 2)] : ((ch.oct ?? 4) + 1) * 12;
    // The lanes start an octave below the channel's middle
    // note, so the two octaves on show sit where it played.
    const oct = Math.max(1, Math.min(6, Math.floor(mid / 12) - 2));
    lines.push(`${ch.letter} @${inst}${i === 0 ? ` t${from.tempo}` : ""} v${vol} o${oct}`);
  });
  return lines.join("\n") + "\n";
}

newSongBtn?.addEventListener("click", () => {
  if (!player.song) return;
  const text = newSongText(player.song);
  const id = "s" + Date.now().toString(36);
  const list = readMine();
  list.unshift({ id, text });
  if (!writeMine(list)) {
    setStatus("Could not save a new song: this browser's storage is full or off.", true);
    return;
  }
  // Stop first, so the old song's audio never runs on under
  // the empty grid of the new one.
  if (player.playing) stopPlayback();
  renderMineList();
  loadMine(id, { restart: false });
});

deleteSongBtn?.addEventListener("click", () => {
  if (!currentMine) return;
  const list = readMine();
  const m = list.find((x) => x.id === currentMine);
  if (!m || !window.confirm(`Delete ${mineName(m.text)}? This cannot be undone.`)) return;
  writeMine(list.filter((x) => x.id !== currentMine));
  currentMine = null;
  renderMineList();
  if (player.playing) stopPlayback();
  loadSong("storms");
});

/* ----- transport ----- */

let starting = false;
playBtn.addEventListener("click", async () => {
  // While a start is still in flight the button reads stop,
  // and pressing it is a stop like any other: the generation
  // bump in stopPlayback stands the pending start down, so
  // no sound follows a stop press, ever.
  if (player.playing || starting) { stopPlayback(); return; }
  starting = true;
  setPlayUI(true);
  try {
    await startPlayback();
  } catch (err) {
    setPlayUI(false);
    setStatus(renderFailureText(err, "so nothing was played."), true);
  }
  starting = false;
});

for (const btn of document.querySelectorAll("[data-tempo]")) {
  btn.addEventListener("click", () => {
    if (!player.song) return;
    const dir = Number(btn.dataset.tempo);
    const target = Math.max(40, Math.min(280, player.song.tempo + dir * 4));
    const lines = textEl.value.split("\n");
    let done = false;
    for (let i = 0; i < lines.length && !done; i++) {
      if (!/^\s*[A-L]\s/.test(lines[i])) continue;
      const [body, ...comment] = lines[i].split(";");
      if (/\bt\d+\b/.test(body)) {
        lines[i] = [body.replace(/\bt\d+\b/, `t${target}`), ...comment].join(";");
        done = true;
      }
    }
    if (!done) {
      for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/^(\s*[A-L]\s+)/);
        if (m) {
          lines[i] = m[1] + `t${target} ` + lines[i].slice(m[1].length);
          break;
        }
      }
    }
    textEl.value = lines.join("\n");
    const parsed = parseBoxText();
    if (parsed.ok) {
      adoptSong(parsed, { keepLanes: true });
      saveMine();
    }
  });
}

/* ----- grid length and new-note length ----- */

// The grid's length is the song's, in bars of 16 steps. It
// changes only here: a length shorter than where the last note
// ends is offered but greyed out, so no note is ever cut.
const lengthSel = document.querySelector("[data-length]");
const noteLenSel = document.querySelector("[data-note-len]");
const LENGTH_BARS = [1, 2, 4, 8, 12, 16, 24, 32, 48, 64];

function lengthLabel(steps) {
  if (steps % 16) return `${steps} steps`;
  const bars = steps / 16;
  return `${bars} ${bars === 1 ? "bar" : "bars"}`;
}

function updateLengthUI() {
  if (!lengthSel || !player.song) return;
  const song = player.song;
  const used = song.channels.reduce((mx, c) => Math.max(mx, c.steps), 0);
  const options = [...new Set([...LENGTH_BARS.map((b) => b * 16), song.steps])]
    .sort((a, b) => a - b);
  lengthSel.innerHTML = "";
  for (const steps of options) {
    const opt = document.createElement("option");
    opt.value = String(steps);
    opt.textContent = lengthLabel(steps);
    opt.disabled = steps < used;
    opt.selected = steps === song.steps;
    lengthSel.appendChild(opt);
  }
}

lengthSel?.addEventListener("change", () => {
  const song = player.song;
  if (!song) return;
  const steps = Number(lengthSel.value);
  const used = song.channels.reduce((mx, c) => Math.max(mx, c.steps), 0);
  if (!(steps >= used && steps >= 1 && steps <= 8192)) {
    updateLengthUI();
    return;
  }
  song.header = withLength(song.header, steps);
  song.minSteps = song.steps = steps;
  commitEdit();
});

noteLenSel?.addEventListener("change", () => {
  const len = Number(noteLenSel.value);
  if ([1, 2, 4, 8, 16].includes(len)) gridState.noteLen = len;
});
// A browser may bring back the last choice on reload.
if (noteLenSel && [1, 2, 4, 8, 16].includes(Number(noteLenSel.value))) {
  gridState.noteLen = Number(noteLenSel.value);
}

/* ----- text editing ----- */

// The box holds the channel lines; the song's header rides
// along from the song itself. A pasted text that brings its
// own header comments is parsed as the full text it is.
function parseBoxText() {
  const raw = textEl.value;
  const firstLine = raw.split("\n").find((l) => l.trim()) || "";
  if (firstLine.trim().startsWith(";") || !player.song) {
    return parseSong(raw);
  }
  const head = (player.song.header || []).join("\n");
  return parseSong(head ? head + "\n" + raw : raw);
}

let textTimer = 0;
// Read-only mode: the notes box is a display, not an editor.
if (!MAKER_EDITING_ENABLED && textEl) {
  textEl.readOnly = true;
  textEl.setAttribute("aria-readonly", "true");
  document.querySelector(".maker")?.classList.add("maker--readonly");
}
textEl.addEventListener("input", () => {
  if (!MAKER_EDITING_ENABLED) return;
  fitText();
  clearTimeout(textTimer);
  textTimer = setTimeout(() => {
    const parsed = parseBoxText();
    if (!parsed.ok) { showIssues(parsed); return; }
    adoptSong(parsed);
    saveMine();
  }, 300);
});

// Wrapping changes with the width and with the font arriving,
// so the fit is redone then too: the box must never be left
// with anything to scroll.
window.addEventListener("resize", fitText);
if (document.fonts?.ready) document.fonts.ready.then(() => fitText());

// Warm the sample cache on the first touch, so the first press of
// play is not also the first download.
window.addEventListener("pointerdown", () => loadSamples(), { once: true });

/* ----- go ----- */

// The wordmark gets the home page's own treatment, wired the
// way main.js wires it: the stepped boot reveal starts once
// the block-glyph font is ready, and wordmark.js splits the
// art into fixed cells and runs its scan on pointer devices.
// On touch devices the scan never runs, so wordmark.js does
// the split statically instead, after the same font wait:
// fixed cells at the measured glyph width, spaces included,
// which is what keeps the letters from merging together in
// a phone browser.
const wordmark = document.querySelector(".wordmark");
document.fonts.ready.then(() => wordmark?.classList.add("is-booting"));
animateWordmark(wordmark, window.matchMedia("(prefers-reduced-motion: reduce)"));
if (wordmark && !window.matchMedia("(hover: hover)").matches) {
  setUpStaticWordmark(wordmark);
}

setUpThemeToggle();
setUpClock();
setUpKeys();
renderMineList();
loadSong("storms");

// The boot's view of this page's real startup work: the samples
// loading (loadSamples is memoized, so this is the same fetch the
// first render waits on), the default song's render, which cannot
// start until the samples land and resolves through the same
// obtainRender the play button uses, cache reads included, and
// the clock's first tick. Starting the samples here mirrors the
// home page's demo preload. The render's buffer is stored on the
// player when the song is still current and still needs it, so
// pressing play afterwards is instant. The samples and render
// tasks are marked selfReports: both register themselves with
// the corner loader where the work runs (loadSamples under its
// own name, the render as its per-step tasks), so runBoot lists
// them for the boot screen without registering them a second
// time. The clock is the boot's own step and registers there.
const bootSong = player.song;
const samplesTask = loadSamples().then(() => performance.now() - bootT0);
const renderTask = (async () => {
  await samplesTask;
  const startedAt = performance.now();
  const rendered = await obtainRender(bootSong, { announce: false });
  const wallMs = performance.now() - startedAt;
  if (player.song === bootSong && player.dirty && !player.rendered) {
    player.rendered = rendered;
    player.dirty = false;
    window.__lastRender = rendered;
  }
  refreshPlayGate();
  return {
    fromCache: rendered.fromCache === true,
    ms: wallMs,
    renderMs: rendered.renderMs,
  };
})();
// Nothing else renders at load. Every other song in the
// catalogue renders on demand, the first time it is
// picked: the pick runs through songChanged's background
// render while stopped and the swap render while playing,
// or through the play gate's obtainRender when play is
// pressed first, and each finished render lands in the
// same persistent cache, so a song costs one render in
// its life, paid by the visit that first asks to hear it,
// not by every page load up front.

runBoot(
  [
    { label: "loading samples", promise: samplesTask, selfReports: true,
      format: (ms) => `${Math.round(ms)} ms` },
    // The render lists on the boot screen but does not hold it:
    // a cold render can take many seconds, and the page is usable
    // while it runs (play waits on the same render). The corner
    // loader carries it once the screen clears.
    { label: "rendering song", promise: renderTask, selfReports: true,
      background: true,
      format: (r) => (r.fromCache
        ? `from cache · ${Math.round(r.ms)} ms`
        : `rendered in ${Math.round(r.renderMs)} ms`) },
    { label: "syncing clock", promise: clockTask,
      format: (r) => r.value },
    // A line for work nobody loads: the fonts arrive with
    // the page itself, so the line says so instead of
    // wearing an invented figure.
    { label: "self-hosted fonts", promise: Promise.resolve(),
      format: () => "loaded statically" },
  ],
  { t0: bootT0 }
);
