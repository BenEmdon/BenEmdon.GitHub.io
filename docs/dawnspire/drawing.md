# Drawing guide: anime people, villains and pixels, drawn in code
How the pictures are made: drawn in code, no image generator, nobody else's art copied.

## Places: clean dithered dots

Characters, monsters and gear stay as they are. Everything behind and under them follows this. The code is `assets/js/game/places.js` on `experiment/game` (sky, cloud, hill, stone, roof, hedge, lawn, road, tree, house, flowers), painted at the window's own size.
1. Pick 3 or 4 tones for a surface, no more. Use the letters in `INK`.
2. Shade only with the 4x4 checker, and only where two neighbouring tones meet. Leave flat areas between.
3. Hard, simple shapes: straight walls, round hills, oval clouds. One light, upper left.
4. Detail is a small shape that repeats: brick lines, 5-dot flowers, 3x6 windows. Then stop.
5. One size of dot over the whole picture, characters included.
6. Two thirds of it is calm. Cobalt blues, warm yellow lights.
7. If a character looks pasted on, change the place's tones, never the character.
No soft blends, streaky clouds, blobs or leaf texture.

## Each ground, a short recipe (from three lessons at slynyrd.com, pixelparmesan.com on dithering, an itch.io grass lesson, opengameart.org chapter 8)
Built in `ground.js` (map) and `places.js` (`heap` is the leaves). Try one with `ground-test.html?area=desert`.
- **Everywhere:** one light, upper left. A surface is flat, with the checker only in a band where two tones meet. Under about 10 dots wide, no checker at all. Busy at the border, empty in the middle. A shape repeats rather than varies.
- **Grass:** 3 tones in patches 40 dots across. Tufts are fans of 5 to 7 blades, dark at the root and light at the tip, two or three together, mostly by a hedge, a path or water. Flowers are 5 dots, one to three together. Two thirds stays empty.
- **Hedge:** round clumps 14 to 18 dots across, nearer over further, light on the top row and dark along the ground. Broken top edge from 2x2 leaves. The outline goes round the whole hedge, never round each clump.
- **Forest:** the same clumps half as big again and one step darker, so a wood is one bumpy shape. Deep inside, contrast drops to nearly nothing.
- **Tall grass:** one drawn clump, dark root, pointed light tips, three rows to a square. Reads as one paler patch.
- **Sand:** dunes all lean one way. A crisp dark crest, then shade that thins out behind it by checker, and the crest fades at both ends. S-shaped ripples in pairs, one light one dark, far apart.
- **Sea:** white edge, a gap, a broken second white line, then three blues getting deeper. Short flat dashes in the deep. Damp sand is a darker band that fades up the beach.
- **Rock:** a pale lip over a darker front of fat upright stones, short ones in front of tall ones, each lit on its left. The top stays flat.
- **Indoors:** bricks 10 by 5 on fronts, big slabs or boards on floors, joins one step darker than the floor.
- **Up the screen:** the way on is at the top. Keep the exit pale and open with dark on both sides of it, and the bottom of the picture plainer than the top.

## What others report about an AI drawing in code
- **A plan before a line.** Write down how many heads tall, which leg carries the weight and what differs left from right. Then pose, body, face, cloth and hair, line, in that order. (a: figure-drawing on GitHub)
- **Look, change one thing, look again.** Render, zoom, score, keep a change only if it's better. (a: figure-drawing; pixel-art-studio, which asks for two or three rounds at least)
- **Looking again doesn't always help.** In one study the later rounds were often no better than the first, because the model saw a fault and couldn't tell which numbers caused it. So change one part at a time. (a: arXiv 2608.28678; the "so" is b)
- **What fails most:** stiff mirrored figures, faces and bodies with warped proportions, a set of people with different line weights. (a: ailogofix, figure-drawing)
- **The ceiling, honestly.** Several of these pages say rich, painterly people are out of reach for hand-written shapes. Clean flat anime is within reach, and film-quality drawing is not certain. (a, then b)


## Pose and body
- One curve through head, spine and the leg that carries the weight. Shoulders tilt one way, hips the other. The loaded side is short and pinched, the free side long. (a: Pixeli, anatomy and pose)
- Gaps between arm and body are part of the picture. Fill the figure black: it should still say what they're doing. (a: Pixeli; 3dsense)
- Halfway down is the crotch. The knee is halfway from there to the ankle. (a: Tuts+)
- An ordinary adult is 6 to 7.5 heads, a noble or villain 8 or more and narrow. (a: Pixeli, character design) Ours: 6.5 to 7 for the smooth drawings. (b)

## Face
- Count from the top of the hair to the chin. Hairline at a quarter, brow at about 40%, **eyes at 52 to 56%**, nose base at about 70%, mouth at about 80%. Lower eyes read younger. (a: Pixeli, heads and portraits)
- In a turned head the far eye is clearly narrower, the far cheek pulls in, the near ear shows and the far one hides. Two equal eyes are the main sign of a bad turned head. (a: Pixeli)
- For the film mood: rounder or almond eyes, one plain white dot, a thicker top lid without spikes, a tiny nose, one hard-edged shadow, slightly cooler and darker. Shadow under the chin, under the hair and in the folds. (a: doncorgi)
- Break the symmetry once: an off-centre parting or one brow a little higher. (a: Pixeli, piximelon)

## Hair and cloth
- Hair is 3 to 5 big masses that go past the skull, never strands and never a cap. One light band at most. No dark line where hair meets the forehead. (a: Pixeli, hair and clothing)
- Folds start where cloth is held: shoulder, elbow, waist, a hand. A few only. Loose cloth falls from the high points, tight cloth has none. (a: Pixeli)
- Wind shows in the hem and the hair, a beat behind the body. (a: doncorgi)

## Villains and monsters
- Triangles and sharp angles read as danger, circles as kind, squares as steady. Let one shape lead and add a second for depth: a sharp outline with round eyes reads as dangerous and sad. (a: 3dsense)
- Long thin limbs, spikes, spider and snake shapes, a head low in the shoulders. One strong thing each. (a: Pixeli)
- For us: the villain sharp outside and soft in the eyes, the Landlord square and heavy, cute-but-dangerous ones round with one sharp part. (b)

## From drawing to pixels
- Redraw at the final size. Shrinking gives mush, uneven blocks and hundreds of colours. (a: Pixeli, figure-drawing)
- Before shrinking a guide, make the eyes bigger or they vanish. A 48 px portrait wants eyes 7 by 5, a 64 px one 11 by 6. (a: Pixeli, portraits)
- 16 to 32 colours for a whole person, shadows that shift in colour, dark coloured outlines and never pure black. (a: sprite-ai)
- One pixel changes a mood: lid down one is angry, brow up one is surprised. (a: sprite-ai)



## Sizes in this game
- **Map:** a square is 16 dots. People about 15 by 27, big heads, two dark dots for an eye. Monsters 17 to 34 tall, bosses 46 to 53.
- **Fights:** the hero is small and in real proportions. Monsters are 35 to 70 tall, bosses 130 to 190. A very big one makes the whole picture step back one size, and no drawing is ever scaled by itself.
- **Story pictures:** people about 125 tall.
- **The heroes:** blonde, amber eyes, cream shirt, brown leather waistcoat, grey-brown trousers or skirt, dark boots, a red neckerchief as the one bright colour. No purple. Becalyn: light brown hair, teal gown with wide sleeves.
- **Everybody is plainly grown up, elegant and covered.** No humans: elves, goblins, orcs and other creatures.
- A monster on the map is the same body as in its fight, only smaller. `mapfoes.py` renders both from one drawing, so change the drawing and run both packers.

## Added in v0.4.0
- `busts.py`: close-ups of the people you talk to (`bust/<who>`, idle, talk, blink). `bust.js` picks one, or cuts a fight figure off at the chest. Add somebody to `CAST` and run `python3 busts.py write`.
- `weargear.py`: what the hero wears in fights. It draws the hero with and without a thing in every pose and keeps only the dots that changed. Run it after `packwee.py`, since it reads the hero's place in the atlas. `mapgear.py` is the same for the map.
- `backs.js`: `PAINT` draws a backdrop once, `SKIES` and `LIGHTS` hold the colours for the hour and the weather, `weathered()` lays them in.
- `over.js`: the GAME OVER letters.
- `tools/dawnspire-play/seen.mjs <seed>`: is anybody hidden by what's built? `gear.mjs`: everything worn, every pose. `talk.mjs`: somebody talking.
