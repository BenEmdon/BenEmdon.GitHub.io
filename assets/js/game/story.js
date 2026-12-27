/*
  The Long Road to Dawnspire: every word anybody says.

  A line or two at a time, over their heads, while you walk past. Nothing
  here ever stops you. Each person has a few ways to open, more if you
  tap them again, and something for when they've seen you before. The run
  deals who says what, so two people with the same seed hear the same.
*/

export const TITLE = "The Long Road to Dawnspire";

export const NAMES = {
  baker: "Baker", queen: "The Queen", king: "The King", guard: "Gate guard", smith: "The smith", pip: "Pip", osk: "Prince Osk", owl: "The post", "sand-merchant": "Sand merchant", "hat-seller": "Hat seller", sweeper: "Sweeper",
  harbourmaster: "Harbourmaster", fisher: "Fisher", "bait-seller": "Bait seller", "net-mender": "Net mender", witch: "A witch, on holiday", peddler: "Peddler", "old-knight": "Old knight", beekeeper: "Beekeeper", cat: "Cat", goose: "Goose", landlord: "The Landlord", gloam: "Gloam", lampsister: "A lamp sister", captain: "The Captain", undertow: "The Undertow", tangle: "The Tangle",
  carpenter: "Carpenter", "moth-seller": "Moth stall", maid: "Maid", innkeeper: "Innkeeper", gardener: "Gardener", "old-lord": "An old lord", cook: "Cook", umber: "Lord Umber", becalyn: "Becalyn",
  pondman: "The Pond Man", "hero-her": "You", "hero-him": "You", firstwarden: "The First Warden", asker: "The Asker", twokings: "The Two Kings", strawking: "The Straw King", mill: "The Mill", bookwyrm: "The Bookwyrm", cellarmother: "The Cellar Mother",
};

/* ---------- home ---------- */

// The King and the Queen, who haven't slept. It's their daughter.
export const COURT = {
  first: [["king", "You've seen it. No light. Nine nights now."], ["queen", "Our Becalyn went to ask it why. She took a sandwich."], ["me", ["shock|Just the one?", "shock|What was in it?"]], ["king", "She'd be home for tea, she said. I've kept the tea."], ["queen", "Please. Go and find our girl."], ["me", ["glad|I'll find her. Put the kettle on.", "glad|I'll bring her home. And the plate."]], ["king", "And the light, if you're passing."]],
  again: [
    [["queen", "Is she with you? No. No, of course."], ["king", "Try the road again. We'll be here."], ["me", ["cross|I nearly had it. NEARLY.", "tired|It was the third hedge. I know where I went wrong."]]],
    [["king", "I thought I heard her on the stairs."], ["queen", "It was the cat, dear. Please. Bring her home."], ["me", ["glad|I'm going. Keep the kettle on.", "glad|I'll knock when it's us. Twice."]]],
    [["queen", "I've aired her room twice today."], ["king", "Four times. Go on. Find our girl."], ["me", ["laugh|It must be all air by now.", "glad|She'll like that. I would."]]],
    [["king", "You've grass on you. All over, in fact."], ["queen", "Never mind the grass. Did you see her?"], ["me", ["sad|Not yet. I saw a LOT of grass.", "sad|Not yet. Sorry. It's mostly down my back."]]],
    [["queen", "Nobody else will go, you know."], ["king", "I'd go. It's my knees. Bring her back to us."], ["me", ["glad|My knees are fine. They're mostly bruise.", "glad|You mind the knees. I'll mind the road."]]],
  ],
  more: { king: ["I'm not worried. I'm standing up for my health.", "Do you think she's warm enough?", "It's straight up the road. It's only that it's a long one."], queen: ["She writes every day. She's never missed.", "She'll say she's fine. Look at her hands. If they're shaking, she isn't.", "Go on, dear. The doors are open."] },
};

/* ---------- the story, a picture at a time (what's in each is in game-plan/story-screens.md, drawn in comic.js) ---------- */

// One entry a screen, a tap for the next. words: nobody in particular. says: who, and what. "me" is you: one line for both, or hers and his.
export const PAGES = {
  // The first time only. Nobody has to sit through it twice.
  opening: [{ words: "There's a light at the end of the road." }, { words: "Nine nights ago, it went out." }, { words: "The princess went to see why." }, { says: ["king", "\"Yours, The Princess.\" She's never once called herself The Princess."] }],
  freed: [{ says: ["me", ["Becalyn? Your dad's kept the tea!", "Hello? Becalyn? Your dad's kept the tea."]] }, { says: ["becalyn", "You walked? All that way?"] }, { says: ["gloam", "Go on. Light it. It shows what's hidden."] }, { says: ["becalyn", "Don't listen to him. He never stops."] }],
  tower: [{ words: "Nine nights dark." }, { says: ["me", ["Hold on to something.", "Is it meant to be this big?"]] }, {}, { says: ["becalyn", "It'll see us now."] }, { words: "Every hill lights up, all the way home." }],
  change: [{ says: ["becalyn", "Don't look."] }, { says: ["me", "Becalyn?"] }, {}, { words: "It wasn't the light he was hiding." }, { says: ["me", "I said I'd bring you home."] }],
  cure: [{}, { words: "And then it's only her." }, { says: ["becalyn", "Is it always this bright out here?"] }],
  home: [{ words: "Four hundred people got up to see." }, { says: ["king", "Tea?"] }, { says: ["becalyn", "Is it still warm?"] }, { words: "There's a light at the end of the road." }],
};

/* ---------- the caravans (who's in them is in events.js) ---------- */

export const CHEERS = ["It's ON!", "Oh, that's my house!", "I can see my feet!", "Who's paying for that?", "Ooh."];
export const LIT = { halls: "The yard's lit. High up in the tower, somebody pulls a curtain.", cellars: "The yard's lit. High up in the tower, somebody pulls a curtain.",  desert: "Nearly's lit. You can see it from the road behind you.", seaside: "Low Damp's lit. The whole bay's gone gold.", forest: "Underbough's lit. The moths are beside themselves.", field: "Last Orders is lit. You could see it from the castle. They can." };


/* ---------- on the road ---------- */

export const HEARD = ["It said something. You're not sure it was hello.", "Something heard that."];
export const SEEN = { behind: "You got there first.", seen: "Seen!", ambush: "It was in the grass the whole time." };
// Under the name of anywhere the sun doesn't get to.
export const SPOOKY = ["Something giggled. It wasn't you.", "Nobody's here. They're all being very quiet about it.", "Even the goose won't come in here.", "Somebody's humming. They stop when you do."];
export const SPOOKY_TOO = { forest: ["The trees were further apart a minute ago.", "Mind the mushrooms. They mind you."], field: ["The scarecrow waved. There isn't a scarecrow."], halls: ["Forty chairs. One of them's warm."], cellars: ["Drip. Drip. \"Drip,\" says somebody."], dawnspire: ["The stairs creak before you step on them."] };

export const TIPS = {
  den: "Somebody big lives in here. Stay out of sight and the chest's yours. Or turn round. The road goes on without this.",
  wardens: "Wardens. Your lantern gives you away here, so put it out of sight. If they never see you, the chest is yours.",
  sight: "The red floor's where it's looking. Get seen and it starts the fight better off.", behind: "It hasn't seen you. Come at it from behind and you start better off.", grass: "Tall grass. Nobody sees you in there unless they step on you.",
  order: "Cold fires, with dots over them. One dot first, then two.",
  gust: "When the wind blows, nobody can see a thing. Go!", tide: "That's the bell. The sea's on its way back.", boats: "Step on when it comes past.", sand: "The wind digs one door out and buries the other.", watcher: "The big eye can't touch you. It just tells everybody.", dark: "You can't see much. Nor can they.", torch: "Lantern up, you can see, and so can they. Put it away to creep.", mirror: "Turn the mirrors. That stone eye wants the sun.", lamps: "Cold fires. Light them all and the door opens.", fork: "Two ways on. The signs say what's what.",
  briar: "Two ways round. Step on one and the other grows shut.", chimes: "Every way out looks the same. Only the right ones ring.", beam: "If the light finds you, everybody does. Get behind something.", barley: "You can't see them, they can't see you. Watch the barley move.",
  candles: "Snuff the candles. They can only see what's lit.", glim: "Up here, light's the danger. Keep to the dark, lantern away.", tray: "Nobody looks twice at somebody with a tray. Keep moving, though.", levers: "The lever moves the water. Crates float up in one place and go under in another.",
  surf: "The sea's drawing back. Here it comes. Off the wet sand!", shell: "The sea leaves things. It wants them back, so be quick.", arches: "Old doors in here open for light. Turn the mirrors till it lands on the stone eye.", shore: "The waves reach the wet sand. The dry bit in the middle's safe.", caravan: "Nothing to hide behind but the cart. Climb in the back.", cart: "Nobody looks in the cart. Except when he stops for tea. Then get out and hide.", cliffs: "Keep off the nests. Gulls tell everybody.", nest: "That's the whole bay told.", treetops: "Up a ladder and over their heads. They walk about underneath. Walk, don't run: it creaks.", creak: "Creak. They heard that.", river: "The rafts go round and round. Tap one to get on, and tap the bank to get off.",
};
export const SURF = { coins: ["The sea's had three coins off you. It says thanks.", "Three more. It's saving up for something.", "The sea again. You're practically married."], nothing: "It went through your pockets and gave up.", bottle: ["A bottle, with a note in it: \"WRONG BOTTLE, SORRY.\" And some coins.", "A bottle, with a note in it: \"If found, please throw back harder.\"", "A bottle. The note says \"HELP\", then underneath, \"never mind.\""] };
export const FINDS = {
  lid: "Somebody's awake.", locked: "Locked. It only opens for people nobody saw.",
  chest: { coins: "Coins. Slightly damp.", heart: "A pie. Still warm. Best not to ask.", cards: "Something for your deck.", keep: "Somebody was keeping this.", wear: "Clothes! And they fit.", rare: "Oh, that's a good one." },
  food: ["A pie. Still warm. Best not to ask.", "Somebody's lunch. Yours now.", "An apple, and it's a good one.", "Cheese. She only likes the end bit. You don't mind."],
  hum: "It's humming. Something nearby is humming the same tune.", hummed: "It stops humming. Everybody else starts.", torch: ["You found a lantern! It's still lit.", "That's the good part."],
  wrong: ["The same clearing. That tree was on the left. Coins in the moss, though.", "This again.", "You wave at the tree. It's been a while.", "Definitely not that one, then."],
  woke: "The light wakes somebody up. Somebody was having a lovely sleep.", tray: "A tray of drinks. You work here now.", drink: "Is that for me?",
  statue: ["You leave a coin at its feet.", "It's holding your coin. It wasn't holding anything before.", "A small stone figure, hands in its lap. Waiting to be asked."],
  swim: "You swim back. Your boots will never be the same.", soup: ["The soup's hot. Nobody's here.", "You have the soup. You leave a coin."], toe: "It's a toe-print. You could park a cart in it.", marbles: "A great many marbles. Somebody's been missing these.", hatch: "It's tidier than it looks from outside. He's got curtains.",
};
export const SIT = { desert: "You sit on the steps. A ball of fluff sits down too.", seaside: "You sit. A boat goes by with somebody asleep in it.", forest: "You sit. Fireflies come up, one at a time, to have a look at you.", field: "You sit. The whole field breathes in, and out.", halls: "You sit. Nobody asks. It's the nicest chair you've sat in all day.", cellars: "You sit. A lost boot floats past. Then the other one.", dawnspire: "You sit, and count the lamps you lit, all the way back.", done: "You've had your sit. The road's still there." };

export const LAIR = {
  landlord: { any: ["That's MY sand on your boots.", "I'll have it back."] },
  captain: { any: ["Halt! Who went there?", "No. Before. I ask BEFORE."] },
  undertow: { any: ["Come in.", "Everybody does."] },
  tangle: { any: ["Mind the roses.", "They mind you."] },
  pondman: { any: ["The hill opens one eye.", "Then the other one, a good way off."] },
  asker: { any: ["Answer me this.", "They all say that's cheating. It isn't."] },
  twokings: { any: ["WE ARE THE KING.", "He means me."] },
  strawking: { any: ["Copy that.", "No, really. I do. It's all I do."] },
  mill: { any: ["It creaks round once.", "Then it notices you."] },
  bookwyrm: { any: ["Shh.", "You're four hundred years overdue."] },
  cellarmother: { any: ["Oh, you look cold.", "We'll wrap you up."] },
  umber: { any: ["I tell everybody it was me that took the light.", "It's safer than saying who did."] },
  firstwarden: { any: ["It was asleep.", "Tick. Tick. Tick."] },
  gloam: { any: ["Gloam. There was more of it, once.", "You've come to turn the light on. How brave."] },
  becalyn: { any: ["You should have kept walking."] },
};
export const LAIR_AGAIN = { landlord: ["You still owe me."], captain: ["You're on my list. Twice."], undertow: ["Back in, then."], tangle: ["You left a bit of sleeve here."], pondman: ["He remembers your feet."], asker: ["You again. Same question."], twokings: ["WE REMEMBER.", "I do. He doesn't."], strawking: ["You again. You again. You again."], mill: ["It's still going round from last time."], bookwyrm: ["The fine's gone up."], cellarmother: ["You left your blanket last time."], umber: ["You again. Good. He frightens me."], firstwarden: ["Tick. It kept count."], gloam: ["Still walking? I do admire legs."] };
export const LAIR_WON = { landlord: "He goes indoors and pulls the curtain. You hear him start a letter.", captain: "He falls in. Then he falls over.", undertow: "It goes out. It doesn't come back in.", tangle: "It lets go of everything at once.", pondman: "He turns over and goes back to sleep. So does the pond.", asker: "\"Correct,\" she says, and looks surprised.", twokings: "They sit down at the same time. For once.", strawking: "He falls over. The crows look embarrassed.", mill: "It stops. You hadn't noticed how loud it was.", bookwyrm: "It closes.", cellarmother: "\"Wrap up warm,\" she says, and goes.", umber: "\"The tower, then. Top of the stairs. Mind him.\"", firstwarden: "He's laughing. That can't be good.", gloam: "He's laughing. That can't be good." };

/* ---------- the top, and the way home ---------- */

export const HOMEWARD = [
  // how far up the road, what she says, and what you say back. Funny first. Then less.
  [0.09, "They're bowing. Quick, look like you meant it.", ["laugh|I did mean it. Some of it.", "shock|Do I bow back? I'm bowing back."]],
  [0.32, "Grass! I'd forgotten grass.", ["glad|I've got plenty. Check my collar.", "glad|I'll introduce you. This bit's my favourite."]],
  [0.44, "Did you hear something? No. Nor did I.", "idle|No."],
  [0.58, "It's very bright, isn't it. Behind us."],
  [0.72, "You go on. I'm just looking at my shadow.", "sad|Becalyn?"],
];
export const HOMEWARD_STILL = "You can only hear one of you walking.";
export const ENDS = {
  home: { name: "She's home", lines: ["The light's on. You can see it from everywhere.", "Somebody ought to go up there now and then and dust it."] },
  all: { name: "Everybody's home", lines: ["Every fire on the road's still burning. You can count them from the window.", "The caravans are in the yard. There's no room for the horses. Nobody minds."] },
};

export const CARRIED = ["Something picks you up.", "Very carefully."];
export const WAKE = ["Your own bed. There's grass on the blanket.", "Your own bed. Somebody's put your boots together, neatly.", "Your own bed. The whole room smells of rain.", "Your own bed. There's a very large, round dent in the garden."];
export const STRETCH = { name: "The sun's gone down", lines: ["That's as far as the road goes today."] };
export const BIRD = ["A paper bird, with a coin folded in it.", "Another one of hers."];
export const HOUSE = ["Nobody in. Something smells good, though.", "\"We're not in!\" says somebody.", "Locked. There's a note: BACK IN A MINUTE. It's very old.", "They've left the washing-up. You look away."];
export const GOOSE = ["Honk.", "HONK.", "Honk?"];
export const CART = { off: ["Hup! Bit heavy today, the sand.", "And we're off."], tea: ["Whoa. Tea.", "Tea time. It's always tea time somewhere. Here."], found: "There's somebody in my sand!", ready: "All aboard that's not aboard!", there: "This is as far as I go. It's all desert after this. It was all desert before." };
