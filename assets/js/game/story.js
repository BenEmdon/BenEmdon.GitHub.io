/*
  Lamplight Below: the words.

  One rule: nobody ever tells the player who they are. No name, no past,
  no lines to say. The people here talk to whoever turned up.
*/

export const INTRO = [
  "The lamp in the tower has gone out.",
  "Its flame got down off the wick, walked across the meadow, and went underground.",
  "Somebody ought to go and fetch it.",
];

// run: { night, tries, wins, last } from the saved history.
export function keeperLines(h, g) {
  if (g.over.lit) return ["Look at it! Just look.", "It'll be off again by morning. I think it likes being fetched."];
  if (g.over.open) return ["That's the door. Mind the first step, there's a second one after it."];
  if (g.over.solved === 1) return ["One bowl's burning. One more old floor and the door will open.", "There are three, so leave the one you don't care for."];
  if (h.tries <= 1) {
    return [
      "Ah. Somebody. Good. I can't see who, under that hood, and I won't ask.",
      "The flame's gone down into the temple. The temple's shy, so it moves its rooms about. Don't bother with a map from last time.",
      "Two of the old floors in this field want putting right before the door will open. There are three. Skip the one you like least.",
      "There are things living down there. They aren't wicked, they're only dark. You can light one up until it lets go. Or find out what it wants, and it'll go by itself.",
      "They leave you better things if you find out what they want.",
    ];
  }
  if (h.last === "won") return ["It burned right through to morning! Then it hopped down and went straight back under.", "The temple's a touch gloomier each time. I expect it's showing off."];
  const back = [
    ["Back already? Sit. Breathe.", "The flame isn't going anywhere. That's rather the trouble."],
    ["You smell of lamp oil and bad decisions.", "Different bag this time, perhaps?"],
    ["It put you out and sent you home. They always do. I think it's meant kindly.", "Read what a thing is planning before you spend your sparks. It's written right over its head."],
    ["Did you try the fire? Every floor has one, just before the big door.", "Resting is quick. Trimming a card lasts."],
    ["A thin bag's a good bag. You're allowed to walk away without a card."],
  ];
  return back[(h.tries - 2) % back.length];
}

export const TALK = {
  painter: (h, g) => (g.night
    ? ["Shh. Fireflies. They only sit still if you don't look straight at them.", "I paint this field twice. This one's harder. Everything's blue and I've only got the one blue."]
    : ["I paint this field twice a day. Same field, different sky.", "You can change it, you know. It's the little picture at the top of the page, or T if you've got keys. The stone by the pond likes to know which it is."]),
  easel: (h, g) => (g.night ? ["Wet paint. Mostly blue."] : ["It's the meadow, with one tree and a tower. The tree is very good."]),
  signSouth: () => ["The Meadow. Old floors west, east, and south-west. Temple north. Please shut the gate. (There is no gate.)"],
  signDoor: () => ["Light two bowls to open the door. Light the third if you're that sort of person."],
  signTower: () => ["The Lamp. Visiting hours: when lit."],
};

export const FIRST_MEETING = [
  "The words over its head are its plan for this turn. Dark takes your oil. Shelter soaks it up.",
  "Cards cost sparks, and you get three a turn. Light takes its gloom away. At nothing, it lets go.",
  "Under its name is its wish. Do that thing enough times and it leaves happy, and leaves you more.",
];

/* ---------- rooms where something might happen ---------- */

// api: what a choice can do. Every "do" returns what to say afterwards.
export const EVENTS = [
  {
    id: "well", art: "well",
    text: "A well, indoors, underground. Somebody should have been told no at some point.",
    options: [
      { label: "Drop in 20 wicks", note: "a better card comes up", can: (r) => r.wicks >= 20, do: (api) => { api.wicks(-20); api.pick({ least: 2 }); return "It takes a long time to hit the bottom. Then something is thrown back."; } },
      { label: "Have a drink", note: "oil 14, and a Soot in your bag for good", do: (api) => { api.oil(14); api.addCard({ id: "soot", up: false }); return "Refreshing. Gritty."; } },
      { label: "Leave it alone", do: () => "The well seems relieved." },
    ],
  },
  {
    id: "hands", art: "statue",
    text: "A statue holds out both its hands. The left one has been worn smooth.",
    options: [
      { label: "Put a card in its hand", note: "lose a card of your choice", do: (api) => { api.choose("Which one does it get?", (c) => { api.dropCard(c); }); return "The stone fingers close. Your bag is lighter."; } },
      { label: "Pour it some oil", note: "9 oil for a keepsake", can: (r) => r.oil > 9, do: (api) => { api.oil(-9); api.keep(); return "The other hand opens. There was something in it all along."; } },
      { label: "Shake hands", note: "oil 6", do: (api) => { api.oil(6); return "Cold, firm, and slightly too long. You feel better, though."; } },
    ],
  },
  {
    id: "door", art: "statue",
    text: "There's a door in the middle of the room, standing up on its own. A draught comes through the keyhole.",
    options: [
      { label: "Open it", note: "could be anything", do: (api) => { if (api.chance(0.6)) { api.pick({ least: 3 }); return "On the other side is this room, but with a card on the floor."; } api.oil(-9); return "On the other side is weather. You shut it again. It took some doing."; } },
      { label: "Post a card through it", note: "a card of your choice comes back trimmed", do: (api) => { api.choose("Post which one?", (c) => api.trim(c), (c) => api.canTrim(c)); return "A pause. It slides back under the door, better than it was."; } },
      { label: "Walk around it", do: () => "Nothing behind it. You're glad you checked." },
    ],
  },
  {
    id: "lamps", art: "statue",
    text: "A shelf of small lamps, all of them out, all of them labelled. Nobody could read the labels now.",
    options: [
      { label: "Light every one", note: "10 oil, and two of your cards are trimmed", can: (r) => r.oil > 10, do: (api) => { api.oil(-10); const names = api.trimRandom(2); return names.length ? `They catch, one off another. ${names.join(" and ")} ${names.length > 1 ? "look" : "looks"} different in this light.` : "They catch, one off another. It's lovely, and that's all it is."; } },
      { label: "Take one", note: "an Oil Flask for your bag", do: (api) => { api.addCard({ id: "flask", up: false }); return "Still half full."; } },
      { label: "Dust them", note: "15 wicks", do: (api) => { api.wicks(15); return "Somebody has been leaving wicks under the third one."; } },
    ],
  },
  {
    id: "sleeper", art: "statue",
    text: "One of them is asleep here, curled round something that shines. It snores like a kettle.",
    options: [
      { label: "Slide it out", note: "a keepsake, and 10 oil if it stirs, which it will", can: (r) => r.oil > 10, do: (api) => { api.keep(); api.oil(-10); return "Nearly. So nearly."; } },
      { label: "Tuck it in", note: "oil 12", do: (api) => { api.oil(12); return "It says a word you don't know, warmly."; } },
      { label: "Sit with it a while", note: "trim a card", do: (api) => { api.choose("Something to do with your hands:", (c) => api.trim(c), (c) => api.canTrim(c)); return "Quiet company. You get some trimming done."; } },
    ],
  },
  {
    id: "mirror", art: "statue",
    text: "A tall mirror. You wave. A moment later, it waves.",
    options: [
      { label: "Hold up a card", note: "now there are two of it", do: (api) => { api.choose("Hold up which one?", (c) => api.addCard({ id: c.id, up: c.up }), (c) => c.id !== "soot"); return "It holds one up too. Then it passes it through."; } },
      { label: "Take your hood down", note: "oil 10", do: (api) => { api.oil(10); return "You look for a good while. Whoever that is, the mirror keeps it to itself."; } },
      { label: "Leave before it does", note: "12 wicks", do: (api) => { api.wicks(12); return "You win. It pays up."; } },
    ],
  },
];

export const PEDDLER = ["Mind the pack. Everything in it was somebody's favourite.", "Cards, keepsakes, and I'll take one off your hands, if it's getting heavy in there."];
export const FIRE = "A small fire that somebody has been keeping in. There's time for one thing.";

export const FLAME = {
  text: "It lets go. The flame stands on the floor between you, about the size of a cat, and waits to be told.",
  options: [
    { id: "all", label: "Carry it up", note: "all of it, back to the tower" },
    { id: "half", label: "Leave half of it here", note: "it's dark down here, and they did ask nicely" },
  ],
};

export const ENDINGS = {
  all: ["You climb. It gets heavier, the way sleeping things do.", "At the top of the tower it steps off your lantern, turns round twice, and settles.", "The whole meadow leans in to look."],
  half: ["You climb with a smaller flame than you might have. Behind you, one after another, the rooms light up.", "At the top of the tower it steps off your lantern and settles. It seems to be listening to something below.", "After a while you can hear it too. It sounds like company."],
};

export const PUT_OUT = [
  "Your lantern goes out.",
  "It isn't unkind about it. It walks you back up, sets you down in the long grass, and leaves.",
];
