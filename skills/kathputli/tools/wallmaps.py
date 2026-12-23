# wallmaps.py wall.png out_prefix [seed]   wall must already tile in x (or never wrap)
import cv2, sys, numpy as np
src, out, seed = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 7
im = cv2.imread(src)[..., :3].astype(np.float32) / 255
H, W = im.shape[:2]; S = W / 1080 if len(sys.argv) < 5 else float(sys.argv[4])   # S = wall px per film px
lin = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4)
L = np.log(np.maximum(lin @ np.array([.0722, .7152, .2126], np.float32), 1e-3)).astype(np.float32)
def G(a, s):                                   # blur that wraps in x
    p = int(4 * s * S) + 2; p = min(p, W); b = np.pad(a, ((0, 0), (p, p)), 'wrap')
    return cv2.GaussianBlur(b, (0, 0), s * S, borderType=cv2.BORDER_REFLECT)[:, p:-p]
def rank(a): r = np.empty(a.size, np.float32); r[np.argsort(a, axis=None)] = np.linspace(0, 1, a.size); return r.reshape(a.shape)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# 1 relief: band-pass of log luminance, big stains and lighting removed, saturating
d = .6 * (G(L, .8) - G(L, 5)) + .4 * (G(L, 4) - G(L, 28)); relief = .5 + .5 * np.tanh(d / (2.2 * d.std()))
# 2 cracks: thin AND dark AND long (black-hat, two thresholds, component length)
l8 = cv2.normalize(np.clip(G(L, .5), *np.percentile(L, [.5, 99.5])), None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(9 * S) | 1,) * 2); bh = cv2.morphologyEx(l8, cv2.MORPH_BLACKHAT, k).astype(np.float32)
lo, hi = np.percentile(bh, [95.5, 99]); n, lab, st, _ = cv2.connectedComponentsWithStats((bh > lo).astype(np.uint8), connectivity=8)
peak = np.zeros(n); np.maximum.at(peak, lab.ravel(), bh.ravel()); ln = np.maximum(st[:, 2], st[:, 3]); fill = st[:, 4] / np.maximum(1, st[:, 2] * st[:, 3])
ok = (peak > hi) & (ln > 45 * S) & (fill < .45); ok[0] = False
crack = G(ok[lab].astype(np.float32) * ss(lo * .7, hi, bh), .6); crack = np.clip(crack * 1.5, 0, 1)
# 2b chips: patches whose colour has left the plaster family (brick, bare mud)
lb = cv2.cvtColor(im, cv2.COLOR_BGR2LAB); dE = np.linalg.norm(np.dstack([G(lb[..., c], 2) - G(lb[..., c], 60) for c in range(3)]), axis=2); md = np.median(dE)
n2, l2, s2, _ = cv2.connectedComponentsWithStats((dE > max(16, md + 6 * np.median(np.abs(dE - md)))).astype(np.uint8)); big = s2[:, 4] > (14 * S) ** 2; big[0] = False
chip = ss(.35, .65, G(big[l2].astype(np.float32), 1)); crack = np.maximum(crack, chip); print('chip %', round(float(chip.mean() * 100), 2))
# 3 wear: RANK-equalised, so "wear < 0.12" removes exactly 12 % of the paint
rng = np.random.default_rng(seed); f = sum(G(rng.standard_normal((H, W)).astype(np.float32), s) * s * w for s, w in ((1.5, .25), (6, .5), (26, 1.)))
f = (f - f.mean()) / f.std(); near = G(ok[lab].astype(np.float32), 7); near /= near.max() + 1e-6
wear = rank(f - .9 * (relief - .5) * 2 - 2.2 * near)                                # low = goes first: ridges and crack lips
cv2.imwrite(out + '_maps.png', (np.dstack([wear, crack, relief]) * 255).astype(np.uint8))  # file RGB = relief, crack, wear
low = np.exp(G(L, 60)); print('mean', lin.reshape(-1, 3).mean(0)[::-1].round(4).tolist(), 'crack %', round(float((crack > .5).mean() * 100), 2), 'light range', (np.percentile(low, [2, 98]) / low.mean()).round(2))
