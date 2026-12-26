/*
  The sheet test: the elf from the owner's picture, at the sizes the game
  draws people. Everything here goes through Look, like the game itself.
*/
import { Look } from "./look.js?v=k3";
import { BW, BH } from "./bust.js?v=k3";
import { kit } from "./kit.js?v=k3";

const $ = (s) => document.querySelector(s);
const picks = (at, list, on) => list.forEach(([id, label], i) => {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = label; b.setAttribute("aria-pressed", String(i === 0));
  b.onclick = () => { for (const o of at.children) o.setAttribute("aria-pressed", String(o === b)); on(id); };
  at.append(b);
});

const LINES = {
  calm: ["idle", "The light's been out for nine days. Somebody has to walk up there."],
  glad: ["glad", "You brought rolls! I could eat a whole goose."],
  cross: ["cross", "That crab is wearing my other boot."],
  shocked: ["shocked", "It moved. The hill moved. Did you see the hill?"],
};
let mood = "calm", since = 0, act = "idle", size = "map/hero-her";
const face = document.createElement("canvas");
[face.width, face.height] = [BW, BH];
face.className = "dw-bust";
const box = $("[data-box]");
function say(id) {
  mood = id; since = performance.now();
  box.replaceChildren(face, Object.assign(document.createElement("b"), { textContent: "The elf" }), LINES[id][1]);
}

const M = ["######,,######", "####..,,..####", "###...,,....##", '#"....,,.....#', '""...,,,.....#', '"....,,..##...', "....,,,..###..", ".~~..,,....#..", "~~~~.,,,......", "~~~~..,,...\"\"#", "#~~...,,..\"\"\"#", "###...,,..\"###"];
const K = { ".": "floor", ",": "path", "#": "edge", "~": "water", '"': "hide" };
const room = { id: "sheet", seed: "g1", look: "forest", hour: "day", w: 14, h: 12, kinds: M.map((r) => [...r].map((k) => K[k])), things: [] };
// Up the path, across, down, over to the pond and back.
const ROUTE = [[104, 180, "up"], [104, 74, "right"], [164, 74, "left"], [104, 74, "down"], [104, 140, "left"], [66, 140, "right"], [104, 140, "down"]];
const legs = ROUTE.map(([x, y, d], i) => { const [a, b] = ROUTE[(i + 1) % ROUTE.length]; return { x, y, d, a, b, l: Math.abs(a - x) + Math.abs(b - y) }; });
const round = legs.reduce((n, l) => n + l.l, 0);
function where(t) { let q = (t * 0.042) % round; for (const l of legs) { if (q <= l.l) return { x: l.x + ((l.a - l.x) * q) / l.l, y: l.y + ((l.b - l.y) * q) / l.l, dir: l.d }; q -= l.l; } return { x: 102, y: 176, dir: "up" }; }

await Look.load();
await Look.want(["bust/elf", "fight/hero-her", "wee/hero-her"]);
say("calm");
picks($("[data-moods]"), [["calm", "Calm"], ["glad", "Smiling"], ["cross", "Cross"], ["shocked", "Shocked"]], say);
picks($("[data-acts]"), [["idle", "Standing"], ["walk", "Walking"], ["lantern", "Lantern up"]], (a) => { act = a; });
picks($("[data-sizes]"), [["map/hero-her", "The game's proportions"], ["map/elf-tall", "Her own proportions"]], (s) => { size = s; $("[data-play]").href = "dawnspire.html" + (s === "map/elf-tall" ? "?tall" : ""); });

const scene = $("[data-scene]"), poses = $("[data-poses]"), map = $("[data-map]"), x = scene.getContext("2d"), p = poses.getContext("2d"), m = map.getContext("2d"), f = face.getContext("2d");
let d = 2;
function fit() {
  const wide = scene.parentElement.clientWidth;
  d = Math.max(2, Math.round(wide / 230));
  scene.width = Math.round(wide / d); scene.height = 236;
  scene.style.width = scene.width * d + "px"; scene.style.height = scene.height * d + "px";
  kit(scene.parentElement, { k: d }); // the box round the words
  scene.parentElement.style.setProperty("--d", d + "px");
  poses.width = Math.round(wide / d); poses.height = 176; poses.style.width = poses.width * d + "px";
  map.width = 224; map.height = 192; map.style.width = "100%";
}
fit(); addEventListener("resize", fit);

function frame(t) {
  const go = t - since, talking = mood === "calm" && go < 3200, [a] = LINES[mood];
  Look.back(x, "forest", t, { w: scene.width, h: scene.height, floor: 150 });
  Look.draw(x, "fight/hero-her", Math.round(scene.width * 0.7), 186, { act: mood === "glad" ? "glad" : mood === "shocked" ? "surprised" : talking ? "talk" : "idle", t });
  f.clearRect(0, 0, BW, BH);
  Look.draw(f, "bust/elf", 43, 92, { act: talking ? "talk" : mood === "calm" && t % 3700 > 3570 ? "blink" : a, t });
  p.fillStyle = "#5a7a5c"; p.fillRect(0, 0, poses.width, poses.height);
  const c = poses.width >> 1;
  Look.draw(p, "fight/hero-her", c - 34, 170, { act, t });
  Look.draw(p, "wee/hero-her", c + 32, 170, { act: act === "lantern" ? "win" : act === "walk" ? "wind" : "idle", t });
  Look.draw(p, "map/hero-her", c + 66, 170, { act: act === "walk" ? "walk" : "stand", dir: "down", t });
  const w = where(t);
  m.clearRect(0, 0, 224, 192);
  Look.scene(m, room, t, [{ name: size, x: Math.round(w.x), y: Math.round(w.y), dir: w.dir, act: "walk", t }, { name: "map/baker", x: 60, y: 62, act: "stand", t }]);
  window.ok = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
