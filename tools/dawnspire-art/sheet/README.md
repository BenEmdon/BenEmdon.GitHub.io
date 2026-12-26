# From a picture to the game's sheets

How the elf in `assets/img/game/elf.png` and `elf.json` was made from the owner's own sprite sheet. An experiment: only `experiment/game-sheet` uses it.

1. `cut.py` lifts the figures off the magenta. 2. `conv.py`, `her.py` shrink each to its size in the game, a dot taking the colour most of it has, then one palette of about 40 colours. At the rim only the brightness is trusted, so no magenta stays.
3. `hand.py` is the hand work, dot by dot: eyes, mouths, mole, clip, earrings, pin. `faces.py` and `bodies.py` lay it in.
4. `weefig.py` (fights), `mapfig.py` (map, drawn from scratch), `mid.py` (76 dots). 5. `pack.py` writes the sheet, `show.py` the picture beside the original.

They're scratch scripts with full paths at the top (`/home/claude/work`), and each one runs the one before it. The picture itself isn't in the repo.
