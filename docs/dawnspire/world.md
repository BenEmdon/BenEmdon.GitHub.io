# The Long Road to Dawnspire: world and story plan
The world, the people and the story. **The code is newer than this in four places:** road towns are caravan camps with a bonfire in place of the lamp (`camps.js`), everybody you meet is a shop or an event with choices (`events.js`), words show in one box at the bottom and never over heads, and side paths are kept short (`SIMPLE` in `road.js`). Numbers in brackets point at reference pictures that aren't in the repo.


## The road since the second playthrough (Dec 23). This wins where it differs from the rest of the page
1. **Home.** You start inside the castle. `HALL`: grey brick, windows only in the side walls, knights between them, a blue carpet, no fireplaces. The King and Queen are worried about Becalyn and ask you to go. Then the hedge garden (`GARDEN`, `hedge.js`).
2. **Every area:** its road, its temple (`TEMPLES`, dressed by `sanctum.js`), whoever's in the innermost room, a camp of wagons (`camps.js`, each laid out its own way). Leaving the camp starts a new chapter, with the road and its marks: tall for a boss, middling for a temple, red for a camp.
3. **Order:** four areas, Lord Umber's castle, Dawnspire. At the top the wizard, then the lamp is lit (a comic page).
4. **Home again, on foot.** She walks two steps behind you. Her shadow falls ahead of both of you, grows, and has too many arms. It gets darker. On the bare hill she's the last fight. Cured, she comes home to breakfast.
- **Weather** comes from the seed and the place: `SKIES` in `road.js`. Rain, fog, snow, sun and wind each change a fight and the look of the ground. None indoors.
- **Fires:** once you've got the torch (area 3 on), a temple may be dark until its fires are lit, and Lord Umber's chapel wants them in the order of the dots. Never two such rooms running.
- **The lamp sister** turns up on about a third of roads: a blessing (heals, takes status cards off you) or a good card.
- **Dithered light** is how anything soft is drawn on the map: beams, leaf shade, mist, snow, lamp glow, her shadow. Baked once, then only moved.
- **The Wardens** (`wardens.js`, look `temple-wardens`): Dawnspire's temple. They stand on their plates and turn their heads. Their sight is six squares long, seven wide at the end, two longer with your torch out. Dots show where one looks next. Never seen, the chest opens. Seen once, it locks and the next one looks your way. `sneak.mjs` checks every room can be done unseen.
- **The torch** comes out in the dark and goes away in the light by itself. Draw the hero with `inHand(run)`, never `run.wear`.
- **The story** is full screens, a tap for the next, dissolving in dots. Words in `PAGES` (`story.js`), pictures in `SCREENS` (`comic.js`), a plain one from `cuts.js` until there's a drawing.
- **Her shadow** is `shadow.js`: too tall, then arms, then more of them.
- **Checks:** `node tools/dawnspire-rooms/check.mjs 90`, `walk.mjs 12`, `events.mjs`. Slowed four times, a walk through 13 rooms had no pause over 60 ms.

## The idea
One road, one tower at the end of it, one day and night to get there. You're a tidy young villager who takes the bakery's rolls round every morning. You leave at sunrise with your satchel and nothing else, find the torch on the way, and reach the top just before dawn.

**Dawnspire** is the tower over Lord Umber's castle. Its great lamp lit the whole road, and it's been out for nine nights. You can see the tower from everywhere, a bit bigger each time.

**Keep it simple.** Each area has one thing to look at and one rule. Each person and monster has one big shape. Open floor, soft edges.

**How it feels.** Like a warm hand-drawn film. Mood only, everything in it is our own. Places look lived in: washing out, soup on. Wind, water and grass move by themselves. People are odd and kind. Every monster has a reason. Once an area, nothing's after you at all.

## Words: how few
Few words, found as you explore, and sometimes a funny short line.
Two lines is fine. It's a script, so have fun with it.
- **A talk is a line or two,** in bubbles over their heads as you go by. If two people are funny together they get a short back and forth, four bubbles at most. You can always keep walking.
- **Want more?** Tap them again. Deeper things are something you find: look at an object, talk twice, read what the owl brings.
- **Rough budget:** 80 words in the opening, about 200 a run that you can't miss, the ending included. If a scene doesn't work with the words off, the scene's wrong.
- **How it sounds:** a detailed world with some depth, fun and light, like an afternoon show. Jokes come from who they are: orcs too polite, elves with all the time in the world, goblins who believe everything. History sits in things and nobody explains it. Scary is short. Nobody says they miss her. The baker keeps making the roll. You never speak, you hold things up.

## The opening, all of it
1. **Your room.** Early sun, the table set. You get up. No words.
2. **The bakery.** The baker hands you a cheese roll. BAKER: "That's ten I've made her now. One doesn't like to stop."
3. **Becalyn's doorstep.** Yesterday's plate is empty, and it's been washed. You put the new roll down. A paper bird flies into your boot, gets up, and does it again. It unfolds: "The light's out. It's complicated. Could you come? Bring a roll."
4. **The Queen, in her slippers, and the gate guard, leaning.** You hold up the bird.
   - QUEEN: "I can't wake four hundred people over a bird, dear."
   - GUARD: "Nine nights dark? I've had longer naps."
   - QUEEN: "You're having one now."
   - She looks at the hill.
5. **Pip, on the last wall, covered in crumbs.** PIP: "I ate the rolls. I washed the plate so you'd think she was back."
   - You hold up the bird. PIP: "I believe you. I also believe in the pond man." You get Pip's map.
6. **The road.** Green hills, one enormous cloud, you, very small. The title.

The smith's shed is on the way: three things on the wall, take one.

**If you tap them again, or look at things:**
- QUEEN holds out a card: "Having a lovely time. Do not come. Yours, The Princess." Then: "She's never once called herself The Princess."
- GUARD: "That hill? That's always been there."
- SMITH: "Whatever it does to you, it did to me first."
- The street lamp: "There's a nest in it."

From your second run it starts at the doorstep, and there's a bird, Pip and the road.

## Every run is different
The seed decides all of it, so two friends with the same seed get the same road. **Wick is always first, Dawnspire's always last.**

**A run:** Wick, three road areas out of four in any order, one of two ways into the castle, then Dawnspire. That's 48 different roads. Each area also has a few ways to explore it, which makes it 2,592, before the people, monsters and rooms change. A run always leaves out two places you'll meet next time.

| What | Pool | A run uses |
|---|---|---|
| Road areas | Desert, seaside, forest, big field | 3, any order |
| Ways into the castle | Halls (over the wall), cellars (up the drain) | 1 |
| Ways to explore | 3 for each road area, 2 for each way into the castle | 1 an area |
| Room layouts | 4 for each way, each can be flipped left to right | 3 an area |
| Side trips | 8, marked by a lost paper bird | 2 |
| Towns | One for each road area: Nearly, Low Damp, Underbough, Last Orders | 3 |
| People | 12 who live somewhere, 8 travellers who turn up anywhere | About 12 |
| Lines | 3 openers each, 2 for a second tap, 2 that remember you | 1 or 2 each |
| Monsters | 20 (seven bodies). Each area has 3 of its own and 2 visitors | 3 an area |
| Bosses | 5, then Umber | 4, then Umber |
| Quiet places | 1 an area, each with 3 small things that can happen | 5 |
| Something odd today | 8, below | 1 |
| Shops, chests, side ways | What's in them, and which room they're in | All drawn |

**Bosses go by road,** and no run has the same one twice. Every one of the 48 roads works (checked).

| Area | Who can be at the end |
|---|---|
| Desert | The Landlord (his shipwreck's on dry sand: "There was a sea when I bought it."), the Captain |
| Seaside | The Landlord, the Undertow |
| Forest | The Tangle, the Undertow in the round pool |
| Big field | The Tangle in the rose garden, the Captain |
| Halls, cellars | The Captain, the Undertow |

**Something odd today,** one a run, and you see it straight away:
1. **Rain.** Nobody hears you.
2. **Market day.** Every town sells one more thing.
3. **The goose is out.** It's in one room of every area, and it isn't on your side.
4. **Fog.** Everybody sees two tiles less, you too.
5. **New recruits.** One guard in every area waves you through.
6. **Washing day.** Sheets on lines everywhere, and you can hide behind them.
7. **Moth night.** They go for whoever's holding a light.
8. **Everybody's asleep.** Half the monsters are. Don't lift a chest.

**What stays put, so it still works in any order**
- **The sky goes by how far you've come,** not where you are: first area afternoon, second sunset, third night, castle midnight, Dawnspire the hour before dawn. Same tiles in three sets of colours.
- **So does how hard it is.** Monsters get their HP and second type from the stop, not the area. No Shadow monster before you have the torch.
- **The torch is always in the second area,** in the same blue cave, just before the boss, on the way everybody goes. Only the way in changes: behind a waterfall, down the palace well, inside the hollow stump, under the shrine.
- **Lamps** light with a key before the torch, and with the torch after.

**It remembers you.** Kept on your own device, never in the seed: runs, how you lost, which towns you've ever lit, endings seen, lines you've had. Nobody repeats a line until you've heard all of theirs.
- BAKER: "You look carried."
- LANDLORD: "You still owe me."
- GUARD: "Morning. Again."
- SMITH: "You didn't bring the last one back."

## Ways to explore: the same area, played differently
Each run should explore differently, so it plays like a new game. The seed picks **one way for each area.** Each way has one rule, its own rooms and its own trick. Sixteen ways, and a run meets five.

| Area and way | What you do | How it moves | How it sounds |
|---|---|---|---|
| **Desert: open dunes** | Dash while the gust hides you, get behind something before it drops | Sand streaks cross in columns | A whistle, then a roar |
| **Desert: buried ruins** | Only the roofs show. Down a ladder, through the cool rooms, up another. Every gust digs out one door and buries the next | Sand pours in, a doorway sinks a tile | Wind on top, drips and echo below |
| **Desert: the caravan** | Walk beside the sand merchant's cart and hide behind it. It goes when you go. It also stops for tea | The cart rolls one tile for each of yours | Little cart bells. When they stop, somebody's looking |
| **Seaside: low tide** | Run out for the chest and get back before the water does | The foam comes in a row at a time | A bell, then the hiss of water |
| **Seaside: high water** | There's no beach today. Step from boat to boat as they drift past | Boats go round a loop, one tile a beat | Bumping wood, creaking rope |
| **Seaside: the cliffs** | Ladders and ledges. Go near a nest and the gulls tell everybody | Gulls lift off, feathers come down | Wind, then screaming |
| **Forest: brambles** | Take one path and the other grows shut | Thorns close a tile at a time | Creaking, a snap |
| **Forest: the chimes** | Every way out looks the same. Moths have hung chimes on the right one. A wrong one brings you back, sometimes with a chest | The right chime swings, so it works with the sound off | One clear chime, louder the closer you are |
| **Forest: up in the trees** | Rope bridges over everybody's heads. Drop a pine cone to move them. Run and the bridge creaks | Bridges sag under you | Leaves, rope, a soft thud below |
| **Big field: the beam** | It sweeps from the castle. Haystack to haystack | A bar of light crosses in columns | A low hum that climbs |
| **Big field: tall barley** | It's over your head, so you only see a tile or two. Moving barley shows you them, and shows them you | Barley shakes along a line | Rustling, on the left or the right |
| **Big field: the river** | A raft takes you downstream. Lean left or right, jump off at the jetties | One tile a beat, whether you're ready or not | Water, then faster water |
| **Halls: candles** | Snuff them and guards see less. Torchbearers light them again | Light shrinks off the floor | A pinch, a hiss |
| **Halls: the party** | Umber's birthday, and nobody cancelled it. Carry a tray and they don't look twice, as long as you keep moving. Stand still and somebody asks you for a drink | Couples turn on the floor in squares | The band. It stops when you're caught |
| **Cellars: lamps and gates** | Light them all to go on. Each one may wake something | Gates climb a notch for each lamp | One note a lamp |
| **Cellars: the water** | Levers raise it and drop it. Crates float up and make a bridge, or drown the way you came | The waterline steps up the walls | A big wheel, rushing, quiet |

**Dawnspire keeps one way** (light is danger, the Shadows only see you where it's lit), so the end is something you get good at.

**The hour changes them too.** Third on the road is night, so desert ogres sit round fires, fishing boats carry lamps, and the barley's full of eyes. No extra drawing.

**Side trips that only turn up some runs.** Becalyn sent more than one bird. The others landed in the wrong places, and **a paper bird on the ground means there's a secret here.** Each one's a draft of the same letter: "Dear Mum, don't be cross." Two a run, from these eight:
1. Wick's well is dry, and there's a tunnel. It comes out past your first dangerous room.
2. A ferryman who'll row you past one room and its reward.
3. A walled garden. The key's in another area.
4. The night market under a bridge: three things, and you only see the wrapping.
5. The wreck's lower deck, with somebody asleep on the chest.
6. A little house with nobody in. Soup's hot. You can take the soup.
7. A dry footprint with stairs at the bottom.
8. The giant's own path, if you didn't wake him.

**Always fair**
- Every way has the same things on the way you have to go: three dangerous rooms with a card each, one town, one quiet place, the boss. So each run hands out the same number of cards whichever ways come up.
- What a run needs to be won is in those rooms or the town, **never in a secret.** Secrets are extra.
- Every way can be done with no torch, since any area can be first.
- Being seen costs you a fight, never the run. There's always one way through without the trick, longer and with more eyes on it.
- The computer walks every room in every way before a seed is allowed, along with the fights check.

**What they share, so the drawing list stays sensible**
- **One ladder:** ruins, cliffs, treetops, wells.
- **One set of floating things** (boat, raft, crate): high water, the river, the cellars' water.
- **One hiding tile an area:** the tall barley is only more of it.
- **One set of dark stone rooms** in different colours: ruins, blue cave, cellars.
- **The three bodies in pairs** are the dancers.
- **New for this:** a buried roof, the cart, the boat and raft, a rope bridge, a chime, a gull and nest, the tray, a water wheel, paper birds on the ground. About ten.

## The road (about 30 minutes for a win)
| Stop | Minutes | What's in it |
|---|---|---|
| Wick | 1 | The opening, one thing from the shed |
| Three road areas | 5.5 each | 3 dangerous rooms (one's a choice of two), a town, a quiet place, a boss |
| The castle, one way in | 5 | 3 dangerous rooms, a quiet place, a boss |
| Dawnspire and the roof | 7 | Shadows, a quiet place, Umber, the last stand |

Still 12 ordinary fights, 5 bosses and the roof, about 60 turns. **15 seconds a turn is a guess** until somebody's timed.

**What you see:** the desert is smooth dunes, then a still round lake. The seaside is pink cliffs, clear water and a town on stilts. The forest is a wood like a wall with one bright clearing (19743). The big field is barley and a river winding to the castle (19949). The halls are somebody's home (19920). The cellars are waterworks, one stream down through every floor (19930). Dawnspire's a tower as big as a cliff, with trees on it (19769).

## The quiet places
No monsters, hardly any music, no words. **Sit down** once for 8 HP, or let **the owl post one card home** so it's out of your deck for good. She's there with her lantern every time.

| Area | Where | What can happen while you sit |
|---|---|---|
| Desert | Steps of an orange palace in the lake (19736) | A ball of fluff sits down too, and follows you after |
| Seaside | A bench up on the pink cliffs (19944) | A boat goes by with somebody asleep in it |
| Forest | A ring of still water round old stones (19978) | Fireflies |
| Big field | A stepped shrine with one small stone figure (19748) | You leave it a coin. Next time you look, it's holding it |
| Halls | The kitchen at midnight (19920) | The cook gives you soup and doesn't ask |
| Cellars | Behind a waterfall (19741) | A lost boot floats past. Then the other one |
| Dawnspire | A window with a tree growing out of it (19769) | You count the lamps you lit, all the way back |

## Sneaking
- **Before the torch:** keep off the lit floor where a monster's looking, hide in grass, throw a pebble to turn heads, come up from behind to strike first.
- **The blue cave:** everything's blue except one warm light at the far end (20060, 19939). You creep past a Cave Wolf your fists go straight through, and grab the torch. Hold it up, fanfare, the screen warms, and now you can fight him on the way out.
- **After it:** torch up, you see the room and it sees you from further off. Torch away, you're hard to spot and half blind. It lights lamps and burns brambles, but the noise brings everybody near.
- **Desert is stop and go.** The watcher floats over the dunes, one big eye that sees all the way round (19883). It can't hurt you, but it calls whoever can. Its eye shuts when the wind blows.
- **The beach is a race.** Low way: wet sand, chests, tide. High way: dry, and everybody can see you.
- **The mossy giant** (19813), big field: asleep across the garden path. Sneak past and he moves the wall, and there's a chest. Wake him and he's the hardest thing there, for no reward.
- **Two ways through every room:** short with guards, or long and grassy with something in the grass. **Side ways:** one an area at most. Lift the chest and whatever's asleep wakes.
- **Sneaking pays** in HP, first strikes and chests. **It costs** the card and coins you'd have won.
- **Never stuck:** fall in anywhere and you swim back to the way in for 6 HP. Four of today's maps can shut you in for good. This covers them.

## Towns (no fights, a minute each)
Houses round one road and a dead street lamp. Oil costs 35 coins. **Light it and that town turns up for the last stand.** It also makes the roof harder. Every town sells one piece of clothing and one or two of the travellers are in, so what you can buy changes.
1. **Nearly** (desert, goblins). Half buried, and somebody's still sweeping (20030). Swap a card for a card. Job: the lamp key's on the cat, and the cat runs if it sees you.
2. **Low Damp** (seaside, frogs). All on boardwalks over the water (20035). Potions, traps, fishing. Job: three names on a petition take 20% off the Landlord, or the harbourmaster's thanks if he isn't in.
3. **Underbough** (forest, goblins and moths). In through a hollow stump to log cottages in the firs (19947, 20024). By day a carpenter upgrades cards. After dark, with your torch away, the moth stall glows and sells for max HP.
4. **Last Orders** (big field, everybody). An inn alone on an island in the river between two long bridges (19725). Bed, 45 coins: heal half, one more patrol in the castle.

**The travellers:** the owl (always), the peddler, the witch on holiday, Prince Osk, the cat, and three who'll come with you if you do them a favour: the old knight, the beekeeper, the goose. One of those three turns up a run.

The owl may give you a ticking parcel for Umber. Carry it and everybody sees one tile further. It costs him a turn, or sell it at any town for a strong keepsake.

**You look like the same ordinary person all the way.** You get stronger from what you carry, and it shows on you. The nine pieces are in fights.md, about three a run.

## Who lives here (no humans)
Nobody's kind is the bad one. Umber's staff come from every town.
- **Elves** live for centuries. **Orcs** are too polite. **Goblins** believe everything.
- **One kind of creature a place, no more:** frogs at the harbour, moths in the wood, and an owl who brings the post everywhere.

## Everything's on the grid
The overworld is a grid and has to look like one. So a room is a tile map and nothing else.
- **You can count the squares.** Paths, water, walls and grass start and stop on tile edges. No freehand curves.
- **Everybody stands on one tile** and moves one tile at a time. Big things take whole tiles: a house 2 by 3, the wreck 5 by 4, the Landlord 3 by 3.
- **What a monster sees is a set of whole tiles,** lit up. A hiding place, a door and a chest are one tile each.
- **The area rules move by the tile too.** The tide takes a row at a time, a bramble closes one tile, a gust and the beam cross in whole columns.
- **Sizes:** one screen is 11 wide and 12 high. About one room in four is bigger, up to 17 by 17.

## The story (the twist: the light was calling something)
It's mostly for us: what to build, draw and score. The player can miss nearly all of it and still get the ending.

**What you believe.** Lord Umber took the light and the princess with it. Nobody will help.

**What's true.** A thousand years ago something enormous and gentle lived curled up round the tower. It went for a very long walk. The people at Dawnspire told it, "We'll leave a light on," and they did, and nobody remembers who it was for.
- Now it's nearly home, and it's the size of a hill. The Queen's watched it get closer since she was small, and she's frightened. She sent Becalyn up to put the light out and told nobody.
- With no light to walk to, it lay down in the dark next to Wick. **It's the hill in the opening picture.**
- Umber's an old friend of the Queen's, so he took the blame. He swallowed the last of the flame to keep it alive, because a flame that old doesn't come back.
- Becalyn saw it lie down, and she's felt awful ever since. That's the letter.
- **Pip's right. The pond man's real.** The round ponds are his footprints, and the long road is the path he wore walking out.

**The pond man** is a hill with legs: grass and one crooked tree on top, mossy sides, round feet, a long plain face, tiny dark eyes and a bell. Slow, polite, much too big.

**Every time you lose,** no words: something picks you up, very carefully, and you wake in your own bed. It's him, every time. It's why every run starts in Wick.

### The clues
**In every run, all of them things you see:**
1. The hill in the opening picture.
2. The scribble on Pip's map. After the torch, **it's one place further along every time you look.**
3. He carries you home when you lose.
4. A round pond with four small ones along one side. Every area has one, on the way you have to go.
5. In the third area the ground shakes once, and everything on it hops. If you go back a room, the trees are lying flat.
6. The groove worn all the way round the tower.
7. Becalyn's two lines, before the lamp's lit.

**Bonus, if you look:** ten rolls but nine nights. "Do not light. By order," on a new tag on a very old lamp. The bell that rings twice a day in Low Damp and nobody knows why. A hundred years of small crosses in the map room, each nearer. "WE'LL LEAVE" under the shrine, and "A LIGHT ON" over the lamp.

### The top of the tower
Umber sits down on the step, a lot smaller, coat buttoned wrong. UMBER: "You'd better have it, then. It's hot."
BECALYN: "He didn't take it. I put it out."
BECALYN: "Something was coming. Then it just sat down, in the dark."
You light the lamp. Every hill lights up, all the way home. Then one of the hills stands up.
UMBER: "Ah."

### The last stand
Five turns on the roof. He's trying to lie down where he always lay, and the tower's shaking to bits.
- **He never attacks.** You see his next move like anybody's, but it says "leans in", "shakes off the rain", "has a look at you". It hurts because he's huge.
- **The last Shadows** run up the tower to get away from the light, one a turn. Hit those as hard as you like, so a big deck still gets its big finish.
- **You can hit him too.** He flinches, and what he does next is worse.
- **One town you lit arrives each turn,** and you pick: throw everything at him, or hold the roof (block and healing).
- **Every lamp you lit makes him bigger,** because he can see better. More help, harder roof.

### The endings, a line or two each
1. **You drive him off.** Everybody cheers except Becalyn. The bell goes back down the road, quieter and quieter. The opening picture has one hill fewer until you put it right.
2. **You last five turns and never hit him.** He goes round once, lies down in the groove, and it fits. Sun up. The cavalry charges in and finds you all having breakfast. QUEEN: "Is it dangerous?" BECALYN: "It's asleep, Mum." PIP: "Pond man."
3. **The same with every town on your road lit.** From then on he's asleep round the tower on your title screen, and each town you've ever lit is lit there too. All four takes more than one run.

**On a tenth run** you know who the hill is. It's a harder roof with your best cards pointed away from him. The Queen's line changes: "Keep your voice down, dear. It's asleep."

**Cutscenes,** almost no words: waking up, the road (19731), finding the torch, crossing to the castle, the hill standing up, being carried home, the two endings.

**Bits of the script** (two or three like these for everybody)
- NEARLY. HAT SELLER: "Four hats. One's cursed." You point at one. HAT SELLER: "No. Yes. I forget."
- LOW DAMP. HARBOURMASTER: "Have you got a permit?" FISHER: "They've got a bird." HARBOURMASTER: "Have you got a permit for the bird?"
- UNDERBOUGH. CARPENTER, turning round with a very long plank: "Mind the plank." Then: "Mind the other end."
- LAST ORDERS. INNKEEPER: "I've a room with a view of the castle, or a nice one."
- OLD KNIGHT: "I've fought worse than that goose." GOOSE: "Honk." OLD KNIGHT: "I have not."
- THE CASTLE. RECRUIT: "Halt! Who went there?" CAPTAIN: "Before. You ask them BEFORE."
- THE LANDLORD: "That's MY sand on your boots. I'll have it back."
- FINDING THE TORCH: "You found a torch! It's on fire. That's the good part."
- THE GOOSE JOINS: "The goose is coming with you. This wasn't discussed."
- THE QUEEN, seeing the light: "GET MY BOOTS."

## Quiet and swell
Music starts with few instruments and grows with what you see and do. Three moods: **quiet** when it's empty, and at the start of every place; **full**, in the normal key, near people, a town, a chest or an NPC; **uneasy** when a monster's near, the same tune gone flat and slightly off, more so the closer it gets. If a town and a monster are both near, the monster wins. Below, Builds and Peak are full unless there's a monster in it.

The areas come in any order, so nothing here leans on what came before. The bell goes by how far you've come.

| Area | Quiet | Builds | Peak |
|---|---|---|---|
| Wick | Your room, the paper bird | Each person you show the bird to | The gate opens on the road |
| Desert | Empty dunes, wind | Every gust you cross | Nearly comes into view |
| Seaside | Low water, bare sand | The tide bell, water coming in | The town over the water |
| The blue cave | Water dripping, near silence | Two eyes opening | **The torch** |
| Forest | Under the trees, torch away | Brambles shutting behind you | The pool of light |
| Big field | In the barley, out of sight | The beam coming round | Dawnspire, whole, from the last rise |
| Halls | A dark hall, candles out | Candles relit, guards turning | The Captain's doors |
| Cellars | Still water, one torch | One voice for each lamp lit | The gate going up |
| Dawnspire | A clock and nothing else | Every ladder climbed | The great lamp, one deep bell, then a voice for each town on the roof |

Lighting a town's lamp takes its tune from one instrument to all of them. Side ways are nearly silent until you lift the chest. Being seen is a beat of silence, then the fight.

## Art list, most used first
O overworld, C cutscene. Sizes in floor tiles, frames in brackets. **★ is in the first slice.**
1. ★ **Hero, him and her** (O, 1 by 2): blonde elf, **empty hands**. Walk (4, four ways), hide (2), startled (1), throw (2), climb (2). Layers: body, clothes, hair, head, back, hands, feet. The torch is one more layer. **One look only,** no stronger body later: found clothes do that job.
2. ★ **Three bodies** (O): elf, orc broader, goblin shorter. Idle (2), cheer (1). Clothes and heads go on top. ★ Frog and owl heads. Later: moth.
3. ★ **Tiles** (O, 1 by 1, table below): desert and seaside first.
4. ★ **Lit floor** where a monster's looking (2). ★ **Hiding place** (rustle 3). ★ **Chest** (shut, shaking 2, open). ★ **Street lamp** (dead, catching 3, lit 4).
5. ★ **Gust, tide edge** (3). Later: bramble (4, burning 3), beam.
6. ★ **Towns:** one house in four colours, stall, sign, boardwalk, pier. Later: tree house, inn.
7. ★ **Well and cave.** Later: burrow, ladder, trapdoor, gate (4), lever (3).
8. ★ **Clothes:** Magician's Hat, Heavy Cloak, Felt Slippers. Then the other six.
9. ★ **Small:** cat running (4), parcel, petition, float, oil can. Later: goose (4).
10. ★ **Quiet places:** palace steps and lake, cliff bench, the owl's lantern, sitting down (1), the fluff (2). Instead of the dry canal and its bridges.
11. ★ **The torch:** icon, held up (2), flame (4). ★ **Scene** (C): finding it.
12. Later: **the pond man.** One big drawing for the roof, head and front feet, about a third of the screen: leaning in, flinching, eyes shut. A scribble for the map. The hill standing up (C) and the breakfast (C). You never see all of him while you're walking about, so no overworld version. He takes the place of Umber with no light.

**Tiles for each area.** Every area needs the same six: floor (2 kinds), path, solid edge, hiding place, one tall thing, one low thing. Path, edge and water each come as a set with sides and corners. On top of those:

| Area | Solid edge | Path | Hiding place | Tall, low | Its own tiles |
|---|---|---|---|---|---|
| ★ Wick | Hedge | Cobbles | Long grass | Tree, crate | Well, gate, shed door |
| ★ Desert | Sandstone step | Packed sand | Dry reeds | Palm, pot | Still lake, palace steps, gust streak |
| ★ Seaside | Pink rock step | Boardwalk | Sea grass | Post, lobster pot | Sea, wet sand, foam row, pier, cave floor and wall |
| Forest | Tree line | Leaf path | Ferns | Trunk, stump | Pool, bramble (open, half, shut, burning) |
| Big field | Hedge | Cart track | Barley | Haystack, trough | Beam |
| Halls | Wall with a cap | Carpet | Curtain | Pillar, chair | Window light, candle stand |
| Cellars | Brick wall | Flagstones | Dark corner | Barrels, crate | Black water, gate, lever, lamp |
| Dawnspire | Stone wall | Runner | Shadow | Bookcase, chair | Ladder, lit floor, dark floor |

## Music hooks
Every place has three moods, and night, the torch, the bell and both endings have their own. See `tunes.js` and `sound.js`.
