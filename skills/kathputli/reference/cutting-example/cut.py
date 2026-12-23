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

row = unpink(magenta("row.png"), 0, 2250, 5440, 3060); save("row", comps(row, 1)[0][2], 3200)
s = sorted(comps(magenta("sides.png"), 2), key=lambda c: c[0])
save("left", s[0][2], 2200); save("right", s[1][2], 2200)
st = comps(magenta("stall.png"), 1)[0][2]; save("stall", st, 2800)
P = comps(unpink(magenta("props.png"), 2170, 1050, 2420, 1330, cut=True), 7)
print([(round(c[0]), round(c[1])) for c in P])
def pick(x, y): return min(P, key=lambda c: abs(c[0] - x) + abs(c[1] - y))[2]
for n, x, y in [("auto", 1240, 960), ("bike", 1250, 2350), ("lamp", 2700, 1500), ("lady", 3500, 2000), ("dog", 4250, 2500), ("tulsi", 4900, 2350), ("branch", 4300, 600)]:
    save(n, pick(x, y), 1800)
g = grey("bhola_parts.png", holes=[(4050, 490)])
G = comps(g, 11, join=3)
k = 5440 / 1600
def pk(x, y): return min(G, key=lambda c: abs(c[0] - x * k) + abs(c[1] - y * k))[2]
for n, x, y in [("head", 198, 220), ("torso", 510, 340), ("lungi", 880, 310), ("upA", 190, 600), ("foreOpen", 410, 745), ("upB", 700, 710), ("foreFist", 960, 690), ("kettle", 1220, 250), ("glass", 1445, 320)]:
    save(n, pk(x, y), 1600)
h = sorted(comps(grey("heads.png"), 4, join=3), key=lambda c: c[0])
for n, c in zip(["headBlink", "headDown", "headSmile", "headTalk"], h): save(n, c[2], 1600)
B = comps(magenta("stagebits.png"), 3)
for n, x, y in [("counter", 2720, 2300), ("lantern", 1420, 780), ("stove", 3900, 980)]:
    save(n, min(B, key=lambda c: abs(c[0] - x) + abs(c[1] - y))[2], 2600 if n == "counter" else 1000)
json.dump(OUT, open("cut/pieces.json", "w"), indent=1)
