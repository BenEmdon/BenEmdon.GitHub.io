/*
  Lamplight Keep: the music, written down.

  Ten tunes. Nine are new, written for this castle; the title plays
  Greensleeves, which has been everybody's since about 1580.

  They're all built the same way, which is the way tunes people can hum
  tend to be built. One short idea, two bars long, said again and again
  with small changes. Mostly steps, and a leap turns round and walks
  back. Notes of the chord on the strong beats. One highest note, in the
  middle section, once. Room to breathe at the end of every line. And the
  old dance trick: each line comes round twice, first left open, then
  closed. AA'BA', four bars each.

  The princess has a tune of her own (long, short, long, going up). It's
  on the roof, it's the ending, and Lord Umber has it too, in the minor.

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

/*
  Chords, by name: low note, fifth, and the top of it. Two of each for a
  bar's worth of strumming.
*/
const CHORD = {
  C: "c3+g3+c4+e4", Dm: "d3+a3+d4+f4", D: "d3+a3+d4+f#4", Em: "e3+b3+e4+g4", F: "f2+c3+f3+a3", G: "g2+d3+g3+b3", Am: "a2+e3+a3+c4",
  A: "a2+e3+a3+c#4", Bb: "bb2+f3+bb3+d4", Gm: "g2+d3+g3+bb3", GB: "b2+d3+g3+b3", CE: "e3+g3+c4+e4", F3: "f3+a3+c4+f4", G3: "g3+b3+d4+g4", Am3: "a3+c4+e4+a4",
};
const ch = (names) => names.trim().split(/\s+/).map((n) => CHORD[n]);
const bars = (n, bar) => rest(n, bar);
const down = (text) => text.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${o - 1}/`);

/* ---------- 2. the grounds: a jig in G ---------- */

const HEDGE_1 = "b5/4 a5/2 g5/4 a5/2 | b5/4 a5/2 b5/6 | c6/4 b5/2 a5/4 b5/2 | a5/10 -/2";
const HEDGE_2 = "b5/4 a5/2 g5/4 a5/2 | b5/4 a5/2 b5/6 | a5/4 b5/2 a5/4 f#5/2 | g5/10 -/2";
const HEDGE_3 = "c6/4 b5/2 c6/4 d6/2 | b5/4 a5/2 g5/6 | c6/4 b5/2 a5/4 b5/2 | a5/10 -/2";
const HEDGE = `${HEDGE_1} | ${HEDGE_2} | ${HEDGE_3} | ${HEDGE_2}`;
const HEDGE_CH = ch("G G Am D  G G D G  C G Am D  G G D G");

/* ---------- 3. the halls: a march in D, the old mode ---------- */

const BOOTS_1 = "d5/4 e5/2 f5/2 a5/4 f5/4 | g5/4 f5/2 e5/2 g5/4 e5/4 | f5/4 e5/2 d5/2 f5/4 d5/4 | e5/12 -/4";
const BOOTS_2 = "d5/4 e5/2 f5/2 a5/4 f5/4 | g5/4 f5/2 e5/2 g5/4 e5/4 | c5/4 d5/2 e5/2 g5/4 e5/4 | d5/12 -/4";
const BOOTS_3 = "a5/4 g5/2 a5/2 c6/8 | g5/4 f5/2 g5/2 e5/8 | a5/4 g5/2 a5/2 f5/8 | g5/12 -/4";
const BOOTS = `${BOOTS_1} | ${BOOTS_2} | ${BOOTS_3} | ${BOOTS_2}`;
const BOOTS_CH = ch("Dm C Dm Am  Dm C C Dm  F C F C  Dm C C Dm");

/* ---------- 4. the cellars: slow, in E ---------- */

const DRAIN_1 = "b4/6 c5/2 b4/8 | g4/6 a4/2 b4/8 | c5/6 b4/2 a4/8 | b4/12 -/4";
const DRAIN_2 = "b4/6 c5/2 b4/8 | g4/6 a4/2 b4/8 | a4/6 g4/2 f#4/8 | e4/12 -/4";
const DRAIN_3 = "d5/6 e5/2 d5/8 | c5/6 d5/2 c5/8 | c5/6 b4/2 a4/8 | b4/12 -/4";
const DRAIN = `${DRAIN_1} | ${DRAIN_2} | ${DRAIN_3} | ${DRAIN_2}`;
const DRAIN_CH = ch("Em Em Am Em  Em Em D Em  G C Am Em  Em Em D Em");

/* ---------- 5. the tower: one idea, a step higher every bar ---------- */

const CLIMB = "a4/6 b4/2 c5/8 | b4/6 c5/2 d5/8 | c5/6 d5/2 e5/8 | d5/6 e5/2 f5/8 | e5/6 f5/2 g5/8 | f5/6 g5/2 a5/8 | g5/6 a5/2 b5/4 g5/4 | a5/12 -/4";
const LANDING = "a5/6 g5/2 f5/8 | g5/6 f5/2 e5/8 | f5/6 e5/2 d5/8 | e5/12 -/4 | a5/6 g5/2 f5/8 | g5/6 f5/2 e5/8 | d5/6 e5/2 d5/4 b4/4 | a4/12 -/4";
const CLIMB_CH = ch("Am GB C Dm CE F3 G3 Am3");
const LANDING_CH = ch("F C Dm Am  F C G Am");
const TOWER_CH = [...CLIMB_CH, ...LANDING_CH, ...CLIMB_CH, ...LANDING_CH];

/* ---------- 6. the big door: a fast jig in D minor ---------- */

const DOOR_1 = "d5/2 e5/2 f5/2 a5/6 | g5/2 f5/2 e5/2 g5/6 | f5/2 e5/2 d5/2 f5/6 | e5/10 -/2";
const DOOR_2 = "d5/2 e5/2 f5/2 a5/6 | g5/2 f5/2 e5/2 g5/6 | e5/2 f5/2 e5/2 c#5/6 | d5/10 -/2";
const DOOR_3 = "d6/4 c6/2 bb5/6 | c6/4 bb5/2 a5/6 | bb5/4 a5/2 g5/6 | a5/10 -/2";
const DOOR = `${DOOR_1} | ${DOOR_2} | ${DOOR_3} | ${DOOR_2}`;
const DOOR_CH = ch("Dm C Dm A  Dm C A Dm  Bb F Gm A  Dm C A Dm");

/* ---------- 7. Lord Umber. The second half is Maren's tune ---------- */

const UMBER_1 = "a5/6 g5/2 f5/4 d5/4 | bb5/6 a5/2 g5/8 | a5/6 g5/2 f5/4 d5/4 | e5/12 -/4";
const UMBER_2 = "a5/6 g5/2 f5/4 d5/4 | bb5/6 a5/2 g5/8 | e5/6 f5/2 e5/4 c#5/4 | d5/12 -/4";
const TAKEN = "f5/6 g5/2 a5/8 | bb5/6 a5/2 g5/8 | f5/6 g5/2 a5/4 f5/4 | e5/12 -/4 | f5/6 g5/2 a5/8 | bb5/6 a5/2 g5/8 | e5/6 f5/2 e5/4 c#5/4 | d5/12 -/4";
const UMBER_CH = ch("Dm Gm Dm A  Dm Gm A Dm  Dm Gm Dm A  Dm Gm A Dm");

/* ---------- 8. a fire: a lullaby in F ---------- */

const KETTLE_1 = "a5/8 g5/4 | f5/8 c5/4 | d5/8 f5/4 | g5/10 -/2";
const KETTLE_2 = "a5/8 g5/4 | f5/8 d5/4 | e5/8 g5/4 | f5/10 -/2";
const KETTLE_3 = "bb5/8 a5/4 | a5/8 f5/4 | g5/8 f5/4 | g5/10 -/2";
const KETTLE = `${KETTLE_1} | ${KETTLE_2} | ${KETTLE_3} | ${KETTLE_2}`;
const KETTLE_CH = ch("F F Bb C  F Dm C F  Bb F Gm C  F Dm C F");

/* ---------- 9 and 10. Maren ---------- */

const MAREN_1 = "e5/4 f5/2 g5/6 | a5/4 g5/2 f5/6 | e5/4 f5/2 g5/4 e5/2 | d5/10 -/2";
const MAREN_2 = "e5/4 f5/2 g5/6 | a5/4 g5/2 f5/6 | d5/4 e5/2 d5/4 b4/2 | c5/10 -/2";
const MAREN_3 = "c6/4 b5/2 a5/6 | b5/4 a5/2 g5/6 | a5/4 g5/2 f5/6 | g5/10 -/2";
const MAREN = `${MAREN_1} | ${MAREN_2} | ${MAREN_3} | ${MAREN_2}`;
const MAREN_CH = ch("C F C G  C F G C  Am Em F G  C F G C");
// The same tune, marching home.
const HILLS_1 = "e5/6 f5/2 g5/8 | a5/6 g5/2 f5/8 | e5/6 f5/2 g5/4 e5/4 | d5/12 -/4";
const HILLS_2 = "e5/6 f5/2 g5/8 | a5/6 g5/2 f5/8 | d5/6 e5/2 d5/4 b4/4 | c5/12 -/4";
const HILLS_3 = "c6/6 b5/2 a5/8 | b5/6 a5/2 g5/8 | a5/6 g5/2 f5/8 | g5/12 -/4";
const HILLS = `${HILLS_1} | ${HILLS_2} | ${HILLS_3} | ${HILLS_2}`;

// The tune, and its chords, for anything that wants to check one against
// the other.
export const LEADS = {
  grounds: [HEDGE, HEDGE_CH], halls: [BOOTS, BOOTS_CH], cellars: [DRAIN, DRAIN_CH], tower: [`${CLIMB} | ${LANDING}`, [...CLIMB_CH, ...LANDING_CH]], boss: [DOOR, DOOR_CH],
  umber: [`${UMBER_1} | ${UMBER_2} | ${TAKEN}`, UMBER_CH], camp: [KETTLE, KETTLE_CH], roof: [MAREN, MAREN_CH], won: [HILLS, MAREN_CH],
};

const twice = (list) => [...list, ...list];

export const TUNES = {
  title: {
    name: "Greensleeves", where: "The title, on the road up to the castle", by: "Traditional, about 1580", tempo: 92, bar: 12,
    parts: [
      part("recorder", 10, line(`${GREEN_A} ${GREEN_B}`)),
      part("lute", 9, line(over(GREEN_CH, "0/2 2/2 3/2"))),
      part("vielle", 4, line(`${rest(8, 12)} ${over(GREEN_CH.slice(16), "1+3/6")}`)),
      part("drum", 1, drum(`${again("------------", 8)}${again("K-----t-----", 8)}`)),
    ],
  },
  grounds: {
    name: "Under the Hedge", where: "The castle grounds", by: "New", tempo: 108, bar: 12,
    parts: [
      part("flute", 10, line(`${HEDGE} | ${bars(16, 12)}`)),
      part("recorder", 10, line(`${bars(16, 12)} | ${down(HEDGE)}`)),
      part("lute", 9, line(over(twice(HEDGE_CH), "0/4 2/2 1/4 3/2"))),
      part("vielle", 3, line(`${bars(16, 12)} | ${over(HEDGE_CH, "1+3/12")}`)),
      part("drum", 1, drum(again("K-----t---h-", 32))),
      part("viol", 10, line(over(twice(HEDGE_CH), "0/4 0/2 1/4 0/2")), { fight: true }),
      part("drum", 1, drum(again("k---tkk-t-t-", 32)), { fight: true }),
      part("shawm", 5, line(over(twice(HEDGE_CH), "2/2 -/2 2/2 3/4 -/2")), { fight: true }),
    ],
  },
  halls: {
    name: "Polished Boots", where: "The halls", by: "New", tempo: 100, bar: 16,
    parts: [
      part("recorder", 10, line(`${BOOTS} | ${bars(16, 16)}`)),
      part("flute", 9, line(`${bars(16, 16)} | ${BOOTS}`)),
      part("lute", 11, line(over(twice(BOOTS_CH), "0/4 2/2 3/2 1/4 3/2 2/2"))),
      part("viol", 7, line(over(twice(BOOTS_CH), "0/8 1/8"))),
      part("drum", 1, drum(again("K---t---K-K-t---", 32))),
      part("viol", 9, line(over(twice(BOOTS_CH), "0/2 0/2 1/2 0/2 0/2 0/2 1/2 1/2")), { fight: true }),
      part("drum", 1, drum(again("k-h-t-h-k-kht-h-", 32)), { fight: true }),
      part("shawm", 5, line(over(twice(BOOTS_CH), "2/2 -/6 3/2 -/6")), { fight: true }),
    ],
  },
  cellars: {
    name: "What the Drain Said", where: "The cellars", by: "New", tempo: 74, bar: 16,
    parts: [
      part("recorder", 9, line(DRAIN)),
      part("dulcimer", 7, line(over(DRAIN_CH, "0/2 1/2 2/2 3/2 2/2 3/2 2/2 1/2"))),
      part("vielle", 4, line(over(DRAIN_CH, "1+2/16"))),
      part("bell", 4, line(again("-/64 | -/48 | b5/4 e6/12", 2))),
      part("viol", 9, line(over(DRAIN_CH, "0/4 0/2 0/2 0/4 1/4")), { fight: true }),
      part("drum", 1, drum(again("k---s---k-k-s---", 16)), { fight: true }),
    ],
  },
  tower: {
    name: "Three Hundred Steps", where: "Climbing the tower. The tune goes up a step every bar", by: "New", tempo: 116, bar: 16,
    parts: [
      part("recorder", 10, line(`${CLIMB} | ${LANDING} | ${bars(16, 16)}`)),
      part("flute", 10, line(`${bars(16, 16)} | ${CLIMB} | ${LANDING}`)),
      part("dulcimer", 7, line(over(TOWER_CH, "0/2 1/2 2/2 3/2 2/2 1/2 2/2 3/2"))),
      part("viol", 8, line(over(TOWER_CH, "0/6 0/2 0/8"))),
      part("vielle", 4, line(`${bars(16, 16)} | ${over(TOWER_CH.slice(16), "1+2/16")}`)),
      part("drum", 1, drum(again("K-------t-----h-", 32))),
      part("viol", 8, line(over(TOWER_CH, "0/2 0/2 0/2 0/2 0/2 0/2 1/2 0/2")), { fight: true }),
      part("drum", 1, drum(again("k---t-h-k-k-t-h-", 32)), { fight: true }),
      part("shawm", 5, line(over(TOWER_CH, "3/4 2/4 -/8")), { fight: true }),
    ],
  },
  boss: {
    name: "The Big Door", where: "The Tangle, the Captain and the Undertow", by: "New", tempo: 132, bar: 12,
    parts: [
      part("shawm", 9, line(`${DOOR} | ${bars(16, 12)}`)),
      part("recorder", 10, line(`${bars(16, 12)} | ${DOOR}`)),
      part("vielle", 6, line(over(twice(DOOR_CH), "2+3/2 -/4 2+3/2 -/4"))),
      part("viol", 11, line(over(twice(DOOR_CH), "0/2 0/2 0/2 1/2 0/2 0/2"))),
      part("drum", 1, drum(again("k---t-k-k-t-", 32))),
    ],
  },
  umber: {
    name: "He Swallowed the Lamp", where: "Lord Umber, at the top. The second half is Maren's tune, gone dark", by: "New", tempo: 132, bar: 16,
    parts: [
      part("shawm", 9, line(`${UMBER_1} | ${UMBER_2} | ${bars(8, 16)}`)),
      part("recorder", 10, line(`${bars(8, 16)} | ${TAKEN}`)),
      part("vielle", 6, line(over(UMBER_CH, "2+3/4 -/2 2+3/2 2+3/8"))),
      part("dulcimer", 5, line(`${bars(8, 16)} | ${over(UMBER_CH.slice(8), "1/2 2/2 3/2 2/2 1/2 2/2 3/2 2/2")}`)),
      part("viol", 11, line(over(UMBER_CH, "0/2 0/2 0/2 1/2 0/2 0/2 1/2 0/2"))),
      part("drum", 1, drum(again("k---t-k-k-k-t-h-", 16))),
    ],
  },
  camp: {
    name: "Kettle On", where: "A fire, or the peddler", by: "New", tempo: 76, bar: 12,
    parts: [
      part("flute", 9, line(KETTLE)),
      part("lute", 13, line(over(KETTLE_CH, "0/4 2/4 3/4"))),
      part("vielle", 3, line(over(KETTLE_CH, "1+2/12"))),
      part("bell", 4, line(`${bars(3, 12)} | -/8 c6/4 | ${bars(3, 12)} | -/8 f6/4 | ${bars(3, 12)} | -/8 c6/4 | ${bars(3, 12)} | -/8 f6/4`)),
    ],
  },
  roof: {
    name: "Maren's Window", where: "The roof, when you find her", by: "New", tempo: 84, bar: 12,
    parts: [
      part("recorder", 10, line(MAREN)),
      part("lute", 9, line(over(MAREN_CH, "0/2 1/2 2/2 3/2 2/2 1/2"))),
      part("vielle", 4, line(`${bars(8, 12)} | ${over(MAREN_CH.slice(8), "1+3/12")}`)),
    ],
  },
  won: {
    name: "Every Hill", where: "The ending. Maren's tune again, with everyone in it", by: "New", tempo: 112, bar: 16,
    parts: [
      part("recorder", 10, line(HILLS)),
      part("flute", 6, line(`${bars(8, 16)} | ${down(HILLS_3)} | ${bars(4, 16)}`)),
      part("lute", 9, line(over(MAREN_CH, "0/4 2/2 3/2 1/4 3/2 2/2"))),
      part("bell", 4, line(over(MAREN_CH, "3/4 -/12"))),
      part("vielle", 5, line(over(MAREN_CH, "1+3/16"))),
      part("viol", 9, line(over(MAREN_CH, "0/8 1/8"))),
      part("drum", 1, drum(again("k---t---k-k-t-t-", 16))),
    ],
  },
};

export const tuneSteps = (t) => Math.max(...t.parts.map((p) => p.steps));
export const TUNE_IDS = Object.keys(TUNES);
