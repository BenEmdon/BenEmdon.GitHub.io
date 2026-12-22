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

/* ---------- the towns ---------- */

// open: how they start, one a run. more: if you tap them again.
export const PEOPLE = {
  "sand-merchant": { open: [["Sand! Fresh sand!", "No? It's very good sand."], ["You'll want something from here.", "Everybody does, after the ogre."], ["Two for one on sand today. And every day."]], more: [["I bought the desert. Nobody told me it moves."], ["If the wind drops, stand behind something."]], again: [["You! You never paid for the sand in your boots."]] },
  "hat-seller": { open: [["Four hats. One's cursed.", "No. Yes. I forget."], ["That's not a hat, that's my lunch."], ["You've got a lovely head for it. For what? For on."]], more: [["The cursed one's the nice one. It's always the nice one."], ["I sold one to an ogre. He cried. Happy crying, I think."]], again: [["You've got the same head as last time. Good. I like that head."]] },
  sweeper: { open: [["Nearly done."], ["If the wind would stop for ONE minute.", "I'd be finished by Thursday."], ["There's a whole street under here. I'll find it."]], more: [["Forty years. I've nearly found my own front door."], ["The big round pond? That's always been there. So have the little ones."]], again: [["Nearly done. Again."]] },
  harbourmaster: { open: [["Have you got a permit?"], ["You can't tie that up here.", "What do you mean, tie what up?"], ["Name? Business? Weight of shoes?"]], more: [["The bell rings twice a day. Nobody knows who put it there. It's not on my list."], ["The Landlord owes this harbour nine years of rent. I'm not going to ask. YOU ask."]], again: [["You again. Have you got a permit for that?"]] },
  fisher: { open: [["Shh. He's nearly fallen for it.", "Been nearly falling for it since March."], ["Have a go. When it dips, pull."], ["I had one THIS big. It had me, actually."]], more: [["It's low tide till the bell. Then it isn't."], ["My gran caught a boot here once. Still wears it."]], again: [["The fish were asking after you."]] },
  "bait-seller": { open: [["Worms, wiggly. Worms, thinking about it."], ["Everything on this stall is alive.", "Except the potions. Probably."], ["You look like you fight things. Buy something."]], more: [["Crabs hate being hit when they're showing off. That's not advice, that's just rude of them."], ["If it glows, drink it second."]], again: [["You still smell of last time. It's a compliment."]] },
  "net-mender": { open: [["Forty holes. Each one's a story.", "They're all the same story. It's a crab."], ["Mind the net. Mind the OTHER net."], ["If the sea comes in, just wait. It gets bored."]], more: [["You can walk on the boats if you ask nicely. Or if you just do."], ["There's a ship on the beach that says PRIVATE. That's him."]], again: [["You've got a hole in that. Hold still. No? Suit yourself."]] },
  carpenter: { open: [["Mind the plank.", "Mind the OTHER end."], ["I built this whole town out of one tree.", "It doesn't know yet."], ["Measure twice, cut once.", "Then measure the finger."]], more: [["Nobody goes to the round pool after dark. It hums."], ["If a path grows shut behind you, it's only being polite. It thinks you're staying."]], again: [["You're the one who doesn't duck."]] },
  "moth-seller": { open: [["We're open. We're only ever open at night.", "Is it night? It's usually night in here."], ["Everything's half price.", "I ate the other half. Wool."], ["Is that a lamp? Is that a LAMP?", "Sorry. I'm fine. I'm at work."]], more: [["We hang chimes on the right way out. For friends. And for people who listen."], ["We used to go up to the tower, all of us, every night. Somebody turned it off. We don't talk about it. We're talking about it now."]], again: [["I remember you. You were warmer."]] },
  maid: { open: [["Two hundred windows up at the castle.", "I'm on my holidays. I counted yours. Nine."], ["Don't step there. Or there.", "You can step there."], ["His lordship's off his food. Says he's eaten something hot."]], more: [["He hasn't been warm-hearted in years. Now he is. You can see it through the coat."], ["The dust up there's all on one side. Like something leans on the tower."]], again: [["You've brought the outside in again."]] },
  innkeeper: { open: [["I've a room with a view of the castle, or a nice one."], ["Last orders!", "We're called that. It's also last orders."], ["Kitchen's closed.", "There's soup. There's always soup. Sit."]], more: [["Two bridges, one door. Nobody's ever left without paying. They have left without shoes."], ["Beam comes round every minute or so. We've got used to it. We blink together."]], again: [["Same table? You haven't got a table. Same floor?"]] },
  gardener: { open: [["That's a big footprint for a small hedge.", "I've put roses round it."], ["Don't talk to the roses. They get ideas.", "They got one last year. It got a captain."], ["I'm not hiding. I'm weeding, quietly, behind this."]], more: [["Four little ponds, one big one. Same all down the road. I just mow round them."], ["Hay's good this year. You could lose a cow in it. I've lost a cow in it."]], again: [["You trod on my leeks. I know the boot."]] },
  "old-lord": { open: [["I was invited to Umber's birthday.", "I've been on my way since his last one."], ["My grandfather said the light was for a guest.", "We never asked who. Rude, I thought."], ["Is this the queue? It feels like a queue."]], more: [["Umber? Good man. Terrible liar. Goes red. You'll see."], ["\"We'll leave a light on.\" It's carved over a door somewhere. Very hospitable. Very old."]], again: [["Ah. The baker's child. No? The baker's bread, then."]] },
  cook: { open: [["You're not on the list.", "Nobody on the list ever comes. Sit down."]], fed: ["Eat that. I don't want to know."], more: [["There's more. There's a lot more. He ordered for two hundred."], ["The princess comes down for rolls. She says they're not as good. She's right."]] },
};
export const DANCERS = ["Don't stop. If you stop you have to talk to somebody.", "It's his birthday. Nobody's told him we came.", "One, two, three. One, two, sorry, three."];
export const TRAVELLERS = {
  witch: { open: [["I'm on holiday.", "If anybody asks, I'm a different witch."], ["I turned somebody into a frog here once. He says he prefers it."], ["Don't drink that. Oh, you weren't. Good."]], more: [["Shadows don't mind being hit. They mind being SEEN."], ["I can tell your future. You're going to ask me again."]], again: [["You were taller in the other ones."]] },
  peddler: { open: [["I walk both ways. Business is better this way.", "Everybody's going the other way."], ["You're going TO it? By choice?"], ["I sell to both sides. The other side has worse manners and better change."]], more: [["There's a nice bench coming up. Sit on it. People never do."], ["That tower was lit my whole life. You don't look at a thing like that. Then it's off."]], again: [["You owe me nothing. It's unsettling."]] },
  "old-knight": { open: [["I've fought worse than that goose."], ["In my day the monsters queued."], ["I'm not lost. I'm retired in this direction."]], more: [["Get behind them. It isn't cheating. It's tactics. It's a bit cheating."], ["I had a horse. He outranked me."]], again: [["Ah! You! Remind me."]] },
  beekeeper: { open: [["They're very calm today. Don't say \"wasp\"."], ["Four hundred bees. Three I don't trust."], ["Stand still. Not for them. I just like company."]], more: [["Bees all point at the tower. They did when it was lit. They still do."], ["Honey? For the road? No, I'm asking if you've got any."]], again: [["They remember you. That's either good or it's bees."]] },
  osk: { open: [["I came the quick way. There was a cart.", "You could've come in the cart."], ["I've been here for hours. Very brave hours."], ["Tell people you saw me here. Tell my mother."]], more: [["She used to look at that hill for hours. Said it was looking back."], ["If I had your bag I'd go up there myself. Don't give me your bag."]], again: [["We've got to stop meeting where it's safe."]] },
};
// Two people who are funnier together.
export const DUETS = {
  seaside: [["harbourmaster", "Have you got a permit?"], ["fisher", "They've got a bird."], ["harbourmaster", "Have you got a permit for the bird?"]],
  desert: [["sweeper", "Nearly done."], ["sand-merchant", "Fresh sand!"], ["sweeper", "I will fight you."]],
  forest: [["carpenter", "Mind the plank."], ["maid", "I minded it."], ["carpenter", "Mind the other end."], ["maid", "Ow."]],
  field: [["innkeeper", "Last orders!"], ["old-lord", "I'll have what I had."], ["innkeeper", "You had a lie down."]],
};
export const CHEERS = ["It's ON!", "Oh, that's my house!", "I can see my feet!", "Who's paying for that?", "Ooh."];
export const LIT = { desert: "Nearly's lit. You can see it from the road behind you.", seaside: "Low Damp's lit. The whole bay's gone gold.", forest: "Underbough's lit. The moths are beside themselves.", field: "Last Orders is lit. You could see it from the castle. They can." };

export const LAMP = {
  dead: "Dead, and dry as a biscuit.", tag: "There's a new tag on it: DO NOT LIGHT. BY ORDER.", locked: "It's got a lock on. Somebody here has the key.",
  ask: { desert: "The oil's 35 coins. Light it and Nearly will turn up for you later.", seaside: "The oil's 35 coins. Light it and Low Damp will turn up for you later.", forest: "The oil's 35 coins. Light it and Underbough will turn up for you later.", field: "The oil's 35 coins. Light it and Last Orders will turn up for you later." },
};
export const JOBS = {
  plank: { start: ["Lamp key? Hold this end first.", "Don't move. Don't even think left."], moved: ["You moved. It's fine. It's a shelf now."], done: ["Perfect. Best end-holder I've had.", "Key was in my other apron. Here."] },
  goose: { start: ["The lamp key's on a string.", "The string's on the goose."], done: ["It LET you?", "Keep the key. Keep the goose. No? Worth a try."] },
  cat: { start: ["The lamp key? The cat's got it.", "The cat's had it since spring."], done: ["You CAUGHT it? Keep the key. Please."] },
  permit: { start: ["Lamp key? You'll need three names on a form.", "Any three. Not the goose."], sign: ["sweeper"], done: ["Three names. All spelled wrong. Perfect.", "Here's your key."], after: ["Your forms are in order. I'm not used to it."], names: { fisher: "Fine. It dips, I sign.", "bait-seller": "I'll sign anything. I've signed worse.", "net-mender": "There. That's my name and that's a bit of net." } },
};

/* ---------- on the road ---------- */

export const HEARD = ["It said something. You're not sure it was hello.", "Something heard that."];
export const SEEN = { behind: "You got there first.", seen: "Seen!", ambush: "It was in the grass the whole time." };
// Under the name of anywhere the sun doesn't get to.
export const SPOOKY = ["Something giggled. It wasn't you.", "Nobody's here. They're all being very quiet about it.", "Even the goose won't come in here.", "Somebody's humming. They stop when you do."];
export const SPOOKY_TOO = { forest: ["The trees were further apart a minute ago.", "Mind the mushrooms. They mind you."], field: ["The scarecrow waved. There isn't a scarecrow."], halls: ["Forty chairs. One of them's warm."], cellars: ["Drip. Drip. \"Drip,\" says somebody."], dawnspire: ["The stairs creak before you step on them."] };

export const TIPS = {
  sight: "The gold floor's where it's looking. Stay off it.", behind: "It hasn't seen you. Walk into its back and you go first.", grass: "Tall grass. Nobody sees you in there unless they're right on top of you.", pebble: "Throw a pebble and it'll go and look.",
  gust: "When the wind blows, nobody can see a thing. Go!", tide: "That's the bell. The sea's on its way back.", boats: "Step on when it comes past.", sand: "The wind digs one door out and buries the other.", watcher: "The big eye can't touch you. It just tells everybody.", dark: "You can't see much. Nor can they.", torch: "Torch up, you can see, and so can they. Put it away to creep.", mirror: "Turn the mirrors. That stone eye wants the sun.", lamps: "Light every stand and the gate goes up.", fork: "Two ways on. The signs say what's what.",
  briar: "Two ways round. Step on one and the other grows shut.", chimes: "Every way out looks the same. Only the right ones ring.", beam: "The light from the castle finds you, and then everybody does. Get behind something.", barley: "You can't see them and they can't see you. Watch for the barley moving.",
  candles: "Snuff the candles. They can only see what's lit.", glim: "Light's the danger up here. Keep to the dark, and put your torch away.", tray: "Take the tray. Nobody looks twice at somebody with a tray. Keep moving, though.", levers: "The lever moves the water. Crates float up in one place and go under in another.",
  surf: "The sea's drawing back. That means it's coming. Get off the wet sand!", shell: "The sea leaves things. It wants them back, so be quick.", arches: "Old doors in here open for light. Turn the mirrors till it lands on the stone eye.", shore: "Wet sand's where the waves reach. The dry bit in the middle is safe from the sea, if nothing else.", caravan: "Nothing to hide behind but the cart. Climb in the back.", cart: "Nobody looks in the cart. Except when he stops for tea. Then get out and hide.", cliffs: "Keep off the nests. Gulls tell everybody.", nest: "That's the whole bay told.", treetops: "Up a ladder and over their heads. They walk about underneath. Walk, don't run: it creaks.", creak: "Creak. They heard that.", river: "The rafts go round and round. Tap one to get on, and tap the bank to get off.",
  wolf: "Your hands go straight through it. There's a light at the far end.",
};
export const SURF = { coins: ["The sea's had three coins off you. It says thanks.", "Three more. It's saving up for something.", "The sea again. You're practically married."], pebble: "It took your pebble. It's got loads.", nothing: "It went through your pockets and gave up.", bottle: ["A bottle, with a note in it: \"WRONG BOTTLE, SORRY.\" And some coins.", "A bottle, with a note in it: \"If found, please throw back harder.\"", "A bottle. The note says \"HELP\", then underneath, \"never mind.\""] };
export const FINDS = {
  lid: "Somebody's awake.",
  chest: { coins: "Coins. Slightly damp.", heart: "A pie. Still warm. Best not to ask.", cards: "Something for your deck.", keep: "Somebody was keeping this.", wear: "Clothes! And they fit.", rare: "Oh, that's a good one." },
  hum: "It's humming. Something nearby is humming the same tune.", hummed: "It stops humming. Everybody else starts.", torch: ["You found a torch! It's on fire.", "That's the good part."], wolf: "It goes straight through him. He doesn't go straight through you.",
  wrong: ["The same clearing. That tree was on the left. There's a coin or two in the moss, though.", "This again.", "You wave at the tree. It's been a while.", "Definitely not that one, then."],
  woke: "The light wakes somebody up. Somebody was having a lovely sleep.", tray: "A tray of drinks. You work here now.", drink: "Is that for me?",
  statue: ["You leave a coin at its feet.", "It's holding your coin. It wasn't holding anything before.", "A small stone figure with its hands in its lap. It looks like it's waiting to be asked."],
  swim: "You swim back. Your boots will never be the same.", soup: ["The soup's hot. Nobody's here.", "You have the soup. You leave a coin."], toe: "It's a toe-print. You could park a cart in it.", marbles: "A great many marbles. Somebody's been missing these.", hatch: "It's tidier than it looks from outside. He's got curtains.",
};
export const SIT = { desert: "You sit on the steps. A ball of fluff sits down too.", seaside: "You sit. A boat goes by with somebody asleep in it.", forest: "You sit. Fireflies come up out of the pool, one at a time, to have a look at you.", field: "You sit. The whole field breathes in, and out.", halls: "You sit. Nobody asks. It's the nicest chair you've sat in all day.", cellars: "You sit. A lost boot floats past. Then the other one.", dawnspire: "You sit, and count the lamps you lit, all the way back.", done: "You've had your sit. The road's still there." };
export const POST = { ask: "The owl will take one card home for you. It won't be in your deck any more.", open: [["Letters? Parcels? Regrets?"], ["I can take one thing home for you.", "Just the one. I've got a system."], ["Hoo. Sorry. Who. Who's it for?"]], done: [["It'll be on your doormat when you get back."], ["Second class. I'll walk."]] };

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
export const WAKE = ["Your own bed. There's grass on the blanket.", "Your own bed. Somebody's put your boots together, neatly.", "Your own bed. The whole room smells of rain.", "Your own bed. There's a very large, very round dent in the garden."];
export const STRETCH = { name: "The sun's gone down", lines: ["That's as far as the road goes today."] };
export const BIRD = ["A paper bird. It got lost on the way to you.", "Another one of hers."];
export const HOUSE = ["Nobody in. Something smells good, though.", "\"We're not in!\" says somebody.", "Locked. There's a note: BACK IN A MINUTE. It's very old.", "They've left the washing-up. You look away."];
export const GOOSE = ["Honk.", "HONK.", "Honk?"];
export const CAT = { run: "It's off.", got: "Got it! It gives you the key, and a look." };
export const CART = { off: ["Hup! Bit heavy today, the sand.", "And we're off."], tea: ["Whoa. Tea.", "Tea time. It's always tea time somewhere. Here."], found: "There's somebody in my sand!", ready: "All aboard that's not aboard!", there: "This is as far as I go. It's all desert after this. It was all desert before." };
export const FISH = { wait: "Wait for it...", early: "Too soon. It looks at you.", late: "Gone. It left you a bubble.", got: [["A fish! You swap it for 14 coins.", "coins"], ["A boot. There's a whole pie in it.", "heart"], ["Another boot. Now you've got a pair, and 14 coins.", "coins"]] };
