"""Turns a Poly Haven sky into a small picture of the sky above the horizon: python -I build_sky.py <sky.hdr> <out.webp>

Row 0 is straight up and the last row is level. The sun is moved to the middle column, and the sky near the horizon is stretched
upwards, because mountains hide the lowest part. Values are the square root of light, over MOST.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

MOST, STRETCH, WIDE, TALL = 6.0, 1.5, 4096, 1024


def read(path):
    with open(path, "rb") as f:
        while f.readline().strip():
            pass
        size = f.readline().split()
        high, wide = int(size[1]), int(size[3])
        data = np.frombuffer(f.read(), np.uint8)
    out, i = np.zeros((high, wide, 4), np.uint8), 0
    for y in range(high):
        i += 4
        for c in range(4):
            x = 0
            while x < wide:
                n = int(data[i])
                i += 1
                if n > 128:
                    out[y, x:x + n - 128, c] = data[i]
                    i, x = i + 1, x + n - 128
                else:
                    out[y, x:x + n, c] = data[i:i + n]
                    i, x = i + n, x + n
    return (out[..., :3] * 2.0 ** (out[..., 3:].astype(float) - 136)).astype(np.float32)


sky = read(sys.argv[1])
high, wide = sky.shape[:2]
light = sky.mean(-1)
sun = np.unravel_index(light.argmax(), light.shape)[1]
up = (1 - (np.arange(TALL) + 0.5) / TALL) * 90
row = (90 - 90 * (up / 90) ** STRETCH) / 180 * high
column = ((np.arange(WIDE) + 0.5) / WIDE - 0.5) * wide + sun
rows, columns = np.meshgrid(row, column, indexing="ij")
made = np.stack([ndimage.map_coordinates(sky[..., c], [rows, columns % wide], order=1, mode="nearest") for c in range(3)], -1)
made = made / np.median(light[: high // 2])
code = np.sqrt(np.clip(made / MOST, 0, 1)) * 255 + np.random.default_rng(1).random(made.shape) - 0.5
Image.fromarray(np.clip(np.round(code), 0, 255).astype(np.uint8)).save(sys.argv[2], quality=86, method=6)
