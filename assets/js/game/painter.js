/*
  Paints the ground of a room somewhere else, so the walking never waits
  for it. It gets a room's plan and sends back the finished dots.
*/
import { painted } from "./ground.js?v=k3";

self.onmessage = ({ data: { n, room } }) => {
  try {
    const g = painted(room);
    self.postMessage({ n, g }, [g.d.buffer]);
  } catch (e) { self.postMessage({ n, wrong: String(e) }); }
};
