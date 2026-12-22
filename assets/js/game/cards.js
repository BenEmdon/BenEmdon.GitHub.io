/*
  Lamplight Keep: what's in the bag, and what you can pick up.

  Five damage types in a ring, each one good against the next. Cards are
  written as data: a list of things they do, with a plain and an upgraded
  number for each, so the words on a card, the preview over an enemy and
  the rules can't disagree. Nothing in here touches the page.
*/

export const TYPES = {
  fire: { name: "Fire", verb: "burns" },
  root: { name: "Root", verb: "grounds" },
  storm: { name: "Storm", verb: "shocks" },
  steel: { name: "Steel", verb: "shatters" },
  frost: { name: "Frost", verb: "douses" },
};
export const RING = ["fire", "root", "storm", "steel", "frost"];
export const beats = (t) => RING[(RING.indexOf(t) + 1) % 5];
export const beatenBy = (t) => RING[(RING.indexOf(t) + 4) % 5];

// How much an attack of one type does to a body of another.
export function matchup(attack, body) {
  if (!attack || !body) return 1;
  if (beats(attack) === body) return 2;
  if (beats(body) === attack) return 0.5;
  return 1;
}

// The words that need explaining, explained once, the same everywhere.
export const WORDS = {
  block: "Block soaks up damage until your next turn.",
  burn: "Burn: loses that much HP at the start of its turn, then the burn drops by 1.",
  chill: "Chill: its hits do that much less. Drops by 1 a turn.",
  shock: "Shock: every hit on it does that much more. Drops by 1 a turn.",
  thorns: "Thorns: whoever hits you takes that much back.",
  power: "Power: all your hits do that much more, for the whole fight.",
  ally: "An ally stands in front of you, takes hits first, and attacks at the end of your turn.",
  artifact: "An artifact stays on the table for the whole fight.",
  once: "Once per fight.",
};

/* ---------- allies ---------- */

export const ALLIES = {
  cat: { name: "Stray Cat", hp: 4, atk: 3, type: null },
  hedgehog: { name: "Hedgehog", hp: 8, atk: 2, type: "root", thorns: 3 },
  imp: { name: "Candle Imp", hp: 5, atk: 4, type: "fire", burn: 1 },
  snowman: { name: "Snowman", hp: 14, atk: 3, type: "frost", chill: 1 },
  cloud: { name: "Small Cloud", hp: 6, atk: 5, type: "storm", all: true },
  squire: { name: "Squire", hp: 10, atk: 5, type: "steel", guard: 3 },
  bear: { name: "Bear", hp: 24, atk: 10, type: "root" },
};

/* ---------- cards ---------- */

// n is [plain, upgraded]. `once` cards leave the deck for the fight.
const hit = (n, more = {}) => ({ do: "hit", n, ...more });
const give = (what, n, more = {}) => ({ do: what, n, ...more });

export const CARDS = {
  // what everybody starts with
  shove: { name: "Shove", kind: "attack", cost: 1, rare: 0, icon: "shove", ops: [hit([6, 9])] },
  duck: { name: "Duck", kind: "guard", cost: 1, rare: 0, icon: "duck", ops: [give("block", [5, 8])] },
  bruise: { name: "Bruise", kind: "junk", cost: 0, rare: 0, icon: "bruise", ops: [], text: () => "Can't be played. It's just in the way, and gone after the fight." },

  // fire
  match: { name: "Struck Match", type: "fire", kind: "attack", cost: 1, rare: 1, icon: "match", ops: [hit([7, 10])] },
  torch: { name: "Torch Swing", type: "fire", kind: "attack", cost: 2, rare: 1, icon: "swing", ops: [hit([12, 16]), give("burn", [2, 3])] },
  coals: { name: "Hot Coals", type: "fire", kind: "attack", cost: 1, rare: 1, icon: "coals", ops: [give("burn", [5, 7])] },
  flare: { name: "Flare", type: "fire", kind: "attack", cost: 1, rare: 1, icon: "allatonce", ops: [hit([5, 7], { all: true })] },
  kindling: { name: "Kindling", type: "fire", kind: "attack", cost: 0, rare: 2, icon: "kindling", ops: [hit([4, 6]), { do: "fx", text: () => "If the enemy is burning, draw a card.", go: (f, c, t) => { if (t && t.burn > 0) f.draw(1); } }] },
  stoke: { name: "Stoke", type: "fire", kind: "attack", cost: 1, rare: 2, icon: "bellows", ops: [{ do: "fx", text: (c) => (c.up ? "Triple the enemy's burn." : "Double the enemy's burn."), go: (f, c, t) => { if (t && t.burn) f.afflict(t, "burn", t.burn * (c.up ? 2 : 1), true); } }] },
  brazier: { name: "Brazier", type: "fire", kind: "artifact", cost: 1, rare: 2, icon: "brazier", ops: [{ do: "place", n: [2, 3], text: (n) => `At the start of your turn, every enemy gets burn ${n}.` }] },
  forge: { name: "Forge", type: "fire", kind: "artifact", cost: 2, rare: 3, icon: "forge", ops: [{ do: "place", n: [3, 5], text: (n) => `Whenever you play a Fire or Steel card, gain ${n} block.` }] },
  bonfire: { name: "Bonfire", type: "fire", kind: "attack", cost: 3, rare: 3, icon: "bonfire", ops: [hit([15, 20], { all: true }), give("burn", [3, 5], { all: true })] },

  // root
  whip: { name: "Thorn Whip", type: "root", kind: "attack", cost: 1, rare: 1, icon: "whip", ops: [hit([6, 8]), give("thorns", [1, 2])] },
  bramble: { name: "Bramble Wall", type: "root", kind: "guard", cost: 1, rare: 1, icon: "bramble", ops: [give("block", [6, 8]), give("thorns", [2, 3])] },
  herbs: { name: "Garden Herbs", type: "root", kind: "guard", cost: 1, rare: 1, icon: "herbs", once: true, ops: [give("heal", [6, 9])] },
  overgrow: { name: "Overgrow", type: "root", kind: "attack", cost: 2, rare: 1, icon: "leafy", ops: [hit([8, 11], { all: true }), give("block", [4, 6])] },
  acorn: { name: "Acorn", type: "root", kind: "attack", cost: 0, rare: 2, icon: "acorn", ops: [hit([3, 4]), { do: "fx", text: (c) => `This card does ${c.up ? 4 : 3} more damage each time you play it, all fight.`, go: (f, c) => { c.grown = (c.grown || 0) + (c.up ? 4 : 3); } }] },
  hedge: { name: "Hedge Maze", type: "root", kind: "artifact", cost: 1, rare: 2, icon: "hedge", ops: [{ do: "place", n: [2, 3], text: (n) => `At the end of your turn, gain ${n} thorns.` }] },
  greatoak: { name: "Great Oak", type: "root", kind: "attack", cost: 3, rare: 3, icon: "oak", ops: [hit([18, 24]), { do: "fx", text: () => "Heal half the damage it does.", go: (f) => f.heal(Math.floor((f.lastDealt || 0) / 2)) }] },

  // storm
  spark: { name: "Spark", type: "storm", kind: "attack", cost: 1, rare: 1, icon: "bolt", ops: [hit([4, 5], { times: 2 })] },
  static: { name: "Static", type: "storm", kind: "attack", cost: 1, rare: 1, icon: "static", ops: [hit([4, 6]), give("shock", [3, 4])] },
  forked: { name: "Forked Bolt", type: "storm", kind: "attack", cost: 2, rare: 1, icon: "forked", ops: [hit([9, 12], { all: true })] },
  quick: { name: "Quick Bolt", type: "storm", kind: "attack", cost: 0, rare: 2, icon: "quick", ops: [hit([3, 5]), give("draw", 1)] },
  clap: { name: "Thunderclap", type: "storm", kind: "attack", cost: 1, rare: 2, icon: "clap", ops: [hit([4, 5], { times: (f) => Math.max(1, f.me.played), timesText: "once for every card you've played this turn, this one included" })] },
  vane: { name: "Weathervane", type: "storm", kind: "artifact", cost: 1, rare: 2, icon: "vane", ops: [{ do: "place", n: [8, 11], text: (n) => `Every third card you play in a turn sends ${n} Storm damage at a random enemy.` }] },
  jar: { name: "Storm in a Jar", type: "storm", kind: "skill", cost: 1, rare: 3, icon: "jar", once: true, ops: [give("energy", [3, 4]), give("draw", [1, 2])] },

  // steel
  sword: { name: "Borrowed Sword", type: "steel", kind: "attack", cost: 1, rare: 1, icon: "sword", ops: [hit([8, 11])] },
  buckler: { name: "Buckler", type: "steel", kind: "guard", cost: 1, rare: 1, icon: "buckler", ops: [give("block", [8, 11])] },
  parry: { name: "Parry", type: "steel", kind: "attack", cost: 1, rare: 1, icon: "parry", ops: [hit([5, 7]), give("block", [5, 7])] },
  heavy: { name: "Heavy Swing", type: "steel", kind: "attack", cost: 2, rare: 1, icon: "axe", ops: [hit([17, 23])] },
  bash: { name: "Shield Bash", type: "steel", kind: "attack", cost: [1, 0], rare: 2, icon: "bash", ops: [hit((f) => (f ? f.me.block : 0), { nText: "as much Steel damage as you have block" })] },
  whetstone: { name: "Whetstone", type: "steel", kind: "artifact", cost: 1, rare: 2, icon: "whetstone", ops: [{ do: "place", n: [2, 3], text: (n) => `Gain ${n} power right away.` }] },
  plate: { name: "Full Plate", type: "steel", kind: "guard", cost: 2, rare: 2, icon: "plate", ops: [give("block", [16, 21])] },
  armour: { name: "Suit of Armour", type: "steel", kind: "artifact", cost: 2, rare: 3, icon: "suit", ops: [{ do: "place", n: [6, 8], text: (n) => `At the start of your turn, gain ${n} block.` }] },
  flurry: { name: "Every Knife in the Kitchen", type: "steel", kind: "attack", cost: 2, rare: 3, icon: "knives", ops: [hit([4, 5], { times: 5, random: true })] },

  // frost
  icicle: { name: "Icicle", type: "frost", kind: "attack", cost: 1, rare: 1, icon: "icicle", ops: [hit([6, 8]), give("chill", [1, 2])] },
  snap: { name: "Cold Snap", type: "frost", kind: "guard", cost: 1, rare: 1, icon: "flake", ops: [give("chill", [3, 4], { all: true }), give("block", [3, 5])] },
  rink: { name: "Ice Shield", type: "frost", kind: "guard", cost: 2, rare: 1, icon: "iceshield", ops: [give("block", [12, 16]), give("chill", [2, 3])] },
  snowball: { name: "Snowball", type: "frost", kind: "attack", cost: 0, rare: 2, icon: "snowball", ops: [hit([4, 6]), { do: "fx", text: () => "Put a copy of it in your discard pile.", go: (f, c) => f.discardNew({ id: "snowball", up: c.up }) }] },
  freeze: { name: "Deep Freeze", type: "frost", kind: "attack", cost: 2, rare: 2, icon: "shard", ops: [hit((f, c, t) => (c.up ? 13 : 10) * (t && t.chill > 0 ? 2 : 1), { nText: (c) => `${c.up ? 13 : 10} Frost damage, or ${c.up ? 26 : 20} if the enemy is chilled` })] },
  window: { name: "Frosted Window", type: "frost", kind: "artifact", cost: 1, rare: 2, icon: "window", ops: [{ do: "place", n: [8, 14], text: (n) => `Keep up to ${n} of your block between turns.` }] },
  blizzard: { name: "Blizzard", type: "frost", kind: "attack", cost: 2, rare: 3, icon: "wind", ops: [hit([5, 7], { all: true, times: 2 }), give("chill", [2, 3], { all: true })] },

  // company
  cat: { name: "Stray Cat", kind: "ally", cost: 0, rare: 1, icon: "ally:cat", once: true, ops: [give("ally", "cat")] },
  hedgehog: { name: "Hedgehog", type: "root", kind: "ally", cost: 1, rare: 1, icon: "ally:hedgehog", once: true, ops: [give("ally", "hedgehog")] },
  imp: { name: "Candle Imp", type: "fire", kind: "ally", cost: 1, rare: 1, icon: "ally:imp", once: true, ops: [give("ally", "imp")] },
  snowman: { name: "Snowman", type: "frost", kind: "ally", cost: 2, rare: 2, icon: "ally:snowman", once: true, ops: [give("ally", "snowman")] },
  cloud: { name: "Small Cloud", type: "storm", kind: "ally", cost: 2, rare: 2, icon: "ally:cloud", once: true, ops: [give("ally", "cloud")] },
  squire: { name: "Squire", type: "steel", kind: "ally", cost: 2, rare: 2, icon: "ally:squire", once: true, ops: [give("ally", "squire")] },
  bear: { name: "Bear", type: "root", kind: "ally", cost: 3, rare: 3, icon: "ally:bear", once: true, ops: [give("ally", "bear")] },
  whistle: { name: "Whistle", kind: "skill", cost: [1, 0], rare: 1, icon: "whistle", ops: [{ do: "fx", text: () => "All your allies attack right now.", go: (f) => f.alliesStrike() }, give("draw", 1)] },
  banner: { name: "Banner", kind: "artifact", cost: 1, rare: 2, icon: "banner", ops: [{ do: "place", n: [2, 4], text: (n) => `Your allies do ${n} more damage.` }] },

  // everything else
  breath: { name: "Deep Breath", kind: "skill", cost: 1, rare: 1, icon: "breath", ops: [give("draw", [3, 4])] },
  second: { name: "Second Wind", kind: "skill", cost: 0, rare: 1, icon: "flask", once: true, ops: [give("energy", [1, 2]), give("block", [3, 5])] },
  tiptoe: { name: "Tiptoe", kind: "guard", cost: 0, rare: 1, icon: "step", ops: [give("block", [3, 5])] },
  smoke: { name: "Smoke Bomb", kind: "skill", cost: 1, rare: 2, icon: "smoke", once: true, ops: [{ do: "fx", text: (c) => (c.up ? "Every enemy skips its next turn." : "The enemy skips its next turn. Not bosses."), go: (f, c, t) => { for (const o of c.up ? f.alive() : [t]) if (o) f.stun(o); } }] },
  plan: { name: "Plan Ahead", kind: "skill", cost: 1, rare: 2, icon: "glance", ops: [give("draw", [2, 3]), { do: "fx", text: () => "Next turn, have 1 more energy.", go: (f) => { f.me.nextEnergy += 1; } }] },
  prism: { name: "Prism", kind: "artifact", cost: 1, rare: 3, icon: "prism", ops: [{ do: "place", n: [1, 2], text: (n) => `Your first ${n === 1 ? "attack" : "two attacks"} each turn always hit${n === 1 ? "s" : ""} the weak spot.` }] },
  encore: { name: "Encore", kind: "skill", cost: [1, 0], rare: 3, icon: "echo", ops: [{ do: "fx", text: () => "The next card you play this turn happens twice.", go: (f) => { f.me.encore += 1; } }] },
};

const TYPED = (d) => (d.type ? `${TYPES[d.type].name} ` : "");
export const costOf = (c) => { const d = CARDS[c.id].cost; return Array.isArray(d) ? d[c.up ? 1 : 0] : d; };
export const nameOf = (c) => CARDS[c.id].name + (c.up ? "+" : "");
export const num = (n, c) => (Array.isArray(n) ? n[c.up ? 1 : 0] : n);
export const canBetter = (c) => !c.up && CARDS[c.id].kind !== "junk" && CARDS[c.id].kind !== "none";

// What an ally card says. An upgraded ally is a bigger one.
export function allyStats(id, up) {
  const a = ALLIES[id];
  return up ? { ...a, hp: Math.round(a.hp * 1.5), atk: a.atk + 2 } : a;
}

function allyText(id, up) {
  const a = allyStats(id, up);
  const more = [
    a.thorns && `Whoever hits it takes ${a.thorns} back.`,
    a.burn && `Its hits add burn ${a.burn}.`,
    a.chill && `Its hits add chill ${a.chill}.`,
    a.guard && `Gives you ${a.guard} block each turn.`,
  ].filter(Boolean).join(" ");
  return `Ally with ${a.hp} HP. Hits ${a.all ? "every enemy " : ""}for ${a.atk}${a.type ? ` ${TYPES[a.type].name}` : ""} each turn.${more ? ` ${more}` : ""}`;
}

// The full sentence version of a card.
export function textOf(c) {
  const d = CARDS[c.id];
  if (d.text) return d.text(c);
  const parts = d.ops.map((o) => {
    const n = typeof o.n === "function" ? null : num(o.n, c);
    const every = o.all ? " to every enemy" : o.random ? " at random enemies" : "";
    switch (o.do) {
      case "hit": {
        if (o.nText) { const t = typeof o.nText === "function" ? o.nText(c) : o.nText; return `Deal ${t}.`; }
        const times = o.timesText ? `, ${o.timesText}` : o.times ? `, ${o.times === 2 ? "twice" : `${o.times} times`}` : "";
        return `Deal ${n + (c.grown || 0)} ${TYPED(d)}damage${every}${times}.`;
      }
      case "block": return `Gain ${n} block.`;
      case "heal": return `Heal ${n} HP.`;
      case "draw": return `Draw ${n} ${n === 1 ? "card" : "cards"}.`;
      case "energy": return `Gain ${n} energy.`;
      case "burn": case "chill": case "shock": return `Give ${o.all ? "every enemy" : "the enemy"} ${o.do} ${n}.`;
      case "thorns": case "power": return `Gain ${n} ${o.do}.`;
      case "ally": return allyText(o.n, c.up);
      case "place": return o.text(n);
      case "fx": return o.text(c);
      default: return "";
    }
  });
  if (d.once && d.kind !== "ally") parts.push("Once per fight.");
  return parts.join(" ");
}

// The two or three words that fit on a small card.
export function shortOf(c) {
  const d = CARDS[c.id];
  if (d.kind === "junk") return "in the way";
  if (d.kind === "artifact") return "stays";
  const out = [];
  for (const o of d.ops) {
    const n = typeof o.n === "function" ? null : num(o.n, c);
    if (o.do === "hit") out.push(o.nText ? (c.id === "bash" ? "damage = block" : `${c.up ? 13 : 10} damage`) : `${n + (c.grown || 0)}${o.timesText ? " x cards" : o.times ? ` x${o.times}` : ""} damage${o.all ? " all" : ""}`);
    else if (o.do === "ally") { const a = allyStats(o.n, c.up); out.push(`${a.atk} damage, ${a.hp} HP`); }
    else if (o.do === "energy") out.push(`+${n} energy`);
    else if (o.do === "draw") out.push(`draw ${n}`);
    else if (["block", "heal", "burn", "chill", "shock", "thorns"].includes(o.do)) out.push(`${n} ${o.do}`);
  }
  if (!out.length) return { stoke: "more burn", smoke: "skip a turn", encore: "x2 next", whistle: "allies attack" }[c.id] || "";
  if (c.id === "whistle") return "allies attack";
  return out.slice(0, 2).join(", ");
}

// The keywords a card leans on, for the small print.
export function wordsOf(c) {
  const d = CARDS[c.id];
  const text = textOf(c);
  const out = [];
  if (d.kind === "ally") out.push("ally");
  if (d.kind === "artifact") out.push("artifact");
  for (const w of ["burn", "chill", "shock", "thorns", "power"]) if (new RegExp(`\\b${w}\\b`).test(text)) out.push(w);
  return out;
}

/* ---------- the three bags ---------- */

export const SATCHELS = {
  warm: { name: "The warm one", icon: "match", line: "Fire, and a friend who is mostly wax.", deck: ["shove", "shove", "shove", "duck", "duck", "duck", "duck", "match", "coals", "imp"] },
  heavy: { name: "The heavy one", icon: "buckler", line: "Steel. It clanks, so walk softly.", deck: ["shove", "shove", "duck", "duck", "duck", "sword", "sword", "parry", "buckler", "bash"] },
  rattling: { name: "The one that's moving", icon: "ally:cat", line: "Something's asleep in it. Two somethings.", deck: ["shove", "shove", "shove", "duck", "duck", "duck", "cat", "hedgehog", "whistle", "icicle"] },
  humming: { name: "The one that hums", icon: "static", line: "Storm. Small hits, and plenty of them.", deck: ["shove", "shove", "shove", "duck", "duck", "duck", "duck", "spark", "static", "quick"] },
};

/* ---------- keepsakes ---------- */

// tier 1: a nudge. tier 2: changes how you play. Bosses leave tier 2.
export const KEEPS = {
  mug: { name: "Warm Mug", tier: 1, icon: "mug", text: "Heal 5 HP after every fight." },
  thimble: { name: "Thimble", tier: 1, icon: "thimble", text: "Start every fight with 7 block." },
  bell: { name: "Cat Bell", tier: 1, icon: "copper", text: "Start every fight with a Stray Cat." },
  coin: { name: "Lucky Coin", tier: 1, icon: "coin", text: "Half as many coins again from everything." },
  lens: { name: "Magnifying Glass", tier: 1, icon: "lens", text: "The first super effective hit each turn draws a card." },
  slippers: { name: "Felt Slippers", tier: 1, icon: "slippers", text: "Everybody sees one tile less far." },
  shell: { name: "Snail Shell", tier: 1, icon: "shell", text: "20 more max HP." },
  matchbox: { name: "Matchbox", tier: 1, icon: "matchbox", text: "Any burn you give is 2 bigger." },
  tray: { name: "Ice Cube", tier: 1, icon: "cube", text: "Any chill you give is 1 bigger." },
  rod: { name: "Copper Wire", tier: 1, icon: "thread", text: "Any shock you give is 2 bigger." },
  thistle: { name: "Thistle", tier: 1, icon: "thistle", text: "Start every fight with 3 thorns." },
  candle: { name: "Candle Stub", tier: 1, icon: "candle", text: "1 more energy on the first turn." },
  spoon: { name: "Good Spoon", tier: 1, icon: "spoon", text: "Resting at a fire heals twice as much." },
  treats: { name: "Bag of Treats", tier: 1, icon: "treats", text: "Your allies have 5 more HP." },
  wing: { name: "Moth Wing", tier: 1, icon: "wing", text: "Draw 2 more cards on the first turn." },

  hourglass: { name: "Cracked Hourglass", tier: 2, icon: "hourglass", text: "The first card you play each turn happens twice. Draw 1 fewer card." },
  bells: { name: "Jester's Bells", tier: 2, icon: "jester", text: "Every fourth card you play costs nothing." },
  glass: { name: "Stained Glass", tier: 2, icon: "stained", text: "Super effective hits do triple instead of double. Resisted hits do nothing." },
  crown: { name: "Paper Crown", tier: 2, icon: "crown", text: "Your allies attack twice. Your own hits do 2 less." },
  cloak: { name: "Heavy Cloak", tier: 2, icon: "hood", text: "You keep all your block between turns. Draw 1 fewer card." },
  pocket: { name: "Hole in the Pocket", tier: 2, icon: "pocket", text: "While your deck is 12 cards or fewer, have 1 more energy every turn." },
  heart: { name: "Glass Heart", tier: 2, icon: "glassheart", text: "All your damage goes up by half. You have a third less max HP." },
  key: { name: "Skeleton Key", tier: 2, icon: "skeleton", text: "Attacks with no type count as whatever the enemy is weak to." },
  lantern: { name: "Second Lantern", tier: 2, icon: "pilot", text: "Artifacts cost 1 less, and you draw a card when you play one." },
  rosethorn: { name: "Angry Rose", tier: 2, icon: "rose", text: "Whenever you lose HP to a hit, every enemy takes 6." },
  wick: { name: "Spare Wick", tier: 2, icon: "candles", text: "The first time you'd fall, get back up with half your HP. Then it's used up." },
  drum: { name: "Tin Drum", tier: 2, icon: "drum", text: "If you play 5 cards in a turn, every enemy takes 12." },
  ledger: { name: "Ledger", tier: 2, icon: "ledger", text: "Start every fight with 1 power for every 60 coins you're carrying." },
  mirror: { name: "Hand Mirror", tier: 2, icon: "handmirror", text: "Card rewards show 2 more cards." },
};

/* ---------- offers ---------- */

const POOL = Object.keys(CARDS).filter((id) => CARDS[id].rare > 0);

// Some cards to choose between. `lean` makes a type likelier.
export function offerCards(rng, n, area = 0, lean = null, bonus = 0) {
  const out = [];
  let guard = 0;
  while (out.length < n && (guard += 1) < 200) {
    const roll = rng() + bonus;
    const rare = roll > 0.94 - area * 0.03 ? 3 : roll > 0.62 - area * 0.04 ? 2 : 1;
    const list = POOL.filter((id) => CARDS[id].rare === rare && !out.some((c) => c.id === id));
    const want = lean && rng() < 0.45 ? list.filter((id) => CARDS[id].type === lean) : list;
    const id = rng.pick(want.length ? want : list);
    out.push({ id, up: rng() < 0.06 + area * 0.07 });
  }
  return out;
}

export function offerKeeps(rng, n, have, tier) {
  const list = rng.shuffle(Object.keys(KEEPS).filter((id) => !have.includes(id) && (!tier || KEEPS[id].tier === tier)));
  return list.slice(0, n);
}
