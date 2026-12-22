/*
  Lamplight Keep: the music, written down.

  Ten tunes. Nine are new, written for this castle; the title plays
  Greensleeves, which has been everybody's since about 1580. They're
  modal, they sit on drones and open fifths, and the drums are a tabor
  and a tambourine, but the instruments are the small sampled ones a
  handheld console would have had.

  Notes are "name octave / length", in sixteenths. "-" is a rest and "+"
  makes a chord. A tune is a list of parts. Parts marked `fight` are a
  second layer: they run all the time, silently, in step with the rest,
  and come up when somebody's seen you. That way a fight never starts
  the song again. It joins in.
*/

const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function pitch(name) {
  const m = /^([a-g])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`no such note: ${name}`);
  return 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}

export function line(text) {
  let step = 0;
  const notes = [];
  for (const token of text.trim().split(/\s+/)) {
    if (token === "|") continue;
    const [names, len] = token.split("/");
    const n = Number(len);
    if (names !== "-") for (const name of names.split("+")) notes.push({ step, len: n, midi: pitch(name) });
    step += n;
  }
  return { notes, steps: step };
}

const rest = (bars, bar) => Array(bars).fill(`-/${bar}`).join(" ");
const again = (text, n) => Array(n).fill(text).join(" ");
// One bar of a pattern for each chord. In the pattern a digit is a note
// of the chord, "-" is a rest, and what follows the slash is its length.
const over = (chords, pattern) => chords.map((c) => { const n = c.split("+"); return pattern.split(" ").map((p) => { const [k, len] = p.split("/"); return `${k === "-" ? "-" : k.split("+").map((i) => n[Number(i) % n.length]).join("+")}/${len}`; }).join(" "); }).join(" ");
// k tabor, s its rim, t tambourine, h shaker, c clap
const HITS = { k: [40, 15], K: [40, 11], s: [76, 9], t: [92, 7], h: [100, 4], c: [84, 8] };
const drum = (pattern) => {
  const notes = [];
  const all = pattern.replace(/[\s|]/g, "");
  [...all].forEach((ch, step) => { if (HITS[ch]) notes.push({ step, len: ch === "k" || ch === "K" ? 2 : 1, midi: HITS[ch][0], vol: HITS[ch][1], hit: ch }); });
  return { notes, steps: all.length };
};
const part = (on, vol, what, more = {}) => ({ on, vol, ...what, ...more });

/* ---------- 1. the road: Greensleeves ---------- */

const GREEN_A = `c5/4 d5/2 e5/3 f#5/1 e5/2 | d5/4 b4/2 g4/3 a4/1 b4/2 | c5/4 a4/2 a4/3 g#4/1 a4/2 | b4/4 g#4/2 e4/4 a4/2
  | c5/4 d5/2 e5/3 f#5/1 e5/2 | d5/4 b4/2 g4/3 a4/1 b4/2 | c5/3 b4/1 a4/2 g#4/3 f#4/1 g#4/2 | a4/6 a4/6`;
const GREEN_B = `g5/6 g5/3 f#5/1 e5/2 | d5/4 b4/2 g4/3 a4/1 b4/2 | c5/4 a4/2 a4/3 g#4/1 a4/2 | b4/4 g#4/2 e4/6
  | g5/6 g5/3 f#5/1 e5/2 | d5/4 b4/2 g4/3 a4/1 b4/2 | c5/3 b4/1 a4/2 g#4/3 f#4/1 g#4/2 | a4/6 a4/4 a4/2`;
const [AM, G, E, F, C] = ["a2+e3+a3+c4", "g2+d3+g3+b3", "e2+b2+e3+g#3", "f2+c3+f3+a3", "c3+g3+c4+e4"];
// Two chords to a bar.
const GREEN_CH = [AM, AM, G, G, AM, F, E, E, AM, AM, G, G, F, E, AM, AM, C, C, G, G, AM, F, E, E, C, C, G, G, F, E, AM, AM];

/* ---------- 2. the grounds ---------- */

const HEDGE = `g5/4 a5/2 b5/4 g5/2 | a5/4 f5/2 d5/6 | g5/4 a5/2 b5/2 c6/2 b5/2 | a5/6 d5/6
  | g5/4 a5/2 b5/4 g5/2 | c6/4 b5/2 a5/4 f5/2 | g5/2 f5/2 e5/2 f5/4 d5/2 | g5/10 -/2`;
const HEDGE_B = `d6/4 b5/2 d6/4 b5/2 | c6/2 b5/2 a5/2 f5/6 | c6/4 a5/2 c6/4 a5/2 | b5/2 a5/2 g5/2 d5/6
  | d6/4 b5/2 g5/4 b5/2 | a5/2 b5/2 c6/2 a5/4 f5/2 | g5/4 f5/2 d5/4 f5/2 | g5/10 -/2`;
const HEDGE_CH = ["g2+d3+g3+b3", "f2+c3+f3+a3", "g2+d3+g3+b3", "d3+a3+d4+f4", "g2+d3+g3+b3", "f2+c3+f3+a3", "f2+c3+f3+a3", "g2+d3+g3+b3"];
const HEDGE_CH2 = ["g2+d3+g3+b3", "f2+c3+f3+a3", "d3+a3+d4+f4", "g2+d3+g3+b3", "g2+d3+g3+b3", "f2+c3+f3+a3", "d3+a3+d4+f4", "g2+d3+g3+b3"];

/* ---------- 3. the halls ---------- */

const BOOTS = "d4/2 a4/2 -/2 a4/2 g4/2 a4/2 -/2 f4/2 | c4/2 g4/2 -/2 g4/2 e4/2 g4/2 -/2 e4/2 | f4/2 c5/2 -/2 c5/2 a4/2 c5/2 -/2 g4/2 | g4/2 d5/2 -/2 b4/2 a4/2 g4/2 e4/2 c4/2";
const BOOTS_A = "-/4 d5/2 e5/2 f5/3 e5/1 d5/4 | c5/2 d5/2 e5/4 g4/8 | f5/2 g5/2 a5/4 g5/2 f5/2 e5/4 | d5/4 b4/2 d5/2 c5/4 a4/4";
const BOOTS_B = "d6/3 c6/1 a5/4 -/2 a5/2 c6/2 a5/2 | g5/3 e5/1 c5/4 -/8 | f5/2 e5/2 f5/2 a5/2 c6/4 a5/4 | g5/2 b5/2 a5/2 g5/2 e5/4 c5/4";
const BOOTS_C = "d5/2 d5/2 -/4 a5/2 a5/2 -/4 | g5/2 e5/2 -/4 c5/2 e5/2 -/4 | f5/2 f5/2 -/4 c6/2 a5/2 -/4 | g5/2 a5/2 g5/2 e5/2 d5/8";

/* ---------- 4. the cellars ---------- */

const DRAIN_CH = ["e4+b4+e5+f5+c5", "e4+b4+e5+f5+c5", "f4+c5+f5+g5+a4", "e4+b4+e5+f5+c5", "e4+b4+e5+g5+c5", "d4+a4+d5+e5+f4", "f4+c5+f5+g5+a4", "e4+b4+e5+f5+c5"];

/* ---------- 5. the tower ---------- */

const STEPS_CH = ["a3+e4+a4+c5", "b3+d4+g4+b4", "c4+e4+g4+c5", "d4+f4+a4+d5", "e4+g4+c5+e5", "f4+a4+c5+f5", "g#4+b4+e5+g#5", "a4+c5+e5+a5"];
const STEPS_LOW = ["a2", "b2", "c3", "d3", "e3", "f3", "g#3", "a3"];
const STEPS_TUNE = "a5/6 b5/2 c6/8 | b5/6 a5/2 g5/8 | c6/6 d6/2 e6/8 | d6/4 c6/4 a5/8 | g5/4 c6/4 e6/8 | f6/6 e6/2 c6/8 | b5/4 d6/4 g#5/4 b5/4 | a5/16";
const STEPS_TWO = "e5/2 e5/2 a5/4 e5/2 e5/2 c6/4 | d5/2 d5/2 g5/4 d5/2 d5/2 b5/4 | g5/2 g5/2 c6/4 e6/4 d6/2 c6/2 | a5/2 a5/2 d6/4 f6/4 e6/2 d6/2 | c6/4 e6/2 d6/2 c6/4 g5/4 | a5/2 c6/2 f6/4 e6/2 d6/2 c6/4 | b5/2 c6/2 d6/2 e6/2 d6/4 b5/4 | c6/4 b5/4 a5/8";

/* ---------- 6. the big door ---------- */

const DOOR_A = "d5/2 d5/2 e5/2 f5/4 d5/2 | eb5/4 d5/2 c5/4 d5/2 | f5/2 g5/2 a5/2 bb5/4 a5/2 | g5/4 eb5/2 d5/6 | a5/4 a5/2 bb5/4 a5/2 | g5/2 f5/2 eb5/2 f5/4 d5/2 | c5/2 d5/2 eb5/2 d5/4 c5/2 | d5/10 -/2";
const DOOR_B = "d6/6 c6/4 bb5/2 | a5/4 bb5/2 a5/6 | g5/4 a5/2 bb5/4 g5/2 | a5/12 | bb5/6 a5/4 g5/2 | f5/4 eb5/2 d5/6 | c5/2 d5/2 eb5/2 g5/4 f5/2 | d5/12";
const DOOR_LOW = ["d2", "c2", "bb1", "d2", "d2", "g2", "c2", "d2", "d2", "f2", "g2", "a2", "bb1", "f2", "c2", "d2"];

/* ---------- 7. Lord Umber ---------- */

const UMBER_A = "d5/4 d5/2 e5/2 f5/4 e5/4 | c#5/4 e5/4 a5/8 | bb5/4 a5/2 g5/2 f5/4 g5/4 | a5/16 | d6/4 c6/2 bb5/2 a5/4 f5/4 | g5/4 bb5/4 a5/8 | g5/2 f5/2 e5/2 f5/2 g5/4 e5/4 | d5/12 -/4";
const UMBER_B = "f5/6 e5/2 d5/8 | a5/12 f5/4 | g5/6 f5/2 d5/8 | e5/16 | f5/6 g5/2 a5/8 | bb5/12 a5/4 | f5/4 e5/4 c#5/8 | d5/16";
const UMBER_CH = ["d3+a3+d4+f4", "a2+e3+a3+c#4", "bb2+f3+bb3+d4", "a2+e3+a3+c#4", "d3+a3+d4+f4", "g2+d3+g3+bb3", "a2+e3+a3+c#4", "d3+a3+d4+f4", "d3+a3+d4+f4", "f2+c3+f3+a3", "g2+d3+g3+bb3", "a2+e3+a3+c#4", "d3+a3+d4+f4", "g2+d3+g3+bb3", "a2+e3+a3+c#4", "d3+a3+d4+f4"];

/* ---------- 8. a fire ---------- */

const KETTLE_CH = ["f3+c4+a4+b4+e5", "g3+d4+b4+c5+f5", "e3+b3+g4+a4+d5", "a3+e4+b4+c5+e5", "f3+c4+a4+b4+e5", "d3+a3+f4+a4+e5", "g3+d4+g4+a4+c5", "c3+g3+e4+g4+b4"];
const KETTLE = "b5/8 a5/4 | -/4 d5/4 g5/4 | a5/10 g5/2 | e5/12 | b5/6 c6/2 b5/4 | a5/8 f5/4 | g5/6 a5/2 d5/4 | e5/12";

/* ---------- 9 and 10. Maren ---------- */

const MAREN = "e5/6 d5/2 c5/4 | g5/8 e5/4 | f5/6 e5/2 c5/4 | d5/12 | e5/6 f5/2 g5/4 | a5/8 g5/4 | e5/4 d5/4 b4/4 | c5/12";
const MAREN_B = "a5/6 b5/2 c6/4 | b5/8 g5/4 | a5/6 g5/2 e5/4 | g5/12 | f5/6 g5/2 a5/4 | g5/4 e5/4 c5/4 | d5/4 e5/4 b4/4 | c5/12";
const MAREN_CH = ["c3+g3+c4+e4", "e3+b3+e4+g4", "f3+c4+f4+a4", "g3+d4+g4+b4", "c3+g3+c4+e4", "f3+c4+f4+a4", "g3+d4+g4+b4", "c3+g3+c4+e4", "a2+e3+a3+c4", "e3+b3+e4+g4", "f3+c4+f4+a4", "c3+g3+c4+e4", "d3+a3+d4+f4", "c3+g3+c4+e4", "g2+d3+g3+b3", "c3+g3+c4+e4"];
const HILLS = "e5/6 d5/2 c5/4 g4/4 | g5/8 e5/4 d5/4 | f5/6 e5/2 c5/4 a4/4 | d5/12 g4/4 | e5/6 f5/2 g5/4 e5/4 | a5/8 g5/4 f5/4 | e5/4 d5/4 b4/4 d5/4 | c5/16";
const HILLS_B = "c6/3 b5/1 a5/4 e5/4 a5/4 | bb5/3 a5/1 g5/4 d5/8 | a5/3 g5/1 f5/4 c5/4 f5/4 | g5/6 a5/2 g5/8 | c6/3 b5/1 a5/4 c6/4 a5/4 | bb5/4 g5/4 d6/8 | c6/2 b5/2 a5/2 g5/2 f5/4 d5/4 | c5/16";
const HILLS_CH = ["c3+g3+c4+e4", "c3+g3+c4+e4", "f2+c3+f3+a3", "g2+d3+g3+b3", "c3+g3+c4+e4", "f2+c3+f3+a3", "g2+d3+g3+b3", "c3+g3+c4+e4", "a2+e3+a3+c4", "bb2+f3+bb3+d4", "f2+c3+f3+a3", "g2+d3+g3+b3", "a2+e3+a3+c4", "bb2+f3+bb3+d4", "g2+d3+g3+b3", "c3+g3+c4+e4"];

export const TUNES = {
  title: {
    name: "Greensleeves", where: "The title, on the road up to the castle", by: "Traditional, about 1580", tempo: 100, bar: 12,
    parts: [
      part("recorder", 10, line(`${GREEN_A} ${GREEN_B}`)),
      part("lute", 9, line(over(GREEN_CH, "0/2 2/2 3/2"))),
      part("vielle", 4, line(`${rest(8, 12)} ${over(GREEN_CH.slice(16), "1+3/6")}`)),
      part("gurdy", 3, line(over(GREEN_CH, "0/6"))),
      part("drum", 1, drum(again("K-----t---t-", 16))),
    ],
  },
  grounds: {
    name: "Under the Hedge", where: "The castle grounds", by: "New", tempo: 126, bar: 12,
    parts: [
      part("flute", 10, line(`${HEDGE} ${HEDGE_B} ${rest(8, 12)} ${HEDGE_B}`)),
      part("recorder", 10, line(`${rest(16, 12)} ${HEDGE} ${rest(8, 12)}`)),
      part("lute", 9, line(over([...HEDGE_CH, ...HEDGE_CH2, ...HEDGE_CH, ...HEDGE_CH2], "0/2 2/2 3/2 1/2 2/2 3/2"))),
      part("gurdy", 3, line(again("g2+d3/96", 4))),
      part("bell", 4, line(`${rest(16, 12)} ${again("d6/12 -/12 b5/12 -/12", 2)} ${rest(8, 12)}`)),
      part("drum", 1, drum(again("K---t-K-t-t-", 32))),
      part("shawm", 6, line(again(`${again("g4/4 g4/2 d4/4 d4/2 | f4/4 f4/2 c4/6 | g4/4 g4/2 b4/4 g4/2 | a4/2 g4/2 f4/2 d4/6", 2)} ${again("g4/4 g4/2 d4/4 d4/2 | f4/4 f4/2 c4/6 | a4/4 a4/2 f4/4 a4/2 | b4/2 a4/2 g4/2 d4/6", 2)}`, 2)), { fight: true }),
      part("viol", 9, line(over([...HEDGE_CH, ...HEDGE_CH2, ...HEDGE_CH, ...HEDGE_CH2], "0/2 0/2 1/2 0/2 1/2 0/2")), { fight: true }),
      part("drum", 1, drum(again("k-tk-ts-tkht", 32)), { fight: true }),
    ],
  },
  halls: {
    name: "Polished Boots", where: "The halls", by: "New", tempo: 114, bar: 16,
    parts: [
      part("lute", 15, line(again(BOOTS, 6))),
      part("recorder", 9, line(`${rest(4, 16)} ${BOOTS_A} ${BOOTS_B} ${BOOTS_C} ${rest(4, 16)} ${BOOTS_A}`)),
      part("flute", 8, line(`${rest(16, 16)} ${BOOTS_B} ${rest(4, 16)}`)),
      part("viol", 7, line(again("d3/8 a3/8 | c3/8 g3/8 | f3/8 c3/8 | g3/8 a3/8", 6))),
      part("drum", 1, drum(again("K--hK--hK--hK-hh", 24))),
      part("shawm", 6, line(again("d5/1 -/1 d5/1 -/1 -/4 c5/1 -/1 d5/2 -/4 | c5/1 -/1 c5/1 -/1 -/4 b4/1 -/1 c5/2 -/4 | f5/1 -/1 f5/1 -/1 -/4 e5/1 -/1 f5/2 -/4 | g5/2 f5/2 e5/2 c5/2 -/8", 6)), { fight: true }),
      part("viol", 9, line(again("d2/2 d3/2 d2/2 d3/2 d2/2 d3/2 a2/2 c3/2 | c2/2 c3/2 c2/2 c3/2 c2/2 c3/2 g2/2 b2/2 | f2/2 f3/2 f2/2 f3/2 f2/2 f3/2 c3/2 e3/2 | g2/2 g3/2 g2/2 g3/2 a2/2 a3/2 g2/2 e2/2", 6)), { fight: true }),
      part("drum", 1, drum(again("k-tks-tkk-tks-ts", 24)), { fight: true }),
    ],
  },
  cellars: {
    name: "What the Drain Said", where: "The cellars", by: "New", tempo: 82, bar: 16,
    parts: [
      part("dulcimer", 8, line(over([...DRAIN_CH, ...DRAIN_CH], "0/1 1/1 2/1 1/1 3/1 2/1 1/1 4/1 0/1 1/1 2/1 1/1 3/1 2/1 1/1 4/1"))),
      part("viol", 10, line(`${rest(4, 16)} e3/8 g3/4 f3/4 | e3/12 d3/4 | c3/8 d3/4 f3/4 | e3/16 | ${rest(4, 16)} e3/8 f3/8 | e3/4 d3/4 b2/8 | c3/6 b2/2 a2/4 f2/4 | e2/16`)),
      part("recorder", 9, line(`${rest(8, 16)} b4/6 c5/2 b4/8 | a4/4 g4/4 f4/8 | g4/6 a4/2 b4/4 d5/4 | c5/4 b4/12 | e5/8 f5/8 | e5/4 d5/4 b4/8 | c5/6 b4/2 a4/4 f4/4 | e4/16`)),
      part("bell", 5, line(again("-/6 b5/2 -/8 | -/14 e6/2 | -/10 f5/6 | -/16", 4))),
      part("gurdy", 3, line(again("e2+b2/64", 4))),
      part("drum", 1, drum(again("K---------h---h-", 16))),
      part("viol", 9, line(again("e2/3 e2/3 e2/2 e2/3 e2/3 f2/2 | e2/3 e2/3 e2/2 g2/3 g2/3 f2/2 | f2/3 f2/3 f2/2 f2/3 f2/3 g2/2 | e2/3 e2/3 b2/2 a2/3 g2/3 f2/2", 4)), { fight: true }),
      part("drum", 1, drum(again("k--s--k-k--s-hts", 16)), { fight: true }),
      part("shawm", 5, line(again("e4/1 -/2 e4/1 -/2 f4/2 -/8 | e4/1 -/2 e4/1 -/2 g4/2 -/2 f4/2 e4/4 | f4/1 -/2 f4/1 -/2 a4/2 -/8 | e4/8 -/8", 4)), { fight: true }),
    ],
  },
  tower: {
    name: "Three Hundred Steps", where: "Climbing the tower. The bass goes up a step every bar", by: "New", tempo: 128, bar: 16,
    parts: [
      part("dulcimer", 8, line(over([...STEPS_CH, ...STEPS_CH, ...STEPS_CH], "0/1 1/1 2/1 3/1 2/1 1/1 2/1 3/1 0/1 1/1 2/1 3/1 2/1 3/1 2/1 1/1"))),
      part("viol", 9, line(again(STEPS_LOW.map((n) => `${n}/4 -/2 ${n}/2 ${n}/4 ${n}/4`).join(" "), 3))),
      part("recorder", 10, line(`${rest(8, 16)} ${STEPS_TUNE} ${rest(8, 16)}`)),
      part("flute", 10, line(`${rest(16, 16)} ${STEPS_TWO}`)),
      part("vielle", 4, line(`${rest(8, 16)} ${over([...STEPS_CH, ...STEPS_CH], "1+2/16")}`)),
      part("drum", 1, drum(again("K---t---K---t-h-", 24))),
      part("shawm", 5, line(again(STEPS_CH.map((c) => { const n = c.split("+"); return `${n[3]}/2 -/2 ${n[3]}/1 -/1 ${n[2]}/2 -/4 ${n[1]}/2 ${n[2]}/2`; }).join(" "), 3)), { fight: true }),
      part("drum", 1, drum(again("k-hks-hkk-hks-tt", 24)), { fight: true }),
      part("viol", 8, line(again(STEPS_LOW.map((n) => `${n}/1 -/1 ${n}/1 ${n}/1 -/2 ${n}/2 ${n}/1 -/1 ${n}/1 ${n}/1 -/2 ${n}/2`).join(" "), 3)), { fight: true }),
    ],
  },
  boss: {
    name: "The Big Door", where: "The Tangle, the Captain and the Undertow", by: "New", tempo: 148, bar: 12,
    parts: [
      part("shawm", 9, line(`${DOOR_A} ${DOOR_B} ${DOOR_A} ${rest(8, 12)}`)),
      part("recorder", 9, line(`${rest(16, 12)} ${rest(8, 12)} ${DOOR_B}`)),
      part("vielle", 7, line(`${again("d4+a4/2 -/2 d4+a4/2 -/4 d4+a4/2 | c4+g4/2 -/2 c4+g4/2 -/4 c4+g4/2 | bb3+f4/2 -/2 bb3+f4/2 -/4 bb3+f4/2 | d4+a4/2 -/2 d4+a4/2 -/4 d4+a4/2", 8)}`)),
      part("viol", 11, line(again(DOOR_LOW.map((n) => { const up = n.replace(/\d/, (d) => Number(d) + 1); return `${up}/2 ${up}/2 ${n.replace(/\d/, (d) => Number(d) + 1)}/2 ${up}/4 ${up}/2`; }).join(" "), 2))),
      part("gurdy", 4, line(again("d2+d3/96", 4))),
      part("drum", 1, drum(again("k-tkttk-ts-t", 32))),
    ],
  },
  umber: {
    name: "He Swallowed the Lamp", where: "Lord Umber, at the top. The middle part is Maren's tune, gone wrong", by: "New", tempo: 142, bar: 16,
    parts: [
      part("shawm", 9, line(`${UMBER_A} ${rest(8, 16)} ${UMBER_A}`)),
      part("recorder", 10, line(`${rest(8, 16)} ${UMBER_B} ${rest(8, 16)}`)),
      part("vielle", 6, line(over([...UMBER_CH, ...UMBER_CH.slice(0, 8)], "2+3/2 -/2 2+3/2 2+3/2 -/2 2+3/2 2+3/4"))),
      part("dulcimer", 6, line(over([...UMBER_CH, ...UMBER_CH.slice(0, 8)], "3/1 2/1 1/1 2/1 3/1 2/1 1/1 2/1 3/1 2/1 1/1 2/1 3/1 2/1 1/1 2/1"))),
      part("viol", 11, line(over([...UMBER_CH, ...UMBER_CH.slice(0, 8)], "0/2 0/2 0/2 1/2 0/2 0/2 1/2 0/2"))),
      part("drum", 1, drum(again("k-h-k-s-k-hkk-st", 24))),
    ],
  },
  camp: {
    name: "Kettle On", where: "A fire, or the peddler", by: "New", tempo: 74, bar: 12,
    parts: [
      part("lute", 13, line(over([...KETTLE_CH, ...KETTLE_CH], "0/2 1/2 2/2 4/2 3/2 2/2"))),
      part("bell", 5, line(`${over(KETTLE_CH, "-/7 4/1 -/4")} ${over(KETTLE_CH, "-/3 3/1 -/5 4/1 -/2")}`)),
      part("flute", 8, line(`${rest(8, 12)} ${KETTLE}`)),
      part("recorder", 7, line(`${KETTLE.replace(/6\//g, "5/").replace(/([a-g])5\//g, "$14/")} ${rest(8, 12)}`)),
      part("vielle", 3, line(over([...KETTLE_CH, ...KETTLE_CH], "1+2/12"))),
    ],
  },
  roof: {
    name: "Maren's Window", where: "The roof, when you find her", by: "New", tempo: 84, bar: 12,
    parts: [
      part("recorder", 10, line(`${MAREN} ${rest(8, 12)}`)),
      part("flute", 9, line(`${rest(8, 12)} ${MAREN_B}`)),
      part("lute", 9, line(over(MAREN_CH, "0/2 1/2 2/2 3/2 2/2 1/2"))),
      part("vielle", 4, line(`${rest(8, 12)} ${over(MAREN_CH.slice(8), "1+3/12")}`)),
      part("bell", 4, line(`${rest(3, 12)} -/8 g6/4 | ${rest(3, 12)} -/8 e6/4 | ${rest(3, 12)} -/8 g6/4 | ${rest(3, 12)} -/8 c6/4`)),
    ],
  },
  won: {
    name: "Every Hill", where: "The ending. Maren's tune again, with everyone in it", by: "New", tempo: 122, bar: 16,
    parts: [
      part("recorder", 10, line(`${HILLS} ${HILLS_B}`)),
      part("flute", 7, line(`${rest(8, 16)} ${HILLS_B.replace(/6\//g, "5/").replace(/([a-g]b?)5\//g, "$15/")}`)),
      part("lute", 9, line(over(HILLS_CH, "0/2 2/2 3/2 2/2 1/2 2/2 3/2 2/2"))),
      part("bell", 5, line(over(HILLS_CH, "3/4 -/4 2/4 -/4"))),
      part("vielle", 5, line(over(HILLS_CH, "1+2/8 1+3/8"))),
      part("viol", 9, line(over(HILLS_CH, "0/4 1/4 0/4 1/4"))),
      part("drum", 1, drum(again("k--tk-t-k--tk-tt", 16))),
    ],
  },
};

export const tuneSteps = (t) => Math.max(...t.parts.map((p) => p.steps));
export const TUNE_IDS = Object.keys(TUNES);
