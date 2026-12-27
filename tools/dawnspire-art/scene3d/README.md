# Scenes built in 3D, then drawn in dots
For story pictures only. Python 3.13 with `bpy`, `OpenEXR`, `scipy` and `pillow`; `cast.py` runs with the drawing tools' own Python. Everything goes to the folder in `OUT`.

1. `ground.py`: the size of the picture, the lie of the land and the road, and the eye. `look('front')` stands on the road, `look('top')` looks down at it like a model on a table. `look(view, tx)` slides the eye sideways.
2. `castle.py`: the model, out of plain pieces. Every piece has a number, a material and a shape. `body()` turns a figure's outline into something round that throws a shadow and catches light.
3. `cast.py`: saves the figures, off the character system and the minifigures, dots untouched, and the two seen from behind.
4. `who.py`: who stands where. The size of the drawing decides how far off.
5. `render.py front|top [quick] [slides]`: what's where, how each light falls on the place, and how it falls on the people. About a minute for each place the eye slides to.
6. `todots.py`: a dot takes the thing it shows most of; its light in clean steps on that thing's own ramp; stones, slates and cobbles from where they really are, each one tone; outlines on near things only; far things paler.
7. `over.py`: the hand pass: sky and clouds, leaves, ivy, tufts, banners, window bars, the grille, strings of flags.
8. `stand.py front|top [evening|morning|night]`: the still, people in it: contact patch, shadow, the figure's own colours a step up or down, a one dot rim, the face left alone.
9. `slide.py front|top [file.gif]`: the moving picture. Things move by whole dots by their distance, what's behind them is filled from the ends of the slide, and it says how many dots flicker.

Another scene: a new `castle.py` and `ground.py`, a new list in `who.py`, and the names of the pieces that move together in `slide.py`.
