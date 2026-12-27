/*
  The Long Road to Dawnspire: what's in the bag, and what you can pick up.

  Seven sorts of hurt, each with one power of its own. There's no chart: every
  creature says for itself what it's weak to and what it shrugs off (foes.js).
  Weak is double, tough is half, and anything else is just a hit. Cards are
  written as data: a list of things they do, with a plain and an upgraded
  number for each, so the words on a card, the preview over an enemy and the
  rules can't disagree. Nothing in here touches the page.
*/

// To add another: a line here, its colours in kit.js and fx.js, its sign in icons.js and its sound in sfx.js.
export const TYPES = {
  crush: { name: "Crush", does: "Breaks shields for good, and hits block twice as hard." },
  pierce: { name: "Pierce", does: "Goes straight past shields and block." },
  fire: { name: "Fire", does: "Sets things burning. Burn hurts every turn." },
  ice: { name: "Ice", does: "Chills. A chilled enemy hits softer." },
  lightning: { name: "Lightning", does: "Jumps: the next enemy along takes half. Reaches things in the air." },
  dark: { name: "Dark", does: "Strong, and it costs you something." },
  growth: { name: "Growth", does: "Starts small. 1 bigger every turn the fight goes on." },
};
export const KINDS_OF_HURT = Object.keys(TYPES);

// How much a hit of one type does to somebody: 2, 1 or a half. `who` is one of FOES.
export const matchup = (type, who) => (!type || !who ? 1 : (who.weak || []).includes(type) ? 2 : (who.tough || []).includes(type) ? 0.5 : 1);
export const weakTo = (who) => (who && who.weak) || [];
export const shrugs = (who) => (who && who.tough) || [];
// The best thing to throw at somebody, for the few things that always know.
export const bestAgainst = (who) => weakTo(who)[0] || null;
// Found out by hitting, and remembered in this browser for every run after. It only ever changes what you're
// shown, never what happens, so a shared seed plays the same for everybody.
export const SIGNS = "found";
const NOTES = "dawnspire.creatures";
let notes = null;
const book = () => { if (!notes) { try { notes = JSON.parse(localStorage.getItem(NOTES)) || {}; } catch { notes = {}; } } return notes; };
export const known = (_run, id) => (SIGNS === "shown" ? KINDS_OF_HURT : book()[id] || []);
export function find(id, type) {
  const b = book();
  if ((b[id] || []).includes(type)) return false;
  b[id] = [...(b[id] || []), type];
  try { localStorage.setItem(NOTES, JSON.stringify(b)); } catch { /* private window: it lasts until you close it */ }
  return true;
}
export function forgetAll() { notes = {}; try { localStorage.removeItem(NOTES); } catch { /* nothing kept */ } }
export const GROWS = 8; // as big as growing gets

// What sort of card it is. This is the first word of its type line.
export const KIND = {
  strike: { name: "Strike", what: "Something you swing or throw. Power makes it hit harder." },
  spell: { name: "Spell", what: "Magic, or near enough." },
  guard: { name: "Guard", what: "Keeps you standing." },
  summon: { name: "Summon", what: "Stands in front of you, takes hits first, and attacks at the end of your turn." },
  artifact: { name: "Artifact", what: "Stays on the table and works all fight." },
  charm: { name: "Charm", what: "Goes on the summon in front, and stays on it." },
  trap: { name: "Trap", what: "Set it now. It goes off when the next enemy attacks, before the hit." },
  potion: { name: "Potion", what: "Free to use, once per fight." },
  junk: { name: "Status", what: "Stuck in your deck until you play it. Then it's gone for good." },
  curse: { name: "Status", what: "A bad one. It stays in your deck until somebody takes it off you." },
};

// The words that need explaining, explained once, the same everywhere.
export const WORDS = {
  block: "Block soaks up damage until your next turn.",
  burn: "Burn: loses that much HP at the start of its turn, then the burn drops by 1.",
  chill: "Chill: its hits do that much less. Drops by 1 a turn.",
  shock: "Shock: every hit on it does that much more. Drops by 1 a turn.",
  thorns: "Thorns: whoever hits you takes that much back.",
  power: "Power: all your hits do that much more, for the whole fight.",
};

/* ---------- allies ---------- */

export const ALLIES = {
  cat: { name: "Stray Sphinx", sort: "Beast", hp: 4, atk: 3, type: "pierce" },
  hedgehog: { name: "Bramblehog", sort: "Beast", hp: 7, atk: 2, type: "growth", thorns: 3, grows: [1, 1] },
  imp: { name: "Candle Imp", sort: "Imp", hp: 5, atk: 4, type: "fire", burn: 1 },
  flame: { name: "Hearth Spirit", sort: "Spirit", hp: 4, atk: 2, type: "fire", feeds: 2 },
  snowman: { name: "Rimeling", sort: "Spirit", hp: 14, atk: 3, type: "ice", chill: 1 },
  cloud: { name: "Cloud Whelp", sort: "Dragon", hp: 6, atk: 5, type: "lightning", all: true },
  squire: { name: "Hollow Squire", sort: "Armour", hp: 9, atk: 4, type: "pierce", guard: 2 },
  bear: { name: "Grandfather Moss", sort: "Elder", hp: 14, atk: 5, type: "growth", grows: [2, 4] },
  gnome: { name: "Cairnling", sort: "Golem", hp: 8, atk: 3, type: "crush", guard: 1 },
  gargoyle: { name: "Tower Gargoyle", sort: "Golem", hp: 18, atk: 6, type: "crush" },
  firefly: { name: "Dawn Sprite", sort: "Spirit", hp: 3, atk: 3, type: "lightning" },
  bat: { name: "Duskwing", sort: "Beast", hp: 6, atk: 4, type: "dark", drink: 2 },
};

/* ---------- cards ---------- */

// n is [plain, upgraded]. `once` cards leave the deck for the fight.
const hit = (n, more = {}) => ({ do: "hit", n, ...more });
const give = (what, n, more = {}) => ({ do: what, n, ...more });

export const CARDS = {
  // what everybody starts with
  shove: { name: "Shove", type: "crush", kind: "strike", cost: 1, rare: 0, icon: "shove", ops: [hit([5, 8])] },
  duck: { name: "Duck", kind: "guard", cost: 1, rare: 0, icon: "duck", ops: [give("block", [4, 7])] },
  // Something small you get handed by another card. It's gone once it's thrown.
  dagger: { name: "Kitchen Knife", type: "pierce", kind: "strike", cost: 0, rare: 0, icon: "knife", once: true, token: true, ops: [hit([4, 6])] },

  // fire
  match: { name: "Struck Match", type: "fire", kind: "spell", cost: 1, rare: 1, icon: "match", ops: [hit([7, 10])] },
  torch: { name: "Burning Stick", type: "fire", kind: "strike", cost: 2, rare: 1, icon: "swing", ops: [hit([12, 16]), give("burn", [2, 3])] },
  coals: { name: "Hot Coals", type: "fire", kind: "spell", cost: 1, rare: 1, icon: "coals", ops: [give("burn", [5, 7])] },
  flare: { name: "Flare", type: "fire", kind: "spell", cost: 1, rare: 1, icon: "allatonce", ops: [hit([5, 7], { all: true })] },
  kindling: { name: "Kindling", type: "fire", kind: "spell", cost: 0, rare: 2, icon: "kindling", ops: [hit([4, 6]), { do: "fx", text: () => "If the enemy is burning, draw a card.", go: (f, c, t) => { if (t && t.burn > 0) f.draw(1); } }] },
  stoke: { name: "Stoke", type: "fire", kind: "spell", cost: 1, rare: 3, icon: "bellows", ops: [{ do: "fx", text: (c) => (c.up ? "Triple the enemy's burn." : "Double the enemy's burn."), go: (f, c, t) => { if (t && t.burn) f.afflict(t, "burn", t.burn * (c.up ? 2 : 1), true); } }] },
  brazier: { name: "Brazier", type: "fire", kind: "artifact", cost: 1, rare: 2, icon: "brazier", ops: [{ do: "place", n: [2, 3], text: (n) => `At the start of your turn, every enemy gets burn ${n}.` }] },
  forge: { name: "Forge", type: "fire", kind: "artifact", cost: 2, rare: 3, icon: "forge", ops: [{ do: "place", n: [3, 5], text: (n) => `Whenever you play a Fire or Crush card, gain ${n} block.` }] },
  bonfire: { name: "Bonfire", type: "fire", kind: "spell", cost: 3, rare: 3, icon: "bonfire", ops: [hit([15, 20], { all: true }), give("burn", [3, 5], { all: true })] },

  // growth
  whip: { name: "Thorn Whip", type: "growth", kind: "strike", cost: 1, rare: 1, icon: "whip", ops: [hit([6, 8]), give("thorns", [1, 2])] },
  bramble: { name: "Bramble Wall", type: "growth", kind: "guard", cost: 1, rare: 1, icon: "bramble", ops: [give("block", [6, 8]), give("thorns", [2, 3])] },
  herbs: { name: "Garden Herbs", type: "growth", kind: "potion", cost: 0, rare: 1, icon: "herbs", once: true, ops: [give("heal", [5, 8])] },
  overgrow: { name: "Overgrow", type: "growth", kind: "spell", cost: 2, rare: 1, icon: "leafy", ops: [hit([8, 11], { all: true }), give("block", [4, 6])] },
  acorn: { name: "Acorn", type: "growth", kind: "strike", cost: 0, rare: 2, icon: "acorn", ops: [hit([3, 4]), { do: "fx", text: (c) => `${c.up ? 4 : 3} more every time you play it this fight.`, go: (f, c) => { c.grown = (c.grown || 0) + (c.up ? 4 : 3); } }] },
  hedge: { name: "Hedge Maze", type: "growth", kind: "artifact", cost: 1, rare: 2, icon: "hedge", ops: [{ do: "place", n: [2, 3], text: (n) => `At the end of your turn, gain ${n} thorns.` }] },
  greatoak: { name: "Great Oak", type: "growth", kind: "spell", cost: 3, rare: 3, icon: "oak", ops: [hit([18, 24]), { do: "fx", text: () => "Heal half the damage it does.", go: (f) => f.heal(Math.floor((f.lastDealt || 0) / 2)) }] },

  // lightning
  spark: { name: "Spark", type: "lightning", kind: "spell", cost: 1, rare: 1, icon: "bolt", ops: [hit([4, 5], { times: 2 })] },
  static: { name: "Static", type: "lightning", kind: "spell", cost: 1, rare: 1, icon: "static", ops: [hit([4, 6]), give("shock", [3, 4])] },
  forked: { name: "Forked Bolt", type: "lightning", kind: "spell", cost: 2, rare: 1, icon: "forked", ops: [hit([9, 12], { all: true })] },
  quick: { name: "Quick Bolt", type: "lightning", kind: "spell", cost: 0, rare: 2, icon: "quick", ops: [hit([3, 5]), give("draw", 1)] },
  clap: { name: "Thunderclap", type: "lightning", kind: "spell", cost: 1, rare: 2, icon: "clap", ops: [hit([4, 5], { times: (f) => Math.max(1, f.me.played), timesText: "once for every card played this turn" })] },
  vane: { name: "Weathervane", type: "lightning", kind: "artifact", cost: 1, rare: 2, icon: "vane", ops: [{ do: "place", n: [8, 11], text: (n) => `Every third card in a turn deals ${n} Lightning damage to somebody.` }] },
  jar: { name: "Storm in a Jar", type: "lightning", kind: "potion", cost: 0, rare: 3, icon: "jar", once: true, ops: [give("energy", [2, 3])] },

  // blades and iron
  sword: { name: "Borrowed Sword", type: "pierce", kind: "strike", cost: 1, rare: 1, icon: "sword", ops: [hit([8, 11])] },
  buckler: { name: "Buckler", type: "crush", kind: "guard", cost: 1, rare: 1, icon: "buckler", ops: [give("block", [8, 11])] },
  parry: { name: "Parry", type: "pierce", kind: "strike", cost: 1, rare: 1, icon: "parry", ops: [hit([5, 7]), give("block", [5, 7])] },
  heavy: { name: "Heavy Swing", type: "crush", kind: "strike", cost: 2, rare: 1, icon: "axe", ops: [hit([17, 23])] },
  bash: { name: "Shield Bash", type: "crush", kind: "strike", cost: [1, 0], rare: 2, icon: "bash", ops: [hit((f) => (f ? f.me.block : 0), { nText: "as much Crush damage as you have block" })] },
  whetstone: { name: "Whetstone", type: "pierce", kind: "artifact", cost: 1, rare: 2, icon: "whetstone", ops: [{ do: "place", n: [3, 4], text: (n) => `Gain ${n} power right away.` }] },
  plate: { name: "Full Plate", type: "crush", kind: "guard", cost: 2, rare: 2, icon: "plate", ops: [give("block", [16, 21])] },
  armour: { name: "Suit of Armour", type: "crush", kind: "artifact", cost: 2, rare: 3, icon: "suit", ops: [{ do: "place", n: [6, 8], text: (n) => `At the start of your turn, gain ${n} block.` }] },
  flurry: { name: "Every Knife in the Kitchen", type: "pierce", kind: "strike", cost: 2, rare: 3, icon: "knives", ops: [hit([4, 5], { times: 5, random: true })] },

  // ice
  icicle: { name: "Icicle", type: "ice", kind: "spell", cost: 1, rare: 1, icon: "icicle", ops: [hit([7, 9]), give("chill", [1, 2])] },
  snap: { name: "Cold Snap", type: "ice", kind: "guard", cost: 1, rare: 1, icon: "flake", ops: [give("chill", [3, 4], { all: true }), give("block", [3, 5])] },
  rink: { name: "Ice Shield", type: "ice", kind: "guard", cost: 2, rare: 1, icon: "iceshield", ops: [give("block", [12, 16]), give("chill", [2, 3])] },
  snowball: { name: "Snowball", type: "ice", kind: "strike", cost: 0, rare: 2, icon: "snowball", ops: [hit([4, 6]), { do: "fx", text: () => "Put a copy of it in your discard pile.", go: (f, c) => f.discardNew({ id: "snowball", up: c.up }) }] },
  freeze: { name: "Deep Freeze", type: "ice", kind: "spell", cost: 2, rare: 2, icon: "shard", ops: [hit((f, c, t) => (c.up ? 13 : 10) + (c.up ? 4 : 3) * (t ? t.chill || 0 : 0), { nText: (c) => `${c.up ? 13 : 10} Ice damage, and ${c.up ? 4 : 3} more for every chill on it` })] },
  window: { name: "Frosted Window", type: "ice", kind: "artifact", cost: 1, rare: 2, icon: "window", ops: [{ do: "place", n: [8, 14], text: (n) => `Keep up to ${n} of your block between turns.` }] },
  blizzard: { name: "Blizzard", type: "ice", kind: "spell", cost: 2, rare: 3, icon: "wind", ops: [hit([5, 7], { all: true, times: 2 }), give("chill", [2, 3], { all: true })] },

  // company
  cat: { name: "Stray Sphinx", type: "pierce", kind: "summon", cost: 0, rare: 1, icon: "ally:cat", once: true, ops: [give("ally", "cat")] },
  hedgehog: { name: "Bramblehog", type: "growth", kind: "summon", cost: 1, rare: 1, icon: "ally:hedgehog", once: true, ops: [give("ally", "hedgehog")] },
  imp: { name: "Candle Imp", type: "fire", kind: "summon", cost: 1, rare: 1, icon: "ally:imp", once: true, ops: [give("ally", "imp")] },
  flame: { name: "Hearth Spirit", type: "fire", kind: "summon", cost: 1, rare: 2, icon: "ally:flame", once: true, ops: [give("ally", "flame")] },
  snowman: { name: "Rimeling", type: "ice", kind: "summon", cost: 2, rare: 2, icon: "ally:snowman", once: true, ops: [give("ally", "snowman")] },
  cloud: { name: "Cloud Whelp", type: "lightning", kind: "summon", cost: 2, rare: 2, icon: "ally:cloud", once: true, ops: [give("ally", "cloud")] },
  squire: { name: "Hollow Squire", type: "pierce", kind: "summon", cost: 2, rare: 2, icon: "ally:squire", once: true, ops: [give("ally", "squire")] },
  bear: { name: "Grandfather Moss", type: "growth", kind: "summon", cost: 3, rare: 3, icon: "ally:bear", once: true, ops: [give("ally", "bear")] },
  whistle: { name: "Whistle", kind: "spell", cost: [1, 0], rare: 2, icon: "whistle", ops: [{ do: "fx", text: () => "All your summons attack right now.", go: (f) => f.alliesStrike() }, give("draw", 1)] },
  banner: { name: "Banner", kind: "artifact", cost: 1, rare: 2, icon: "banner", ops: [{ do: "place", n: [1, 2], text: (n) => `Your summons do ${n} more damage.` }] },

  // everything else
  breath: { name: "Deep Breath", kind: "spell", cost: 1, rare: 1, icon: "breath", ops: [give("draw", [3, 4])] },
  second: { name: "Second Wind", kind: "potion", cost: 0, rare: 1, icon: "flask", once: true, ops: [give("energy", [1, 2]), give("block", [3, 5])] },
  tiptoe: { name: "Tiptoe", kind: "guard", cost: 0, rare: 1, icon: "step", ops: [give("block", [3, 5])] },
  smoke: { name: "Smoke Bomb", kind: "spell", cost: 1, rare: 2, icon: "smoke", once: true, ops: [{ do: "fx", text: (c) => (c.up ? "Every enemy skips its next turn." : "The enemy skips its next turn. Not bosses."), go: (f, c, t) => { for (const o of c.up ? f.alive() : [t]) if (o) f.stun(o); } }] },
  plan: { name: "Plan Ahead", kind: "spell", cost: 1, rare: 2, icon: "glance", ops: [give("draw", [2, 3]), { do: "fx", text: () => "Next turn, have 1 more energy.", go: (f) => { f.me.nextEnergy += 1; } }] },
  prism: { name: "Prism", kind: "artifact", cost: 1, rare: 3, icon: "prism", ops: [{ do: "place", n: [1, 2], text: (n) => `Your first ${n === 1 ? "attack" : "two attacks"} each turn always hit${n === 1 ? "s" : ""} the weak spot.` }] },
  encore: { name: "Encore", kind: "spell", cost: [1, 0], rare: 3, icon: "echo", ops: [{ do: "fx", text: () => "The next card you play this turn happens twice.", go: (f) => { f.me.encore += 1; } }] },
  // stone
  gravel: { name: "Handful of Gravel", type: "crush", kind: "strike", cost: 1, rare: 1, icon: "gravel", ops: [hit([3, 4], { times: 3, random: true })] },
  cobble: { name: "Cobblestone", type: "crush", kind: "strike", cost: 1, rare: 1, icon: "cobble", ops: [hit([6, 9]), give("block", [3, 4])] },
  rockfall: { name: "Rockfall", type: "crush", kind: "spell", cost: 2, rare: 1, icon: "rockfall", ops: [hit([10, 14], { all: true })] },
  rampart: { name: "Rampart", type: "crush", kind: "guard", cost: 2, rare: 1, icon: "rampart", ops: [give("block", [13, 17]), { do: "fx", text: () => "Next turn, have 1 more energy.", go: (f) => { f.me.nextEnergy += 1; } }] },
  cairn: { name: "Cairn", type: "crush", kind: "artifact", cost: 1, rare: 2, icon: "cairn", ops: [{ do: "place", n: [4, 6], text: (n) => `Whenever you play a Guard, do ${n} Crush damage to a random enemy.` }] },
  boulder: { name: "Boulder", type: "crush", kind: "spell", cost: 3, rare: 2, icon: "boulder", ops: [hit([26, 34])] },
  gnome: { name: "Cairnling", type: "crush", kind: "summon", cost: 1, rare: 1, icon: "ally:gnome", once: true, ops: [give("ally", "gnome")] },
  gargoyle: { name: "Tower Gargoyle", type: "crush", kind: "summon", cost: 3, rare: 3, icon: "ally:gargoyle", once: true, ops: [give("ally", "gargoyle")] },

  // things that shine
  glint: { name: "Glint", type: "lightning", kind: "spell", cost: 1, rare: 1, icon: "glint", ops: [hit([5, 7]), give("draw", 1)] },
  sunbeam: { name: "Sunbeam", type: "fire", kind: "spell", cost: 2, rare: 1, icon: "sunbeam", ops: [hit([13, 17]), give("heal", [2, 3])] },
  nightlight: { name: "Night Light", type: "fire", kind: "guard", cost: 1, rare: 1, icon: "pilot", ops: [give("block", [6, 8]), give("heal", [1, 2])] },
  dazzle: { name: "Dazzle", type: "lightning", kind: "spell", cost: 1, rare: 2, icon: "dazzle", ops: [hit([4, 6], { all: true }), give("chill", [1, 2], { all: true })] },
  beacon: { name: "Lighthouse", type: "lightning", kind: "artifact", cost: 2, rare: 2, icon: "beacon", ops: [{ do: "place", n: [5, 7], text: (n) => `At the start of your turn, do ${n} Lightning damage to a random enemy.` }] },
  dawn: { name: "Dawn", type: "fire", kind: "spell", cost: 3, rare: 3, icon: "daybreak", ops: [hit([16, 21], { all: true }), give("heal", [5, 8])] },
  firefly: { name: "Dawn Sprite", type: "lightning", kind: "summon", cost: 0, rare: 1, icon: "ally:firefly", once: true, ops: [give("ally", "firefly")] },

  // dark
  pinch: { name: "Pinch", type: "dark", kind: "strike", cost: 1, rare: 1, icon: "pinch", ops: [hit([11, 15]), { do: "fx", text: () => "Lose 1 HP.", go: (f) => f.lose(1, "bargain") }] },
  whisper: { name: "Whisper", type: "dark", kind: "spell", cost: 0, rare: 1, icon: "listener", ops: [give("shock", [2, 3])] },
  creep: { name: "Creeping Dark", type: "dark", kind: "spell", cost: 1, rare: 2, icon: "creep", ops: [hit((f, c, t) => (c.up ? 8 : 6) + (t ? ((t.burn > 0) + (t.chill > 0) + (t.shock > 0)) * (c.up ? 6 : 5) : 0), { nText: (c) => `${c.up ? 8 : 6} Dark damage, and ${c.up ? 6 : 5} more for each of burn, chill and shock on it` })] },
  bargain: { name: "Bad Bargain", type: "dark", kind: "spell", cost: 0, rare: 2, icon: "bargain", ops: [{ do: "fx", text: () => "Lose 4 HP.", go: (f) => f.lose(4, "bargain") }, give("draw", [2, 3]), give("energy", 1)] },
  nightfall: { name: "Nightfall", type: "dark", kind: "spell", cost: 2, rare: 2, icon: "night", ops: [hit([11, 15], { all: true }), give("shock", [2, 3], { all: true }), { do: "fx", text: () => "Lose 3 HP.", go: (f) => f.lose(3, "bargain") }] },
  urn: { name: "Shuttered Lamp", type: "dark", kind: "artifact", cost: 1, rare: 3, icon: "darklamp", ops: [{ do: "place", n: [2, 3], text: (n) => `Whenever an enemy falls, gain 1 energy and draw ${n} cards.` }] },
  bat: { name: "Duskwing", type: "dark", kind: "summon", cost: 1, rare: 2, icon: "ally:bat", once: true, ops: [give("ally", "bat")] },

  // traps
  bucket: { name: "Bucket on the Door", type: "ice", kind: "trap", cost: 1, rare: 1, icon: "bucket", ops: [{ do: "set", n: [10, 14], text: (n) => `The next enemy to attack takes ${n} Ice damage and gets chill 3 first.` }] },
  rug: { name: "Loose Rug", kind: "trap", cost: 1, rare: 2, icon: "rug", ops: [{ do: "set", n: [0, 8], text: (n) => `Whoever attacks next falls over. Bosses: half damage.${n ? ` It takes ${n} too.` : ""}` }] },
  cracker: { name: "Firecracker", type: "fire", kind: "trap", cost: 1, rare: 1, icon: "cracker", ops: [{ do: "set", n: [8, 11], text: (n) => `On the next attack, every enemy takes ${n} Fire damage and burn 2.` }] },
  jaws: { name: "Iron Jaws", type: "pierce", kind: "trap", cost: 2, rare: 2, icon: "jaws", ops: [{ do: "set", n: [20, 27], text: (n) => `The next enemy to attack takes ${n} Pierce damage first.` }] },
  decoy: { name: "Decoy", kind: "trap", cost: 1, rare: 2, icon: "decoy", ops: [{ do: "set", n: [0, 0], text: (n, c) => `The next attack hits this, not you.${c && c.up ? " Then draw a card." : ""}` }] },
  vines: { name: "Snare", type: "growth", kind: "trap", cost: 1, rare: 1, icon: "snare", ops: [{ do: "set", n: [7, 10], text: (n) => `The next enemy to attack takes ${n} Growth damage, and you gain 4 thorns.` }] },

  // charms
  boots: { name: "Big Boots", kind: "charm", cost: 1, rare: 1, icon: "boots", ops: [{ do: "charm", n: [3, 5], text: (n) => `Your front summon does ${n} more damage and gets 5 HP.`, go: (f, a, n) => { a.def.atk += n; a.hp += 5; a.max += 5; } }] },
  tinhat: { name: "Tin Hat", kind: "charm", cost: 0, rare: 1, icon: "tinhat", ops: [{ do: "charm", n: [2, 3], text: (n) => `Your front summon takes ${n} less from every hit.`, go: (f, a, n) => { a.def.hard = (a.def.hard || 0) + n; } }] },
  wings: { name: "Paper Wings", kind: "charm", cost: 1, rare: 2, icon: "wing", ops: [{ do: "charm", n: [0, 2], text: (n) => `Your front summon hits every enemy${n ? `, for ${n} more` : ""}.`, go: (f, a, n) => { a.def.all = true; a.def.atk += n; } }] },
  helping: { name: "Second Helping", kind: "charm", cost: 2, rare: 3, icon: "helping", ops: [{ do: "charm", n: [1, 1], text: () => "Your front summon attacks twice.", go: (f, a) => { a.def.twice = true; } }] },
  collar: { name: "Spiked Collar", type: "pierce", kind: "charm", cost: 1, rare: 1, icon: "collar", ops: [{ do: "charm", n: [5, 8], text: (n) => `Whoever hits your front summon takes ${n} back.`, go: (f, a, n) => { a.def.thorns = (a.def.thorns || 0) + n; } }] },

  // potions
  firewater: { name: "Firewater", type: "fire", kind: "potion", cost: 0, rare: 1, icon: "firewater", once: true, ops: [{ do: "fx", text: (c) => `Your hits do ${c.up ? 5 : 3} more this turn.`, go: (f, c) => { f.me.surge += c.up ? 5 : 3; } }] },
  ink: { name: "Bottle of Ink", type: "dark", kind: "potion", cost: 0, rare: 1, icon: "ink", once: true, ops: [give("shock", [3, 4], { all: true })] },
  fizz: { name: "Ginger Fizz", kind: "potion", cost: 0, rare: 2, icon: "fizz", once: true, ops: [give("draw", [3, 4])] },
  holy: { name: "Moonwater", kind: "potion", cost: 0, rare: 2, icon: "moonwater", once: true, ops: [{ do: "fx", text: () => "No Status cards for the rest of this fight, and no burn, chill or shock on you.", go: (f) => f.cleanse() }, give("block", [5, 9])] },

  // embers: put burn on, pile it up, cash it in
  cinders: { name: "Cinders", type: "fire", kind: "spell", cost: 0, rare: 1, icon: "cinders", ops: [give("burn", [3, 4], { all: true })] },
  smoulder: { name: "Smoulder", type: "fire", kind: "spell", cost: 1, rare: 1, icon: "smoulder", ops: [{ do: "fx", text: (c) => `Give the enemy burn ${c.up ? 5 : 4}. If it was burning already, ${c.up ? 5 : 4} more.`, go: (f, c, t) => { const n = c.up ? 5 : 4; if (t) f.afflict(t, "burn", t.burn > 0 ? n * 2 : n); } }] },
  bellows: { name: "Bellows", type: "fire", kind: "artifact", cost: 1, rare: 2, icon: "bellows", ops: [{ do: "place", n: [1, 2], text: (n) => `Whenever you give burn, give ${n} more.` }] },
  flashover: { name: "Flashover", type: "fire", kind: "spell", cost: [2, 1], rare: 2, icon: "flashover", ops: [hit((f, c, t) => (t ? t.burn || 0 : 0), { all: true, nText: "as much Fire damage as it has burn, to every enemy" })] },

  heatwave: { name: "Heatwave", type: "fire", kind: "spell", cost: 1, rare: 3, icon: "heatwave", once: true, ops: [{ do: "fx", text: () => "The sun comes out, indoors too. Until the fight's over, Fire does double and nothing shrugs it off.", go: (f) => f.turnWeather("sun") }, give("burn", [2, 4], { all: true })] },
  raindance: { name: "Rain Dance", type: "lightning", kind: "spell", cost: 2, rare: 3, icon: "raindance", once: true, ops: [{ do: "fx", text: () => "It rains, indoors too. Until the fight's over, Lightning does double and nothing shrugs it off.", go: (f) => f.turnWeather("rain") }, give("draw", [1, 2])] },
  firstsnow: { name: "First Snow", type: "ice", kind: "spell", cost: 1, rare: 3, icon: "firstsnow", once: true, ops: [{ do: "fx", text: () => "It snows, indoors too. Until the fight's over, Ice does double and nothing shrugs it off.", go: (f) => f.turnWeather("snow") }, give("chill", [1, 3], { all: true })] },

  // iron: block that counts for something
  brace: { name: "Brace", type: "crush", kind: "guard", cost: 1, rare: 1, icon: "brace", ops: [{ do: "fx", text: (c) => `Gain ${c.up ? 8 : 6} block. If you had some already, ${c.up ? 5 : 4} more.`, go: (f, c) => f.shield(Math.max(0, (c.up ? 8 : 6) + (f.me.block > 0 ? (c.up ? 5 : 4) : 0) - (f.holding("coldfeet") ? 3 : 0))) }] },
  oldscore: { name: "Old Score", type: "crush", kind: "strike", cost: 1, rare: 2, icon: "oldscore", ops: [hit((f, c) => (c.up ? 8 : 6) + (c.up ? 4 : 3) * (f ? f.guards || 0 : 0), { nText: (c) => `${c.up ? 8 : 6} Crush damage, and ${c.up ? 4 : 3} more for every Guard you've played this fight` })] },

  // company: more of them, and better
  treat: { name: "Bit of Cheese", kind: "charm", cost: 0, rare: 1, icon: "cheese", ops: [{ do: "charm", n: [2, 3], text: (n) => `Your front summon does ${n} more damage.`, go: (f, a, n) => { a.def.atk += n; } }, give("draw", 1)] },
  cheer: { name: "Three Cheers", kind: "spell", cost: 1, rare: 2, icon: "cheer", ops: [{ do: "fx", text: (c) => `All your summons do ${c.up ? 2 : 1} more damage for the rest of the fight.`, go: (f, c) => { for (const a of f.allies) { a.def.atk += c.up ? 2 : 1; f.say("feed", { uid: a.uid, n: c.up ? 2 : 1 }); } } }] },
  opendoor: { name: "Open Door", kind: "artifact", cost: [1, 0], rare: 2, icon: "opendoor", ops: [{ do: "place", n: 1, text: () => "Whenever a summon joins you, draw a card." }] },
  stampede: { name: "Stampede", type: "crush", kind: "spell", cost: 2, rare: 2, icon: "stampede", ops: [hit((f, c) => (c.up ? 9 : 6) * (f ? f.allies.length : 0), { nText: (c) => `${c.up ? 9 : 6} Crush damage for every summon you have` })] },
  offyoupop: { name: "Off You Pop", kind: "guard", cost: 1, rare: 2, icon: "offyoupop", ops: [{ do: "fx", text: (c) => `Your front summon goes home. Gain as much block as it had HP${c.up ? ", and 4 more" : ""}, and have its card back.`, go: (f, c) => f.goHome(c.up ? 4 : 0) }] },
  rollcall: { name: "Roll Call", kind: "spell", cost: 0, rare: 1, icon: "rollcall", ops: [{ do: "seek", from: "pile", want: "summon", n: [0, 0], text: (c) => `Find a summon in your draw pile and take it.${c.up ? " Draw a card." : ""}` }, { do: "fx", text: () => "", go: (f, c) => { if (c.up) f.draw(1); } }] },

  // storm: lots of little ones
  patter: { name: "Pitter Patter", type: "lightning", kind: "spell", cost: 0, rare: 1, icon: "patter", ops: [hit([2, 4]), { do: "fx", text: () => "If it's your third card this turn or later, draw a card.", go: (f) => { if (f.me.played >= 3) f.draw(1); } }] },
  metronome: { name: "Metronome", type: "lightning", kind: "artifact", cost: [1, 0], rare: 2, icon: "metronome", ops: [{ do: "place", n: 1, text: () => "Every fourth card in a turn gives you 1 energy." }] },
  downpour: { name: "Downpour", type: "lightning", kind: "spell", cost: 4, rare: 2, icon: "downpour", less: (f) => f.me.played, ops: [hit([11, 15], { all: true }), { do: "fx", text: () => "Costs 1 less for every card you've played this turn.", go: () => {} }] },

  // snares
  tripwire: { name: "Tripwire", type: "pierce", kind: "trap", cost: 0, rare: 1, icon: "tripwire", ops: [{ do: "set", n: [5, 8], text: (n) => `The next enemy to attack takes ${n} Pierce damage, and you draw a card more next turn.` }] },
  innocent: { name: "Look Innocent", kind: "guard", cost: 1, rare: 1, icon: "innocent", ops: [{ do: "fx", text: (c) => `Gain ${c.up ? 7 : 5} block, and ${c.up ? 4 : 3} more for every trap you've set.`, go: (f, c) => f.shield(Math.max(0, (c.up ? 7 : 5) + (c.up ? 4 : 3) * f.traps.length - (f.holding("coldfeet") ? 3 : 0))) }] },
  mischief: { name: "Mischief", kind: "artifact", cost: 1, rare: 2, icon: "mischief", ops: [{ do: "place", n: [4, 6], text: (n) => `Your traps do ${n} more damage.` }] },
  boo: { name: "Boo!", kind: "spell", cost: [1, 0], rare: 2, icon: "boo", ops: [{ do: "fx", text: () => "Every trap you've set goes off now, on the enemy you're facing.", go: (f, c, t) => f.boo(t) }] },

  // briar
  nettles: { name: "Nettle Tea", type: "growth", kind: "guard", cost: 1, rare: 1, icon: "nettles", ops: [give("thorns", [3, 4]), give("draw", 1)] },
  hug: { name: "Hug a Hedge", type: "growth", kind: "strike", cost: 1, rare: 1, icon: "hug", ops: [hit((f, c) => (c.up ? 8 : 5) + (f ? f.me.thorns : 0), { nText: (c) => `${c.up ? 8 : 5} Growth damage, and 1 more for each of your thorns` })] },
  comeon: { name: "Come On, Then", type: "growth", kind: "guard", cost: 1, rare: 2, icon: "comeon", ops: [give("block", [5, 8]), { do: "fx", text: () => "Your thorns prick every enemy right now.", go: (f) => { for (const o of f.alive().slice()) if (f.me.thorns) f.prick(o, f.me.thorns); } }] },

  // frost
  hail: { name: "Hailstone", type: "ice", kind: "strike", cost: 0, rare: 1, icon: "hail", ops: [hit([3, 5]), give("chill", 1)] },
  shatter: { name: "Shatter", type: "ice", kind: "strike", cost: 1, rare: 2, icon: "shatter", ops: [hit((f, c, t) => (c.up ? 8 : 6) * (t ? t.chill || 0 : 0), { nText: (c) => `${c.up ? 8 : 6} Ice damage for every chill on it, and the chill's gone` }), { do: "fx", text: () => "", go: (f, c, t) => { if (t) t.chill = 0; } }] },
  rimecoat: { name: "Coat of Rime", type: "ice", kind: "artifact", cost: 1, rare: 2, icon: "rimecoat", ops: [{ do: "place", n: [2, 3], text: (n) => `Whenever you chill somebody, gain ${n} block.` }] },

  // bad ideas
  spite: { name: "Spite", type: "dark", kind: "artifact", cost: 1, rare: 2, icon: "spite", ops: [{ do: "place", n: [5, 8], text: (n) => `Whenever you lose HP on your own turn, every enemy takes ${n} Dark damage.` }] },
  oldgrudge: { name: "Nurse a Grudge", type: "dark", kind: "strike", cost: 1, rare: 1, icon: "grudge", ops: [hit((f, c) => (c.up ? 9 : 6) + (c.up ? 5 : 4) * (f ? f.curses() : 0), { nText: (c) => `${c.up ? 9 : 6} Dark damage, and ${c.up ? 5 : 4} more for every Status card in your deck` })] },
  eatwords: { name: "Eat Your Words", type: "dark", kind: "spell", cost: 1, rare: 2, icon: "eatwords", once: true, ops: [{ do: "fx", text: (c) => `Get rid of a Status card in your hand for good. If you do, draw ${c.up ? 3 : 2} cards and gain 1 energy.`, go: (f, c) => { const i = f.hand.findIndex((o) => ["curse", "junk"].includes(CARDS[o.id].kind)); if (i < 0) return; const [bad] = f.hand.splice(i, 1); f.spent.push(bad.uid); f.say("cleanse"); f.draw(c.up ? 3 : 2); f.me.energy += 1; f.say("energy", { n: 1 }); } }] },

  // sharp things
  daggers: { name: "Cutlery Drawer", type: "pierce", kind: "spell", cost: 1, rare: 1, icon: "drawer", ops: [{ do: "fx", text: (c) => `Take ${c.up ? 3 : 2} Kitchen Knives into your hand. They cost nothing and do 4.`, go: (f, c) => { for (let k = 0; k < (c.up ? 3 : 2); k += 1) f.handNew({ id: "dagger", up: 0 }); } }] },
  hone: { name: "Hone", kind: "potion", cost: 0, rare: 1, icon: "hone", once: true, ops: [give("power", [2, 3])] },
  lastword: { name: "The Last Word", type: "pierce", kind: "strike", cost: 2, rare: 2, icon: "lastword", ops: [hit((f, c) => (c.up ? 12 : 9) + (c.up ? 6 : 5) * (f ? f.me.strikes || 0 : 0), { nText: (c) => `${c.up ? 12 : 9} Pierce damage, and ${c.up ? 6 : 5} more for every other Strike you've played this turn` })] },

  // looking for things
  rummage: { name: "Rummage", kind: "spell", cost: 0, rare: 1, icon: "rummage", ops: [{ do: "seek", from: "pile", top: [3, 5], n: 0, text: (c) => `Look at the top ${c.up ? 5 : 3} cards of your draw pile and take one.` }] },
  justthething: { name: "Just the Thing", kind: "spell", cost: [1, 0], rare: 2, icon: "justthething", ops: [{ do: "seek", from: "pile", n: 0, text: () => "Take any card you like from your draw pile." }] },
  lostfound: { name: "Lost and Found", kind: "spell", cost: 1, rare: 2, icon: "lostfound", ops: [{ do: "seek", from: "gone", n: 0, less: [1, 2], text: (c) => `Take any card from your discard pile. It costs ${c.up ? 2 : 1} less this turn.` }] },
  toolbag: { name: "Where Did I Put It", kind: "spell", cost: 0, rare: 2, icon: "toolbag", ops: [{ do: "seek", from: "pile", want: "artifact", n: 0, text: (c) => `Find an artifact in your draw pile and take it.${c.up ? " It costs 1 less this turn." : ""}`, less: [0, 1] }] },

  // cornerstones: what a whole deck gets built on. One is in every opening hand.
  longburn: { name: "The Long Burn", type: "fire", kind: "artifact", cost: [1, 0], rare: 4, theme: "burn", icon: "brazier", ops: [{ do: "place", n: 1, text: () => "Burn goes up by 1 each turn, not down." }, give("burn", 3, { all: true })] },
  keep: { name: "The Keep", type: "crush", kind: "artifact", cost: [1, 0], rare: 4, theme: "wall", icon: "suit", ops: [{ do: "place", n: 1, text: () => "At the end of your turn, every enemy takes as much Crush damage as you have block." }] },
  everybody: { name: "Everybody In", kind: "artifact", cost: [1, 0], rare: 4, theme: "friends", icon: "banner", ops: [{ do: "place", n: 1, text: () => "Room for five summons, and whoever joins attacks at once. Brings a Stray Sphinx." }, { ...give("ally", "cat"), quiet: true }] },
  oldstorm: { name: "The Old Storm", type: "lightning", kind: "artifact", cost: [1, 0], rare: 4, theme: "flood", icon: "vane", ops: [{ do: "place", n: 1, text: () => "Every second card you play makes all your hits 1 bigger, for the whole fight." }] },
  deadwinter: { name: "Dead of Winter", type: "ice", kind: "artifact", cost: [1, 0], rare: 4, theme: "cold", icon: "window", ops: [{ do: "place", n: 1, text: () => "Chill stays. At 6 an enemy freezes: it loses a turn, and the next hit does triple." }] },
  rosequeen: { name: "The Rose Queen", type: "growth", kind: "artifact", cost: [1, 0], rare: 4, theme: "thorns", icon: "hedge", ops: [{ do: "place", n: 1, text: () => "Your thorns hit every enemy, every time. Gain 4 thorns." }, { ...give("thorns", 4), quiet: true }] },
  perfectplan: { name: "The Perfect Plan", kind: "artifact", cost: [1, 0], rare: 4, theme: "traps", icon: "trapmap", ops: [{ do: "place", n: 1, text: () => "The first trap to go off each turn sets itself again." }] },
  oldsword: { name: "Grandmother's Sword", type: "pierce", kind: "strike", cost: 1, rare: 4, theme: "power", icon: "sword", ops: [hit([14, 19]), { do: "fx", text: () => "Each enemy it finishes off makes it 3 stronger, for good.", go: (f, c, t) => { if (f.lastFell) { c.grown = (c.grown || 0) + 3; f.grew = (f.grew || 0) + 3; } void t; } }] },
  badcompany: { name: "Bad Company", type: "dark", kind: "artifact", cost: [1, 0], rare: 4, theme: "curses", icon: "darklamp", ops: [{ do: "place", n: 1, text: () => "Your hits do 3 more for every Status card in your deck. They cost nothing, and draw a card." }] },

  // legendaries: silly, on purpose. Most runs never see one.
  breakfast: { name: "Second Breakfast", kind: "spell", cost: 1, rare: 5, icon: "helping", once: true, ops: [{ do: "fx", text: () => "Take another turn after this one.", go: (f) => { f.again = true; } }] },
  moonstick: { name: "The Moon on a Stick", type: "crush", kind: "strike", cost: 2, rare: 5, icon: "daybreak", once: true, ops: [hit(99)] },
  royalecho: { name: "Royal Echo", kind: "spell", cost: 1, rare: 5, icon: "echo", once: true, ops: [{ do: "fx", text: () => "Every card you play this turn happens twice.", go: (f) => { f.me.encore += 9; } }] },
  goldgoose: { name: "Golden Goose", type: "crush", kind: "strike", cost: 1, rare: 5, icon: "coin", ops: [hit((f) => (f ? Math.min(80, Math.floor(f.run.coins / 3)) : 0), { nText: "damage equal to a third of your coins, up to 80" })] },
  cheeseroll: { name: "The Last Cheese Roll", kind: "potion", cost: 0, rare: 5, icon: "helping", once: true, ops: [{ do: "fx", text: () => "Back to full HP. Once a run.", go: (f) => { f.heal(999); f.ate = true; } }] },

  // Status cards. They get into your deck and stay there, from one fight to the next. Playing one of the
  // first sort gets rid of it for good. The bad ones only go away for the fight: somebody has to lift them.
  bruise: { name: "Bruise", kind: "junk", cost: 1, rare: 0, icon: "bruise", ops: [], text: () => "Just in the way. Play it and it's gone for good." },
  coldfeet: { name: "Cold Feet", kind: "junk", cost: 1, rare: 0, icon: "coldfeet", ops: [], text: () => "While you hold it, 3 less block from every card. Play it and it's gone for good." },
  butter: { name: "Butterfingers", kind: "junk", cost: 1, rare: 0, icon: "butter", ops: [], text: () => "When you draw it, you drop another card. Play it and it's gone for good." },
  loud: { name: "Loud Shoes", kind: "junk", cost: 1, rare: 0, icon: "loud", ops: [], text: () => "Everybody hears you coming from 1 tile further. Play it and it's gone for good." },
  penny: { name: "Bad Penny", kind: "junk", cost: 0, rare: 0, icon: "penny", ops: [{ do: "fx", quiet: true, text: () => "", go: (f) => { f.run.coins = Math.max(0, f.run.coins - 15); } }], text: () => "Every fight costs you 5 coins. Pay 15 to play it, and it's gone for good." },
  page: { name: "Torn Page", kind: "junk", cost: 1, rare: 0, icon: "page", brief: true, ops: [{ do: "fx", quiet: true, text: () => "", go: (f, c, t) => { const b = f.alive().find((o) => o.def.boss) || t; if (b) f.strike(b, 12, { flat: true }); } }], text: () => "Throw it back: 12 damage. Whatever's left blows away after the fight." },
  toad: { name: "Toad", kind: "junk", cost: 1, rare: 0, icon: "toad", brief: true, ops: [], text: () => "It was one of your cards a minute ago. Play it and you get that card back." },
  heavyheart: { name: "Heavy Heart", kind: "curse", cost: 2, rare: 0, icon: "heavyheart", ops: [], text: () => "Held at the end of your turn: lose 3 HP. Playing it only puts it away for this fight." },
  doubt: { name: "Second Thoughts", kind: "curse", cost: 1, rare: 0, icon: "doubt", ops: [], text: () => "When you draw it, lose 1 energy. Playing it only puts it away for this fight." },
  jinx: { name: "Jinx", kind: "curse", cost: 2, rare: 0, icon: "jinx", ops: [], text: () => "While you hold it, your hits do a third less. Playing it only puts it away for this fight." },
};
export const bad = (c) => ["curse", "junk"].includes(CARDS[c.id || c].kind);
export const CURSES = Object.keys(CARDS).filter((id) => CARDS[id].kind === "curse"); // the ones that stay
export const STATUS = Object.keys(CARDS).filter((id) => bad(id) && !CARDS[id].brief);

const TYPED = (d) => (d.type ? `${TYPES[d.type].name} ` : "");
export const costOf = (c) => { const d = CARDS[c.id].cost; return Array.isArray(d) ? d[c.up ? 1 : 0] : d; };
export const nameOf = (c) => CARDS[c.id].name + "+".repeat(Number(c.up || 0));
// Common and uncommon cards go up twice, the second step as big as the first.
export const num = (n, c) => (Array.isArray(n) ? n[0] + (n[1] - n[0]) * Number(c.up || 0) : n);
export const mostUps = (c) => (CARDS[c.id].rare <= 2 ? 2 : CARDS[c.id].rare <= 4 ? 1 : 0);
export const canBetter = (c) => !["junk", "curse"].includes(CARDS[c.id].kind) && Number(c.up || 0) < mostUps(c);

// What an ally card says. An upgraded ally is a bigger one.
export function allyStats(id, up) {
  const a = ALLIES[id];
  return up ? { ...a, hp: Math.round(a.hp * (1 + 0.5 * Number(up))), atk: a.atk + 2 * Number(up) } : a;
}

function allyText(id, up) {
  const a = allyStats(id, up);
  const more = [
    a.thorns && `Whoever hits it takes ${a.thorns} back.`,
    a.feeds && `${a.feeds} stronger every time you play a Fire card.`,
    a.burn && `Its hits add burn ${a.burn}.`,
    a.chill && `Its hits add chill ${a.chill}.`,
    a.guard && `Gives you ${a.guard} block each turn.`,
    a.drink && `Heals you ${a.drink} when it hits.`,
  ].filter(Boolean).join(" ");
  return `${a.hp} HP. Hits ${a.all ? "every enemy " : ""}for ${a.atk}${a.type ? ` ${TYPES[a.type].name}` : ""} each turn.${more ? ` ${more}` : ""}`;
}

// The full sentence version of a card.
export function textOf(c) {
  const d = CARDS[c.id];
  if (d.text) return d.text(c);
  const parts = d.ops.filter((o) => !o.quiet).map((o) => {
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
      case "place": case "set": case "charm": return o.text(n, c);
      case "seek": return o.text(c);
      case "fx": return o.text(c);
      default: return "";
    }
  });
  if (d.once && !["summon", "potion"].includes(d.kind)) parts.push("Once per fight.");
  return parts.filter(Boolean).join(" ");
}

// "Summon, Beast, Growth": the line under the picture.
export function typeLine(c) {
  const d = CARDS[c.id];
  const ally = d.ops.find((o) => o.do === "ally");
  return [KIND[d.kind].name, ally && ALLIES[ally.n].sort, d.type && TYPES[d.type].name].filter(Boolean);
}
// Whether it's thrown at one particular somebody.
export const aims = (c) => CARDS[c.id].ops.some((o) => ["hit", "burn", "chill", "shock"].includes(o.do) && !o.all && !o.random) || ["smoke", "stoke", "smoulder", "boo"].includes(c.id);


export const numOf = (n, c) => num(n, c);
export const friendOf = (id, up) => allyStats(id, up);

// What a phone card says when the whole text won't fit. The numbers are on the
// card already, and the whole text shows when you lift it.
const LITTLE = {
  firewater: "Hits do 3 more.",
  bruise: "Play it and it's gone.", kindling: "If lit, draw 1.", stoke: "Twice the burn.", brazier: "Burns all each turn.", forge: "Fire and Crush block.", bonfire: "Hits and burns all.",
  acorn: "Grows every play.", clap: "Once per card played.", vane: "Every 3rd card zaps.", snowball: "Copies itself.", freeze: "More per chill.", blizzard: "Hits all twice.",
  hedgehog: "Prickly, and it grows.", bear: "Grows every turn.", imp: "Its hits burn.", flame: "Grows with Fire.", snowman: "Its hits chill.", squire: "Block every turn.", smoke: "They skip a turn.", prism: "First hit is double.", cairn: "Guards throw a stone.", gnome: "Block every turn.",
  dazzle: "Hits and chills all.", beacon: "Hits one every turn.", creep: "More if they're ill.", nightfall: "Shocks all. Costs 3 HP.", urn: "One falls: draw 2.", bat: "Bites heal you.",
  bucket: "Trap: soaks them.", rug: "Trap: they trip.", cracker: "Trap: bang.", vines: "Trap: thorns.", jaws: "Trap: bites.", decoy: "Takes the next hit.", boots: "Front one hits harder.", tinhat: "Front one takes less.", collar: "Front one hits back.", wings: "Front one hits all.", helping: "Front one hits twice.",
  holy: "No Status cards.", longburn: "Burn goes up, not down.", whetstone: "Power now.", banner: "Friends hit harder.", encore: "Next card, twice.",
  keep: "Your block hits all.", everybody: "Five friends rush in.", oldstorm: "Hits grow as you play.", deadwinter: "Chill stays put.", rosequeen: "Thorns hit all.", perfectplan: "First trap resets.", oldsword: "Grows as it wins.",
  badcompany: "More per Status card.", royalecho: "All cards twice.", goldgoose: "Hits for your coins.", cheeseroll: "Full HP. Once a run.", coldfeet: "Held: less block.", heavyheart: "Held: lose 3 HP.", butter: "Drop a card.", doubt: "Lose 1 energy.", page: "Throw it back: 12.", toad: "Pay it: card's back.",
  heatwave: "Sun: Fire does double.", raindance: "Rain: bolts do double.", firstsnow: "Snow: Ice does double.",
  cinders: "Burns all.", smoulder: "Burn. Twice if lit.", bellows: "More burn each time.", flashover: "Hits for the burn.", brace: "More if you have some.", oldscore: "More per Guard played.", treat: "Front one hits harder.", cheer: "Friends hit harder.", opendoor: "Friends bring a card.", stampede: "Hits per friend.", offyoupop: "Friend turns to block.", rollcall: "Find a friend.",
  patter: "3rd card? Draw 1.", metronome: "Energy for the 4th card.", downpour: "Costs less as you play.", tripwire: "Trap, and a card.", innocent: "More per trap set.", mischief: "Traps hit harder.", boo: "All traps go off.", hug: "More per thorn.", comeon: "Pricks them all.", shatter: "Hits per chill.", rimecoat: "Chill gives block.", spite: "Your pain hurts them.", oldgrudge: "More per Status card.", eatwords: "Eats a Status card.", daggers: "Two free knives.", lastword: "More per Strike.",
  rummage: "Take 1 of the top 3.", justthething: "Take any card.", lostfound: "Take one back.", toolbag: "Any artifact you like.",
  torch: "Burns too.", overgrow: "Hits all, and block.", hedge: "Thorns every turn.", greatoak: "Heals you half.", static: "Shocks too.", bash: "Hits for your block.", armour: "Block every turn.", flurry: "Five random hits.",
  icicle: "Chills too.", snap: "Chills all.", window: "Block stays.", cloud: "Hits all every turn.", whistle: "Friends attack now.", plan: "Energy next turn.", gravel: "Three random hits.",
  rampart: "Energy next turn.", dawn: "Hits all, heals you.", pinch: "Costs 1 HP.", bargain: "Costs 4 HP.", breakfast: "Go again after this.",
  loud: "They hear you.", penny: "Costs you coins.", jinx: "Held: hits are softer.",
};
// A few names are too long for a card in the hand. \u00ad is where a word may break, if it has to.
const SHORT = { daggers: "Cutlery", dagger: "Knife", lastword: "Last Word", justthething: "The Thing", lostfound: "Lost & Found", toolbag: "Where Is It", oldgrudge: "Grudge", comeon: "Come On Then", offyoupop: "Off You Pop", eatwords: "Eat Words", innocent: "Inno\u00adcent", metronome: "Metro- nome", smoulder: "Smoul\u00adder", flashover: "Flash Over", bear: "Old Moss", gargoyle: "Gar\u00adgoyle", hedgehog: "Bramble Hog", flurry: "Every Knife", perfectplan: "Perfect Plan", cheeseroll: "Last Roll", cobble: "Cobble Stone", gravel: "Gravel", bucket: "Door Bucket", longburn: "Long Burn", rosequeen: "Rose Queen", moonstick: "Moon Stick", vane: "Wind Vane", clap: "Thunder Clap", beacon: "Light House", cracker: "Fire Cracker", holy: "Moon Water", everybody: "All Pile In", oldsword: "Old Sword", butter: "Butter Fingers", whetstone: "Whet Stone", urn: "Shut Lamp", breakfast: "Second Brekkie", downpour: "Down Pour", firewater: "Fire Water", heatwave: "Heat Wave", stampede: "Stam\u00adpede", overgrow: "Over\u00adgrow", sword: "Lent Sword", doubt: "Second Thought", hail: "Hail Stone", rummage: "Rum\u00admage", bat: "Dusk Wing", snowball: "Snow Ball", sunbeam: "Sun Beam", badcompany: "Bad Crowd", nightfall: "Night Fall", creep: "Creepy Dark", rampart: "Ram\u00adpart", gnome: "Cairn\u00adling" };
export const shortOf = (c) => (SHORT[c.id] || CARDS[c.id].name) + "+".repeat(Number(c.up || 0));
// Nothing at all, if the numbers on the card already say it.
const PLAIN = ["hit", "block", "draw", "energy", "heal", "burn", "chill", "shock", "thorns", "power", "ally"];
const traits = ["thorns", "burn", "chill", "all", "guard", "drink", "feeds", "grows"];
// Does it do something of its own, that a number and a sign can't say?
export function special(c) {
  const d = CARDS[c.id];
  if (["curse", "junk"].includes(d.kind)) return false;
  if (d.kind === "summon") return d.ops.some((o) => o.do === "ally" && traits.some((t) => ALLIES[o.n][t]));
  return d.ops.some((o) => !PLAIN.includes(o.do) || o.random || typeof o.n === "function" || typeof o.times === "function");
}
// The ones that turn a fight round, or that a whole deck gets built on. Not many, or a star means nothing.
const STARS = new Set(["heatwave", "raindance", "firstsnow", "whistle", "helping", "wings", "stoke", "freeze", "forge", "prism", "encore", "urn", "clap", "bash", "vane", "smoke", "greatoak", "flashover", "stampede", "downpour", "boo", "shatter", "spite", "lastword", "oldscore"]);
export const starred = (c) => CARDS[c.id].rare >= 4 || STARS.has(c.id);
export function littleOf(c) {
  const d = CARDS[c.id];
  if (special(c) || ["curse", "junk"].includes(d.kind)) return LITTLE[c.id] || textOf(c);
  return "";
}
/* Cards that help each other. What a card wants, and what others give. */
const gives = (id) => {
  const d = CARDS[id];
  const out = new Set([d.kind, d.type || "none"]);
  for (const o of d.ops) {
    out.add(o.do);
    if (o.do === "ally") for (const t of ["burn", "chill", "thorns", "guard"]) if (ALLIES[o.n][t]) out.add(t === "guard" ? "block" : t);
    if (o.do === "hit" && (o.times || o.random)) out.add("many");
  }
  const c = Array.isArray(d.cost) ? d.cost[0] : d.cost;
  if (c === 0 && !["curse", "junk"].includes(d.kind)) out.add("free");
  if (["pinch", "bargain", "nightfall", "heavyheart"].includes(id)) out.add("hurts");
  if (id === "smoulder") out.add("burn");
  if (id === "brace" || id === "innocent" || id === "offyoupop") out.add("block");
  if (id === "daggers") { out.add("free"); out.add("many"); out.add("strike"); }
  return out;
};
const FRIENDS = ["summon"];
const WANTS = {
  heatwave: ["fire"], raindance: ["lightning"], firstsnow: ["ice"],
  kindling: ["burn"], stoke: ["burn"], longburn: ["burn"], freeze: ["chill"], deadwinter: ["chill"], creep: ["burn", "chill", "shock"],
  bash: ["block"], keep: ["block"], window: ["block"], cairn: ["guard"], forge: ["fire", "crush"], rosequeen: ["thorns"], perfectplan: ["trap"], badcompany: ["curse", "junk"],
  flame: ["fire"], whistle: FRIENDS, banner: FRIENDS, everybody: FRIENDS, boots: FRIENDS, tinhat: FRIENDS, wings: FRIENDS, helping: FRIENDS, collar: FRIENDS,
  flashover: ["burn"], bellows: ["burn"], smoulder: ["burn"], brace: ["block"], oldscore: ["guard"], stampede: FRIENDS, cheer: FRIENDS, opendoor: FRIENDS, offyoupop: FRIENDS, treat: FRIENDS, rollcall: FRIENDS,
  patter: ["free"], metronome: ["free", "draw"], downpour: ["free"], innocent: ["trap"], mischief: ["trap"], boo: ["trap"], hug: ["thorns"], comeon: ["thorns"], shatter: ["chill"], rimecoat: ["chill"], spite: ["hurts"], oldgrudge: ["curse", "junk"], eatwords: ["curse", "junk"], lastword: ["strike"], toolbag: ["artifact"], hone: ["many", "free"],
  clap: ["free", "draw"], vane: ["free", "draw"], oldstorm: ["free", "draw", "many"], whetstone: ["many"], firewater: ["many"], whisper: ["many"], ink: ["many"], static: ["many"],
};
export function together(a, b) {
  if (a === b) return false;
  const yes = (x, y) => !!WANTS[x] && WANTS[x].some((w) => gives(y).has(w));
  return yes(a, b) || yes(b, a);
}

// Cards with a "when": is it now? t is whoever's marked.
const WHEN = {
  kindling: (f, t) => t && t.burn > 0, stoke: (f, t) => t && t.burn > 0, freeze: (f, t) => t && t.chill > 0,
  creep: (f, t) => t && (t.burn > 0 || t.chill > 0 || t.shock > 0), bash: (f) => f.me.block > 0, keep: (f) => f.me.block > 0,
  flashover: (f) => f.alive().some((o) => o.burn > 3), smoulder: (f, t) => t && t.burn > 0, brace: (f) => f.me.block > 0, oldscore: (f) => (f.guards || 0) > 1, stampede: (f) => f.allies.length > 1, cheer: (f) => f.allies.length > 1, offyoupop: (f) => f.allies.length > 0, treat: (f) => f.allies.length > 0,
  patter: (f) => f.me.played > 1, downpour: (f) => f.me.played > 1, innocent: (f) => f.traps.length > 0, boo: (f) => f.traps.length > 0, hug: (f) => f.me.thorns > 2, comeon: (f) => f.me.thorns > 2, shatter: (f, t) => t && t.chill > 1, oldgrudge: (f) => f.curses() > 0, eatwords: (f) => f.hand.some((o) => bad(o)), lastword: (f) => (f.me.strikes || 0) > 0,
  clap: (f) => f.me.played > 0, whistle: (f) => f.allies.length > 0, banner: (f) => f.allies.length > 0,
  boots: (f) => f.allies.length > 0, tinhat: (f) => f.allies.length > 0, wings: (f) => f.allies.length > 0, helping: (f) => f.allies.length > 0, collar: (f) => f.allies.length > 0,
  forge: (f) => f.hand.some((x) => ["fire", "crush"].includes(CARDS[x.id].type) && x.id !== "forge"), cairn: (f) => f.hand.some((x) => CARDS[x.id].kind === "guard"),
  rosequeen: (f) => f.me.thorns > 0, longburn: (f) => f.alive().some((o) => o.burn > 0), deadwinter: (f) => f.alive().some((o) => o.chill > 0),
  perfectplan: (f) => f.traps.length > 0, badcompany: (f) => f.curses() > 0, goldgoose: (f) => f.run.coins >= 24, encore: (f) => f.hand.length > 1 && f.me.energy > 1, royalecho: (f) => f.hand.length > 1 && f.me.energy > 1,
};
export const readyNow = (c, f, t) => !!(WHEN[c.id] && WHEN[c.id](f, t));

// The keywords a card leans on, for the small print.
export function wordsOf(c) {
  const d = CARDS[c.id];
  const text = textOf(c);
  const out = [];
  for (const w of ["burn", "chill", "shock", "thorns", "power"]) if (new RegExp(`\\b${w}\\b`).test(text)) out.push(w);
  return out;
}

/* ---------- the bags on the hooks ---------- */

// A run starts by taking one. Each plays its own way, and the road's cards lean its way too (see FAMILIES).
export const BAGS = {
  candle: { name: "The candle bag", fam: "ember", icon: "match", plan: "Set things alight, pile it on, then stand back.", catch: "Hardly any block.", hp: 80, coins: 0, keeps: ["matchbox"], deck: ["shove", "shove", "duck", "duck", "duck", "duck", "match", "match", "coals", "cinders"] },
  tin: { name: "The tin bag", fam: "iron", icon: "buckler", plan: "Big block, and a shield you can hit people with.", catch: "It clanks. Starts with Loud Shoes in the deck.", hp: 84, coins: 0, keeps: ["thimble"], deck: ["shove", "shove", "duck", "duck", "cobble", "cobble", "cobble", "buckler", "brace", "bash", "loud"] },
  wriggling: { name: "The wriggling bag", fam: "friends", icon: "ally:hedgehog", plan: "Friends stand in front and do the hitting.", catch: "You've no stamina at all.", hp: 56, coins: 0, keeps: ["treats"], deck: ["shove", "shove", "cobble", "cobble", "duck", "duck", "cat", "hedgehog", "treat", "treat"] },
  humming: { name: "The humming bag", fam: "storm", icon: "static", plan: "Lots of little cards, all at once.", catch: "Every hit is a small one.", hp: 56, coins: 0, keeps: ["candle"], deck: ["shove", "shove", "shove", "duck", "duck", "duck", "quick", "quick", "spark", "patter"] },
  trapper: { name: "The trapper's bag", fam: "snares", icon: "jaws", plan: "Set traps, look innocent, let them walk in.", catch: "Weak if they never swing.", hp: 64, coins: 0, keeps: ["mapkit"], deck: ["shove", "shove", "shove", "duck", "duck", "duck", "bucket", "tripwire", "tripwire", "innocent"] },
  briar: { name: "The bag of nettles", fam: "briar", icon: "whip", plan: "Grow thorns, and let them hit you.", catch: "They do have to hit you.", hp: 78, coins: 0, keeps: ["thistle"], deck: ["shove", "shove", "shove", "duck", "duck", "duck", "whip", "bramble", "nettles", "hug"] },
  frost: { name: "The cold bag", fam: "frost", icon: "icicle", plan: "Chill them slow and soft, then shatter them.", catch: "Takes a turn to get going.", hp: 82, coins: 0, keeps: ["tray"], deck: ["shove", "shove", "shove", "duck", "duck", "duck", "duck", "icicle", "icicle", "hail", "shatter"] },
  stolen: { name: "Somebody else's bag", fam: "shadow", icon: "bargain", plan: "Strong, dark, and a bit of a bad idea.", catch: "Starts with Heavy Heart in the deck.", hp: 104, coins: 0, keeps: ["veil"], deck: ["shove", "shove", "duck", "duck", "duck", "duck", "pinch", "pinch", "bat", "bargain", "oldgrudge", "heavyheart"] },
  edge: { name: "The kitchen drawer", fam: "edge", icon: "sword", plan: "Sharp things, sharpened, one after another.", catch: "Nothing to hide behind.", hp: 74, coins: 0, keeps: ["oddgloves"], deck: ["shove", "shove", "duck", "duck", "duck", "duck", "sword", "parry", "daggers", "hone", "lastword"] },
  none: { name: "No bag at all", fam: null, icon: "acorn", plan: "Five cards in your pockets, 40 coins, and 1 more energy every turn.", catch: "It only works while your deck stays small.", hp: 70, coins: 40, keeps: ["pocket"], deck: ["shove", "shove", "duck", "duck", "acorn"] },
};

/*
  Families: cards that make each other better. Your bag belongs to one, the
  road brings three more that are good against who's on it, and nothing else
  turns up that run. So the same road with another bag is another game. A card
  can belong to two. Cards in none (NOBODYS) turn up for everybody.
*/
export const FAMILIES = {
  ember: { name: "Embers", types: ["fire"], corner: "longburn", cards: ["match", "torch", "coals", "flare", "kindling", "stoke", "brazier", "bonfire", "imp", "flame", "firewater", "cracker", "cinders", "smoulder", "bellows", "flashover", "nightlight", "sunbeam", "dawn", "heatwave"] },
  iron: { name: "Iron", types: ["crush"], corner: "keep", cards: ["buckler", "bash", "plate", "armour", "forge", "cairn", "rampart", "cobble", "brace", "oldscore", "heavy", "rockfall", "boulder", "gravel", "gnome", "gargoyle"] },
  friends: { name: "Company", types: ["pierce", "growth", "crush"], corner: "everybody", cards: ["cat", "hedgehog", "gnome", "imp", "flame", "snowman", "cloud", "squire", "bear", "firefly", "bat", "gargoyle", "whistle", "banner", "boots", "tinhat", "wings", "helping", "collar", "treat", "cheer", "opendoor", "stampede", "offyoupop", "rollcall"] },
  storm: { name: "Storm", types: ["lightning"], corner: "oldstorm", cards: ["spark", "static", "forked", "quick", "clap", "vane", "jar", "glint", "dazzle", "beacon", "patter", "metronome", "downpour", "firefly", "cloud", "raindance"] },
  snares: { name: "Snares", types: ["ice", "pierce", "fire", "growth"], corner: "perfectplan", cards: ["bucket", "rug", "cracker", "jaws", "decoy", "vines", "tripwire", "innocent", "mischief", "boo"] },
  briar: { name: "Briar", types: ["growth"], corner: "rosequeen", cards: ["whip", "bramble", "herbs", "overgrow", "acorn", "hedge", "greatoak", "nettles", "hug", "comeon", "vines", "hedgehog", "bear", "collar"] },
  frost: { name: "Frost", types: ["ice"], corner: "deadwinter", cards: ["icicle", "snap", "rink", "snowball", "freeze", "window", "blizzard", "hail", "shatter", "rimecoat", "snowman", "bucket", "firstsnow"] },
  shadow: { name: "Bad ideas", types: ["dark"], corner: "badcompany", cards: ["pinch", "whisper", "creep", "bargain", "nightfall", "urn", "bat", "spite", "oldgrudge", "eatwords", "ink"] },
  edge: { name: "Sharp things", types: ["pierce"], corner: "oldsword", cards: ["sword", "parry", "whetstone", "flurry", "jaws", "squire", "daggers", "hone", "lastword", "heavy"] },
};
export const famsOf = (id) => Object.keys(FAMILIES).filter((f) => FAMILIES[f].cards.includes(id) || FAMILIES[f].corner === id);
const FAMS = new Map(Object.keys(CARDS).map((id) => [id, famsOf(id)]));

// Then the gardener lets you have one thing out of the shed.
export const SHED = [
  { id: "heirloom", label: "The locked box", note: "a strong keepsake. Lose 14 max HP", go: (a) => { a.max(-14); a.keep(2); return "\"Heavy, isn't it? That'll be your back gone.\""; } },
  { id: "whetted", label: "The grindstone", note: "upgrade 3 cards. Butterfingers joins your deck", go: (a) => { a.better(3); a.card("butter"); return "\"Mind your fingers. Oh. Too late.\""; } },
  { id: "tin", label: "The biscuit tin", note: "90 coins. Bad Penny joins your deck", go: (a) => { a.coins(90); a.card("penny"); return "\"There's one in there I've been trying to spend since the old king.\""; } },
  { id: "wellies", label: "A decent pair of wellies", note: "12 more max HP. Nothing else", go: (a) => { a.max(12); return "\"Sensible. Nobody ever takes the wellies.\""; } },
  { id: "thin", label: "The compost heap", note: "lose 2 cards for good", go: (a) => { a.purge(); a.purge(); return "\"In they go. Be lovely by spring.\""; } },
  { id: "seed", label: "An unlabelled packet", note: "choose 1 of 4 rare cards. Second Thoughts joins your deck", go: (a) => { a.card("doubt"); a.offer(4, null, 1); return "\"No idea what comes up out of that one.\""; } },
  { id: "hutch", label: "Whatever's in the hutch", note: "Grandfather Moss joins your deck. Lose 10 HP to him", go: (a) => { a.hp(-10); a.card("bear"); return "\"I thought it was a rabbit when I bought it.\""; } },
];

/* ---------- keepsakes ---------- */

// tier 1: a nudge. tier 2: changes how you play. Bosses leave tier 2.
export const KEEPS = {
  mug: { name: "Warm Mug", tier: 1, icon: "mug", text: "Heal 5 HP after every fight." },
  thimble: { name: "Thimble", tier: 1, icon: "thimble", text: "Start every fight with 7 block." },
  bell: { name: "Sphinx Bell", tier: 1, icon: "copper", text: "Start every fight with a Stray Sphinx." },
  coin: { name: "Lucky Coin", tier: 1, icon: "coin", text: "Half as many coins again from everything." },
  lens: { name: "Magnifying Glass", tier: 1, icon: "lens", text: "The first super effective hit each turn draws a card." },
  slippers: { name: "Felt Slippers", tier: 1, icon: "slippers", slot: "feet", text: "Everybody sees one tile less far." },
  shell: { name: "Snail Shell", tier: 1, icon: "shell", text: "20 more max HP." },
  matchbox: { name: "Matchbox", tier: 1, icon: "matchbox", text: "Any burn you give is 2 bigger." },
  tray: { name: "Ice Cube", tier: 1, icon: "cube", text: "Any chill you give is 1 bigger." },
  rod: { name: "Copper Wire", tier: 1, icon: "thread", text: "Any shock you give is 2 bigger." },
  thistle: { name: "Thistle", tier: 1, icon: "thistle", text: "Start every fight with 3 thorns." },
  candle: { name: "Candle Stub", tier: 1, icon: "candle", text: "1 more energy on the first turn." },
  spoon: { name: "Good Spoon", tier: 1, icon: "spoon", text: "Resting at a fire heals twice as much." },
  treats: { name: "Bag of Treats", tier: 1, icon: "treats", text: "Your summons have 2 more HP." },
  wing: { name: "Moth Wing", tier: 1, icon: "wing", text: "Draw 2 more cards on the first turn." },

  cork: { name: "Good Cork", tier: 1, icon: "cork", text: "The first potion you use each fight isn't used up." },
  mapkit: { name: "Trapper's Map", tier: 1, icon: "trapmap", text: "Start every fight with a Snare already set." },
  halo: { name: "Paper Halo", tier: 1, icon: "halo", text: "The first Status card you draw each fight does nothing, and you draw another." },
  nose: { name: "Good Nose", tier: 1, icon: "nose", text: "You can see who's hiding in the grass and behind the curtains." },

  hourglass: { name: "Cracked Hourglass", tier: 2, icon: "hourglass", text: "The first card you play each turn happens twice. Draw 1 fewer card." },
  bells: { name: "Jester's Bells", tier: 2, icon: "jester", text: "Every fifth card you play costs nothing." },
  glass: { name: "Stained Glass", tier: 2, icon: "stained", text: "Super effective hits do half as much again. Resisted hits do nothing." },
  crown: { name: "Paper Crown", tier: 2, icon: "crown", slot: "head", text: "Your summons attack twice. Your own hits do 2 less." },
  cloak: { name: "Heavy Cloak", tier: 2, icon: "hood", slot: "back", text: "You keep all your block between turns. Draw 1 fewer card." },
  pocket: { name: "Hole in the Pocket", tier: 2, icon: "pocket", text: "While your deck is 12 cards or fewer, have 1 more energy every turn." },
  heart: { name: "Glass Heart", tier: 2, icon: "glassheart", text: "All your damage goes up by half. You have a third less max HP." },
  key: { name: "Skeleton Key", tier: 2, icon: "skeleton", text: "Nothing shrugs off your hits any more." },
  lantern: { name: "Reading Lamp", tier: 2, icon: "pilot", text: "Artifacts cost 1 less, and you draw a card when you play one." },
  rosethorn: { name: "Angry Rose", tier: 2, icon: "rose", text: "Whenever you lose HP to a hit, every enemy takes 6." },
  wick: { name: "Spare Wick", tier: 2, icon: "candles", text: "The first time you'd fall, get back up with half your HP. Then it's used up." },
  drum: { name: "Tin Drum", tier: 2, icon: "drum", text: "If you play 5 cards in a turn, every enemy takes 9." },
  ledger: { name: "Ledger", tier: 2, icon: "ledger", text: "Start every fight with 1 power for every 60 coins you're carrying." },
  settings: { name: "Table Settings", tier: 2, icon: "settings", text: "Play three different kinds of card in a turn and gain 2 energy. Once a turn." },
  hat: { name: "Magician's Hat", tier: 2, icon: "hat", slot: "head", text: "Every third Spell you cast happens twice." },
  toolbox: { name: "Trapper's Gloves", tier: 2, icon: "toolbox", slot: "hands", text: "Traps go off twice. Charms cost nothing." },
  veil: { name: "Black Veil", tier: 2, icon: "jinx", slot: "head", text: "Status cards cost nothing to play, and draw a card." },
  bramblecape: { name: "Bramble Cape", tier: 2, icon: "bramble", slot: "back", text: "Your thorns count double while you've no block." },
  mothcape: { name: "Moth Cape", tier: 2, icon: "wing", slot: "back", text: "Draw 2 more cards on the first turn. Everybody sees you from one tile further." },
  oddgloves: { name: "Odd Gloves", tier: 2, icon: "shove", slot: "hands", text: "Your first Strike each turn costs nothing." },
  mirror: { name: "Hand Mirror", tier: 2, icon: "handmirror", text: "Card rewards show 2 more cards." },
};

/* ---------- offers ---------- */

const POOL = Object.keys(CARDS).filter((id) => CARDS[id].rare > 0 && CARDS[id].rare < 4);
const NOBODYS = new Set(POOL.filter((id) => !FAMS.get(id).length));
export const CORNERS = Object.keys(CARDS).filter((id) => CARDS[id].rare === 4);
export const LEGENDS = Object.keys(CARDS).filter((id) => CARDS[id].rare === 5);
// How likely anything good is, by how far along the road you are.
export const ODDS = {
  rare: [0, 0, 0.02, 0.06, 0.12, 0.18],
  some: [0.12, 0.14, 0.26, 0.36, 0.42, 0.46],
  up: [0, 0, 0.05, 0.12, 0.22, 0.3],
  legend: [0, 0, 0, 0.008, 0.01, 0.012],
};

// Whether a card can do that sort of hurt, for somebody who's weak to it.
export const answers = (id, type) => { const d = CARDS[id]; return d.type === type && d.ops.some((o) => ["hit", "ally", "set", "place", "burn"].includes(o.do)); };

// Some cards to choose between. own: your bag's family. fams: the road's.
// need: sorts of hurt that would help with who's coming, and you haven't got;
// the first card is always one of those. bonus: luck, on top of the road's.
export function offerCards(rng, n, step = 0, { bonus = 0, own = null, fams = null, need = [], known = null, has = () => true, least = 1 } = {}) {
  const out = [];
  let guard = 0;
  const at = Math.max(0, Math.min(5, Math.round(step)));
  const mine = (id) => !!own && FAMS.get(id).includes(own);
  const road = (id) => !fams || FAMS.get(id).some((f) => fams.includes(f));
  const open = POOL.filter((id) => (mine(id) || (has(id) && (NOBODYS.has(id) || road(id)))) && CARDS[id].rare >= least);
  if (need.length) {
    const t = rng.pick(need);
    const list = open.filter((id) => answers(id, t) && CARDS[id].rare <= (at < 2 ? 1 : 2));
    if (list.length) out.push({ id: rng.pick(list), up: 0 });
  }
  while (out.length < n && (guard += 1) < 200) {
    if (rng() < ODDS.legend[at]) { const id = rng.pick(LEGENDS); if (has(id) && !out.some((c) => c.id === id)) { out.push({ id, up: 0 }); continue; } }
    const roll = rng();
    const rare = Math.max(least, roll < ODDS.rare[at] + bonus * 0.35 ? 3 : roll < ODDS.rare[at] + ODDS.some[at] + bonus * 1.2 ? 2 : 1);
    const q = rng();
    const whose = q < 0.45 && own ? mine : q < 0.88 ? (id) => !NOBODYS.has(id) && !mine(id) : (id) => NOBODYS.has(id);
    const left = open.filter((id) => !out.some((c) => c.id === id));
    let list = left.filter((id) => CARDS[id].rare === rare && whose(id));
    if (!list.length) list = left.filter((id) => CARDS[id].rare === rare);
    if (!list.length) list = left;
    if (!list.length) break;
    out.push({ id: rng.pick(list), up: rng() < ODDS.up[at] ? 1 : 0 });
  }
  if (known) oneNew(rng, out, open, known);
  return rng.shuffle(out);
}

// Early on, one offer brings one new word at most: burn today, chill another time.
function oneNew(rng, out, open, known) {
  const has = new Set(known);
  let met = null;
  out.forEach((c, i) => {
    const fresh = wordsOf(c).filter((w) => !has.has(w));
    if (!fresh.length) return;
    if (!met) { [met] = fresh; return; }
    if (fresh.every((w) => w === met)) return;
    const list = open.filter((id) => CARDS[id].rare === CARDS[c.id].rare && !out.some((o) => o.id === id) && wordsOf({ id, up: c.up }).every((w) => w === met || has.has(w)));
    if (list.length) out[i] = { id: rng.pick(list), up: c.up };
  });
}

export function offerKeeps(rng, n, have, tier, has = () => true) {
  const list = rng.shuffle(Object.keys(KEEPS).filter((id) => has(id) && !have.includes(id) && (!tier || KEEPS[id].tier === tier)));
  return list.slice(0, n);
}
