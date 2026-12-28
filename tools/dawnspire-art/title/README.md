The title, three ways (a: bright morning, b: dawn with the lamp lit, c: closer and simpler).

1. `VER=a python model.py` (needs bpy): the tower as a model. Only its dots are used; the ground in it isn't.
2. `python3 who.py`: the heroine from behind, out of the character system.
3. `VER=a python3 draw.py`: the picture, far to near. Sky, clouds, hills, trees, road and flowers are drawn on the dots; the tower gets its colours from `dots.py`.
4. `python3 screens.py`: how phones and wide windows cut it, with the name, the button and the credit.

Scratch files go to OUT.

## Round two: d (late afternoon), e (dusk), f (moonlight)

What the first title's sky did that round one's didn't:
- Three flat blues, and between each pair 42 rows of one regular 4 by 4 pattern (one dot in sixteen, eighth, quarter, checker and back), with only ten flat rows left over. The pattern is the sky, not the seam.
- Its dots were big: 2 to 3 css pixels. Round one's were 1.33 on a phone, so the pattern melted.
- Its clouds were small but had one clear shape each, a lit top and a flat foot. Round one's were white blobs with no belly.

So here one dot is 2 css pixels everywhere (picture, name, button, words), tones only ever meet through that pattern, and the clouds have a front, a shaded back and a direction: they wind round the tower's top.

1. `python3 who.py`: the heroine, as before.
2. `python3 pictures.py def`: the pictures, 640 by 422 dots. No model: the tower is drawn wall by wall round a bent middle line. `dither.py` holds the parts (pattern, clouds, whirl, walls, roofs, land, trees, mist).
3. `python3 frames.py out-folder old-title.png`: phone, phone in a browser, wide window, and the sheet with all three. `name-letters.png` is the name at a phone's width.
4. `python3 moving.py out.gif`: d, moving. The storm turns by one arm, so the loop closes.

## Round three: g (day), h (dusk)

The tower is the one first drawn: straight up, grey stone, royal blue roofs and banners, one cold light on top and every other window dark. Clouds are heaps of round bumps cut off level (`SHAPES` and `puff` in `round3.py`), all behind the tower. The sky is one fade in the same regular pattern. Same dot, name, button and frames as round two.

1. `python3 round3.py gh`: the pictures.
2. `python3 pages3.py out-folder`: both side by side, and each at full size.
3. `python3 moving3.py work-folder`, then `python3 moving3.py work-folder gif out.gif`: g, moving.

G again, with hills and forest (100): `woods.py` draws three layers of far hills, wood on all of them, the castle's own hill and the trees in front. Trees are sprites (`crown`, `fir`) in flat tones, smaller and paler with distance, and go behind the walls. Everything over row 277, the tower and the girl are G as Ben picked it, dot for dot. H still uses the old land.
