/*
  The Long Road to Dawnspire: the big moments, each picture the whole screen.

  COMIC.<id>(view, { panel, age, all, who, fade }): panel is which picture
  (from 1), age is frames since it came, all is frames since the moment began.
  The words and the order are in story.js (PAGES), and ui.js writes them over
  the bottom. A tap goes on to the next. Any moment that isn't here yet gets a
  plain picture from cuts.js.

  A picture is 480x440 dots, in layers (tools/dawnspire-art/full), and the
  screen shows the middle of it: about 195x422 on a phone, 480x271 on a
  computer. It holds still, but the fire, the light, the hair and the sky
  don't, and the camera drifts a little.
*/

const W = 480, H = 440;
// ART: made by tools/dawnspire-art/full/js.py. q: [x, y, w, h in the sheet, x, y in the picture].
const ART = /*ART*/{"opening":[{"sky":[[0,0,480,440,0,0]],"land":[[0,441,480,300,0,140]],"grass":[[0,742,480,110,0,330],[0,853,480,110,0,330],[0,964,480,110,0,330],[0,1075,480,110,0,330],[0,1186,480,110,0,330],[0,1297,480,110,0,330]],"c0":[[481,1297,163,22,2,6]],"c1":[[645,1297,99,15,9,6]],"c2":[[745,1297,113,12,5,7]],"stars":[[81,57],[347,43],[227,4],[8,57],[156,30],[280,21],[351,16],[272,37],[157,31],[347,51],[128,17],[360,7],[76,53],[91,39],[18,11]],"tip":[246,162]},{"sky":[[0,0,480,440,0,0]],"body":[[0,441,480,417,0,23]],"lit":[[481,441,313,253,84,0]],"smoke":[[861,441,61,87,264,0],[68,859,57,85,264,0],[126,859,51,85,270,0],[178,859,53,85,268,0],[232,859,57,85,268,0],[290,859,61,85,268,0],[795,441,65,89,268,0],[0,859,67,87,266,0]],"stars":[[124,83],[56,190],[83,29],[38,11],[473,80],[413,201],[34,62],[188,76],[403,50],[427,33],[138,60],[17,218],[88,85],[152,166],[448,193],[441,223],[454,101],[48,222],[314,92],[347,105],[95,69],[49,247],[422,227],[157,7],[297,186],[455,85],[438,201],[310,79],[160,72],[26,26],[27,124],[335,126],[362,93],[78,178],[104,23],[107,168],[386,156],[168,168],[289,56],[35,187],[125,37],[239,12],[25,97],[361,27],[380,178],[171,10],[168,45],[400,172],[449,164],[43,81],[320,55],[461,119],[153,40],[132,103],[310,46],[173,152],[8,99],[405,211],[296,30],[110,35],[90,158],[350,44],[314,16],[302,69],[66,219],[400,110],[337,57],[127,118],[131,171],[429,61]],"tip":[240,128]},{"back":[[0,0,480,440,0,0]],"trees":[[0,441,480,440,0,0]],"fig":[[481,441,149,250,164,145],[631,441,140,249,169,146],[772,441,137,249,171,146],[0,882,140,249,169,146],[141,882,149,249,164,146],[291,882,157,249,160,146],[449,882,161,249,158,146],[611,882,157,249,160,146]],"stars":[[160,12],[168,41],[260,140],[348,24],[358,69],[408,94],[240,143],[52,16],[142,135],[435,34],[199,27],[382,102],[264,106],[477,84],[448,145],[255,60],[395,121],[113,121],[471,29],[237,75],[77,115],[303,69],[124,125],[265,109],[231,105],[169,27],[385,13],[433,55],[50,134],[102,83],[408,78],[363,53],[4,127],[386,5],[245,87],[44,122],[189,9],[43,127],[220,16],[15,30],[258,81],[116,122],[343,97],[372,87],[44,99],[448,22],[413,45],[24,16],[166,112],[88,23]],"tip":[299,299],"tips":[0,0,-4,0,-6,0,-4,0,0,1,4,0,6,0,4,0]},{"back":[[0,0,480,440,0,0]],"fire":[[509,666,21,30,162,78],[531,666,22,30,162,78],[554,666,22,30,162,78],[577,666,21,30,162,78],[599,666,20,30,162,78],[661,666,20,29,163,79],[620,666,20,30,163,78],[641,666,19,30,163,78]],"king":[[0,441,480,224,0,216]],"paper":[[622,441,140,154,172,128],[0,666,140,152,172,128],[481,441,140,157,172,127],[763,441,140,153,172,129]],"thumbs":[[326,666,182,61,149,227]],"queen":[[141,666,184,124,296,226]],"tip":[172,96]}],"tower":[{"sky":[[0,0,480,440,0,0]],"room":[[0,441,480,440,0,0]],"her":[[0,1153,277,133,100,244],[278,1153,277,133,100,244],[556,1153,277,133,100,244],[0,1153,277,133,100,244],[556,882,277,134,100,243],[0,1018,277,134,100,243]],"him":[[481,441,277,135,100,242],[278,1018,277,134,100,243],[556,1018,277,134,100,243],[481,441,277,135,100,242],[0,882,277,135,100,242],[278,882,277,135,100,242]],"fire":[[834,1153,22,32,194,244],[857,1153,23,32,194,244],[881,1153,23,32,194,244],[905,1153,23,32,193,244],[23,1287,21,31,194,245],[45,1287,21,31,195,245],[929,1153,21,32,195,244],[0,1287,22,32,194,244]],"stars":[[173,36],[79,175],[140,6],[197,155],[377,15],[58,157],[273,34],[355,170],[352,97],[419,171],[471,7],[354,79],[55,31],[411,196],[321,205],[422,45],[406,13],[312,63],[130,58],[7,8],[218,195],[113,111],[41,133],[401,88],[31,101],[183,12],[22,209],[120,89],[88,66],[284,37],[141,8],[41,44],[107,77],[112,71],[7,167],[15,122],[81,74],[315,141],[296,162],[431,23],[430,186],[380,146],[214,75],[382,93],[253,107],[473,126],[309,5],[260,37],[22,8],[305,87],[15,27],[217,108],[232,219],[266,63],[199,104],[207,4],[467,120],[179,180],[45,88],[200,62]],"tip":[205,273],"lift":[0,0,1,0,0,-1]},{"back":[[0,0,480,440,0,0]],"hands":[[0,441,480,368,0,72]],"fire":[[481,441,91,186,206,29],[573,441,93,186,206,29],[667,441,95,186,204,29],[763,441,92,186,203,29],[856,441,87,186,206,29],[0,810,86,186,209,29],[87,810,87,186,208,29],[175,810,87,186,207,29]],"tip":[251,196]},{"back":[[0,0,480,440,0,0]],"burst":[[0,1764,480,439,0,0],[0,441,480,440,0,0],[0,2204,480,439,0,0],[0,2644,480,439,0,0],[0,882,480,440,0,0],[0,1323,480,440,0,0]],"her":[[481,2644,148,282,142,105],[630,2644,148,282,142,105],[779,2644,148,282,142,105],[0,3084,148,282,142,105],[149,3084,148,282,142,105],[298,3084,148,282,142,105]],"him":[[447,3084,129,282,161,105],[577,3084,129,282,161,105],[707,3084,129,282,161,105],[0,3367,129,282,161,105],[130,3367,129,282,161,105],[260,3367,129,282,161,105]],"fire":[[390,3367,38,56,263,65],[429,3367,40,56,262,65],[470,3367,40,56,262,65],[511,3367,39,56,261,65],[626,3367,37,55,262,66],[664,3367,36,55,264,66],[551,3367,37,56,263,65],[589,3367,36,56,263,65]],"tip":[281,114]},{"face":[[0,0,480,440,0,0]],"look":[[597,3087,247,52,221,165],[349,3087,247,53,221,165],[0,3190,246,52,221,165],[247,3190,246,52,221,165],[0,3243,245,51,222,165],[494,3190,245,52,222,165],[246,3243,244,50,223,165]],"lids":[[0,3087,348,102,132,134],[481,2646,348,137,132,134]],"hair":[[0,441,480,440,0,0],[0,882,480,440,0,0],[0,1323,480,440,0,0],[0,1764,480,440,0,0],[0,2205,480,440,0,0],[0,2646,480,440,0,0]]},{"sky":[[0,0,480,440,0,0]],"dark":[[0,441,480,262,0,178]],"gold":[[0,704,480,262,0,178]],"spire":[[481,0,277,423,12,0]],"flag":[[385,967,22,12,151,26],[408,967,22,12,151,26],[316,967,22,13,151,25],[339,967,22,13,151,25],[362,967,22,13,151,25],[431,967,22,12,151,26]],"n0":[[809,704,135,26,1,6]],"l0":[[0,967,135,26,1,6]],"n1":[[136,967,89,19,8,5]],"l1":[[226,967,89,19,8,5]],"n2":[[481,704,163,27,0,9]],"l2":[[645,704,163,27,0,9]],"n3":[[454,967,72,12,7,7]],"l3":[[527,967,72,12,7,7]],"stars":[[419,47],[373,168],[91,79],[373,19],[32,6],[191,10],[361,41],[394,68],[406,52],[347,104],[265,159],[128,35],[399,59],[278,6],[317,20],[105,35],[294,21],[99,97],[81,116],[125,31],[476,85],[277,166],[175,157],[369,105],[280,42],[76,107],[303,168],[289,39],[18,23],[347,88],[460,125],[295,96],[118,69],[272,75],[56,105],[205,38],[475,106],[349,23],[351,34],[372,165],[119,5],[188,86],[470,53],[39,146],[319,5],[317,151],[98,12],[241,23],[238,43],[402,96],[106,61],[201,58],[343,160],[157,62],[360,14],[71,33],[227,9],[8,115],[191,143],[339,156],[251,82],[169,16]]}]}/*END*/;

// How each one moves. from, to: the middle of the screen, at the start and once it's drifted. over: how long that takes, in frames.
// l: [layer, pictures a second, how near it is (1 goes with the camera, more is nearer)].
// light: [from, dx, dy, how wide, colour, how strong]. swell: it breathes in and out this slowly, in place of a flicker.
// puffs: clouds, [x, y, how fast]. out: the lit layer goes, from and to, in seconds. come: when the smoke does. shake: which picture of the paper, and when.
const PLAY = {
  opening: [
    { from: [236, 236], to: [242, 196], over: 520, l: [["sky", 0, 0.7], ["puffs", 0, 0.8], ["land", 0, 1], ["grass", 5, 1.14]], light: [["tip", 0, 0, 58, "#f8a860", 0.34], ["tip", 0, 0, 26, "#ffe098", 0.5]], swell: 1.15, at: 1, stars: 0.5, puffs: [[262, 88, 0.9], [62, 54, 1.7], [92, 126, 1.3]] },
    { from: [240, 176], to: [240, 150], over: 480, hold: 60, l: [["sky", 0, 0.9], ["smoke", 5, 1], ["body", 0, 1], ["lit", 0, 1]], out: [0.95, 1.7], come: 1.9 },
    { from: [240, 214], to: [240, 238], over: 420, l: [["back", 0, 0.9], ["trees", 0, 1], ["fig", 6, 1]], light: [["tip", 0, 0, 84, "#a86850", 0.4], ["tip", 0, 0, 44, "#f0a858", 0.55]], stars: 0.5, first: "back" },
    { from: [240, 168], to: [240, 198], over: 360, l: [["back", 0, 0.94], ["fire", 10, 0.94], ["king", 0, 1], ["paper", 0, 1], ["thumbs", 0, 1], ["queen", 0, 1]], light: [["tip", 0, 0, 96, "#a85848", 0.36], ["tip", 0, 0, 44, "#f8a850", 0.5]], at: 0.94, under: "king", shake: true, dust: 34 },
  ],
  tower: [
    { from: [234, 176], to: [240, 286], over: 330, l: [["sky", 0, 0.5], ["room", 0, 1], ["who", 6, 1.06], ["fire", 11, 1.06]], light: [["tip", 0, -8, 46, "#f08c40", 0.34], ["tip", 0, -8, 22, "#ffd880", 0.42]], sparks: ["tip", 7, 14, 90], stars: 0.5 },
    { from: [234, 172], to: [240, 196], over: 260, l: [["back", 0, 0.9], ["hands", 0, 1], ["fire", 11, 1]], light: [["tip", 0, -46, 120, "#f8a048", 0.22]], sparks: ["tip", 34, 60, 230], air: 16 },
    { from: [246, 316], to: [240, 172], over: 150, l: [["back", 0, 0.92], ["burst", 9, 0.92], ["who", 8, 1], ["fire", 11, 1]], sparks: ["tip", 26, 40, 200] },
    { from: [232, 226], to: [240, 214], over: 420, l: [["face", 0, 1], ["look", 10, 1], ["lids", 0, 1], ["hair", 5, 1.12]], air: 12 },
    { from: [158, 200], to: [292, 214], over: 420, hold: 40, l: [["sky", 0, 0.3], ["clouds", 0, 0.5], ["land", 0, 1], ["spire", 0, 1.16], ["flag", 8, 1.16]], stars: 0.3, beam: [150, 118], after: 1.16 },
  ],
};
const CLOUDS = [[330, 74, 0.7], [214, 40, 0.45], [404, 118, 0.9], [66, 92, 0.6]];

const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 + 1 / 32), masks = [];
const mask = (ctx, n) => { if (!masks[n]) { const c = make(4, 4), x = c.getContext("2d"); B4.forEach((b, i) => { if (b < n / 16) x.fillRect(i & 3, i >> 2, 1, 1); }); masks[n] = c; } return ctx.createPattern(masks[n], "repeat"); };
const ease = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const grain = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- the sheets, one ahead ---------- */

const pics = new Map();
function picture(id, n) {
  const key = `${id}-${n}`;
  if (!ART[id] || !ART[id][n - 1]) return null;
  if (!pics.has(key)) { const im = new Image(); im.src = new URL(`../../img/game/moment-${key}.png`, import.meta.url).href; pics.set(key, im); im.decode().then(() => createImageBitmap(im)).then((b) => { im.bits = b; im.ok = true; }, () => { im.ok = im.complete && im.naturalWidth > 0; }); }
  return pics.get(key);
}
export const ready = (id) => { picture(id, 1); picture(id, 2); };

/* ---------- light, in dots ---------- */

const glows = new Map();
function glow(r, color, al) {
  const key = `${r}${color}${al}`; if (glows.has(key)) return glows.get(key);
  const c = make(r * 2, r * 2), x = c.getContext("2d"), d = x.createImageData(r * 2, r * 2), [R, G, B] = rgb(color);
  for (let j = 0; j < r * 2; j += 1) for (let i = 0; i < r * 2; i += 1) if ((1 - Math.hypot(i + 0.5 - r, j + 0.5 - r) / r) * al * 1.6 > B4[(i & 3) + (j & 3) * 4]) d.data.set([R, G, B, 120], (j * r * 2 + i) * 4);
  x.putImageData(d, 0, 0); glows.set(key, c); return c;
}

/* ---------- the tower's own light, going round ---------- */

// Every dot knows which way it is from the lamp. What the light's gone over stays lit.
let sweep = null;
function beamed(o, im, A, at, vw, vh, X, Y, turn) {
  const [lx, ly] = at;
  if (!sweep) { sweep = { a: new Float32Array(W * H), d: new Float32Array(W * H) }; for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { sweep.a[y * W + x] = Math.atan2(y + 0.5 - ly, x + 0.5 - lx); sweep.d[y * W + x] = Math.hypot(x + 0.5 - lx, y + 0.5 - ly); } }
  if (!sweep.c || sweep.c.width !== vw || sweep.c.height !== vh) { sweep.c = make(vw, vh); sweep.b = make(vw, vh); sweep.g = make(vw, vh); }
  const g = sweep.g.getContext("2d"), b = sweep.b.getContext("2d"), q = A.gold[0], lit = b.createImageData(vw, vh), air = b.createImageData(vw, vh), L = new Uint32Array(lit.data.buffer), S = new Uint32Array(air.data.buffer), wide = 0.17;
  for (let j = 0; j < vh; j += 1) {
    const y = j + Y; if (y < 0 || y >= H) continue;
    for (let i = 0; i < vw; i += 1) {
      const x = i + X; if (x < 0 || x >= W) continue;
      const k = y * W + x, a = sweep.a[k], t = B4[(x & 3) + (y & 3) * 4], e = 1 - Math.abs(a - turn) / wide;
      if (y > 190 && (a - turn) * 6 + 1.1 > t) L[j * vw + i] = 0xff000000;
      if (e > 0 && y > 60) { const f = Math.min(1, e * 1.7) * Math.max(0, 1.1 - sweep.d[k] / 460); if (f * (y > 226 ? 0.42 : 0.66) > t) S[j * vw + i] = 0x82a4ecff; }
    }
  }
  b.putImageData(lit, 0, 0); g.globalCompositeOperation = "copy"; g.drawImage(im, q[0], q[1], q[2], q[3], q[4] - X, q[5] - Y, q[2], q[3]); g.globalCompositeOperation = "destination-in"; g.drawImage(sweep.b, 0, 0);
  o.drawImage(sweep.g, 0, 0); b.putImageData(air, 0, 0); sweep.air = sweep.b;
}

/* ---------- a picture ---------- */

function scene(o, id, n, age, who, vw, vh) {
  const P = PLAY[id][n - 1], A = ART[id][n - 1], im = picture(id, n);
  if (!im || !im.ok) { o.fillStyle = "#0d0a1a"; o.fillRect(0, 0, vw, vh); return false; }
  o.fillStyle = "#0d0a1a"; o.fillRect(0, 0, vw, vh);
  const src = im.bits || im, s = age / 60, u = ease((age - (P.hold || 0)) / P.over);
  const spot = (c, size, view) => Math.max(0, Math.min(size - view, Math.round(c - view / 2)));
  const X = spot(P.from[0] + (P.to[0] - P.from[0]) * u, W, vw), Y = spot(P.from[1] + (P.to[1] - P.from[1]) * u, H, vh), X1 = spot(P.to[0], W, vw), Y1 = spot(P.to[1], H, vh);
  // Where a layer is: the near ones go further than the camera, the far ones not so far.
  const off = (f) => { let x = X + Math.round((X - X1) * (f - 1)), y = Y + Math.round((Y - Y1) * (f - 1)); if (f < 1) { x = Math.max(0, Math.min(W - vw, x)); y = Math.max(0, Math.min(H - vh, y)); } return [x, y]; };
  const bit = (q, f, dx = 0, dy = 0) => { const [x, y] = off(f); o.drawImage(src, q[0], q[1], q[2], q[3], q[4] - x + dx, q[5] - y + dy, q[2], q[3]); };
  const tip = A.tip, turn = P.beam ? 3.0 - 2.62 * ease((s - 0.7) / 4.6) + Math.sin(Math.max(0, s - 5.3) * 0.7) * 0.05 : 0;
  for (const [name, fps, f] of P.l) {
    if (name === "clouds") { CLOUDS.forEach(([cx, cy, v], i) => { const q = A[`n${i}`][0], g = A[`l${i}`][0], at = Math.round(cx + s * v * 2.2), h = 1 - ease((s - 1.4 - (W - cx) / 200) / 1.6), dx = at - q[4], dy = cy - q[5]; bit(q, f, dx, dy); if (h <= 0) bit(g, f, dx, dy); else if (h < 1) dots(o, h, () => bit(g, f, dx, dy)); }); continue; }
    if (name === "land" && P.beam) { bit(A.dark[0], f); beamed(o, src, A, P.beam, vw, vh, X, Y, turn); continue; }
    if (name === "lids") { const t = age % 250, k = t > 150 && t < 154 ? 0 : t >= 154 && t < 160 ? 1 : t >= 160 && t < 165 ? 0 : -1; if (k >= 0) bit(A.lids[k], f); continue; }
    if (name === "puffs") { P.puffs.forEach(([cx, cy, v], i) => { const q = A[`c${i}`][0]; bit(q, f, ((Math.round(cx + s * v) + q[2] + 20) % (W + q[2] + 40)) - q[2] - 20, cy); }); continue; }
    // The lamp stutters, and goes out.
    if (name === "lit") { const [a, b] = P.out; if (s < b && !(s > a - 0.42 && s < a - 0.3) && !(s > a - 0.16 && s < a - 0.08)) { if (s < a) bit(A.lit[0], f); else dots(o, (s - a) / (b - a), () => bit(A.lit[0], f)); } continue; }
    if (name === "smoke") { if (s > P.come) { const g = () => bit(A.smoke[Math.floor(s * fps) % A.smoke.length], f), h = 1 - (s - P.come) / 2.4; if (h > 0) dots(o, h, g); else g(); } if (s > P.come - 0.3) coming(o, A.stars, s - P.come + 0.3, off(0.9), A.stars.length); continue; }
    if (name === P.under) lamplight(o, P, A, s, 0, off);
    if (name === "paper") { const c = s % 3.4; bit(A.paper[c > 2.3 && P.shake ? Math.floor(s * 11) % A.paper.length : 0], f); continue; }
    const L = A[name === "who" ? (who === "him" ? "him" : "her") : name], k = fps ? Math.floor(s * fps) % (name === "look" ? L.length + 1 : L.length) : 0;
    if (name === "look") { if (k) bit(L[k - 1], f); continue; }
    bit(L[k], f, 0, name === "fire" && A.lift ? A.lift[Math.floor(s * 6) % A.lift.length] : 0);
    if (name === (P.first || "sky") && P.stars) { const [x, y] = off(f); A.stars.forEach(([a, b], i) => { if (Math.sin(s * (1.4 + grain(i, 1) * 2.6) + i * 2.4) > 0.45) { o.fillStyle = i & 1 ? "#5464b0" : "#7c8cd0"; o.fillRect(a - x, b - y, 1, 1); } }); }
  }
  if (P.beam) { o.globalAlpha = 1; o.drawImage(sweep.air, 0, 0); const [x, y] = off(P.after), [lx, ly] = P.beam, r = 24 + (Math.floor(s * 5) % 3) * 2, c = glow(r, "#fff4c0", 0.9); o.drawImage(c, lx - r - x, ly - r - y); o.fillStyle = "#fffbe0"; for (let i = 6; i < 30 + (Math.floor(s * 5) % 3) * 3; i += 1) if (i < 18 || i & 1) { o.fillRect(lx + i - x, ly - y, 1, 1); o.fillRect(lx - i - x, ly - y, 1, 1); if (i < 22) { o.fillRect(lx - x, ly - i - y, 1, 1); } } }
  if (P.light && !P.under) lamplight(o, P, A, s, A.tips ? Math.floor(s * 6) % (A.tips.length / 2) : 0, off);
  if (P.sparks) { const [x, y] = off(1), [, m, wide, rise] = P.sparks; for (let i = 0; i < m; i += 1) { const t = (s * (0.28 + grain(i, 3) * 0.3) + grain(i, 7)) % 1, a = tip[0] + (grain(i, Math.floor(s * 0.3)) - 0.5) * wide * 0.4 + Math.sin(s * 2 + i * 1.7) * 4 * t + (grain(i, 5) - 0.5) * wide * t * 2, b = tip[1] - 12 - t * rise * (0.5 + grain(i, 9) * 0.5); if (t > 0.8 && Math.floor(s * 12 + i) & 1) continue; o.fillStyle = t < 0.3 ? "#fff4b0" : t < 0.62 ? "#ffc050" : "#e06c34"; const z = m > 20 && i % 4 === 0 && t < 0.6 ? 2 : 1; o.fillRect(Math.round(a - x), Math.round(b - y), z, z); } }
  if (P.air) for (let i = 0; i < P.air; i += 1) { const t = (s * (0.05 + grain(i, 3) * 0.05) + grain(i, 7)) % 1, a = (grain(i, 2) * vw + Math.sin(s * 0.7 + i) * 9 + vw) % vw, b = vh * (1.05 - t * 1.1); if (Math.sin(s * 2 + i * 2.1) > -0.4) { o.fillStyle = i % 3 ? "#ffd890" : "#fff4d0"; o.fillRect(Math.round(a), Math.round(b), 1, 1); } }
  // Dust, only where the sun comes in.
  if (P.dust) { const [x, y] = off(1); for (let i = 0; i < P.dust; i += 1) { const t = (s * (0.016 + grain(i, 3) * 0.02) + grain(i, 7)) % 1, b = t * H, a = 372 - b * 0.55 + (grain(i, 2) - 0.5) * 120 + Math.sin(s * 0.6 + i) * 7; if (Math.sin(s * 1.3 + i * 2.1) > -0.3) { o.fillStyle = i % 3 ? "#ffd890" : "#fff8dc"; o.fillRect(Math.round(a - x), Math.round(b - y), 1, 1); } } }
  return true;
}
// Firelight never sits still. A lamp a long way off only breathes.
function lamplight(o, P, A, s, k, off) {
  const [x, y] = off(P.at || P.l[P.l.length - 1][2]), j = P.swell ? 1.5 + 2.6 * Math.sin(s * P.swell) : [0, 2, 1, 3, 1, 2, 0, 3][Math.floor(s * 8) % 8], [dx, dy] = A.tips ? [A.tips[k * 2], A.tips[k * 2 + 1]] : [0, 0];
  P.light.forEach(([, a, b, r, c, al]) => { const g = glow(Math.round(r * (1 + j * (P.swell ? 0.06 : 0.035))), c, al), h = g.width / 2; o.drawImage(g, Math.round(A.tip[0] + a + dx - x - h), Math.round(A.tip[1] + b + dy - y - h)); });
}
// Stars, one after another, once it's dark enough to see them.
function coming(o, L, s, [x, y], n) {
  for (let i = 0; i < n; i += 1) { const t = s - (i / n) * 5; if (t < 0) break; const [a, b] = L[i], big = i % 9 === 0; o.fillStyle = t < 0.3 || Math.sin(s * (1.4 + grain(i, 1) * 2) + i * 2.4) > 0.6 ? "#fff4e0" : "#a8b0e4"; o.fillRect(a - x, b - y, 1, 1); if (big || t < 0.2) { o.fillStyle = "#7c84cc"; o.fillRect(a - x - 1, b - y, 1, 1); o.fillRect(a - x + 1, b - y, 1, 1); o.fillRect(a - x, b - y - 1, 1, 1); o.fillRect(a - x, b - y + 1, 1, 1); } }
}
// Something half there: drawn through the checker. h: how much of it is still to come.
let half = null;
function dots(o, h, fn) {
  const w = o.canvas.width, t = o.canvas.height;
  if (!half || half.width !== w || half.height !== t) half = make(w, t);
  const x = half.getContext("2d"); x.clearRect(0, 0, w, t);
  x.drawImage(o.canvas, 0, 0); fn();
  x.globalCompositeOperation = "destination-in"; x.fillStyle = mask(x, Math.round(h * 16)); x.fillRect(0, 0, w, t); x.globalCompositeOperation = "source-over";
  o.drawImage(half, 0, 0);
}

let el = null, was = null, now = null, bye = 0, last = "";
function show(id, view, cut) {
  const home = view.canvas.closest(".dw") || view.canvas.parentElement; if (!home) return;
  view.ctx.fillStyle = "#0d0a1a"; view.ctx.fillRect(0, 0, view.w, view.h);
  if (!el) { el = make(1, 1); now = make(1, 1); was = make(1, 1); el.className = "dw-comic"; el.setAttribute("aria-hidden", "true"); el.style.cssText = "position:absolute;left:0;top:0;z-index:4;pointer-events:none;image-rendering:pixelated"; }
  if (el.parentElement !== home) home.append(el);
  // The biggest whole dots that leave the picture covering everything.
  const cw = home.clientWidth, ch = home.clientHeight, dpr = window.devicePixelRatio || 1, cover = Math.max(cw / W, ch / H), k = Math.max(Math.ceil(cover * dpr - 0.001), Math.round(Math.max(cover, Math.min(cw / 195, ch / 271)) * dpr)) / dpr, vw = Math.min(W, Math.ceil(cw / k)), vh = Math.min(H, Math.ceil(ch / k));
  if (el.width !== vw || el.height !== vh) { for (const c of [el, now, was]) { c.width = vw; c.height = vh; } el.style.width = `${vw * k}px`; el.style.height = `${vh * k}px`; last = ""; }
  el.hidden = false; el.style.opacity = String(1 - Math.round((cut.fade || 0) / 4) / 4);
  clearTimeout(bye); bye = setTimeout(() => { el.hidden = true; last = ""; home.classList.remove("is-moment"); }, 160); home.classList.add("is-moment");
  picture(id, cut.panel + 1);
  // Fifteen pictures a second is plenty, and it's what the rest of the game's drawn at.
  const sig = `${id}${cut.panel}.${cut.age >> 2}`; if (sig === last) return;
  const x = el.getContext("2d"), come = cut.panel > 1 ? Math.min(8, cut.age >> 2) : 8;
  if (!last.startsWith(`${id}${cut.panel}.`)) { const w = was.getContext("2d"); w.globalCompositeOperation = "copy"; w.drawImage(el, 0, 0); }
  last = sig;
  if (come >= 8) { x.globalCompositeOperation = "source-over"; scene(x, id, cut.panel, cut.age, cut.who, vw, vh); foot(x, vw, vh); return; }
  const n = now.getContext("2d"); scene(n, id, cut.panel, cut.age, cut.who, vw, vh);
  n.globalCompositeOperation = "destination-in"; n.fillStyle = mask(n, come * 2 + 1); n.fillRect(0, 0, vw, vh); n.globalCompositeOperation = "source-over";
  x.globalCompositeOperation = "copy"; x.drawImage(was, 0, 0); x.globalCompositeOperation = "source-over"; x.drawImage(now, 0, 0);
  foot(x, vw, vh);
}
// The dark comes up from the bottom in dots, so the words read on anything.
let deep = 56, read = "";
function foot(x, vw, vh) {
  const w = el.parentElement.querySelector(".dw-words"); if (!w || w.hidden) return;
  const key = `${w.textContent}${vh}`; if (key !== read) { read = key; deep = Math.max(56, Math.ceil((1 - (w.getBoundingClientRect().top - el.getBoundingClientRect().top) / el.offsetHeight) * vh) + 16); }
  const n = Math.ceil(deep / 8); for (let i = 0; i < n; i += 1) { x.fillStyle = "#0d0a1a"; x.fillStyle = mask(x, Math.min(14, 2 + i * 2)); x.fillRect(0, vh - (n - i) * 8, vw, 8); }
}

export const COMIC = Object.fromEntries(Object.keys(PLAY).map((id) => [id, (view, cut) => show(id, view, cut)]));
