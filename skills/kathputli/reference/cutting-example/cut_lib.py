"""Cuts the generated sheets into transparent PNG pieces in art/cut + pieces.json (sizes in source px)."""
import json, numpy as np, cv2
from scipy import ndimage as nd
OUT = {}

def save(name, rgba, maxpx):
    a = rgba[..., 3]
    ys, xs = np.where(a > 8)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    c = rgba[y0:y1, x0:x1].astype(np.float32)
    h, w = c.shape[:2]
    s = min(1, maxpx / max(h, w))
    p = c.copy(); p[..., :3] *= p[..., 3:] / 255
    p = cv2.resize(p, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
    al = np.maximum(p[..., 3:], 1e-3) / 255
    rgb = np.clip(p[..., :3] / al, 0, 255)
    # bleed colour outward so filtered edges never pick up black
    solid = p[..., 3] > 200
    idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = np.where(solid[..., None], rgb, rgb[idx[0], idx[1]])
    cv2.imwrite(f"cut/{name}.png", np.dstack([rgb, p[..., 3]]).round().astype(np.uint8))
    OUT[name] = dict(x=int(x0), y=int(y0), w=int(w), h=int(h))
    print(name, OUT[name], p.shape[:2])

def magenta(path):
    im = cv2.imread(path).astype(np.float32)
    b, g, r = im[..., 0], im[..., 1], im[..., 2]
    m = (np.minimum(r, b) - g) / 255
    a = 1 - np.clip((m - .16) / .34, 0, 1)
    lim = g + 14  # despill: nothing painted here is magenta
    spill = np.minimum(r, b) > lim
    over = np.maximum(np.minimum(r, b) - lim, 0)
    near = nd.binary_dilation(a < .5, iterations=14)
    k = (spill & near)
    im[..., 0] = np.where(k, b - over, b); im[..., 2] = np.where(k, r - over, r)
    return np.dstack([im, a * 255])

def unpink(rgba, x0, y0, x1, y1, cut=False):
    """Remove leftover magenta tint in a box; cut=True also drops the tinted haze itself."""
    b = rgba[y0:y1, x0:x1]
    m = np.minimum(b[..., 0], b[..., 2]) - b[..., 1]
    t = np.clip(m, 0, None)
    if cut: b[..., 3] *= 1 - np.clip((m - 6) / 24, 0, 1)
    b[..., 0] -= t; b[..., 2] -= t
    return rgba

def grey(path, holes=()):
    im = cv2.imread(path)
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    bg = np.median(lab[:80].reshape(-1, 3), 0)
    near = np.linalg.norm(lab - bg, axis=2) < 9
    l, _ = nd.label(near)
    keep = np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]])
    mask = np.isin(l, keep[keep > 0])
    for x, y in holes:
        assert l[y, x] > 0, 'hole marker is on paint'
        mask |= l == l[y, x]
    fg = nd.binary_erosion(nd.binary_opening(~mask, iterations=2), iterations=3)
    a = cv2.GaussianBlur(fg.astype(np.float32) * 255, (0, 0), 1.6)
    return np.dstack([im.astype(np.float32), a])

def comps(rgba, n, minarea=20000, join=9):
    m = nd.binary_dilation(rgba[..., 3] > 60, iterations=join)
    l, k = nd.label(m)
    ar = nd.sum(m, l, range(1, k + 1))
    ids = [i + 1 for i in np.argsort(-ar)[:n] if ar[i] > minarea]
    res = []
    for i in ids:
        c = rgba.copy(); c[..., 3] = np.where(l == i, c[..., 3], 0)
        ys, xs = np.where(l == i); res.append((xs.mean(), ys.mean(), c))
    return res

