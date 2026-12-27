"""Makes the game's pictures lighter to fetch, and changes no dot of them.

  python3 lighter.py out-folder a.png b.png ...    (or "-" for in place)

Each picture is written again with as few bits a dot as its colours need,
its palette in the order that packs best, through the slow, thorough
packer (python3 -m pip install zopfli). It's read back and compared before
anything's replaced: every dot you can see is the same, and what's clear
stays clear.
"""
import io, os, sys, zlib
import numpy as np
from PIL import Image
import zopfli.zlib as Z
import struct

def chunk(k, d): return struct.pack(">I", len(d)) + k + d + struct.pack(">I", zlib.crc32(k + d))

def rows(ix, bits):
    h, w = ix.shape
    if bits == 8: return ix.astype(np.uint8)
    n = 8 // bits; W = -(-w // n); p = np.zeros((h, W * n), np.uint8); p[:, :w] = ix
    out = np.zeros((h, W), np.uint8)
    for i in range(n): out |= p[:, i::n] << (8 - bits * (i + 1))
    return out

def filters(r):
    """The rows as they are, or each less the one above it, whichever packs smaller."""
    h, w = r.shape; z = np.zeros((h, 1), np.uint8); up = r.copy(); up[1:] = r[1:] - r[:-1]
    yield np.hstack([z, r]).tobytes()
    yield np.hstack([z + 2, up]).tobytes()
    s = lambda a: np.abs(a.astype(np.int8).astype(int)).sum(1)
    best = np.where(s(up) < s(r), 2, 0).astype(np.uint8)[:, None]
    yield np.hstack([best, np.where(best == 2, up, r)]).tobytes()

def lighter(src):
    a = np.asarray(Image.open(io.BytesIO(src)).convert("RGBA")).copy(); a[a[..., 3] == 0] = 0
    v = a.view(np.uint32)[..., 0]; c, ix, n = np.unique(v, return_inverse=True, return_counts=True); ix = ix.reshape(v.shape)
    if len(c) > 256: return None
    pal = c.view(np.uint8).reshape(-1, 4); bits = 1 if len(c) <= 2 else 2 if len(c) <= 4 else 4 if len(c) <= 16 else 8
    light = pal[:, 0] * 0.3 + pal[:, 1] * 0.59 + pal[:, 2] * 0.11; clear = pal[:, 3] < 255; best = None
    for order in (np.lexsort((-n, ~clear)), np.lexsort((light, ~clear))):  # see-through first, then the commonest, or by how light
        where = np.empty(len(c), int); where[order] = np.arange(len(c)); r = rows(where[ix], bits); P = pal[order]
        for f in filters(r):
            size = len(zlib.compress(f, 9))
            if best is None or size < best[0]: best = (size, f, P)
    _, f, P = best; k = int((P[:, 3] < 255).sum())
    head = chunk(b"IHDR", struct.pack(">IIBBBBB", v.shape[1], v.shape[0], bits, 3, 0, 0, 0)) + chunk(b"PLTE", P[:, :3].tobytes()) + (chunk(b"tRNS", P[:k, 3].tobytes()) if k else b"")
    out = b"\x89PNG\r\n\x1a\n" + head + chunk(b"IDAT", Z.compress(f, numiterations=15 if len(f) < 4e5 else 5)) + chunk(b"IEND", b"")
    b = np.asarray(Image.open(io.BytesIO(out)).convert("RGBA")).copy(); b[b[..., 3] == 0] = 0
    assert (a == b).all(); return out

if __name__ == "__main__":
    to, was, now = sys.argv[1], 0, 0
    for p in sys.argv[2:]:
        src = open(p, "rb").read(); out = lighter(src); q = p if to == "-" else os.path.join(to, os.path.basename(p)); keep = out if out and len(out) < len(src) else src
        was += len(src); now += len(keep)
        if to != "-" or keep is not src: open(q, "wb").write(keep)
    print(f"{was/1024:.0f} KB is now {now/1024:.0f} KB")
