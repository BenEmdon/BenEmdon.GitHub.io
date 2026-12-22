// The band, playing in the next room, so the game never waits for it.
import { TUNES, JINGLES } from "./tunes.js?v=k4";
import { perform, tuneUp } from "./band.js?v=k4";

let sets = null;
self.onmessage = ({ data }) => {
  if (data.raw) { sets = tuneUp(data.raw); self.postMessage("ready"); return; }
  try {
    const { chans, frames, rate, from, to } = perform((TUNES[data.id] || JINGLES[data.id]).takes[data.take], sets);
    self.postMessage({ job: data.job, chans, frames, rate, from, to }, chans.map((c) => c.buffer));
  } catch (e) { self.postMessage({ job: data.job, error: String(e) }); }
};
