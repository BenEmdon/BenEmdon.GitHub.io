/*
  The Long Road to Dawnspire: what a run was worth, and what it brings.

  A run gives points for how far you got, who you beat and what you found.
  Points fill a bar, a full bar is a level, and a level puts more into the
  pot: cards, keepsakes, creatures and places. Never a better start. What
  creatures and places come when is later.js; cards and keepsakes are here.
  Pure sums, no page.
*/

import { CARDS, KEEPS } from "./cards.js?v=k3";
import { TOP, JOINS } from "./later.js?v=k3";

// Which cards and keepsakes turn up from which level. Anything not here is there from the first morning.
// Each level is one idea, so the new cards belong together, and the hardest ideas come last.
export const NEW = [
  null, null,
  { cards: ["flame", "nightlight", "tinhat"], keeps: ["tray"], line: "Your first new friend is a small fire." },
  { cards: ["boo", "mischief", "jaws", "vines", "rug", "perfectplan"], keeps: ["mapkit"], line: "Traps. Set them, and look innocent." },
  { cards: ["raindance", "cloud", "dazzle", "beacon"], keeps: ["rod"], line: "A very small dragon. Mostly cloud." },
  { cards: ["comeon", "hedge", "collar", "rosequeen"], keeps: ["rosethorn"], line: "Thorns, for people who'd rather be hit." },
  { cards: ["bellows", "heatwave", "brazier", "forge"], keeps: ["cork"], line: "Things that stay on the table and work." },
  { cards: ["rimecoat", "firstsnow", "freeze", "window", "deadwinter"], keeps: ["settings"], line: "It's got properly cold out there." },
  { cards: ["metronome", "downpour", "vane", "clap", "jar", "oldstorm"], keeps: ["bells"], line: "Play a lot of cards. Then more." },
  { cards: ["spite", "eatwords", "bargain", "ink", "nightfall", "urn"], keeps: ["halo"], line: "Good deals. Read the back." },
  { cards: ["holy", "badcompany"], keeps: ["veil"], line: "Curses can be company, if you let them." },
  { cards: ["oldscore", "gargoyle", "cairn", "plate"], keeps: ["cloak"], line: "He's been on that tower for ages." },
  { cards: ["blizzard", "dawn"], keeps: ["hat"], line: "Weather, all at once." },
  { cards: ["opendoor", "wings", "helping"], keeps: ["toolbox"], line: "Presents for your friends." },
  { cards: ["prism", "encore"], keeps: ["hourglass"], line: "The same again, please." },
  { cards: ["lastword", "flurry", "decoy"], keeps: ["oddgloves"], line: "The kitchen would like its knives back." },
  { cards: ["lostfound", "fizz", "sunbeam"], keeps: ["mothcape"], line: "A drink and a nice sunny day." },
  { cards: ["boulder"], keeps: ["bramblecape"], line: "It's just a big rock. It's really good." },
  { cards: ["breakfast", "moonstick"], keeps: ["mirror"], line: "Somebody's left silly things about. They're rare." },
  { cards: ["royalecho", "goldgoose"], keeps: ["glass"], line: "Sillier." },
  { cards: ["cheeseroll"], keeps: ["key"], line: "That's everything. You've seen the lot." },
];
const at = { cards: new Map(), keeps: new Map() };
NEW.forEach((l, n) => { if (l) for (const sort of ["cards", "keeps"]) for (const id of l[sort]) at[sort].set(id, n); });
// No level means everything, the same as in later.js.
export const hasCard = (id, level) => !level || (at.cards.get(id) || 1) <= level;
export const hasKeep = (id, level) => !level || (at.keeps.get(id) || 1) <= level;

// How much of the game can turn up by now, out of all there is.
const ALL = { cards: Object.keys(CARDS).filter((id) => CARDS[id].rare > 0), keeps: Object.keys(KEEPS) };
export const found = (level) => ({ cards: ALL.cards.filter((id) => hasCard(id, level)).length, keeps: ALL.keeps.filter((id) => hasKeep(id, level)).length });

// What it takes to get from this level to the next one. About a run each to begin with.
export const costs = (level) => (level >= TOP ? Infinity : level <= 5 ? 70 + level * 10 : 130 + (level - 5) * 20);

// What a run was worth, a line at a time.
export function worth(run, end) {
  const home = !["lost", "stretch"].includes(end);
  const past = home ? 5 : Math.max(0, run.step - 1); // big ones beaten
  const s = (run.w && run.w.stats) || {};
  const rows = [
    ["The road", Math.max(1, run.step) * 20], ["Fights", (s.fights || 0) * 5], ["Big ones", past * 20],
    ["Things found", run.keeps.length * 8 + (run.lamps || []).length * 10], ...(home ? [["Home", 80]] : []),
  ];
  return { rows: rows.filter((r) => r[1] > 0), all: rows.reduce((n, r) => n + r[1], 0) };
}

// Adds a run's points to what you've got, and says what's new. `past` is what the browser keeps.
export function gain(past, points) {
  const steps = [];
  let level = past.level || 1;
  let xp = past.xp || 0;
  let left = points;
  while (left > 0 && level < TOP) {
    const need = costs(level);
    const add = Math.min(left, need - xp);
    steps.push({ level, from: xp / need, to: (xp + add) / need, up: xp + add >= need });
    left -= add;
    xp += add;
    if (xp >= need) { level += 1; xp = 0; }
  }
  if (!steps.length) steps.push({ level, from: 1, to: 1, up: false });
  const news = [];
  for (let n = (past.level || 1) + 1; n <= level; n += 1) news.push(whatsNew(n));
  past.level = level;
  past.xp = xp;
  return { steps, news, level, share: level >= TOP ? 1 : xp / costs(level) };
}
export const whatsNew = (n) => ({ level: n, line: NEW[n].line, cards: NEW[n].cards, keeps: NEW[n].keeps, road: JOINS.filter((j) => j[0] === n).map(([, sort, id, name, told]) => ({ sort, id, name, told })) });

// Somebody who played before there were levels starts part of the way up, for the roads they've already walked.
export function settle(past) {
  if (past.level) return past;
  past.level = past.tries ? Math.min(8, 1 + past.tries + (past.wins || 0) * 2) : 1;
  past.xp = 0;
  return past;
}
export function startOver(past) { past.level = 1; past.xp = 0; return past; }
void CARDS; void KEEPS;
