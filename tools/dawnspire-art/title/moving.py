"""The moving title: the storm turns by one arm and meets itself, crows, grass, the lamp by steps of its pattern. `python3 moving.py out.gif`"""
import sys, frames, pictures
from concurrent.futures import ProcessPoolExecutor
from dither import np
from PIL import Image
N = 84
def one(i): return np.asarray(frames.phone('d', 844, Image.fromarray(pictures.D(i / N).round().clip(0, 255).astype(np.uint8)).convert('RGBA')).convert('RGB'))
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as x: A = list(x.map(one, range(N)))
    c = np.unique(np.concatenate([a.reshape(-1, 3) for a in A[::8]]), axis=0); print('colours', len(c)); p = Image.new('P', (1, 1)); p.putpalette(c[:256].astype(np.uint8).tobytes() + bytes(768 - 3 * min(256, len(c))))
    F = [Image.fromarray(a).quantize(palette=p, dither=0).resize((585, 1266), 0) for a in A]; F[0].save(sys.argv[1], save_all=True, append_images=F[1:], duration=140, loop=0, optimize=False, disposal=1)
