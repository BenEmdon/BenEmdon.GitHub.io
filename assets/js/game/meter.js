/*
  How smooth is it, on this very screen? Import this first, before anything
  asks for a frame. ?ms=1 shows the numbers in the corner. ?slow=4 makes
  every frame of ours take four times as long, to stand in for a slow phone:
  that covers our code, not the browser's own drawing.
  frame: from one picture to the next. ours: our code in it. pause: longest gap.
*/
const q = new URLSearchParams(location.search);
const slow = Math.max(1, Math.min(8, Number(q.get("slow")) || 1));
if (q.has("ms") || slow > 1) {
  const raf = window.requestAnimationFrame.bind(window);
  let work = 0;
  window.requestAnimationFrame = (f) => raf((t) => { const a = performance.now(); f(t); const n = performance.now() - a; work += n * slow; if (slow > 1) { const until = a + n * slow; while (performance.now() < until) { /* being slow on purpose */ } } });
  const out = document.createElement("pre");
  out.id = "meter";
  out.style.cssText = "position:fixed;left:0;top:0;z-index:999;margin:0;padding:4px 6px;background:#000c;color:#9f9;font:11px/1.3 monospace;pointer-events:none";
  let gaps = []; let ours = []; let last = 0; let skip = 90;
  const at = (l, x) => { const s = [...l].sort((a, b) => a - b); return s[Math.floor((s.length - 1) * x)] || 0; };
  const loop = (t) => {
    if (last && skip-- < 0 && !document.hidden) { gaps.push(t - last); ours.push(work); }
    work = 0; last = document.hidden ? 0 : t;
    if (gaps.length > 6000) { gaps = gaps.slice(-3000); ours = ours.slice(-3000); }
    if (gaps.length % 60 === 1) out.textContent = [["frame", gaps], ["ours", ours]].map(([n, l]) => `${n.padEnd(6)}${at(l, 0.5).toFixed(1)} ms, 95 in 100 under ${at(l, 0.95).toFixed(1)}, worst ${at(l, 1).toFixed(0)}`).join("\n") + `\n${gaps.length} frames${slow > 1 ? `, ${slow} times slower` : ""}, canvases ${document.querySelectorAll("canvas").length}`;
    raf(loop);
  };
  document.body.append(out);
  raf(loop);
}
