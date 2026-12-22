/*
  Lamplight Keep: the words.

  One rule: nobody ever tells the player who they are. No name, no past,
  no lines to say. The people here talk to whoever turned up. The
  princess is called Maren. She's twenty-nine, she looks after every lamp
  in the kingdom, and she does most of the talking.

  A line can carry a picture: { cut: "home" } puts that scene up from
  there on, and the camera drifts across it until the next one.
*/

export const WHO = {
  maren: "Maren", umber: "Lord Umber", captain: "The Captain", queen: "The Queen", brother: "Prince Osk", baker: "The baker", smith: "The smith", child: "Pip, aged eight", guardhome: "The gate guard",
  merchant: "The sand merchant", fisher: "The fisherman", witch: "The witch", farmer: "The farmer", gardener: "The gardener", painter: "The painter", peddler: "The peddler", cook: "The cook", ghost: "The old lord", maid: "The maid", landlord: "The Landlord",
};

const say = (who) => (...list) => list.map((text) => ({ who, text }));
const tell = say(null);
const maren = say("maren");

/* ---------- how it starts ---------- */

export const INTRO = [
  { who: null, cut: "home", text: "This is the Kingdom of Wick. It has eleven lamps, four hills, and one very good bakery." },
  { who: null, text: "The lamps are Maren's job. She's twenty-nine, she's next in line for the crown, and most nights she's up a ladder." },
  { who: null, cut: "castle", text: "Nine days ago she walked to Lord Umber's castle to ask why his tower lamp had gone out. There's a form for it." },
  { who: null, cut: "umber", text: "Lord Umber hadn't let the lamp go out. He'd swallowed it." },
  { who: null, text: "He's afraid of the dark, you see. This way he always has a light on. He'd rather nobody knew. So he shut the gate, kept the princess, and sent her mother a bill." },
  { who: "maren", cut: "window", look: { smile: 0.3 }, text: "\"Dear anybody. I'm in the tower. It's dry, there's a view, and I'm on first-name terms with the spiders.\"" },
  { who: "maren", look: { smile: 0.7 }, text: "\"There's a great lamp on this roof. Light it, and every hill from here to home will see. So if you have a light on you, and you're free...\"" },
  { who: null, cut: "road", look: { at: 0.3 }, text: "Her letter is folded into a paper bird. It crosses the field, the wood, the sea and the sand, and lands on your boot." },
  { who: null, look: { at: 0.3 }, text: "You have a light. You appear to be free." },
];

export const AGAIN = [
  [{ who: null, cut: "road", text: "Another evening. Another paper bird. Same boot." }, { who: "maren", cut: "window", text: "\"Dear anybody. Again. The last one got further than you'd think. Bring the light.\"" }],
  [{ who: "maren", cut: "window", look: { smile: 0.2 }, text: "\"Dear anybody. He moves the rooms about when he's nervous, so don't trust a map.\"" }, { who: "maren", look: { smile: 0.8 }, text: "\"He's very nervous. I think that's you.\"" }],
  [{ who: "maren", cut: "window", text: "\"Dear anybody. I've been watching the guards. Nobody up there ever looks behind them.\"" }, { who: null, cut: "road", text: "You have a light. You have, on balance, some notes." }],
  [{ who: "maren", cut: "window", look: { smile: 0.9 }, text: "\"Dear anybody. The spiders have started a pool. I've got you for Thursday.\"" }],
];

/* ---------- home ---------- */

// Who stands where in the square, in the order the map has them.
export const HOME = ["child", "guardhome", "baker", "smith", "queen", "brother"];
export const HOME_TALK = {
  queen: [
    say("queen")("He's billed me for her meals. I've sent it back. She's never eaten that much soup in her life.", "I'd go myself, but my knees have opinions. Bring her home. Or let her bring you home. She'll want to be the one doing it."),
    say("queen")("When she was six she took a lantern apart to see where the light went. When she was seven she put it back together. It's still the best one we have."),
  ],
  brother: [
    say("brother")("I volunteered, you know. Mother said \"no, Osk\" before I'd finished the word.", "If you get that lamp lit, I'll be on the hill with the biggest fire anybody's ever seen. I've been collecting furniture."),
    say("brother")("I'm a lover, not a fighter. I'm not much of a lover either. I do like a flag."),
  ],
  baker: [
    say("baker")("She has a cheese roll here every morning at six. There's nine in the window now. I can't bring myself to sell them.", "Take the light round the back of things. My nan always said: if it hasn't seen you, it hasn't happened."),
    say("baker")("Everything out there's got a weak spot. Fire goes through wood. Wood goes through stone. A good loaf goes through anybody."),
  ],
  child: [
    say("child")("Are you going to fight Lord Umber? Are you going to win? What if you don't? What if you DO?", "See that well? I dropped my marbles down it. All of them. I'm not allowed to say which way I mean that."),
    say("child")("I can draw a princess. I can draw you as well. You're mostly ears."),
  ],
  guardhome: [
    say("guardhome")("North gate's open. After that it's the sand, then the sea, then the wood, then a field with a castle at the end. Can't miss it. Plenty have.", "When the floor in front of something lights up, that's it looking. Don't stand there."),
    say("guardhome")("Tap where you want to go, or use the arrows. Go up behind something and it won't know what hit it. You'll know. You'll be there."),
  ],
};
export const SMITH = {
  open: "\"Off to the tower? You'll want something out of the shed. One thing. It's not a big shed.\"",
  title: "The smith's shed",
  done: say("smith")("Off you go, then. If it breaks, I didn't make it."),
  shut: "The smith would like a word first. By the anvil.",
};

export const TIPS = {
  sneak: say("guardhome")("The lit ground is where it's looking. Step on it and it's a fight. Keep off, hide in the long grass, or come up behind it and you go first."),
  fight: tell(
    "Over each enemy is what it does next. A sword and a 6 means it'll hit you for 6.",
    "Tap a card to read it, tap it again to play it. You get 3 energy a turn. Block soaks up damage until your next turn.",
    "Early on, most things are Plain, and nothing much bothers them. Once they have a type, it matters what you hit them with. The chart's under Types.",
  ),
  dark: tell("It's very dark in here. With your lantern up you can see, and so can they. With it down you're harder to spot, and so is everything else."),
  curse: tell("That one's a curse. It'll sit in your deck being no help until you burn it at a fire, or pay the peddler to take it away."),
  boss: tell("The big ones change halfway down. When one starts to glow it's gathering itself for something enormous. Hurt it enough before it goes off, and it'll only be half as big."),
  linger: tell("You've been in here a while. Somebody's coming to see what the noise is."),
};

/* ---------- people on the road ---------- */

// Said once each. gift, if there is one, happens when they've finished.
export const TALKS = {
  desert: [
    { who: "merchant", lines: say("merchant")("Sand! Get your sand! Fresh today!", "No? It's a hard sell out here. Lord Umber was my best customer. He used to buy it for the hourglasses. He likes to know exactly how long until morning.") },
    { who: "merchant", lines: say("merchant")("A princess came through, nine days back. Bought nothing, mended my lamp, told me it was a disgrace. I've never felt so looked after."), gift: { coins: 15, word: "\"Here. For the road. She overpaid.\"" } },
  ],
  seaside: [
    { who: "fisher", lines: say("fisher")("Used to be a light up on that tower. You could steer by it. Now I steer by swearing.", "Mind the Landlord. He's not a bad crab. He's just read a book about property.") },
    { who: "fisher", lines: say("fisher")("I caught a boot this morning, and then I caught the other one. So that's a good day."), gift: { hp: 10, word: "\"Have some of this. It's mostly soup.\"" } },
    { who: "witch", lines: say("witch")("I'm on holiday. Don't ask me for anything. I'm not turning a single person into a single thing.", "He came to see me, your Lord Umber. Years ago. Wanted something for the dark. I said, have you tried a candle? He said, what if it goes out?") },
  ],
  forest: [
    { who: "witch", lines: say("witch")("The trees aren't muttering about you. They're muttering about Kevin. You just walked in on it.", "If you've picked up a curse, burn it. Don't talk to it. That's how I got the cat.") },
    { who: "witch", lines: say("witch")("Everything in this wood was somebody's good idea once."), gift: { pebbles: 2, word: "\"Two pebbles. Throw them at something. Not me.\"" } },
    { who: "farmer", lines: say("farmer")("I came in here after a pig. That was Tuesday. I've stopped looking for the pig. I think the pig's looking for me.") },
  ],
  field: [
    { who: "farmer", lines: say("farmer")("That's my barley you're hiding in. No, stay there. It's nice to see it used.", "The goose isn't mine. The goose isn't anybody's. We don't discuss the goose.") },
    { who: "gardener", lines: say("gardener")("I only do the hedges. I didn't see you, and I shan't see you on the way out.", "His lordship had me plant sunflowers right up to the wall. He thought they'd keep the light in. Poor old thing.") },
    { who: "gardener", lines: say("gardener")("She waves, you know. From the top. Every evening, when I put the shears away. I've been doing that hedge for nine days. There's hardly any left."), gift: { hp: 12, word: "\"Sit down a minute. Nobody checks behind this one.\"" } },
  ],
  halls: [
    { who: "maid", lines: say("maid")("Two hundred candlesticks, and he's had me lock every one of them up. \"Somebody might blow them out,\" he says.", "He sleeps with his mouth open now. You can read by it.") },
    { who: "cook", lines: say("cook")("She sent back my soup. With NOTES. Do you know what the worst of it is? She was right about the salt."), gift: { hp: 14, word: "\"Try it now. Go on. That's hers.\"" } },
    { who: "maid", lines: say("maid")("The Captain's lovely really. Thirty years, and his lordship still calls him \"you there\". His name's Geoffrey. He told me at the Christmas do.") },
  ],
  cellars: [
    { who: "ghost", lines: say("ghost")("I'm his great-grandfather. I built all this. Don't look at the drains, I ran out of money at the drains.", "When he was small he used to come down here and shout, to prove he wasn't scared. I used to shout back. In hindsight that didn't help.") },
    { who: "ghost", lines: say("ghost")("There's something in the cistern. We poured everything down there. Bathwater, bad wine, arguments. It adds up."), gift: { coins: 40, word: "\"There's a loose brick behind you. I can't spend it.\"" } },
    { who: "cook", lines: say("cook")("I come down for turnips. Lately the turnips come up for me.") },
  ],
  tower: [
    { who: "painter", lines: say("painter")("Three years I've been on his portrait. He won't let me paint the shadows. Have you tried painting a man with no shadows? He looks like an egg.") },
    { who: "maid", lines: say("maid")("She's fixed the hinges. She's fixed the window. She's reorganised the spiders. If you don't get her out soon, she'll have the place running properly."), gift: { hp: 16, word: "\"She left these on the stairs. For whoever it was.\"" } },
    { who: "ghost", lines: say("ghost")("Go easy on him, if you can. No? No. Quite right. But afterwards, perhaps.") },
  ],
};

export const PEDDLER = [
  "Everything fell off the back of something. Usually this castle.",
  "I'm not here. You're not here. That's four coins off, for discretion.",
  "Buy the thing you're looking at. I can see you looking at it.",
  "She buys paper from me. Pays in earrings. I give her change.",
  "I'll take a curse off you for the going rate. I collect them. Don't ask to see the drawer.",
];
export const FIRES = {
  desert: "One tree, one fire, and nobody for miles. Somebody's left a kettle.",
  seaside: "Driftwood burns blue at the edges. It smells of salt and other people's holidays.",
  forest: "The woodcutter's gone home. He's left a note: \"Do NOT let it go out. Do NOT talk to the trees.\"",
  field: "It's a bonfire that's waiting for a festival. You're sure they won't mind.",
  halls: "The kitchen hearth, banked for the night. Something in the pot has notes pinned to it.",
  cellars: "The night watchman's stove. He's gone to look into a noise. You were the noise.",
  tower: "The last warm room. Somebody's swept it, and left two chairs.",
};
export const BOSS_FIRE = "A fire, burning low. There's enough left in it for one thing before the big door.";

/* ---------- a paper bird between places, and what you send back ---------- */

export const BIRDS = {
  seaside: maren("\"You're past the sea! I can see your light from up here. It's about the size of a full stop.\"", "\"I've had to tell the guard it's a star. He's written it down.\"", "\"Write back? There's room at the bottom.\""),
  forest: maren("\"You came out of the wood! Hardly anybody comes out of the wood!\"", "\"Next it's the field. There's a goose. I'm not going to say any more about the goose.\"", "\"Draw me something? I'm running out of ceiling to look at.\""),
  halls: maren("\"It's gone very quiet downstairs. Was that you? Say it was you.\"", "\"The only way up to me starts in the cellars. I know. I asked who designed it, and somebody I couldn't see said 'sorry'.\"", "\"One more, for luck?\""),
  cellars: maren("\"You're under the tower. I can hear you through the pipes. You walk nicely.\"", "\"He's moved into the lamp room, so you'll have to go through him. If he starts to glow, don't let him finish.\"", "\"I've got my good shoes on. I've had them on since Tuesday.\""),
};
export const DRAWINGS = [
  { id: "lamp", label: "Draw a lamp", note: "heal 20 HP", reply: "\"It's a lamp! You've done the hinge on the right side and everything. I may need to sit down.\"" },
  { id: "sword", label: "Draw a sword", note: "upgrade a card", reply: "\"Oh, very good. Very pointy. I've been practising with the curtain rod.\"" },
  { id: "sandwich", label: "Draw a sandwich", note: "10 more max HP", reply: "\"Is that a cheese roll? Is it from the bakery? You can't do this to a person.\"" },
  { id: "bird", label: "Fold it into a bird and send it back", note: "2 more pebbles, and a surprise card", reply: "\"You can do the wings! Nobody can do the wings!\"" },
  { id: "purse", label: "Draw a purse", note: "60 coins", reply: "\"Ha. Look under the third flagstone on the left. I've been winning at cards with the spiders.\"" },
  { id: "eraser", label: "Rub something out", note: "lose a card, or a curse", reply: "\"You sent me a blank page. It's the most restful thing I've read all week.\"" },
];

/* ---------- the big ones ---------- */

export const MEETS = {
  landlord: [{ who: "landlord", text: "This is a private beach. That's my sand on your boots. I'll be wanting that back." }, { who: "landlord", text: "You owe for the sand, the view, and the use of the air. I take claws or cash." }],
  tangle: tell("In the middle of the wood there's a rose. It's the size of a cottage.", "It opens its eyes. There are more than you'd expect."),
  captain: [{ who: "captain", text: "Halt. Name? No? Then I'll put down \"nobody\"." }, { who: "captain", text: "Nobody gets past me. It's been my whole career, that sentence." }],
  undertow: tell("The cistern goes down a very long way.", "Something at the bottom of it turns over, and looks up, and is glad of the company."),
  umber: [
    { who: "umber", cut: "umber", text: "You've brought a light. Into MY tower. How thoughtful." },
    { who: "umber", text: "I can hear it, you know. In here. Crackling. It's never quiet and it's never dark. It's marvellous. I haven't slept in nine days." },
    { who: "umber", text: "She stays. The lamp stays out. And that little lantern of yours... I'll have that as well." },
  ],
};
export const RAGES = {
  landlord: "\"Right. RIGHT. I'm putting the rent up.\"", tangle: "Everything in the wood leans in.", captain: "\"Thirty years,\" he says, mostly to himself, and draws the other sword.",
  undertow: "The water goes out. All of it. Then you hear it coming back.", umber: "His coat falls open. He's lit from the inside, and he's not smiling any more.",
};
export const FALLS = {
  landlord: [{ who: "landlord", text: "Fine! Have the beach! See if I care! It's damp!" }, { who: null, text: "He goes off sideways with his house on his back. He's left the keys to several beach huts, and a till." }],
  tangle: tell("It comes undone all at once, like a knot that was only pretending.", "In the middle is one small ordinary rose. You water it. It seems the least you can do."),
  captain: [{ who: "captain", text: "Right. Right. That's me done, then." }, { who: "captain", text: "Thirty years. He's never once learned my name. You could take the keys. Or you could let me go home, and I'll tell the lads to look the other way." }],
  undertow: tell("The water lets go of everything it was holding. Spoons, mostly. A piano. Several arguments."),
  umber: [
    { who: null, cut: "umber", text: "He hiccups. The flame climbs out over his collar, has a look round, and gets into your lantern." },
    { who: "umber", text: "No. No, no. Put it back. You don't know what it's like. It gets so..." },
    { who: null, text: "He sits down on the floor. Without the light he's not very big at all." },
    { who: null, text: "There's a ladder behind him. The air coming down it is cold, and smells of outside." },
  ],
};
export const SPARE = {
  text: "He's holding out a ring of keys. He's also got his coat on.",
  keys: { label: "Take the keys", note: "80 coins from the strongbox, now" },
  home: { label: "Let him go home", note: "nothing now. The guards will remember it", said: [{ who: "captain", text: "Good of you. It's a nice night for it, too. It's Geoffrey, by the way." }] },
};

/* ---------- the roof ---------- */

export const ROOF = [
  { who: "maren", cut: "roof", text: "Oh. You're shorter than I'd drawn you. No, it's good. It's better." },
  { who: "maren", text: "I had a speech ready. It was mostly thank you, and then a bit about the drains." },
  { who: "maren", text: "Well. There's the lamp. There's the stairs. I'd say we have about as long as it takes him to find his feet." },
];
export const ROOF_ASK = "She's looking at you, and at the lamp, and at the stairs.";
export const ROOF_DREW = {
  sandwich: "Did you bring the cheese roll? No, of course. It was a drawing. I just thought I'd ask.", bird: "You're the one who can do the wings!", sword: "I kept the sword you drew. I've been hitting the wardrobe with it.",
  lamp: "You did the hinge on the right side. In the drawing. I noticed that. I want you to know I noticed that.", purse: "The spiders want their money back, by the way. We should go.", eraser: "You're very restful company, do you know that? You haven't said one word.",
};

// run.flags and run.stats decide which of these are offered.
export const ENDINGS = {
  lamp: {
    label: "Light the lamp", note: "let every hill see it", title: "The lamp is lit",
    lines: [
      { who: null, cut: "roof", look: { lit: true }, text: "You put the flame on the wick. It takes a breath, and then the whole sky is gold." },
      { who: null, cut: "beacons", text: "For a while, nothing. Then, a long way off, one small light on a hill. Then one on the next hill. Then all of them." },
      { who: "maren", text: "That's my mother's. That's the bakery. And that enormous one's Osk, he's burning the good chairs. They're coming. Look at them all, they're coming." },
      { who: null, cut: "umber", text: "On the way down she stops by Lord Umber, sitting in the dark, and gives him a candle. It's a very small one. She shows him how to trim it." },
      { who: "maren", cut: "dawn", text: "If it goes out, you light it again. That's all there is to it. There's a form, but we'll let it go this once." },
    ],
    end: "By breakfast the road was full of flags. She told them somebody had come. She didn't have a name to give them, so she gave them the drawing.",
  },
  quiet: {
    label: "Slip out the way you came", note: "you were hardly seen, and she's got her good shoes on", title: "Nobody saw a thing",
    lines: [
      { who: "maren", cut: "roof", text: "You came all that way and nobody noticed? Then let's go down the same way." },
      { who: null, cut: "roof", look: { lit: true }, text: "She lights the lamp first. She's not leaving it like that. Everyone in the castle runs up to see to it, and you meet all of them, from behind the curtains." },
      { who: null, cut: "dawn", text: "The gardener is holding the last bit of hedge open. He's looking the other way so hard it must hurt." },
      { who: "maren", text: "I've never climbed out of a hedge before. I'd like to do it again." },
    ],
    end: "They were still searching the tower at noon. She walked home by the wood and the sea and the sand. It took four days, and she says they were the best four.",
  },
  guard: {
    label: "Open the gate", note: "the Captain told the guards to look the other way", title: "The night off",
    lines: [
      { who: null, cut: "roof", look: { lit: true }, text: "You light the lamp and go down by the front stairs. The guards are lined up on both sides. All of them are looking at the ceiling." },
      { who: "captain", text: "Didn't see a thing, miss. Lads? Did we see a thing?" },
      { who: null, text: "Thirty helmets shake, all together, like a tray of spoons." },
      { who: "maren", cut: "dawn", look: { guards: true }, text: "Would any of you like a job? My mother pays weekly. And she'll learn your names. She'll insist on it." },
    ],
    end: "Lord Umber woke to a lit lamp, an open gate, and a candle by his bed with a note saying how to trim it. The Captain does the palace gardens now. Everybody calls him Geoffrey.",
  },
};

export const PUT_OUT = [
  { who: null, cut: "ditch", text: "Your lantern gutters, and the ground comes up to say hello." },
  { who: null, text: "You wake in the ditch outside, with your boots on the wrong feet. Somebody has been very careful about it." },
];

/* ---------- something odd ---------- */

// api: what a choice can do. Every "go" returns what to say afterwards.
export const EVENTS = [
  {
    id: "feet", look: "o", areas: [1], title: "Two enormous stone feet",
    text: "There's nothing on top of them. The sign says there used to be a king, and that he'd like you to be impressed.",
    options: [
      { label: "Be impressed", note: "a keepsake. Second Thoughts joins your deck", go: (a) => { a.keep(1); a.card("doubt"); return "You feel very small. Something rolls out from between his toes."; } },
      { label: "Climb up and be the king", note: "upgrade a card, lose 5 HP getting down", go: (a) => { a.better(); a.hp(-5); return "It's a good view. You make two proclamations and a mess of the landing."; } },
      { label: "Sit in the shade", note: "heal 12 HP", go: (a) => { a.hp(12); return "Finally, a monarch who's useful."; } },
    ],
  },
  {
    id: "mirage", look: "merchant", areas: [1], title: "A man selling water",
    text: "He's shimmering slightly at the edges. \"Lovely cold water,\" he says. \"Definitely real.\"",
    options: [
      { label: "Buy it", note: "30 coins, and heal 25 HP", need: 30, go: (a) => { a.coins(-30); a.hp(25); return "It's real. He looks as surprised as you are."; } },
      { label: "Walk through him", note: "50 coins. Cold Feet joins your deck", go: (a) => { a.coins(50); a.card("coldfeet"); return "You come out the other side with his takings and a chill you can't place."; } },
      { label: "Ask for a card trick", note: "choose 1 of 3 cards", go: (a) => { a.offer(3, null, 0.2); return "\"Pick a card,\" he says, delighted. Nobody ever asks."; } },
    ],
  },
  {
    id: "pier", look: "witch", areas: [2], title: "Fortunes, two for one",
    text: "\"Cross my palm with silver. Or don't, I know you're going to anyway.\"",
    options: [
      { label: "Cross it", note: "25 coins: choose a rare card", need: 25, go: (a) => { a.coins(-25); a.offer(3, null, 0.6); return "\"You'll go on a long journey.\" You point at the journey. \"There you are, then.\""; } },
      { label: "Ask for the bad news", note: "a strong keepsake. The Jinx joins your deck", go: (a) => { a.keep(2); a.card("jinx"); return "She tells you. You wish she hadn't. She gives you something to hold."; } },
      { label: "Read HER palm", note: "2 pebbles and 15 coins", go: (a) => { a.pebbles(2); a.coins(15); return "It says \"milk, eggs, twine\". She's very embarrassed."; } },
    ],
  },
  {
    id: "lifeboat", look: "fisher", areas: [2], title: "The lifeboat",
    text: "\"She's never sunk,\" says the fisherman. \"Never been in the water, mind. Give us a hand with this rope?\"",
    options: [
      { label: "Pull", note: "lose 7 HP, 8 more max HP", go: (a) => { a.hp(-7); a.max(8); return "It doesn't move. Something in your back does, for the better."; } },
      { label: "Sort his tackle box", note: "lose a card, take a better one", go: (a) => { a.purge(); a.offer(3, null, 0.3); return "Everything has a place, and one of yours had one in here."; } },
      { label: "Take the lantern off the front", note: "Beacon joins your deck. So does Heavy Heart", go: (a) => { a.card("beacon"); a.card("heavyheart"); return "He doesn't say anything. That's what does it."; } },
    ],
  },
  {
    id: "stones", look: "o", areas: [3], title: "The standing stones",
    text: "There are nine of them, and one has moved since you came in. They'd like somebody to make up the numbers.",
    options: [
      { label: "Stand with them for a while", note: "half your cards are upgraded. Lose 16 HP", go: (a) => { a.half(); a.hp(-16); return "It feels like a minute. There's moss on your shoulders, and you know a great deal about weather."; } },
      { label: "Count them again", note: "choose a Stone card", go: (a) => { a.offer(3, "stone", 0.1); return "Ten. Definitely ten. One of them hands you something."; } },
      { label: "Back away slowly", note: "heal 12 HP", go: (a) => { a.hp(12); return "They let you go. One of them waves, over about an hour."; } },
    ],
  },
  {
    id: "glove", look: "farmer", areas: [3, 4], title: "One lost glove",
    text: "Somebody's put it on a branch, where its owner will see it. It's waving.",
    options: [
      { label: "Put it on", note: "a strong keepsake, and Butterfingers", go: (a) => { a.keep(2); a.card("butter"); return "It fits. It has its own ideas about when to let go of things."; } },
      { label: "Shake it", note: "upgrade a card", go: (a) => { a.better(); return "Firm. Dry. You come away feeling you've agreed to something sensible."; } },
      { label: "Leave it a friend", note: "lose a card", go: (a) => { a.purge(); return "You tuck something you didn't need in beside it. It holds on."; } },
    ],
  },
  {
    id: "stray", look: "cat", areas: [1, 2, 3, 4, 5], title: "A cat",
    text: "It's sitting exactly where you need to walk. It knows.",
    options: [
      { label: "Offer it your lunch", note: "lose 4 HP, a Stray Cat joins your deck, upgraded", go: (a) => { a.hp(-4); a.card("cat", true); return "It eats your lunch and gets into your bag. You've been chosen."; } },
      { label: "Follow it", note: "it knows where the coins are", go: (a) => { a.coins(28); return "It leads you to a shoe. The shoe is full of money. You both agree not to ask."; } },
      { label: "Walk round", note: "lose a card you don't want", go: (a) => { a.purge(); return "It watches you go. You feel lighter. You check. You are lighter."; } },
    ],
  },
  {
    id: "wishing", look: "well", areas: [4, 6], title: "A wishing well",
    text: "It's full of coins. Down at the bottom, something is doing its accounts.",
    options: [
      { label: "Throw in 25 coins", note: "a card worth having", need: 25, go: (a) => { a.coins(-25); a.offer(3, null, 0.5); return "The water thinks about it, and sends something up in a bucket."; } },
      { label: "Take a handful", note: "60 coins. A Bad Penny joins your deck", go: (a) => { a.coins(60); a.card("penny"); return "One of them bites you. It's got the principle of the thing to think of."; } },
      { label: "Have a drink", note: "heal 16 HP", go: (a) => { a.hp(16); return "It tastes of pennies, and works anyway."; } },
    ],
  },
  {
    id: "painter", look: "painter", areas: [4, 5], title: "The court painter",
    text: "\"Three years I've been doing his portrait. He keeps asking for more chin. Hold still a minute, would you?\"",
    options: [
      { label: "Hold still", note: "lose 7 HP to pins and needles, gain a keepsake", go: (a) => { a.hp(-7); a.keep(1); return "\"There. I've done you as a coat stand. He'll walk past it every day.\""; } },
      { label: "Hold the brushes", note: "upgrade a card", go: (a) => { a.better(); return "You learn a good deal about pointing things."; } },
      { label: "Point at his chin", note: "35 coins", go: (a) => { a.coins(35); return "\"Ha! Take it. Buy yourself a hood with a face in it.\""; } },
    ],
  },
  {
    id: "orders", look: "maid", areas: [5], title: "The guards' noticeboard",
    text: "\"MONDAY: patrol. TUESDAY: patrol. WEDNESDAY: patrol (soup).\" There's a pencil on a string, and a maid pretending not to watch.",
    options: [
      { label: "Change every day to soup", note: "everyone sees one tile less far in the halls", go: (a) => { a.flag("soup"); return "From somewhere below, a cheer."; } },
      { label: "Read the small print", note: "choose a Steel card", go: (a) => { a.offer(3, "steel", 0.1); return "It's mostly about how to hold things."; } },
      { label: "Take the pencil", note: "30 coins from a grateful clerk", go: (a) => { a.coins(30); return "\"That's my pencil! Where did you... oh, thank you.\""; } },
    ],
  },
  {
    id: "asleep", look: "pike", areas: [5, 7], title: "A guard, asleep",
    text: "He's asleep standing up, which takes training. There's a bag at his feet and a sword in his hand, in that order of importance.",
    options: [
      { label: "Take the bag", note: "70 coins. Heavy Heart joins your deck", go: (a) => { a.coins(70); a.card("heavyheart"); return "He murmurs \"thank you\", which makes it so much worse."; } },
      { label: "Take the sword", note: "Heavy Swing, upgraded", go: (a) => { a.card("heavy", true); return "You leave him a stick. He grips it. He looks happier."; } },
      { label: "Put a blanket on him", note: "10 more max HP", go: (a) => { a.max(10); a.flag("kind"); return "It costs nothing. You feel oddly better, right down to the boots."; } },
    ],
  },
  {
    id: "hand", look: "ghost", areas: [6], title: "A hand, sticking out of the wall",
    text: "It has a ring on every finger, and it's had itself out for two hundred years.",
    options: [
      { label: "Shake it", note: "lose 10 HP, gain a strong keepsake", go: (a) => { a.hp(-10); a.keep(2); return "It has a very firm handshake. When you get your hand back, there's something in it."; } },
      { label: "Give it 40 coins", note: "heal to full, and every curse in your deck is gone", need: 40, go: (a) => { a.coins(-40); a.hp(999); a.uncurse(); return "Its fingers close. Somewhere in the wall, something that was wrong with you is put right."; } },
      { label: "High five", note: "upgrade a card", go: (a) => { a.better(); return "It's been waiting two hundred years for that."; } },
    ],
  },
  {
    id: "gong", look: "cook", areas: [6], title: "The dinner gong",
    text: "\"Don't,\" says the cook. \"I mean it. Nobody's rung that since the incident.\"",
    options: [
      { label: "Ring it", note: "a hard fight, for a strong keepsake", go: (a) => { a.fight(); return "Oh. They're all coming to dinner."; } },
      { label: "Polish it", note: "choose a Fire card", go: (a) => { a.offer(3, "fire", 0.1); return "Something hot falls out of it. That'll be the incident."; } },
      { label: "Don't", note: "heal 14 HP", go: (a) => { a.hp(14); return "\"Thank you,\" says the cook, and gives you the good bowl."; } },
    ],
  },
  {
    id: "books", look: "o", areas: [7], title: "An open book",
    text: "\"HOW TO KEEP A PRINCESS, vol. 2.\" Somebody has written in the margins, in a neat, furious hand.",
    options: [
      { label: "Read the margins", note: "upgrade two cards", go: (a) => { a.better(2); return "\"Page 40: when he glows, HIT him. Page 41: I want a cheese roll. M.\""; } },
      { label: "Tear out a page", note: "lose a card, gain 40 coins", go: (a) => { a.purge(); a.coins(40); return "It was a good page. It was being used as a bookmark by some money."; } },
      { label: "Write \"nearly there\"", note: "heal 18 HP", go: (a) => { a.hp(18); a.flag("note"); return "Her writing's underneath before you've put the pencil down. \"WHO IS THIS\""; } },
    ],
  },
  {
    id: "mirror", look: "hero", areas: [7], title: "Somebody just like you",
    text: "Same cloak. Same ears. They're one step behind, and carrying a slightly better bag.",
    options: [
      { label: "Swap bags", note: "half your cards are upgraded. Second Thoughts and 12 HP come with it", go: (a) => { a.half(); a.hp(-12); a.card("doubt"); return "You both nod. Neither of you is sure who left."; } },
      { label: "Wave", note: "copy a card", go: (a) => { a.copy(); return "They wave back with a card in their hand. You keep that one too."; } },
      { label: "Fix your hair", note: "heal 18 HP", go: (a) => { a.hp(18); return "Better. Now you both look ready."; } },
    ],
  },
];
