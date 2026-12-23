/*
  The Long Road to Dawnspire: every word anybody says.

  A line or two at a time, over their heads, while you walk past. Nothing
  here ever stops you. Each person has a few ways to open, more if you
  tap them again, and something for when they've seen you before. The run
  deals who says what, so two people with the same seed hear the same.
*/

export const TITLE = "The Long Road to Dawnspire";

export const NAMES = {
  baker: "Baker", queen: "The Queen", guard: "Gate guard", smith: "The smith", pip: "Pip", osk: "Prince Osk", owl: "The post", "sand-merchant": "Sand merchant", "hat-seller": "Hat seller", sweeper: "Sweeper",
  harbourmaster: "Harbourmaster", fisher: "Fisher", "bait-seller": "Bait seller", "net-mender": "Net mender", witch: "A witch, on holiday", peddler: "Peddler", "old-knight": "Old knight", beekeeper: "Beekeeper", cat: "Cat", goose: "Goose", landlord: "The Landlord", captain: "The Captain", undertow: "The Undertow", tangle: "The Tangle",
  carpenter: "Carpenter", "moth-seller": "Moth stall", maid: "Maid", innkeeper: "Innkeeper", gardener: "Gardener", "old-lord": "An old lord", cook: "Cook", umber: "Lord Umber", becalyn: "Becalyn",
};

/* ---------- home ---------- */

export const LETTER = ["The light's out. It's complicated.", "Could you come? Bring a roll."];
export const DRAFT = ["Dear Mum, don't be cross.", "Dear Mum, I hope you're sitting down.", "Dear Mum. How are you? I'm fine. Some of the lamps are out.", "To whoever finds this: have you got a roll?", "Dear Mum, do you remember the hill?"];

export const HOME = {
  plate: "Yesterday's plate. Somebody's washed it.",
  baker: { call: "Morning! It's still warm!", first: ["That's ten I've made her now.", "One doesn't like to stop."], more: [["Cheese. She only likes the end bit."], ["Straight up the road and on her step. You know the way."]] },
  queen: [["queen", "I can't wake four hundred people over a bird, dear."], ["queen", "Nine nights dark? I've had longer naps."]],
  queenMore: [["She did write. Look.", "\"Having a lovely time. Do not come. Yours, The Princess.\""], ["She's never once called herself The Princess."]],
  guardMore: [["That hill? That's always been there."], ["I'm not asleep. This is how I stand."]],
  smith: { first: ["You're going WHERE?", "Take something off the wall."], more: [["Whatever it does to you, it did to me first."], ["No refunds. Mostly because nobody's come back to ask."]] },
  pip: [["pip", "I ate the rolls. I washed the plate so you'd think she was back."], ["pip", "I believe you. I also believe in the pond man."]],
  pipMore: [["He's real. He's enormous. He's got a bell."], ["The map's right except for the bits I made up."]],
  pipEarly: { roll: "Is that a roll? Where are you taking the roll?", bird: "You can't go yet. Nothing's happened.", bag: "You can't fight things with your hands. Look on the shed wall." },
  osk: [["I'd come with you, but I've got a thing.", "The thing is that I don't want to."], ["Say hello to my sister. Say I was busy."], ["I've been standing here looking brave since breakfast."]],
  lamp: "There's a nest in it.", sign: "DAWNSPIRE: that way. Quite far that way.", house: "They're asleep. You can hear them.", hers: "Her door. Still got her boots outside it.", palace: "Four hundred people, all asleep in there. You can hear that too.", bed: "Your bed. You've made it. Of course you've made it.", table: "Breakfast for one. You wash up.", window: "Nice day for it.", well: "You drop a penny in. After a while, something says thank you.", bakery: "Warm. Smells like every morning you've ever had.", pond: "It's a pond. It's got four little bays along the top, like toes.",
};
export const REMEMBER = {
  baker: [["You look carried."], ["Back already? I've made her another."], ["Eleven. I've stopped counting. It's eleven."]],
  guard: [["Morning. Again."], ["Didn't you leave?"]],
  smith: [["You didn't bring the last one back."], ["Take another. They're only on the wall."]],
  pip: [["Did he carry you? He carries everybody."], ["I moved his scribble. He's closer."]],
  queen: [["You've grass on you, dear. A great deal of grass."]],
};

/* ---------- the caravans (who's in them is in events.js) ---------- */

export const CHEERS = ["It's ON!", "Oh, that's my house!", "I can see my feet!", "Who's paying for that?", "Ooh."];
export const LIT = { desert: "Nearly's lit. You can see it from the road behind you.", seaside: "Low Damp's lit. The whole bay's gone gold.", forest: "Underbough's lit. The moths are beside themselves.", field: "Last Orders is lit. You could see it from the castle. They can." };


/* ---------- on the road ---------- */

export const HEARD = ["It said something. You're not sure it was hello.", "Something heard that."];
export const SEEN = { behind: "You got there first.", seen: "Seen!", ambush: "It was in the grass the whole time." };
// Under the name of anywhere the sun doesn't get to.
export const SPOOKY = ["Something giggled. It wasn't you.", "Nobody's here. They're all being very quiet about it.", "Even the goose won't come in here.", "Somebody's humming. They stop when you do."];
export const SPOOKY_TOO = { forest: ["The trees were further apart a minute ago.", "Mind the mushrooms. They mind you."], field: ["The scarecrow waved. There isn't a scarecrow."], halls: ["Forty chairs. One of them's warm."], cellars: ["Drip. Drip. \"Drip,\" says somebody."], dawnspire: ["The stairs creak before you step on them."] };

export const TIPS = {
  sight: "The gold floor's where it's looking. Stay off it.", behind: "It hasn't seen you. Walk into its back and you go first.", grass: "Tall grass. Nobody sees you in there unless they step on you.", pebble: "Throw a pebble and it'll go and look.",
  gust: "When the wind blows, nobody can see a thing. Go!", tide: "That's the bell. The sea's on its way back.", boats: "Step on when it comes past.", sand: "The wind digs one door out and buries the other.", watcher: "The big eye can't touch you. It just tells everybody.", dark: "You can't see much. Nor can they.", torch: "Torch up, you can see, and so can they. Put it away to creep.", mirror: "Turn the mirrors. That stone eye wants the sun.", lamps: "Light every stand and the gate goes up.", fork: "Two ways on. The signs say what's what.",
  briar: "Two ways round. Step on one and the other grows shut.", chimes: "Every way out looks the same. Only the right ones ring.", beam: "If the light finds you, everybody does. Get behind something.", barley: "You can't see them, they can't see you. Watch the barley move.",
  candles: "Snuff the candles. They can only see what's lit.", glim: "Up here, light's the danger. Keep to the dark, torch away.", tray: "Nobody looks twice at somebody with a tray. Keep moving, though.", levers: "The lever moves the water. Crates float up in one place and go under in another.",
  surf: "The sea's drawing back. Here it comes. Off the wet sand!", shell: "The sea leaves things. It wants them back, so be quick.", arches: "Old doors in here open for light. Turn the mirrors till it lands on the stone eye.", shore: "The waves reach the wet sand. The dry bit in the middle's safe.", caravan: "Nothing to hide behind but the cart. Climb in the back.", cart: "Nobody looks in the cart. Except when he stops for tea. Then get out and hide.", cliffs: "Keep off the nests. Gulls tell everybody.", nest: "That's the whole bay told.", treetops: "Up a ladder and over their heads. They walk about underneath. Walk, don't run: it creaks.", creak: "Creak. They heard that.", river: "The rafts go round and round. Tap one to get on, and tap the bank to get off.",
  wolf: "Your hands go straight through it. There's a light at the far end.",
};
export const SURF = { coins: ["The sea's had three coins off you. It says thanks.", "Three more. It's saving up for something.", "The sea again. You're practically married."], pebble: "It took your pebble. It's got loads.", nothing: "It went through your pockets and gave up.", bottle: ["A bottle, with a note in it: \"WRONG BOTTLE, SORRY.\" And some coins.", "A bottle, with a note in it: \"If found, please throw back harder.\"", "A bottle. The note says \"HELP\", then underneath, \"never mind.\""] };
export const FINDS = {
  lid: "Somebody's awake.",
  chest: { coins: "Coins. Slightly damp.", heart: "A pie. Still warm. Best not to ask.", cards: "Something for your deck.", keep: "Somebody was keeping this.", wear: "Clothes! And they fit.", rare: "Oh, that's a good one." },
  hum: "It's humming. Something nearby is humming the same tune.", hummed: "It stops humming. Everybody else starts.", torch: ["You found a torch! It's on fire.", "That's the good part."], wolf: "It goes straight through him. He doesn't go straight through you.",
  wrong: ["The same clearing. That tree was on the left. Coins in the moss, though.", "This again.", "You wave at the tree. It's been a while.", "Definitely not that one, then."],
  woke: "The light wakes somebody up. Somebody was having a lovely sleep.", tray: "A tray of drinks. You work here now.", drink: "Is that for me?",
  statue: ["You leave a coin at its feet.", "It's holding your coin. It wasn't holding anything before.", "A small stone figure, hands in its lap. Waiting to be asked."],
  swim: "You swim back. Your boots will never be the same.", soup: ["The soup's hot. Nobody's here.", "You have the soup. You leave a coin."], toe: "It's a toe-print. You could park a cart in it.", marbles: "A great many marbles. Somebody's been missing these.", hatch: "It's tidier than it looks from outside. He's got curtains.",
};
export const SIT = { desert: "You sit on the steps. A ball of fluff sits down too.", seaside: "You sit. A boat goes by with somebody asleep in it.", forest: "You sit. Fireflies come up, one at a time, to have a look at you.", field: "You sit. The whole field breathes in, and out.", halls: "You sit. Nobody asks. It's the nicest chair you've sat in all day.", cellars: "You sit. A lost boot floats past. Then the other one.", dawnspire: "You sit, and count the lamps you lit, all the way back.", done: "You've had your sit. The road's still there." };

export const LAIR = {
  landlord: { desert: ["There was a sea when I bought it.", "And that's MY sand on your boots."], seaside: ["That's MY sand on your boots.", "I'll have it back."] },
  captain: { any: ["Halt! Who went there?", "No. Before. I ask BEFORE."] },
  undertow: { any: ["Come in.", "Everybody does."] },
  umber: { any: ["You've come for the light.", "I've got it. I've had it nine days. It's very hot."] },
  tangle: { any: ["Mind the roses.", "They mind you."] },
};
export const LAIR_AGAIN = { landlord: ["You still owe me."], captain: ["You're on my list. Twice."], undertow: ["Back in, then."], umber: ["You again. Good. It's still very hot."], tangle: ["You left a bit of sleeve here."] };
export const LAIR_WON = { landlord: "He goes indoors and pulls the curtain. You hear him start a letter.", captain: "He falls in. Then he falls over.", undertow: "It goes out. It doesn't come back in.", tangle: "It lets go of everything at once.", umber: "He sits down." };

/* ---------- the top ---------- */

export const TOP = {
  umber: ["You'd better have it, then.", "It's hot."],
  roll: "Is that a roll?",
  her: ["He didn't take it. I put it out.", "Something was coming.", "Then it just sat down, in the dark."],
  stands: ["You light the lamp.", "Every hill lights up, all the way home.", "Then one of the hills stands up.", "\"Ah,\" says Umber."],
};
export const ENDS = {
  home: { name: "He's home", words: ["He goes round once, and lies down. It fits.", "\"Is it dangerous?\" says the Queen.", "\"It's asleep, Mum.\"", "\"Pond man,\" says Pip."], lines: ["Somebody left a light on for him, a thousand years ago.", "It only needed lighting."] },
  all: { name: "Everybody's home", lines: ["He's asleep round the tower, with every town on the road lit behind him.", "The whole kingdom's having breakfast on him. He hasn't noticed."] },
  driven: { name: "The light's back on", words: ["Everybody cheers.", "Not Becalyn.", "The bell goes back down the road, quieter and quieter."], lines: ["The kingdom's safe. There's one hill fewer to look at.", "He was very careful where he put his feet."] },
};

export const CARRIED = ["Something picks you up.", "Very carefully."];
export const WAKE = ["Your own bed. There's grass on the blanket.", "Your own bed. Somebody's put your boots together, neatly.", "Your own bed. The whole room smells of rain.", "Your own bed. There's a very large, round dent in the garden."];
export const STRETCH = { name: "The sun's gone down", lines: ["That's as far as the road goes today."] };
export const BIRD = ["A paper bird. It got lost on the way to you.", "Another one of hers."];
export const HOUSE = ["Nobody in. Something smells good, though.", "\"We're not in!\" says somebody.", "Locked. There's a note: BACK IN A MINUTE. It's very old.", "They've left the washing-up. You look away."];
export const GOOSE = ["Honk.", "HONK.", "Honk?"];
export const CART = { off: ["Hup! Bit heavy today, the sand.", "And we're off."], tea: ["Whoa. Tea.", "Tea time. It's always tea time somewhere. Here."], found: "There's somebody in my sand!", ready: "All aboard that's not aboard!", there: "This is as far as I go. It's all desert after this. It was all desert before." };
