/*
  Lamplight Keep: the words.

  One rule: nobody ever tells the player who they are. No name, no past,
  no lines to say. The people here talk to whoever turned up. The
  princess is called Maren, and she does most of the talking.
*/

export const WHO = { maren: "Maren", gardener: "The gardener", umber: "Lord Umber", captain: "The Captain", painter: "The painter", peddler: "The peddler" };

export const INTRO = [
  { who: null, text: "There's a castle at the end of the road, and a tower at the end of the castle." },
  { who: null, text: "A paper bird comes down out of the top window. It lands on your boot." },
  { who: "maren", text: "\"Dear anybody. My name is Maren. I'm a princess, which I mention only because it's why I'm up here.\"" },
  { who: "maren", text: "\"Lord Umber is keeping me until my family pays. They don't know where I am. There's a great lamp on this roof they'd see from home, but he put it out.\"" },
  { who: "maren", text: "\"If you have a light, please bring it up. If you don't, sorry about your boot.\"" },
  { who: null, text: "You have a light." },
];

export const AGAIN = [
  [{ who: "maren", text: "\"Dear anybody. Again. The last one got further than you'd think.\"" }, { who: "maren", text: "\"He moves the rooms about when he's nervous, so don't trust a map. Bring the light.\"" }],
  [{ who: "maren", text: "\"Dear anybody. I've been watching the hedges. Nobody up there looks behind them.\"" }, { who: "maren", text: "\"Read what they're about to do, it's all over their faces. Well. It's over their heads.\"" }],
  [{ who: "maren", text: "\"Dear anybody. I'm getting very good at paper birds.\"" }, { who: "maren", text: "\"You don't have to fight everyone. You do have to fight someone, or the big ones will flatten you.\"" }],
];

export const FIRST_TIPS = {
  walk: [{ who: "gardener", text: "In by the hedge, eh? Very sensible. Tap where you want to go, or use the arrows." }, { who: "gardener", text: "See the floor light up in front of that thing? That's where it's looking. Stay off it and it won't know you came." }, { who: "gardener", text: "Come up on it from behind and you'll get the jump on it. The bubble's what it's carrying." }, { who: "gardener", text: "Or walk past. You'll keep your skin, and it'll keep its bubble." }],
  gardener: [{ who: "gardener", text: "I only do the hedges. I didn't see you, and I shan't see you on the way out." }],
  fight: [
    "Over each enemy is what it does next. A sword and a 6 means it'll hit you for 6 damage.",
    "Tap a card to read it, tap it again to play it. You have 3 energy a turn. Damage takes HP. Block stops damage until your next turn.",
    "Everything has a type. Fire beats Root, Root beats Storm, Storm beats Steel, Steel beats Frost, Frost beats Fire. Hit a weak spot and it does double.",
  ],
};

/* ---------- a paper bird between floors, and what you send back ---------- */

export const BIRDS = [
  {
    lines: [
      { who: "maren", text: "\"You're in! I saw the hedge fall over. I cheered, and had to pretend it was a cough.\"" },
      { who: "maren", text: "\"The next part is the halls. The guards aren't bad. They're just paid monthly, and it's nearly the end of the month.\"" },
      { who: "maren", text: "\"Write back? There's room at the bottom.\"" },
    ],
  },
  {
    lines: [
      { who: "maren", text: "\"The Captain's gone very quiet downstairs. Was that you? Say it was you.\"" },
      { who: "maren", text: "\"The only stair to my tower starts in the cellars. I know. I asked who designed it and he said 'thank you'.\"" },
      { who: "maren", text: "\"Things live down there that he doesn't talk about. Draw me something. I'm running out of ceiling to look at.\"" },
    ],
  },
  {
    lines: [
      { who: "maren", text: "\"You're under the tower. I can hear you through the pipes. You walk nicely.\"" },
      { who: "maren", text: "\"He's moved into the lamp room, so you'll have to go through him. He swallowed the flame to be sure of it. Actually swallowed it.\"" },
      { who: "maren", text: "\"I've got the shutters open and my good shoes on. One more, for luck?\"" },
    ],
  },
];

export const DRAWINGS = [
  { id: "lamp", label: "Draw a lamp", note: "heal 20 HP", reply: "\"It's a lamp! I've put it by the window. It isn't lit, being a drawing, but it's the thought.\"" },
  { id: "sword", label: "Draw a sword", note: "upgrade a card", reply: "\"Oh, very good. Very pointy. I've been practising with the curtain rod.\"" },
  { id: "sandwich", label: "Draw a sandwich", note: "10 more max HP", reply: "\"Is that a sandwich? Is it cheese? You've no idea what they feed people up here.\"" },
  { id: "bird", label: "Fold it into a bird and send it back", note: "2 more pebbles, and a surprise card", reply: "\"You can do the wings! Nobody can do the wings!\"" },
];

/* ---------- after a boss ---------- */

export const FALLS = {
  tangle: [{ who: null, text: "The Tangle comes undone, all at once, like a knot that was only pretending." }],
  captain: [{ who: "captain", text: "Right. Right. That's me done, then." }, { who: "captain", text: "Thirty years. He's never once learned my name. You could take my keys. Or you could let me go home, and I'll tell the lads to look the other way." }],
  undertow: [{ who: null, text: "The water lets go of everything it was holding. Mostly spoons." }],
  umber: [{ who: "umber", text: "Do you know what it costs to run a castle? Do you know what a princess is worth?" }, { who: null, text: "He hiccups. The flame climbs out over his collar, looks round, and gets into your lantern." }, { who: null, text: "There's a ladder behind him. The air coming down it is cold, and smells of outside." }],
};
export const MEETS = {
  tangle: [{ who: null, text: "Something in the hedge turns over, and it's the hedge." }],
  captain: [{ who: "captain", text: "Halt. Name? No? Then I'll put down 'nobody'. Nobody gets past me." }],
  undertow: [{ who: null, text: "The cistern is very deep, and it's looking at you." }],
  umber: [{ who: "umber", text: "You've walked mud right up my stairs." }, { who: "umber", text: "She stays until the money comes. The lamp stays out. And you can stay wherever you fall." }],
};

/* ---------- the roof ---------- */

export const ROOF = [
  { who: "maren", text: "You're shorter than I'd drawn you. That's all right. You're exactly right." },
  { who: "maren", text: "I had a speech ready. It was mostly thank you." },
  { who: "maren", text: "Well, there's the lamp. There's the stairs. We have about as long as it takes him to find his feet." },
];

// run.flags and run.stats decide which of these are offered.
export const ENDINGS = {
  lamp: {
    label: "Light the lamp", note: "let her family see it", title: "The lamp is lit",
    lines: [
      { who: null, text: "You put the flame on the wick. It takes a breath, and then the whole roof is gold." },
      { who: null, text: "For a while, nothing. Then, far off, a small light on a hill. Then one on the next hill. Then all of them." },
      { who: "maren", text: "That's my mother's fire. That one's my brother's, he always overdoes it. They're coming. Look at them all, they're coming." },
      { who: null, text: "You hold the top of the stairs together until morning. She's very good with the curtain rod." },
    ],
    end: "By breakfast the road was full of flags. She told them somebody had come. She didn't have a name to give them, so she gave them the drawing.",
  },
  quiet: {
    label: "Slip out the way you came", note: "you were hardly seen, and she's got her good shoes on", title: "Nobody saw a thing",
    lines: [
      { who: "maren", text: "You came all the way up here and nobody noticed? Then let's go down the same way." },
      { who: null, text: "She lights the lamp first. Everyone in the castle runs up to see to it. You meet all of them, from behind the curtains." },
      { who: null, text: "The gardener is holding the hedge open. He's looking the other way so hard it must hurt." },
      { who: "maren", text: "I've never climbed out of a hedge. I'd like to do it again." },
    ],
    end: "They were still searching the tower at noon. She walked home, and it took four days, and she says they were the best four.",
  },
  guard: {
    label: "Open the gate", note: "the Captain told the guards to look the other way", title: "The night off",
    lines: [
      { who: null, text: "You light the lamp and go down the front stairs. The guards are lined up on both sides. All of them are looking at the ceiling." },
      { who: "captain", text: "Didn't see a thing, miss. Lads? Did we see a thing?" },
      { who: null, text: "Thirty helmets shake, all together, like a tray of spoons." },
      { who: "maren", text: "Would any of you like a job? My mother pays weekly." },
    ],
    end: "Lord Umber woke to a lit lamp, an open gate, and nobody to shout at. The Captain does the palace gardens now. He's called Geoffrey.",
  },
};

export const PUT_OUT = [
  { who: null, text: "Your lantern gutters, and the floor comes up to say hello." },
  { who: null, text: "You wake in the ditch outside, with your boots on the wrong feet. Somebody has been very careful about it." },
];

export const PEDDLER = [
  "Everything fell off the back of something. Usually this castle.",
  "I'm not here. You're not here. That's four coins off, for discretion.",
  "Buy the thing you're looking at. I can see you looking at it.",
  "She buys paper from me. Pays in earrings. I give her change.",
];
export const FIRE = "Somebody's left a fire going, and a kettle, and gone off to patrol something.";

/* ---------- something odd ---------- */

// api: what a choice can do. Every "go" returns what to say afterwards.
export const EVENTS = [
  {
    id: "painter", look: "painter", areas: [0, 1], title: "The court painter",
    text: "\"Three years I've been doing his portrait. He keeps asking for more chin. Hold still a minute, would you?\"",
    options: [
      { label: "Hold still", note: "lose 6 HP to pins and needles, gain a keepsake", go: (a) => { a.hp(-6); a.keep(1); return "\"There. I've done you as a coat stand. He'll walk past it every day.\""; } },
      { label: "Hold the brushes", note: "upgrade a card", go: (a) => { a.better(); return "You learn a good deal about pointing things."; } },
      { label: "Point at his chin", note: "35 coins", go: (a) => { a.coins(35); return "\"Ha! Take it. Buy yourself a hood with a face in it.\""; } },
    ],
  },
  {
    id: "well", look: "well", areas: [0, 2], title: "A wishing well",
    text: "It's full of coins. Down at the bottom, something is doing its accounts.",
    options: [
      { label: "Throw in 25 coins", note: "a card worth having", need: 25, go: (a) => { a.coins(-25); a.offer(3, null, 0.5); return "The water thinks about it, and sends something up in a bucket."; } },
      { label: "Take a handful", note: "50 coins, and a bruise in your deck", go: (a) => { a.coins(50); a.card("bruise"); return "It bites you. Only a bit. It's got the principle of the thing to think of."; } },
      { label: "Have a drink", note: "heal 16 HP", go: (a) => { a.hp(16); return "It tastes of pennies, and works anyway."; } },
    ],
  },
  {
    id: "stray", look: "cat", areas: [0, 1, 2], title: "A cat",
    text: "It's sitting exactly where you need to walk. It knows.",
    options: [
      { label: "Offer it your lunch", note: "lose 4 HP, a Stray Cat joins your deck, upgraded", go: (a) => { a.hp(-4); a.card("cat", true); return "It eats your lunch and gets into your bag. You've been chosen."; } },
      { label: "Follow it", note: "it knows where the coins are", go: (a) => { a.coins(28); return "It leads you behind a curtain, to a shoe. The shoe is full of money. You both agree not to ask."; } },
      { label: "Walk round", note: "lose a card you don't want", go: (a) => { a.purge(); return "It watches you go. You feel lighter. You check. You are lighter."; } },
    ],
  },
  {
    id: "orders", look: "easel", areas: [1], title: "The guards' noticeboard",
    text: "\"MONDAY: patrol. TUESDAY: patrol. WEDNESDAY: patrol (soup).\" There's a pencil on a string.",
    options: [
      { label: "Change every day to soup", note: "everyone sees one tile less far in the halls", go: (a) => { a.flag("soup"); return "From somewhere below, a cheer."; } },
      { label: "Read the small print", note: "choose a Steel card", go: (a) => { a.offer(3, "steel"); return "It's mostly about how to hold things."; } },
      { label: "Take the pencil", note: "20 coins from a grateful clerk", go: (a) => { a.coins(20); return "\"That's my pencil! Where did you... oh, thank you.\""; } },
    ],
  },
  {
    id: "asleep", look: "guard", areas: [1, 3], title: "A guard, asleep",
    text: "He's asleep standing up, which takes training. There's a bag at his feet and a sword in his hand, in that order of importance.",
    options: [
      { label: "Take the bag", note: "45 coins", go: (a) => { a.coins(45); return "He murmurs \"thank you\", which makes it worse."; } },
      { label: "Take the sword", note: "Heavy Swing, upgraded", go: (a) => { a.card("heavy", true); return "You leave him a stick. He grips it. He looks happier."; } },
      { label: "Put a blanket on him", note: "10 more max HP", go: (a) => { a.max(10); a.flag("kind"); return "It costs nothing. You feel oddly better, right down to the boots."; } },
    ],
  },
  {
    id: "wall", look: "statue", areas: [2, 3], title: "Somebody made of stone",
    text: "It has its hand out. It's had its hand out for two hundred years.",
    options: [
      { label: "Shake it", note: "lose 8 HP, 1 thorns for good. No. A strong keepsake", go: (a) => { a.hp(-8); a.keep(2); return "It has a very firm handshake. When you get your hand back there's something in it."; } },
      { label: "Give it 40 coins", note: "heal to full", need: 40, go: (a) => { a.coins(-40); a.hp(999); return "Its fingers close. Somewhere in the wall, something that was wrong with you is put right."; } },
      { label: "High five", note: "upgrade a card", go: (a) => { a.better(); return "It's been waiting two hundred years for that."; } },
    ],
  },
  {
    id: "bottle", look: "bell", areas: [2], title: "The dinner bell",
    text: "It hasn't been rung in years. Everything down here goes very still while you look at it.",
    options: [
      { label: "Ring it", note: "a fight, for a strong keepsake", go: (a) => { a.fight("keep2"); return "Oh. They're all coming to dinner."; } },
      { label: "Polish it", note: "choose a Fire card", go: (a) => { a.offer(3, "fire"); return "Something hot falls out of it. That'll be why nobody rings it."; } },
      { label: "Tiptoe away", note: "2 more pebbles", go: (a) => { a.pebbles(2); return "You pocket two pebbles on the way. You feel sensible."; } },
    ],
  },
  {
    id: "books", look: "books", areas: [1, 3], title: "An open book",
    text: "\"HOW TO KEEP A PRINCESS, vol. 2.\" Somebody has written in the margins, in a neat, furious hand.",
    options: [
      { label: "Read the margins", note: "upgrade two cards", go: (a) => { a.better(2); return "\"Page 40: they're all weakest just after they've shouted. Page 41: I want a sandwich. M.\""; } },
      { label: "Tear out a page", note: "lose a card, gain 25 coins", go: (a) => { a.purge(); a.coins(25); return "It was a good page. It had a pound note in it."; } },
      { label: "Write \"nearly there\"", note: "heal 14 HP", go: (a) => { a.hp(14); a.flag("note"); return "She'll find it, one day, when she comes back to buy the place."; } },
    ],
  },
  {
    id: "mirror", look: "mirror", areas: [3], title: "A cold mirror",
    text: "Your reflection is one step behind, and carrying a slightly better bag.",
    options: [
      { label: "Swap bags with it", note: "every card you own that isn't upgraded: half of them are now, and lose 14 HP", go: (a) => { a.half(); a.hp(-14); return "You both nod. Neither of you is sure who left."; } },
      { label: "Wave", note: "copy a card", go: (a) => { a.copy(); return "It waves back with a card in its hand. You keep that one too."; } },
      { label: "Cover it up", note: "heal 18 HP", go: (a) => { a.hp(18); return "Better. It was judging your boots."; } },
    ],
  },
];
EVENTS.find((e) => e.id === "wall").options[0].note = "lose 8 HP, gain a strong keepsake";
