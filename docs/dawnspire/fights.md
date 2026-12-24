# The Long Road to Dawnspire: fights and cards
How fights, cards, monsters and win rates work. Rewritten Dec 23 for the second playthrough. Try a fight alone at `fight-test.html`. Where this and the code differ, the code is right.

## How a fight feels
1. **Meet:** from behind you get 1 more energy and 2 more cards. Seen or jumped, 1 less energy and 1 less card.
2. **Read:** every creature has three or four moves in a fixed order, and shows the next one.
3. **Build, then pop:** 2 to 3 turns for creatures, 4 to 6 for bosses.
4. **Lose fair:** nothing hidden except your draw. The end screen says what got you.

You can run from anybody but a boss. Everybody gets one swing, and there's no prize. Past turn 16 everybody tires.

**One difficulty.** Story mode is for looking around: they have half the HP, and if you fall it says Game over, you get up, and say "Never mind!"

## Win rates
Whole runs by made-up players on the game's own rules. Normal difficulty, Dec 23. Share of runs past each boss:

| Player | 1 | 2 | 3 | 4 | 5 | Wins |
|---|---|---|---|---|---|---|
| Knows the game, sneaks up 4 times in 10 | 90% | 73% | 53% | 34% | 23% | **19%** |
| The same player, never sneaking | 86% | 70% | 40% | 23% | 14% | **11%** |
| Plays well, but takes cards and offers blind | 82% | 34% | 8% | 0% | 0% | **0%** |
| Plays sensibly on the real map, never sneaks | 93% | 60% | 30% | 18% | 10% | **10%** |

- **On the starting deck alone,** with no card picked up, a sensible player gets past the first boss 7 times in 10. Weakest are the wriggling and humming bags, at 4 or 5 in 10.
- **Every run can be won:** all 100 roads tried, most by the second go, the worst by the thirteenth.
- **By deck,** wins run from 13% (Somebody else's) to about 28% (wriggling).
- **A full run** is about 17 fights, 7 minutes of walking, 25 cards and 6 keepsakes.
- **They aren't people.** The real numbers come from friends playing.
- **Changing a card or a creature?** `node tools/dawnspire-sim/run.mjs knowing normal 200`, then `SNEAK=0.4 LEVEL=1 stretch.mjs knowing normal 75` for the real map, which is a few wins in 100 harder than the simulator (LEVEL=1 is a first morning, 20 is everything unlocked), then `winnable.mjs 25`.

## Starting decks
Three hang on the wall, dealt by the seed. Yours brings its own family of cards: nearly half of what you're offered on the road is from it, and most of the rest from two other families the road has picked.

| Deck | Finds more | Plan | Catch | HP |
|---|---|---|---|---|
| The candle bag | Embers | Set things alight, pile it on, then stand back | Hardly any block | 80 |
| The tin bag | Iron | Big block, and a shield you can hit people with | Loud Shoes in the deck | 84 |
| The wriggling bag | Company | Friends stand in front and do the hitting | No stamina | 56 |
| The humming bag | Storm | Lots of little cards, all at once | Every hit is a small one | 56 |
| The trapper's bag | Snares | Set traps, look innocent | Weak if they never swing | 64 |
| The bag of nettles | Briar | Grow thorns, and let them hit you | They do have to | 78 |
| The cold bag | Frost | Chill them slow and soft, then shatter them | Takes a turn to get going | 82 |
| Somebody else's bag | Bad ideas | Strong and dark | Heavy Heart in the deck | 104 |
| The kitchen drawer | Sharp things | Sharp things, sharpened, one after another | Nothing to hide behind | 74 |
| No bag at all | Anything | Five cards, 40 coins, 1 more energy every turn | Only while the deck stays small | 70 |

## Cards
158 of them. Power rises with distance:

| Stop | Uncommon | Rare | Already better | Legendary |
|---|---|---|---|---|
| 1 | 14% | none | none | none |
| 2 | 26% | 2% | 5% | none |
| 3 | 36% | 6% | 12% | under 1% |
| 4 | 42% | 12% | 22% | 1% |
| 5 | 46% | 18% | 30% | 1% |

- **Bosses leave** an uncommon or better, then a cornerstone, then a card and a keepsake each.
- **Things add up.** Cards make each other bigger by adding. Anything that doubles is rare.
- **Search:** some cards let you take one from the draw or discard pile. The same ones show once, with how many.
- **Nothing takes a card away as a prize.** Only people, fires and shops do that, and shops charge 20 more each time.

| Family | Cornerstone | What it does |
|---|---|---|
| Embers | The Long Burn | Burn goes up each turn, not down |
| Iron | The Keep | End your turn, everybody takes your block |
| Company | Everybody In | Five spaces, and whoever joins attacks straight away |
| Storm | The Old Storm | Every second card makes all your hits 1 bigger, all fight |
| Frost | Dead of Winter | At 10 chill it freezes solid, and the next hit does triple |
| Briar | The Rose Queen | Your thorns hit all of them, every time |
| Snares | The Perfect Plan | The first trap to go off each turn sets itself again |
| Sharp things | Grandmother's Sword | Each kill adds 3 damage, for good |
| Bad ideas | Bad Company | Each Status card you carry adds 3 to every hit |

## Status cards
They sit in your deck between fights, from marked hits, an ultimate at full size, or your own greed.
- **Play it and it's gone for good:** Bruise, Cold Feet, Butterfingers, Loud Shoes, and Bad Penny for 15 coins.
- **Gone by themselves:** Torn Page (throw it back for 12) and Toad (it was your card a minute ago).
- **The worst three stay:** Heavy Heart, Second Thoughts, Jinx. Playing one only puts it away for this fight.
- **Somebody holy,** about once in three runs, clears the lot and fills your HP.

## Types: seven, and no chart
Every creature has its own weak spots, found by hitting it, and shrugs off one type (a boss, two). Double, normal or half.

| Type | What it does |
|---|---|
| **Crush** | Breaks shields |
| **Pierce** | Goes past shields and block |
| **Fire** | Burns |
| **Ice** | Chills, so they hit softer |
| **Lightning** | Jumps to the next one for half, reaches flyers |
| **Dark** | Strong, and costs you a little HP |
| **Growth** | Starts small, grows each turn |

## Weather
It counts for both sides, and nothing resists it. Rain: Lightning does double. Sun: Fire. Snow: Ice. Wind: burn jumps to whoever's beside it. Fog has no rule in a fight, it's how far they see on the map. Three rare cards bring weather of their own.

## Bosses
| Boss | The one idea | What you do about it |
|---|---|---|
| **The Landlord** | Takes your cards as a deposit | Hurt him and he pays out, or pay him off |
| **The Undertow** | Water covers more of your hand each turn | Weak spots push it back |
| **The Tangle** | Ties your cards up | Fire or a big hit cuts them loose |
| **The Pond Man** | Sends back a ripple for every card you play | A few big cards, or a wall |
| **The Asker** | Asks for one thing a turn | Do it and she's open for double |
| **The Two Kings** | One gets up while the other stands | Take them down together |
| **The Straw King** | Copies your last card | End on something harmless |
| **The Mill** | One more swing every turn | Enough damage in one turn jams it |
| **Lord Umber** | Puts the lights out and eats your energy | The torch |
| **The First Warden** | Shows its whole round, and speeds up | Break off the move you like least |
| **Gloam** | Turns your cards into toads | Pay 1 to get one back |
| **The Demon Princess** | One eye, and more arms every time. Three stages: arms folded, arms loose, somebody pulling back | Break the wall, hurry, then hit it only while the eye's open |

The Captain, the Bookwyrm and the Cellar Mother work too, but Lord Umber always has the castle, so they've no place on the road for now. A boss or creature isn't dealt until it's drawn. New creatures are listed in `foes.js`.

## Clothes
Head, back, hands, feet, one piece each. A new one replaces the old one, and the screen says which before you take it.

| | Piece | What it does |
|---|---|---|
| Head | Paper Crown | Summons attack twice, your own hits do 2 less |
| Head | Magician's Hat | Every third Spell happens twice |
| Head | Black Veil | Status cards cost nothing and draw a card |
| Back | Heavy Cloak | Block stays between turns, draw 1 fewer |
| Back | Bramble Cape | Thorns double while you've no block |
| Back | Moth Cape | 2 more cards on turn one, seen from 1 tile further |
| Hands | Trapper's Gloves | Traps go off twice, Charms are free |
| Hands | Odd Gloves | Your first Strike each turn is free |
| Feet | Felt Slippers | Seen from 1 tile less |

## Levels: what one run leaves for the next
A bar fills after every run, won or lost. 20 levels, each with two or three cards, a keepsake, and whatever the road lets in. Never strength. Seed codes carry the level, so a friend gets the same road.

## Light, smoke and frost
All in dots, the map's way: `dots.js`. Nothing's half see-through.

## What only a person can tell us
- Is a good card a thrill, or only a bigger number?
- Can you learn a creature's pattern in one run?
- Which deck feels like nothing special?
- Do the sounds sound right?
