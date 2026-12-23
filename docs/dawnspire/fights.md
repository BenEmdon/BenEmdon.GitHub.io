# The Long Road to Dawnspire: fights and cards
How fights, cards, monsters and win rates work. Try a fight alone at `fight-test.html`. Where this and the code differ, the code is right.

## How a fight feels
1. **Meet:** from behind you get 1 more energy and 2 more cards. Spotted is normal. Ambushed is 1 less energy and 1 less card.
2. **Read:** every monster has one trick and shows it on turn one. You see its next move, and what's coming at you in total.
3. **Build, then pop:** 3 to 4 turns for monsters, 6 to 8 for bosses.
4. **Lose fair:** nothing hidden except your draw. The end screen says what got you.

You can run from anybody but a boss. Everybody gets one swing, and there's no prize.

## Easy and Normal
Same strength on both. Easy has less going on.

| | Easy | Normal |
|---|---|---|
| Monsters in a room | One or two | Up to three, but no threes before the fourth stop |
| Tricks | Gentler | Full |
| Rest | Heal 40% after a stop, 12 at a quiet place | 25% and 6 |
| Curses | None from monsters | Yes |
| Hiding monsters | None | One room in four |
| First time you fall | Somebody catches you, no price | A bargain: 15 HP and two curses |
| Ultimates | Two thirds size | Full size |

## Win rates
Whole runs, start to roof, by made-up players, walked on the real map with real fights. 150 runs behind each number, so give or take 4..

| Player | Normal, first run | Normal, everything found | Easy, first run | Easy, everything found |
|---|---|---|---|---|
| **Learning:** sensible, but one card in three is a mistake | 18% | 11% | 85% | 77% |
| **Sensible:** always plays the best single card | 25% | 21% | 91% | 85% |

- **Between the two is about 1 in 5** on Normal and a bit over 8 in 10 on Easy, after passive items got rarer.
- **Passive items:** about 3 from bosses in a run. The rest you work for: hard fights, dear shops, events with a price.
- **Getting past each stop on Normal:** 98%, 84%, 66%, 29%, 22%. The fourth stop is where most runs end.
- **A run** is about 17 fights and ends with about 22 cards.
- **One new thing at a time:** ordinary monsters can't curse you before the second area, and early prizes bring one new word at most.
- **Bosses:** the Undertow and the Captain end about as many runs as each other now. Meet a boss with under 40% of your HP and you catch your breath first, up to 40%.
- **What they play badly:** neither sneaks or finds a secret, and neither plans two turns ahead. They aren't people, so the real numbers come from friends playing.
- **Changing a card or a monster?** Run `stretch.mjs` again, with `LEVEL=1` and `LEVEL=20`.

## Every run can be won
- **Tested:** the strong player beat all of 160 roads on Normal within 60 tries, half at level 1 and half with everything found. Most took one or two. Of the last few, some fell when it kept trying and some didn't.
- **Matched:** a seed deals its monsters first, then the cards you'll be offered. Something in season hurts everybody you'll meet.
- **No fight goes on for ever:** past turn 16 everybody tires a bit more each turn, them twice as fast as you.
- **Main road only:** none of this counts on a secret, a shop or a side way.

## Types: seven, and no chart
Every creature has its own weak spots, one or two, and shrugs off one thing at most (a boss, two). Three results only: double, normal, half. A mixed bag does well.

| Type | What it does |
|---|---|
| **Crush** (Bludgeoning) | Breaks shields |
| **Pierce** | Goes past shields and block |
| **Fire** | Burns |
| **Ice** | Chills, so they hit softer |
| **Lightning** | Jumps to the next one for half, reaches flyers |
| **Dark** | Strong, and costs you a little HP |
| **Growth** | Starts small, grows each turn |

- **Found by hitting.** A weak spot is a "?" until you hit it with the right thing. Then there's a burst, and it's remembered for every run after, in that browser. It only changes what's shown, never how a road plays.
- **The torch** is in the blue cave at stop 2. Raising it makes every hit on a Dark creature count double that turn, and it's ready again after three.

| Creature | Double | Half |
|---|---|---|
| The Vulture | Pierce, Fire | Crush |
| Dune Ogre | Pierce, Dark | Crush |
| Teapot Crab | Crush, Lightning | Pierce |
| Sand Golem | Crush, Growth | Fire |
| Jelly | Pierce, Lightning | Crush |
| Cave Wolf | Fire, Pierce | Dark |
| Deadwood | Fire, Dark | Growth |
| Toadstool | Ice, Crush | Growth |
| Wood Wolf | Growth, Pierce | Dark |
| Halberdier | Lightning, Crush | Pierce |
| Storm Crow | Pierce, Ice | Lightning |
| Torchbearer | Ice, Dark | Fire |
| Paperwork | Fire, Pierce | Crush |
| Snuffer | Lightning, Crush | Fire |
| Boiler Golem | Ice, Lightning | Fire |
| Rattlebones | Crush | Pierce |
| Echo | Growth, Ice | Crush |
| Long Shadow | Fire, Lightning | Dark |
| Night Watch | Crush, Dark | Pierce |
| Lamp Moths | Dark, Ice | Fire |
| The Landlord (boss) | Crush, Lightning | Pierce, Ice |
| The Tangle (boss) | Fire, Pierce | Growth, Crush |
| The Captain (boss) | Ice, Dark | Pierce, Crush |
| The Undertow (boss) | Lightning, Growth | Ice, Fire |
| Lord Umber (boss) | Lightning, Growth | Fire, Dark |
| The Pond Man (boss) | Growth | nothing |
| Leftover | Fire, Lightning | Dark |

## Levels: what one run leaves for the next
- **A bar fills after every run**, won or lost: how far you got, fights, big ones, things found. Winning is worth the most.
- **20 levels.** One a run or so for the first few, then slower. Someone who plays 26 times is at about 17.
- **A level brings** two or three cards, a keepsake, and whatever World lets in at that level: creatures, places, people, weather. Never strength.
- **Level 1 has** 60 cards, 21 keepsakes and 4 cornerstones, this morning's favourites among them.
- **Seed codes** carry the level and difficulty (`marble-n4`), so a friend gets the same road whatever they've found.
- **Start again** is a small button where you pick who's getting up. It asks twice.
- The lists are in `levels.js`, the road's half in `later.js`.

## Cards
Common 6 in 10, uncommon 3 in 10, rare 1 in 10 and more by the tower. **Cornerstones:** the first boss always offers some, one for your deck. **Legendaries:** 1 card in 100. Better cards take longer to turn over, and the room goes dark for the best two.

Commons and uncommons go up twice with bigger numbers. Rares and cornerstones go up once, and it changes what they do.

| Deck | Cornerstone | What it does |
|---|---|---|
| Fire | The Long Burn | Burn goes up each turn, not down |
| Wall | The Keep | End your turn, everybody takes your block |
| Friends | Everybody In | Five spaces, and whoever joins attacks straight away |
| Storm | The Old Storm | Every second card makes all your hits 1 bigger, all fight |
| Cold | Dead of Winter | At 10 chill it freezes solid, and the next hit does triple |
| Thorns | The Rose Queen | Your thorns hit all of them, every time |
| Traps | The Perfect Plan | The first trap to go off each turn sets itself again |
| Sword | Grandmother's Sword | Each kill adds 3 damage, for good |
| Bad luck | Bad Company | Each curse you carry adds 3 to every hit |

At most two traps go off for one attack. All of them at once won every fight.

**Legendaries:** Second Breakfast (another turn), The Moon on a Stick, Royal Echo (every card twice), Golden Goose (damage equal to your coins), The Last Cheese Roll (full HP, once a run).

## Bags
Three hang on the wall at home, dealt by the seed, and two are always bags you can lean on. There are seven in all, each a head start with a price: candle (Fire, hardly any block), tin (Wall, Loud Shoes), wriggling (Friends, 56 HP), humming (Storm, tiny hits), trapper's (Traps, weak if they never swing), somebody else's (120 coins, a rare and Heavy Heart), none (5 cards and 1 more energy).

## Clothes
Head, back, hands, feet, one piece each. A new one replaces the old one, and the screen says which before you take it. They show on the hero.

| | Piece | What it does | For |
|---|---|---|---|
| Head | Paper Crown | Summons attack twice, your own hits do 2 less | Friends |
| Head | Magician's Hat | Every third Spell happens twice | Fire, Storm, Cold |
| Head | Black Veil | Curses cost nothing and draw a card | Bad luck |
| Back | Heavy Cloak | Block stays between turns, draw 1 fewer | Wall |
| Back | Bramble Cape | Thorns double while you've no block | Thorns |
| Back | Moth Cape | 2 more cards on turn one, seen from 1 tile further | Anything quick |
| Hands | Trapper's Gloves | Traps go off twice, Charms are free | Traps |
| Hands | Odd Gloves | Your first Strike each turn is free | Sword |
| Feet | Felt Slippers | Seen from 1 tile less | Sneaking |

## Curses
From marked hits, an ultimate at full size, the bargain, or your own greed. Pay to lose one, or shake it off:

| Curse | While you've got it | Gone for good if you |
|---|---|---|
| Cold Feet | 3 less block | win without playing a Guard |
| Heavy Heart | 3 HP a turn in hand | heal 15 in one fight |
| Butterfingers | You drop a card | empty your hand three times in a fight |
| Second Thoughts | 1 less energy | end three turns with energy left |
| Loud Shoes | Seen from 1 tile further | sneak past three monsters |
| Bad Penny | 10 coins a fight | spend down to nothing |
| Jinx | Hits do a third less | land three double hits holding it |

## Monsters
No humans. Staff go home when they lose. Each seed gives every stop three kinds from its pool, so the same area has different company next time.

| Trick | Who | Beat it by |
|---|---|---|
| Hits harder per friend standing | Dune Ogre, Torchbearer | Dropping one fast |
| Shield eats the first hit each turn | Teapot Crab, Halberdier, Night Watch | A small hit first |
| Asleep, then hits like a cart | Sand Golem, Boiler Golem | Setting up while it sleeps |
| Swallows 1 energy each turn it isn't hurt | Wolves, Snuffer, Long Shadow | Hurting it every turn. You get it all back |
| Splits at half HP | Jelly | One huge hit, or hits on everybody |
| Grows 2 stronger every turn | Deadwood, Toadstool | Fire, and hurrying |
| In the air every other turn | Vulture, Storm Crow, Paperwork, Lamp Moths | Lightning, or waiting |
| Gets up once | Rattlebones, the skeleton, at the first stop of every run | Crush |
| Plays your last card back at you | Echo | Ending on something small |

| Stop | Who can turn up |
|---|---|
| Desert | Vulture, Dune Ogre, Sand Golem, Storm Crow |
| Seaside | Teapot Crab, Jelly, Storm Crow, Cave Wolf (sea caves, once you have the torch) |
| Forest | Deadwood, Toadstool, Wood Wolf, Storm Crow |
| Big field | Halberdier, Torchbearer, Storm Crow, Deadwood, Toadstool, Wood Wolf |
| Halls | Halberdier, Torchbearer, Paperwork, Snuffer, Echo |
| Cellars | Snuffer, Boiler Golem, Echo, Jelly, Teapot Crab, Toadstool, Cave Wolf |
| Dawnspire | Long Shadow, Night Watch, Lamp Moths |

Two of a kind can stand together, never three. Cut for now: the Deep Jelly (a plain Jelly does its job) and a fight with the mossy giant.

## Bosses
Each winds up where you can see it. Full size the ultimate hurts and curses you. Answered, it's half and no curse.

| Boss | How it fights | Ultimate | Your answer |
|---|---|---|---|
| **The Landlord** | Takes a card as a deposit, goes indoors | Rent Day | Damage, or pay him 60 coins |
| **The Tangle** | Ties up a card a turn | The Whole Wood | Cut its four roots. Each takes off a quarter |
| **The Captain** | Shrugs off the type you hit him with last. Calls a guard, once | Thirty Years of Service | Block it. He tells you the number |
| **The Undertow** | Water covers cards in your hand | High Tide | Double hits push it back |
| **Lord Umber** | Eats your light, then his coat opens: one side pale, one black, and you see which is next. Pale takes double, black takes half | Lights Out | Damage |

## The roof: the Pond Man
Five turns. The great lamp's lit behind you, so anything can hit a shadow, even your fists.
- **He isn't fighting you.** He's a hill, he's lost, and he's walking to the light. His swings are big and slow, and shadows come off him every turn.
- **Leave him be** and stay standing for five turns, and he lies down: the quiet ending.
- **Hit him** down to nothing and he goes away: the other ending. You only hit him if you point at him yourself.
- **Every town you lit helps once.** Each turn one can hold the roof (20 block) or throw everything (45 damage).

| A sensible player on Normal who gets there | No towns | Two | Three |
|---|---|---|---|
| Still standing after five turns | 76% | 80% | 88% |

## What only a person can tell us
- Is a good card a thrill, or only a bigger number?
- Is losing to the Captain fair, or annoying?
- Does anybody notice the Pond Man isn't fighting?
- Do the sounds sound right? Nobody has listened yet.
