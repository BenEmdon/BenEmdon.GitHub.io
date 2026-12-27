# Scenes built in 3D, then drawn in dots
1. `ground.py`: the size of the picture, the eye, the lie of the land and the road. A person 1.7 m tall is 140 dots near, 90 in the middle, 36 far.
2. `castle.py`: the model, out of plain pieces. Every piece has a number, a material and a shape.
3. `render.py [pegs]`: two layers from the eye: what's where (sharp), and each light by itself (sky, low sun, high sun or moon, gate, lamps). About a minute and a half. Needs Blender's Python package (`pip install bpy`), `OpenEXR` and `scipy`.
4. `todots.py`: a dot takes the thing it shows most of; its light in clean steps on that thing's own ramp; stones, slates and cobbles from where they really are on the wall, each one tone; outlines on near things only; far things paler.
5. `over.py`: the hand pass: sky and clouds, leaves laid dab by dab, ivy, tufts, banners, window bars, the gate's grille, strings of flags. `finish(D, 'evening' | 'morning' | 'night')`.
