/*
  The Long Road to Dawnspire: the pictures that get the whole screen.

  The title's in places.js. Everything else is a picture in comic.js, with
  its words over the bottom (ui.js).
*/

import { Look } from "./look.js?v=k3";
import { COMIC } from "./comic.js?v=k3";

// The title: the road, and somebody stood at the bottom of it.
export function TITLE(view, g) {
  const { ctx, w, h } = view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const past = g.past || {};
  Look.title(ctx, (g.tick * 1000) / 60, { w, h, logo: true, hero: (c, x, y) => Look.draw(c, `map/hero-${past.who === "him" ? "him" : "her"}`, x, y, { act: "stand", dir: "up", t: 0, neck: past.neck }) });
  // The buttons sit under the name, wherever that landed.
  const p = Look.titlePlan(w, h), key = `${w}x${h}`;
  if (g.ui && g.ui.root && g.ui.titledAt !== key + g.ui.scale) { g.ui.titledAt = key + g.ui.scale; g.ui.root.style.setProperty("--tx", `${p.logo[0] * g.ui.scale}px`); g.ui.root.style.setProperty("--ty", `${(p.logo[1] + 50) * g.ui.scale}px`); }
  view.fade(g.fade || 0);
}

// CUTS.<id>(view, cut, game): page is a moment out of the story, a tap at a time. The other two are one picture each.
const draw = (id) => (view, cut, g) => {
  view.ctx.setTransform(1, 0, 0, 1, 0, 0); view.ctx.imageSmoothingEnabled = false;
  COMIC[id || cut.page](view, { panel: cut.panel || 1, age: cut.age, all: cut.all || cut.age, who: (g.run || {}).who || g.past.who, fade: g.fade });
};
export const CUTS = { page: draw(), torch: draw("torch"), sundown: draw("sundown") };
