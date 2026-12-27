/*
  The Long Road to Dawnspire: time to spare.
  A room's walls, hedges, steps and slabs are painted the first time they're
  drawn, then kept. On a slow phone, all of a new room at once is a pause you
  can feel. So the next room is drawn ahead of time where nobody sees it, a few
  thousandths of a second at a go. `spare()` is asked before anything new gets
  painted, and stops the rehearsal when the time's up. What's painted stays
  painted, so the next go gets further. Outside a rehearsal it does nothing.
*/
export const LATER = { later: true };
const ENOUGH = { enough: true };
let until = 0, news = 0;
export const spare = () => { if (!until) return; if (news && performance.now() > until) throw LATER; news += 1; };
// Between two things already painted: stop here if something new was, and the time's up.
export const rest = () => { if (until && news && performance.now() > until) throw LATER; };
// Is this a rehearsal?
export const ahead = () => until > 0;
// Do this bit in one go: it's already a small piece of something bigger.
export const whole = (fn) => { const was = until; until = 0; try { return fn(); } finally { until = was; } };
// Something big, handed over a piece at a time. If the time runs out in the middle, keep hold of `it` and it goes on from there.
export const bits = (it) => { let o; do { spare(); o = whole(() => it.next()); } while (!o.done); return o.value; };
export const enough = () => { if (until) throw ENOUGH; };
// True when there was nothing left to paint.
export function rehearse(fn, ms = 4) {
  until = performance.now() + ms; news = 0;
  try { fn(); return true; } catch (e) { if (e === LATER) return false; if (e === ENOUGH) return true; throw e; } finally { until = 0; }
}
