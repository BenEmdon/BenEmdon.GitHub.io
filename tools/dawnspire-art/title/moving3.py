"""G, moving: clouds drift level a whole dot at a time until each stands where the next one stood, crows fly by drawn wings, banners swing, the lamp breathes by steps of its pattern. `python3 moving3.py work-folder [first last]` draws frames, `python3 moving3.py work-folder gif out.gif` binds them."""
import sys, os, glob, frames, round3
from dither import np
from PIL import Image
N = round3.SPAN
def one(a): i, to = a; Image.fromarray(np.asarray(frames.phone('g', 844, Image.fromarray(round3.scene('g', i / N + 1e-9).round().clip(0, 255).astype(np.uint8)).convert('RGBA')).convert('RGB'))).save(f'{to}/{i:03}.png')
if __name__ == '__main__':
    to = sys.argv[1]
    if sys.argv[2:3] == ['gif']:
        A = [np.asarray(Image.open(f)) for f in sorted(glob.glob(to + '/*.png'))]; c = np.unique(np.concatenate([np.unique(a.reshape(-1, 3), axis=0) for a in A[::6]]), axis=0); print('frames', len(A), 'colours', len(c)); p = Image.new('P', (1, 1)); p.putpalette(c[:256].astype(np.uint8).tobytes() + bytes(768 - 3 * min(256, len(c)))); k = int((sys.argv[4:] or [2])[0])
        F = [Image.fromarray(a).quantize(palette=p, dither=0).resize((195 * k, 422 * k), 0) for a in A]; F[0].save(sys.argv[3], save_all=True, append_images=F[1:], duration=110, loop=0, optimize=False, disposal=1); print(os.path.getsize(sys.argv[3]) / 1e6, 'MB')
    else:
        from concurrent.futures import ProcessPoolExecutor
        a, b = (int(q) for q in (sys.argv[2:4] or (0, N)))
        with ProcessPoolExecutor(4) as x: list(x.map(one, [(i, to) for i in range(a, b)]))
