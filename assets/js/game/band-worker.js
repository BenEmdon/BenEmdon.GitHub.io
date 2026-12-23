// The band, playing in the next room, so the game never waits for it.
import { TUNES, JINGLES } from "./tunes.js?v=k3";
import * as about from "./about.js?v=k3";
import { stage, tuneUp } from "./band.js?v=k3";

let band = null;
self.onmessage = ({ data }) => {
  if (data.raw) { band = stage(tuneUp(data.raw), data.most); self.postMessage("ready"); return; }
  if (data.done) { band.done(data.done); return; }
  const { job, id, take } = data;
  try {
    const known = about.TUNES[id] || about.JINGLES[id];
    const { chans, rate } = band.piece({ trims: known.trims && known.trims[take], tune: (TUNES[id] || JINGLES[id]).takes[take], key: `${id} ${take} ${data.up || 0}`, gain: known.gains[take], ...data });
    self.postMessage({ job, chans, rate }, chans.map((c) => c.buffer));
  } catch (e) { self.postMessage({ job, error: String(e) }); }
};
self.postMessage("here");
