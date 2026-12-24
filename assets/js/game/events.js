/*
  The Long Road to Dawnspire: everybody you meet, and what they've got for
  you. Nobody on the road's only there to talk.

  An event is somebody (or something lying about), a line to call out as
  you go past, a line or two when you stop, and two or three things you
  could do about it. What a choice does is in effects.js, by name. The
  numbers are written under each choice by themselves, unless it's one
  marked hide, which you find out by trying.

  Choices are made from the seed, so a friend on the same road is offered
  the same things. r is that stream, run is yours.
*/

import { likely } from "./effects.js?v=k3";

const no = (say = "No, thank you") => ({ say, does: [] });
const TYPES = ["crush", "pierce", "fire", "ice", "lightning", "dark", "growth"];
const CHARM = { crush: "The heavy one", pierce: "The sharp one", fire: "The warm one", ice: "The cold one", lightning: "The fizzy one", dark: "The one you can't quite see", growth: "The one with leaves on" };

export const EVENTS = {
  /* ---------- once in a while ---------- */
  // Somebody holy. About one road in three has her on it, and she doesn't sell anything.
  lampsister: {
    hail: "Oh, you poor thing. Come here.",
    words: ["You're carrying a lot that isn't yours.", "Hold still. This tickles."],
    choices: () => [{ say: "Hold still", does: [{ bless: true }], after: "It does tickle. Then it's all gone, and you've never felt so well." }, { say: "Could I have a card instead?", does: [{ card: "any", rare: 2 }], after: "\"Nobody ever asks for that,\" she says, and looks pleased." }],
  },
  /* ---------- the caravans ---------- */
  "hat-seller": {
    hail: "Hats! One of them's cursed!",
    words: ["Three hats, ten coins each. One's cursed.", "Yes. No. I forget which."],
    choices: (r) => { const in_ = r.shuffle([[{ card: "any", rare: 2 }], [{ max: 5 }], [{ curse: 1 }, { keep: 1 }]]); return ["The tall one", "The one with a feather", "The nice one"].map((say, i) => ({ say: `${say} (10 coins)`, hide: true, does: [{ coins: -10 }, ...in_[i]], after: "It fits. They always fit. That's how they get you." })); },
  },
  sweeper: {
    hail: "Nearly done!",
    words: ["There's a whole street under this sand.", "Forty years I've been at it. Mind that corner."],
    choices: () => [
      { say: "Help dig", does: [{ hp: -8 }, { card: "any", rare: 2 }], after: "You find a doorstep. He's very moved." },
      { say: "Let him sweep your bag", does: [{ hp: -5 }, { cut: 1 }], after: "He's thorough. He got your elbow as well." },
      { say: "Lean on a broom with him", does: [{ hp: 8 }], after: "Neither of you says anything. It's lovely." },
    ],
  },
  harbourmaster: {
    hail: "You! Have you got a permit?",
    words: ["There's things on my road without a permit.", "Or you could fill in a form. It's a good form."],
    choices: (r, run) => { const foe = likely(run, r); return [
      { say: "I'll have a word with them", does: [{ bounty: foe, n: 2, pays: [{ coins: 60 }] }], after: "You're a deputy now. There isn't a badge." },
      { say: "Fill in the form", does: [{ coins: -20 }, { better: 1 }], after: "Stamped. Twice. The second one was for fun." },
      { say: "Say you're a boat", hide: true, does: [{ wheel: [[3, { coins: 35 }], [2, { curse: "doubt" }], [1, { better: "random" }]] }] },
    ]; },
  },
  fisher: {
    hail: "Shh. He's nearly fallen for it.",
    words: ["Have a go. When it dips, pull.", "I had one this big once. It had me, really."],
    choices: () => [
      { say: "Have a go", does: [{ coins: -5 }, { wheel: [[3, { coins: 25 }], [2, { hp: 12 }], [2, { card: "ice" }], [2, { curse: "coldfeet" }]] }] },
      { say: "Just sit", does: [{ hp: 8 }], after: "Nothing bites. It's perfect." },
    ],
  },
  "net-mender": {
    hail: "You've got a hole in that. Hold still.",
    words: ["I can mend it or I can cut it out.", "Either way, don't breathe in."],
    choices: () => [
      { say: "Mend it", does: [{ coins: -25 }, { better: 1 }], after: "Better than new. It used to be a net." },
      { say: "Cut it out", does: [{ hp: -6 }, { cut: 1 }], after: "Neat edges. Shame about the sleeve." },
      { say: "Take a bit of net", does: [{ give: "trap" }], after: "It's already caught something. It's you." },
    ],
  },
  carpenter: {
    hail: "Mind the plank. Mind the OTHER end.",
    words: ["I'm building something. I'll know what when it's done.", "Hold an end?"],
    choices: () => [
      { say: "Hold one end", does: [{ hp: -5 }, { better: 1 }], after: "Best end-holder I've had." },
      { say: "Hold both ends", does: [{ hp: -14 }, { better: 1 }, { better: 1 }], after: "How did you do that? Don't tell me." },
      { say: "Pass the nails", does: [{ steer: "pierce", n: 3 }], after: "You've an eye for a point." },
    ],
  },
  maid: {
    hail: "Don't step there. Or there.",
    words: ["Two hundred windows up at the castle, and I'm on my holidays.", "The dust's all on one side. Like something leans on the tower."],
    choices: () => [
      { say: "Let her dust your bag", does: [{ coins: -25 }, { cut: 1 }], after: "She holds it up by one corner. \"Were you keeping this?\"" },
      { say: "Carry her trunk", does: [{ hp: -7 }, { coins: 35 }], after: "It's full of windows." },
      { say: "Ask about his lordship", does: [{ steer: "fire", n: 3 }], after: "\"He's off his food. Says he's eaten something hot.\"" },
    ],
  },
  gardener: {
    hail: "Don't talk to the roses!",
    words: ["They get ideas. They got one last year.", "It got a captain."],
    choices: () => [
      { say: "Talk to the roses", hide: true, does: [{ wheel: [[3, { card: "growth" }], [2, { hp: "-15%" }], [2, { max: 4 }]] }] },
      { say: "Take a cutting", does: [{ hp: -4 }, { give: "growth" }], after: "It holds your finger. It's either sweet or it isn't." },
      { say: "Help with the weeding", does: [{ hp: -6 }, { cut: 1 }], after: "One of those was yours. It's compost now." },
    ],
  },
  "old-lord": {
    hail: "Is this the queue? It feels like a queue.",
    words: ["My grandfather said the light was for a guest.", "We never asked who. Now then, heads or tails?"],
    choices: () => [
      { say: "Heads", does: [{ coins: -20 }, { wheel: [[1, { coins: 50 }], [1, { next: { power: 1 }, n: 1 }]] }] },
      { say: "Swap him something precious", does: [{ lose: "keep" }, { keep: 2 }], after: "\"It was my grandfather's.\" It's got a price on it." },
      { say: "Hear about his grandfather", does: [{ next: { block: 8 }, n: 2 }], after: "You feel you could sit through anything now." },
    ],
  },

  /* ---------- passing through ---------- */
  witch: {
    hail: "I'm on holiday. If anybody asks, I'm a different witch.",
    words: ["I shouldn't. I'm not working.", "Red, green, or shall we just swap secrets?"],
    choices: (r) => { const [a, b] = r.shuffle([[{ hp: "-15%" }, { card: "any", rare: 3 }], [{ max: 6 }, { next: { chill: 2 }, n: 1 }]]); return [
      { say: "Drink the red one", hide: true, does: a, after: "It tastes of pennies and Tuesday." },
      { say: "Drink the green one", hide: true, does: b, after: "Ribbit. No, you're fine. Probably." },
      { say: "Swap secrets", does: [{ curse: 1 }, { keep: 1 }], after: "Hers was much worse than yours." },
    ]; },
  },
  peddler: {
    hail: "You're going TO it? By choice?",
    words: ["I sell to both sides.", "The other side has worse manners and better change."],
    choices: () => [
      { say: "Something small", does: [{ coins: -30 }, { give: "artifact" }], after: "It ticks. \"That's how you know it's not alive.\"" },
      { say: "Something wrapped", hide: true, does: [{ coins: -20 }, { wheel: [[3, { card: "any", rare: 2 }], [2, { hp: 20 }], [1, { curse: 1 }], [1, { coins: 60 }]] }] },
      { say: "Swap one of yours", does: [{ swap: 1 }], after: "He looks at yours for a long time. \"Hm,\" he says." },
    ],
  },
  "old-knight": {
    hail: "In my day the monsters queued.",
    words: ["I had a horse. He outranked me.", "Show me how you hold that."],
    choices: (r, run) => { const foe = likely(run, r); return [
      { say: "Let him show you", does: [{ steer: "strike", n: 3 }], after: "\"No. No. Yes. No.\"" },
      { say: "Have a practice", does: [{ hp: -9 }, { better: "random" }, { better: "random" }], after: "He's quicker than he looks. He looks quite quick." },
      { say: "Settle an old score for him", does: [{ bounty: foe, n: 2, pays: [{ card: "any", rare: 2 }] }], after: "\"Tell them I sent you. They won't remember. Tell them anyway.\"" },
    ]; },
  },
  beekeeper: {
    hail: "They're very calm today. Don't say \"wasp\".",
    words: ["Four hundred bees. Three I don't trust.", "They all point at the tower. They still do."],
    choices: () => [
      { say: "Put your hand in", does: [{ hp: -8 }, { coins: 40 }], after: "There were coins in there. There were also bees." },
      { say: "Buy some honey", does: [{ coins: -12 }, { hp: 20 }], after: "It's still warm. It's humming very slightly." },
      { say: "Take a bee", does: [{ give: "summon" }], after: "She's called Susan. You're in charge of her now." },
    ],
  },
  osk: {
    hail: "Tell people you saw me here. Tell my mother.",
    words: ["I came to help. I've been helping from here.", "My sister used to say that hill was looking back."],
    choices: () => [
      { say: "Swap bags for a minute", does: [{ copy: 1 }, { curse: "heavyheart" }], after: "He's put a rock in it. \"For ballast.\"" },
      { say: "Borrow his allowance", does: [{ coins: 45 }, { next: { shock: 2 }, n: 1 }], after: "He's told somebody about it already." },
      { say: "Ask him to be brave", does: [{ next: { draw: 1 }, n: 3 }], after: "He stands behind you, bravely." },
    ],
  },
  owl: {
    hail: "Hoo. Sorry. Who. Who's it for?",
    words: ["I can take one thing home for you.", "Just the one. I've got a system."],
    choices: (r, run) => { const foe = likely(run, r); return [
      { say: "Send a card home", does: [{ cut: 1 }], after: "It'll be on your doormat when you get back." },
      { say: "Write to your gran", does: [{ hp: 15 }], after: "She's written back already. It's mostly about scarves." },
      { say: "Take a delivery for him", does: [{ bounty: foe, n: 1, pays: [{ coins: 30 }] }], after: "It says SIGN HERE. It's got teeth marks in it." },
    ]; },
  },
  cook: {
    hail: "You're not on the list. Sit down.",
    words: ["Nobody on the list ever comes.", "He ordered for two hundred. There's soup."],
    choices: () => [
      { say: "Have the soup", does: [{ hp: "35%" }], after: "Eat that. I don't want to know." },
      { say: "Do the washing up", does: [{ hp: -6 }, { better: 1 }], after: "Two hundred spoons. You can see your face in every one." },
      { say: "Pocket the spoons", does: [{ coins: 50 }, { curse: "jinx" }], after: "They clink when you walk. They clink when you don't." },
    ],
  },

  /* ---------- odd things, lying about ---------- */
  statue: {
    odd: true, pic: "statue", word: "look",
    words: ["A stone figure, hands in its lap.", "It's waiting to be asked."],
    choices: () => [
      { say: "Leave a few coins", does: [{ coins: -15 }, { next: { block: 8 }, n: 3 }], after: "It isn't smiling. It wasn't not smiling before, though." },
      { say: "Leave something you'll miss", does: [{ lose: "keep" }, { max: 12 }], after: "It holds it very carefully." },
      { say: "Take the coins it's got", does: [{ coins: 35 }, { curse: 1 }], after: "Its hands are still out. They feel further out." },
    ],
  },
  parcel: {
    odd: true, pic: "parcel", word: "look",
    words: ["A parcel in the road. DO NOT SHAKE.", "It's shaking."],
    choices: (r) => [
      { say: "Open it", hide: true, does: r.pick([[{ card: "any", rare: 3 }, { hp: -6 }], [{ coins: 45 }], [{ give: "summon" }], [{ curse: 1 }, { card: "any", rare: 3 }]]), after: "There was a smaller parcel in it. You leave that one." },
      { say: "Shake it back", does: [{ next: { energy: 1 }, n: 1 }], after: "It stops. You feel you've won something." },
      no("Leave it for whoever it's for"),
    ],
  },
  mushroom: {
    odd: true, pic: "mushroom", word: "look", in: ["forest", "field"],
    words: ["A ring of tiny mushrooms, with a gap in it exactly your size."],
    choices: () => [
      { say: "Step in", does: [{ swap: 1 }], after: "It's Thursday. It was Tuesday. Your bag's lighter on one side." },
      { say: "Eat one", hide: true, does: [{ wheel: [[2, { max: 5 }], [2, { hp: "-12%" }], [1, { card: "growth", rare: 2 }]] }] },
      { say: "Say good morning and go round", does: [{ hp: 6 }], after: "Somebody very small says it back." },
    ],
  },
  mirror: {
    odd: true, pic: "mirror", word: "look",
    words: ["Somebody's left a mirror out.", "Your reflection waves first."],
    choices: () => [
      { say: "Wave back", does: [{ copy: 1 }, { curse: "doubt" }], after: "It copies you. Then it stops copying you." },
      { say: "Swap places for a bit", does: [{ hp: -4 }, { swap: 1 }], after: "You're nearly sure you're the right one." },
      { say: "Turn it to face the wall", does: [{ next: { thorns: 3 }, n: 2 }], after: "Something in there says something rude." },
    ],
  },
  wheel: {
    odd: true, pic: "wheel", word: "look",
    words: ["A cart wheel on a post, with pictures painted on it.", "SPIN ME, it says. Underneath: OR DON'T."],
    choices: () => [
      { say: "Spin it", does: [{ coins: -15 }, { wheel: [[3, { coins: 40 }], [2, { card: "any", rare: 2 }], [2, { hp: 15 }], [2, { curse: 1 }], [1, { better: "random" }]] }] },
      { say: "Spin it very hard", does: [{ hp: -10 }, { wheel: [[2, { card: "any", rare: 3 }], [2, { max: 6 }], [1, { curse: 2 }]] }] },
      no("Don't"),
    ],
  },
  egg: {
    odd: true, pic: "nest", word: "look", in: ["seaside", "desert", "forest"],
    words: ["One egg, on its own. It's warm.", "It's humming a tune you know."],
    choices: () => [
      { say: "Keep it warm", does: [{ hp: -6 }, { give: "summon" }], after: "It hatches in your pocket. It thinks you're its mum." },
      { say: "Have it for breakfast", does: [{ hp: 16 }], after: "It was delicious. You don't hum that tune any more." },
      { say: "Hum along", does: [{ steer: "summon", n: 3 }], after: "Something a long way off joins in." },
    ],
  },
  bucket: {
    odd: true, pic: "bucket", word: "look",
    words: ["A bucket of water with the moon in it.", "You look up. The moon isn't there."],
    choices: () => [
      { say: "Drink some", does: [{ steer: "ice", n: 3 }, { hp: 6 }], after: "It tastes of night. Your teeth are very clean." },
      { say: "Wash a card in it", does: [{ hp: -6 }, { cut: 1 }], after: "It comes out completely clean. There's nothing on it." },
      { say: "Pour it back up", does: [{ next: { draw: 1 }, n: 2 }], after: "You're not sure how you did that. Neither's the moon." },
    ],
  },
  headstone: {
    odd: true, pic: "headstone", word: "read it", in: ["forest", "field"],
    words: ["HERE LIES BOB. Underneath: BACK SOON.", "There's a bell on a string."],
    choices: () => [
      { say: "Ring for Bob", does: [{ fight: ["skeleton"], pays: [{ card: "any", rare: 2 }] }], after: "Bob's very sorry. He'd overslept." },
      { say: "Leave a flower", does: [{ coins: -5 }, { lift: 1 }], after: "Something lets go of your sleeve." },
      { say: "Leave a note", does: [{ hp: 6 }], after: "CALLED, YOU WERE OUT." },
    ],
  },
  // At home, in the hall. Everybody's asleep upstairs, so nobody can say no.
  cupboard: {
    odd: true, home: true, pic: "urn", word: "look in",
    words: ["The palace lost property. It's a very big pot.", "HELP YOURSELF, it says. ONE THING."],
    choices: (r) => r.shuffle([
      { say: "Somebody's purse", does: [{ coins: 25 }], after: "It's got a button in it as well. You leave the button." },
      { say: "Somebody's lunch", does: [{ max: 4 }], after: "It's a very old lunch. It's made you stronger, or it's made you ill." },
      { say: "Somebody's notebook", does: [{ better: 1 }], after: "It's all about elbows." },
      { say: "Somebody's glove", does: [{ steer: r.pick(TYPES), n: 3 }], after: "Just the one. It points at things." },
      { say: "Somebody's umbrella", does: [{ next: { block: 10 }, n: 2 }], after: "It's got one good go left in it. Perhaps two." },
    ]).slice(0, 3),
  },
  coldfire: {
    odd: true, pic: "brazier", word: "look",
    words: ["A fire that's giving off cold.", "Somebody's put a chair next to it. They've kept their distance."],
    choices: () => [
      { say: "Put your hand in", does: [{ hp: -8 }, { card: "ice" }], after: "Your sleeve's gone crisp." },
      { say: "Warm it up a bit", does: [{ hp: -8 }, { card: "fire" }], after: "It doesn't know what it is now." },
      { say: "Sit in the chair", does: [{ steer: "ice", n: 2 }, { steerkeep: "ice" }], after: "You get used to it. That's the worrying part." },
    ],
  },
};

// Which charm's on which hook today. One of these goes for each kind of build.
export const CHARMS = {
  hail: "Lucky charms! Mostly lucky.",
  words: ["Wear one of these and things come to you.", "I can't say what. I can say which hook."],
  choices: (r) => r.shuffle(TYPES.slice()).slice(0, 3).map((t) => ({ say: CHARM[t], does: [{ coins: -15 }, { steer: t, n: 3 }, { steerkeep: t }], after: "It's warm. \"They do that when they like you.\"" })),
};
export const BAKES = {
  hail: "Hot rolls! Warm rolls! Rolls!",
  words: ["That one's today's. That one's yesterday's.", "That one was here when I bought the wagon."],
  choices: () => [
    { say: "Today's", does: [{ coins: -20 }, { hp: "30%" }], after: "You have to sit down for a minute." },
    { say: "Yesterday's", does: [{ coins: -8 }, { hp: "12%" }], after: "It's fine if you don't look at it." },
    { say: "The other one", hide: true, does: [{ wheel: [[2, { max: 5 }], [2, { hp: -6 }], [1, { next: { thorns: 4 }, n: 2 }]] }] },
  ],
};

// Who runs what in each caravan, who's by the fire, and what they shout.
export const CAMPS = {
  desert: { tone: "red", shop: ["sand-merchant", "Sand! Fresh sand! And other things!"], two: ["hat-seller", "sweeper"], fire: ["sweeper", "hat-seller"] },
  seaside: { tone: "blue", shop: ["bait-seller", "Everything on this wagon's alive. Except the potions."], two: ["net-mender"], fire: ["fisher", "harbourmaster", "net-mender"] },
  forest: { tone: "green", shop: ["moth-seller", "We're open. We're only ever open at night."], two: ["carpenter"], fire: ["maid", "carpenter"] },
  field: { tone: "gold", shop: ["innkeeper", "Last orders! It's always last orders."], two: ["gardener"], fire: ["old-lord", "gardener"] },
};
export const PASSING = ["witch", "peddler", "old-knight", "beekeeper", "osk"];
export const ODDITIES = Object.keys(EVENTS).filter((id) => EVENTS[id].odd && !EVENTS[id].home);

// The bonfire. Nobody's been allowed one for nine days.
CAMPS.halls = { tone: "plum", shop: ["peddler", "Keep your voice down. Everything's half price if you whisper."], two: ["cook", "maid"], fire: ["old-knight", "osk", "maid"] };
CAMPS.cellars = CAMPS.halls;
export const FIRE = {
  cold: { words: { halls: ["NO FIRES. It's signed this time. L. Umber, in very small writing.", "Light it, and they'll turn up for you later."], cellars: ["NO FIRES. It's signed this time. L. Umber, in very small writing.", "Light it, and they'll turn up for you later."], desert: ["A notice on the cold ashes: NO FIRES. BY ORDER.", "Light it, and they'll turn up for you later."], seaside: ["The wood's stacked, and wet, and there's a notice on it: NO FIRES.", "Light it, and they'll turn up for you later."], forest: ["NO FIRES, says the notice. BY ORDER. It's nailed to the only dry log.", "Light it, and they'll turn up for you later."], field: ["Cold ashes, and a notice: NO FIRES. BY ORDER.", "Light it, and they'll turn up for you later."] },
    light: "Buy dry wood and light it", leave: "Leave it cold" },
  lit: { words: ["Everybody budges up.", "There's a space exactly your size."],
    choices: () => [
      { say: "Get warm", does: [{ hp: "30%" }], after: "Somebody puts a blanket on you. Nobody says who." },
      { say: "Mend something by the light", does: [{ better: 1 }], after: "It's easier when you can see it." },
      { say: "Put something on the fire", does: [{ cut: 1 }], after: "It burns a funny colour. Everybody says \"ooh\"." },
    ] },
};
