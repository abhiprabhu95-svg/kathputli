"""Parts sheet + 12-face sheet -> puppet pieces and rig.json for engine/animal.js.
python cut_animal.py settings.json   (run in the art folder; see reference/animals.md)
settings: {name, parts, faces, out, order: [part names in reading order, two rows], rows: [n top, n bottom], fade: {arm: px share}}"""
import cv2, json, os, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy import ndimage as nd
C = json.load(open(sys.argv[1])); OUT = C["out"]; os.makedirs(OUT, exist_ok=True); ss = lambda k: (lambda k: k * k * (3 - 2 * k))(np.clip(k, 0, 1))
def pieces(path, rows):
    im = cv2.imread(path); sm = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).astype(np.float32)
    bg = np.median(np.r_[lab[:15].reshape(-1, 3), lab[-15:].reshape(-1, 3)], 0); fg = nd.binary_opening(np.linalg.norm(lab - bg, axis=2) > 9)
    l, n = nd.label(nd.binary_dilation(fg, iterations=3)); ar = nd.sum(fg, l, range(1, n + 1)); ids = np.argsort(-ar)[:sum(rows)] + 1; box = nd.find_objects(l); P = []
    for i in ids:
        s = box[i - 1]; y0, y1, x0, x1 = [int(v) for v in (s[0].start * 4 - 16, s[0].stop * 4 + 16, s[1].start * 4 - 16, s[1].stop * 4 + 16)]; y0, x0 = max(y0, 0), max(x0, 0)
        c = im[y0:y1, x0:x1]; L = cv2.cvtColor(c, cv2.COLOR_BGR2LAB).astype(np.float32); near = np.linalg.norm(L - bg, axis=2) < 9
        k, _ = nd.label(near); e = np.unique(np.r_[k[0], k[-1], k[:, 0], k[:, -1]]); out = np.isin(k, e[e > 0])
        for j, a in enumerate(nd.sum(near, k, range(1, k.max() + 1)) if k.max() else []):      # real holes, such as the inside of a scarf loop
            if a > C.get("hole", 4000) and C.get("holes", True) and path == C["parts"]: out |= k == j + 1
        m = nd.binary_erosion(nd.binary_opening(~out, iterations=2), iterations=3); q, r = nd.label(m); m = q == 1 + np.argmax(nd.sum(m, q, range(1, r + 1)))
        P.append(((y0 + y1) / 2, (x0 + x1) / 2, np.dstack([c.astype(np.float32), cv2.GaussianBlur(m.astype(np.float32) * 255, (0, 0), 1.6)])))
    P.sort(key=lambda p: p[0]); o, a = [], 0
    for r in rows: o += sorted(P[a:a + r], key=lambda p: p[1]); a += r
    return [p[2] for p in o]
def trim(i): y, x = np.where(i[..., 3] > 8); return i[y.min():y.max() + 1, x.min():x.max() + 1]
def save(n, i, s=1.):
    a = i[..., 3:] / 255; p = np.dstack([i[..., :3] * a, i[..., 3]])
    if s < 1: p = cv2.resize(p, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    a = p[..., 3]; rgb = p[..., :3] / np.maximum(a[..., None], 1) * 255; solid = a > 200
    if solid.any(): ix = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); rgb = np.where(solid[..., None], rgb, rgb[ix[0], ix[1]])
    cv2.imwrite(f"{OUT}/{n}.png", np.dstack([rgb, a]).round().clip(0, 255).astype(np.uint8))
RIG = dict(name=C["name"], px={})
for n, i in zip(C["order"], pieces(C["parts"], C["rows"])):
    i = trim(i); h, w = i.shape[:2]
    if n in C.get("fade", {}): save(n + "Root", i, .5)          # the same limb with its root whole: it goes behind the body, so a raised arm still meets the shoulder
    if n in C.get("fade", {}):                                   # limb melts into the body at its root, no outline across the joint
        y = np.arange(h)[:, None] / h; i[..., 3] *= ss((y - C["fade"][n][0]) / (C["fade"][n][1] - C["fade"][n][0]))
    RIG["px"][n] = [w, h]; save(n, i, .5)
# ---- faces: one shared drawing, only mouth or eyes differ
F = [trim(i) for i in pieces(C["faces"], [4, 4, 4])]; ref = F[0]; H0, W = ref.shape[:2]; pad = int(H0 * .16); H = H0 + pad
def lum(i): return cv2.GaussianBlur(cv2.cvtColor(i[..., :3].clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY) * (i[..., 3] / 255) + 200 * (1 - i[..., 3] / 255), (0, 0), 1.5).astype(np.float32)
canvas = np.zeros((H, W, 4), np.float32); canvas[:H0] = ref; base = canvas; S = .4
lo = lambda i: cv2.resize(lum(i), None, fx=S, fy=S, interpolation=cv2.INTER_AREA); L0 = lo(base); mk = np.zeros(L0.shape, np.uint8); mk[:int(L0.shape[0] * .32)] = 255; mk[:int(L0.shape[0] * .7), :int(L0.shape[1] * .2)] = 255; mk[:int(L0.shape[0] * .7), int(L0.shape[1] * .8):] = 255
def fit(i):
    y, x = np.where(i[:int(len(i) * .6), :, 3] > 128); s = W / (x.max() - x.min() + 1); p = i.copy(); p[..., :3] *= p[..., 3:] / 255
    p = cv2.warpAffine(p, np.float32([[s, 0, -x.min() * s], [0, s, 0]]), (W, H), flags=cv2.INTER_AREA); q = p.copy(); q[..., :3] /= np.maximum(q[..., 3:], 1) / 255
    cc, M = cv2.findTransformECC(L0, lo(q), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (3, 60, 1e-5), mk, 5); M[:, 2] /= S
    p = cv2.warpAffine(p, M, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP); p[..., :3] /= np.maximum(p[..., 3:], 1) / 255; return cc, p.clip(0, 255)
with ThreadPoolExecutor(6) as ex: G = list(ex.map(fit, F))
print("fit", [round(g[0], 3) for g in G])
yy, xx = np.mgrid[:H, :W].astype(np.float32); X, Y = xx / W, yy / H0
def blend(a, b, k): k = k[..., None]; aa, ab = a[..., 3:] * (1 - k), b[..., 3:] * k; t = aa + ab; return np.dstack([(a[..., :3] * aa + b[..., :3] * ab) / np.maximum(t, 1e-3), t])
m = C["mouth"]; mk = ss((1.12 - np.hypot((X - m[0]) / m[2], np.maximum(m[1] - Y, 0) / m[3])) / .24)      # open at the bottom: jaw and chin may drop
# whites without pupils, pupils as their own layer so the eyes can look anywhere
b8 = base[..., :3].clip(0, 255).astype(np.uint8); white = base.copy(); pup = np.zeros_like(base); eyes = []
for ex_, ey in C["eyes"] if C.get("gaze", True) else []:      # gaze false: pupils touch the eye outline, so they stay painted in
    r = C["eye_r"] * W; d = np.hypot(xx - ex_ * W, yy - ey * H0); dark = (cv2.cvtColor(b8, cv2.COLOR_BGR2GRAY) < 95) & (d < r * .95); kr = max(3, int(r * C.get('open', .12))); l, n = nd.label(cv2.morphologyEx(dark.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * kr + 1,) * 2)));   # the opening drops the thin eye outline
    a = nd.sum(dark, l, range(1, n + 1)); q = nd.binary_fill_holes(l == 1 + np.argmax(a)); py, px = np.where(q)
    (cx, cy), R = cv2.minEnclosingCircle(np.stack([px, py], 1).astype(np.float32)); R += 1.5; D = np.hypot(xx - cx, yy - cy); k = np.clip(R - D + .5, 0, 1)
    ring = (D > R + 3) & (d < r * 1.1) & (b8.min(-1) > 165); col = np.median(base[ring][:, :3], 0); kk = ss((R + 5 - D) / 4)[..., None]; white[..., :3] = white[..., :3] * (1 - kk) + col * kk
    pup[..., :3] = np.where(k[..., None] > 0, base[..., :3], pup[..., :3]); pup[..., 3] = np.maximum(pup[..., 3], k * 255); eyes.append([round(float(cx / W), 4), round(float(cy / H0), 4), round(float(R / W), 4)])
fs = min(1, 900 / W); save("pupils", pup, fs)
ek0 = np.zeros((H, W), np.float32)   # every mouth shares one clean eye area: a painted pupil left in a talking head shows under the moving one
for ex_, ey in C["eyes"]: ek0 = np.maximum(ek0, ss((C["eye_r"] * 1.05 * W - np.hypot(xx - ex_ * W, yy - ey * H0)) / (.012 * W)))
for n, (_, g) in zip("ABCDEFGH", G): save("mouth" + n, white if n == "A" else blend(blend(white, g, mk), white, ek0), fs)
e = C["eyebox"]; ek = np.zeros((H, W), np.float32)
for cx in (C["eyes"][0][0], C["eyes"][1][0]): ek = np.maximum(ek, ss((1.12 - ((np.abs(X - cx) / e[0]) ** 4 + (np.abs(Y - e[1]) / e[2]) ** 4) ** .25) / .24))
for n, (_, g) in zip(("Blink", "Happy", "Wow", "Sly"), G[8:]): o = g.copy(); o[..., 3] *= ek; save("eyes" + n, o, fs)
RIG["face"] = dict(w=W, h=H, h0=H0, eyes=eyes); json.dump(RIG, open(f"{OUT}/rig.json", "w"), indent=1); print(RIG)
o = np.full((900, 2400, 3), (170, 150, 110), np.float32)
def put(n, x, y, h):
    i = cv2.imread(f"{OUT}/{n}.png", -1).astype(np.float32); s = h / i.shape[0]; i[..., :3] *= i[..., 3:] / 255; i = cv2.resize(i, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); hh, w = i.shape[:2]; o[y:y + hh, x:x + w] = o[y:y + hh, x:x + w] * (1 - i[..., 3:] / 255) + i[..., :3]
for k, n in enumerate("ABCDEFGH"): put("mouth" + n, 10 + k * 295, 5, 290); put("pupils", 10 + k * 295, 5, 290)
for k, n in enumerate(("Blink", "Happy", "Wow", "Sly")): put("mouthA", 10 + k * 295, 300, 290); put("eyes" + n, 10 + k * 295, 300, 290)
x = 1200
for n in C["order"]: put(n, x % 2350 if x < 2250 else 10 + (x - 2250), 300 if x < 2250 else 600, 280); x += 190
cv2.imwrite(f"chk_{C['name']}.png", o)
