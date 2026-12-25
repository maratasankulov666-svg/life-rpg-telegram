"""Конвейер арта: хромакей (зелёный фон) → прозрачный webp нужного размера.

python3 tools/art/cutout.py sprite in.png out.webp 900 [--fade-right 0.06] [--warm]
python3 tools/art/cutout.py grid   in.png outdir name1,name2,...(9 шт., построчно) 160
python3 tools/art/cutout.py bg     in.png out.webp 1100
"""
import sys
import numpy as np
from PIL import Image


def ycc(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return np.stack([-0.169 * r - 0.331 * g + 0.5 * b, 0.5 * r - 0.419 * g - 0.081 * b], -1)


def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    h, w = a.shape[:2]
    m = max(4, w // 100)
    edge = np.concatenate([a[:m].reshape(-1, 3), a[:, :m].reshape(-1, 3), a[:, -m:].reshape(-1, 3)])
    # фон = самая зелёная половина каймы (герой может касаться края)
    green = edge[:, 1] - np.maximum(edge[:, 0], edge[:, 2])
    bg = np.median(edge[green >= np.median(green)], axis=0)
    d = np.linalg.norm(ycc(a) - ycc(bg[None, None])[0, 0], axis=-1)
    full = np.linalg.norm(ycc(bg[None, None])[0, 0])
    alpha = np.clip((d / full - 0.16) / 0.42, 0, 1)
    # тени на зелёном полу: тёмно-зелёный оттенок → прозрачно
    ex = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    shadow = (ex / np.maximum(a[..., 1], 1) > 0.62) & (a[..., 1] > 70)
    alpha = np.where(shadow, 0, alpha)
    # убираем подмес фона, затем зелёную кайму
    al = np.maximum(alpha, 0.02)[..., None]
    c = np.clip((a - (1 - al) * bg) / al, 0, 255)
    lim = np.maximum(c[..., 0], c[..., 2])
    c[..., 1] = np.where(c[..., 1] > lim, lim + (c[..., 1] - lim) * 0.12, c[..., 1])
    return Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA')


def warm(im):
    """У героя нет зелёного: жёлто-зелёный подмес искр и шарфа уводим в тёплый янтарь."""
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a[..., :3].max(-1), a[..., :3].min(-1)
    bad = np.clip((g - 0.62 * r - 0.38 * b) / np.maximum(mx, 1) / 0.12, 0, 1) * np.clip((mx - mn) / np.maximum(mx, 1) / 0.3 - 0.4, 0, 1)
    t = np.stack([np.maximum(mx, r) * 1.05, mx * 0.46, np.minimum(b, mx * 0.2)], -1)
    a[..., :3] = a[..., :3] * (1 - bad[..., None]) + np.clip(t, 0, 255) * bad[..., None]
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def drop_strays(im):
    """В ячейке сетки убираем осколки соседних иконок, торчащие с края."""
    from scipy import ndimage
    a = np.asarray(im).copy()
    lab, n = ndimage.label(a[..., 3] > 20)
    sizes = np.bincount(lab.ravel())
    rim = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    for i in rim:
        if sizes[i] < 0.2 * sizes[1:].max():
            a[lab == i, 3] = 0
    return Image.fromarray(a, 'RGBA')


def crop(im, pad=6):
    al = np.asarray(im)[..., 3] > 40
    ys, xs = np.where(al.sum(1) > 2)[0], np.where(al.sum(0) > 2)[0]
    return im.crop((max(0, xs[0] - pad), max(0, ys[0] - pad), min(im.width, xs[-1] + pad), min(im.height, ys[-1] + pad)))


def main():
    mode, src = sys.argv[1], sys.argv[2]
    if mode == 'sprite':
        im = crop(key(Image.open(src)))
        if '--warm' in sys.argv:
            im = warm(im)
        if '--skin' in sys.argv:  # доли x0,y0,x1,y1 — лицо: пересвет красим тоном кожи, а не янтарём
            x0, y0, x1, y1 = [float(v) for v in sys.argv[sys.argv.index('--skin') + 1].split(',')]
            a = np.asarray(im).astype(np.float32)
            box = a[int(y0 * im.height):int(y1 * im.height), int(x0 * im.width):int(x1 * im.width)]
            mx = box[..., :3].max(-1)
            hot = (box[..., 0] > 170) & (box[..., 2] < 0.62 * box[..., 0])
            box[hot, :3] = np.stack([mx * 0.98, mx * 0.82, mx * 0.7], -1)[hot]
            im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
        if '--fade-right' in sys.argv:
            f = float(sys.argv[sys.argv.index('--fade-right') + 1])
            a = np.asarray(im).copy()
            n = int(im.width * f)
            a[:, -n:, 3] = (a[:, -n:, 3] * np.linspace(1, 0, n)[None]).astype(np.uint8)
            im = Image.fromarray(a, 'RGBA')
        k = int(sys.argv[4]) / max(im.size)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        im.save(sys.argv[3], quality=86, method=6)
        print(sys.argv[3], im.size)
    elif mode == 'grid':
        im = key(Image.open(src))
        c = im.width // 3
        for i, n in enumerate(sys.argv[4].split(',')):
            x, y = i % 3 * c, i // 3 * c
            t = crop(drop_strays(im.crop((x, y, x + c, y + c))), 2)
            side = max(t.size)
            q = Image.new('RGBA', (side, side))
            q.paste(t, ((side - t.width) // 2, (side - t.height) // 2))
            q.resize((int(sys.argv[5]),) * 2, Image.LANCZOS).save(f'{sys.argv[3]}/{n}.webp', quality=86, method=6)
    else:
        im = Image.open(src).convert('RGB')
        k = int(sys.argv[4]) / im.height
        im.resize((round(im.width * k), int(sys.argv[4])), Image.LANCZOS).save(sys.argv[3], quality=80, method=6)


main()
