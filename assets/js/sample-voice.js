/*
  The sampled voices, shared by the music maker (music.js) and the
  home page demo (music-demo.js), so both render a song the same
  way and the render cache they share holds one sound per song.

  The recordings are one note each, about three seconds long, and
  two kinds of voice use them differently.

  Held voices (ocarina, flute, strings, cello) are shaped once, at
  load. The string recordings swell in over half a second and keep
  growing for two more, so a short note played from the top of
  the file was mostly silence: the stabs in Song of Storms came
  out as faint smears. Shaping skips the slow start, evens the
  level out across the note, and builds a crossfaded loop near
  the end, so a note sounds at full strength from its first
  moment and holds for as long as it is written, however far
  the pitch shift squeezes the recording.

  Plucked voices (harp, piano) keep their recording as it is: the
  decay is the sound. The piano rings out the way it always has.
  The harp used to be cut at the written end of each note, which
  made arpeggios sound clipped; it now rings on briefly past it,
  as a plucked string does.
*/

// Per-voice playback: attack and release in seconds.
const HELD = {
  ocarina: { attack: 0.015, release: 0.05 },
  flute: { attack: 0.02, release: 0.06 },
  strings: { attack: 0.035, release: 0.09 },
  cello: { attack: 0.03, release: 0.08 },
};
const HARP_RING = 0.45;

// Shape one decoded recording for its voice. Returns the entry a
// voice keeps per root: the buffer, and for held voices the loop.
export function shapeSample(ctx, buf, instName) {
  if (!HELD[instName]) return { buf, loop: null };
  const sr = buf.sampleRate, len = buf.length;
  const chans = [];
  for (let c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c));

  // Level over time: RMS over 50 ms windows every 10 ms.
  const win = Math.round(sr * 0.05), hop = Math.round(sr * 0.01);
  const env = [];
  for (let i = 0; i + win <= len; i += hop) {
    let s = 0;
    for (let j = i; j < i + win; j++) {
      let v = 0;
      for (const ch of chans) v += ch[j];
      v /= chans.length;
      s += v * v;
    }
    env.push(Math.sqrt(s / win));
  }
  if (env.length < 20) return { buf, loop: null };
  const peak = Math.max(...env);
  // Start where the note has arrived (a third of its peak), a
  // little early so the bow or breath onset is kept; end where it
  // starts to fall away for good.
  let first = env.findIndex((v) => v >= peak * 0.33);
  let last = env.length - 1;
  while (last > first && env[last] < peak * 0.33) last--;
  const start = Math.max(0, (first - 2) * hop);
  const end = Math.min(len, last * hop + win);
  const span = env.slice(first, last + 1).slice().sort((a, b) => a - b);
  const target = span[Math.floor(span.length / 2)] || peak;

  // Even the level out: a gain that follows the inverse of the
  // envelope, eased so the recording keeps some of its motion.
  const gainAt = (i) => {
    const k = Math.min(env.length - 1, Math.max(0, (i - win / 2) / hop));
    const a = Math.floor(k), b = Math.min(env.length - 1, a + 1), f = k - a;
    const e = env[a] * (1 - f) + env[b] * f;
    const g = Math.pow(target / Math.max(e, 1e-5), 0.85);
    return Math.min(3, Math.max(0.4, g));
  };

  const outLen = end - start;
  const out = ctx.createBuffer(chans.length, outLen, sr);
  for (let c = 0; c < chans.length; c++) {
    const src = chans[c], dst = out.getChannelData(c);
    for (let i = 0; i < outLen; i++) dst[i] = src[start + i] * gainAt(start + i);
  }

  // The loop: from a third of the way in to just before the end.
  // The loop start is nudged, within 15 ms, to where the sound
  // lines up best with the sound just before the loop end, and
  // the last stretch before the end is crossfaded into the
  // stretch before the start, so the jump back is seamless.
  const loopEnd = outLen - Math.round(sr * 0.02);
  const mono = out.getChannelData(0);
  const xf0 = Math.round(sr * 0.12);
  let loopStart = Math.round(outLen * 0.33);
  let best = -2;
  const reach = Math.round(sr * 0.015);
  for (let k = -reach; k <= reach; k++) {
    const ls = Math.round(outLen * 0.33) + k;
    if (ls - xf0 < 0) continue;
    let ab = 0, aa = 0, bb = 0;
    for (let i = 0; i < xf0; i += 4) {
      const a = mono[loopEnd - xf0 + i], b = mono[ls - xf0 + i];
      ab += a * b; aa += a * a; bb += b * b;
    }
    const c = ab / Math.sqrt(aa * bb + 1e-12);
    if (c > best) { best = c; loopStart = ls; }
  }
  const xf = Math.min(xf0, loopStart - 1, loopEnd - loopStart - 1);
  if (xf > sr * 0.02) {
    // Material that lines up sums like one signal, so a straight
    // crossfade keeps the level; material that does not is faded
    // by power instead.
    const linear = best > 0.6;
    for (let c = 0; c < chans.length; c++) {
      const d = out.getChannelData(c);
      for (let i = 0; i < xf; i++) {
        const f = i / xf;
        const wa = linear ? 1 - f : Math.cos(f * Math.PI / 2);
        const wb = linear ? f : Math.sin(f * Math.PI / 2);
        const at = loopEnd - xf + i, from = loopStart - xf + i;
        d[at] = d[at] * wa + d[from] * wb;
      }
    }
    return { buf: out, loop: [loopStart / sr, loopEnd / sr] };
  }
  return { buf: out, loop: null };
}

// Play one note on a sampled voice. set is the voice's sorted list
// of [root, shaped] pairs; the nearest root is used.
export function playSample(ctx, outs, inst, set, n, t, dur, ringCap = null) {
  if (!set || !set.length) return;
  let [root, shaped] = set[0];
  for (const cand of set) {
    if (Math.abs(cand[0] - n.midi) < Math.abs(root - n.midi)) [root, shaped] = cand;
  }
  const buf = shaped.buf;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const rate = Math.pow(2, (n.midi - root) / 12);
  src.playbackRate.value = rate;
  const g = ctx.createGain();
  src.connect(g);
  const p = g.gain, peak = (n.vol / 15) * 0.85;
  const held = HELD[inst.name];
  const attack = held ? held.attack : 0.008;
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(peak, t + attack);
  let stopAt;
  if (inst.name === "piano") {
    // A long press, simulated: the gain stays at peak past the
    // written end and the recording's own decay is the release,
    // so the note rings until the sample runs out and later notes
    // sound over the ring, as with the damper pedal down. One
    // short fade across the recording's last 0.12 s keeps a
    // trimmed sample from clicking off. With a ring cap the fade
    // runs from the written end across the cap instead, and the
    // cap only ever shortens.
    const ringEnd = t + buf.duration / rate;
    let fadeFrom = ringEnd - 0.12, fadeTo = ringEnd;
    if (ringCap !== null && t + dur + ringCap < ringEnd) {
      fadeFrom = t + dur;
      fadeTo = t + dur + ringCap;
    }
    p.setValueAtTime(peak, Math.max(t + attack, fadeFrom));
    p.linearRampToValueAtTime(0, fadeTo);
    stopAt = fadeTo + 0.05;
  } else if (inst.name === "harp") {
    // Rings on past the written end, then fades, never past the
    // end of the recording.
    const ringEnd = t + buf.duration / rate;
    const fadeTo = Math.min(ringEnd, t + dur + HARP_RING);
    const fadeFrom = Math.max(t + attack, Math.min(t + dur, fadeTo - 0.05));
    p.setValueAtTime(peak, fadeFrom);
    p.linearRampToValueAtTime(0, fadeTo);
    stopAt = fadeTo + 0.05;
  } else {
    if (shaped.loop) {
      src.loop = true;
      src.loopStart = shaped.loop[0];
      src.loopEnd = shaped.loop[1];
    }
    const rel = held ? held.release : 0.05;
    p.setValueAtTime(peak, Math.max(t + attack, t + dur - 0.03));
    p.linearRampToValueAtTime(0, t + dur + rel);
    stopAt = t + dur + rel + 0.05;
  }
  g.connect(outs.dry);
  if (inst.verb) {
    const send = ctx.createGain();
    send.gain.value = inst.verb;
    g.connect(send).connect(outs.verb);
  }
  if (inst.vib && dur > 0.35) {
    // The ocarina recording has no vibrato of its own; the N64
    // applied it in the engine, late and shallow, so here too.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.2;
    const depth = ctx.createGain();
    depth.gain.value = 16;
    lfo.connect(depth).connect(src.detune);
    lfo.start(t + 0.18);
    lfo.stop(stopAt);
  }
  src.start(t);
  src.stop(stopAt);
}
