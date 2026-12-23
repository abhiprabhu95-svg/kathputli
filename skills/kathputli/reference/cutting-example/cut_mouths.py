"""8 talking heads from mouths.png lined up on headTalk, plus upper-face overlays (blink, down, smile eyes, brows up, eyes left/right)."""
import cv2, numpy as np
from cut_lib import grey, comps
import os
CACHE = "cut/mouth_fit.npz"      # delete it after changing mouths.png
if not os.path.exists(CACHE):
    G = comps(grey("mouths.png"), 8, join=3); assert len(G) == 8; G = sorted(G, key=lambda c: (c[1] > 1530, c[0]))
ref = cv2.imread("cut/headTalk.png", -1).astype(np.float32); H, W = ref.shape[:2]; print("ref", W, H)
def bbox(i): y, x = np.where(i[..., 3] > 128); return x.min(), y.min(), x.max(), y.max()
def lum(i): return (cv2.cvtColor(i[..., :3].clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY) * (i[..., 3] / 255) + 200 * (1 - i[..., 3] / 255)).astype(np.float32)
rb = bbox(ref); mask = np.zeros((H, W), np.uint8); mask[:int(H * .55)] = 255
def fit(i):
    b = bbox(i); s = (rb[2] - rb[0]) / (b[2] - b[0]); p = i.copy(); p[..., :3] *= p[..., 3:] / 255
    p = cv2.warpAffine(p, np.float32([[s, 0, rb[0] - b[0] * s], [0, s, rb[1] - b[1] * s]]), (W, H), flags=cv2.INTER_AREA)
    q = p.copy(); q[..., :3] /= np.maximum(q[..., 3:], 1) / 255
    cc, M = cv2.findTransformECC(lum(ref), lum(q), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (3, 80, 1e-6), mask, 7)
    p = cv2.warpAffine(p, M, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP); p[..., :3] /= np.maximum(p[..., 3:], 1) / 255
    return cc, p.clip(0, 255)
save = lambda n, i: cv2.imwrite(f"cut/{n}.png", i.round().clip(0, 255).astype(np.uint8))
T = {}
if not os.path.exists(CACHE):
    for n, c in zip("ABCDEFGH", G): cc, T[n] = fit(c[2]); print(n, round(cc, 4))
    np.savez(CACHE, **{k: v.round().astype(np.uint8) for k, v in T.items()})
else: T = {k: v.astype(np.float32) for k, v in np.load(CACHE).items()}
# one shared face: only the mouth and jaw differ, everything above the moustache is identical in every shape
yy, xx = np.mgrid[:H, :W].astype(np.float32); low = 1 / (1 + np.exp(-(yy - H * .505) / 5))[..., None]
base = T["A"]
for n in T: T[n] = base * (1 - low) + T[n] * low; save("mouth" + n, T[n])
# upper-face overlays: brows and eyes only, feathered
el = lambda cx, cy, rx, ry, soft: np.clip((1 - np.hypot((xx - cx * W) / (rx * W), (yy - cy * H) / (ry * H))) / soft, 0, 1)
for n in ("headBlink", "headDown", "headSmile"):
    s = cv2.imread(f"cut/{n}.png", -1).astype(np.float32); cc, s = fit(s); print(n, round(cc, 4))
    m = np.maximum(el(.325, .35, .225, .145, .28), el(.672, .35, .225, .145, .28)); s[..., 3] = 255 * m; save("eyes" + n[4:], s)
# brows up and eye darts are gentle local warps of the same face
b8 = base.round().astype(np.uint8); g2 = lambda cx, cy, sx, sy: np.exp(-((xx - cx) / sx) ** 2 - ((yy - cy) / sy) ** 2)
def warp(n, dx, dy, m):
    p = cv2.remap(b8, xx - dx, yy - dy, cv2.INTER_CUBIC).astype(np.float32); p[..., 3] = 255 * m; save("eyes" + n, p)
full = np.maximum(el(.325, .35, .23, .15, .3), el(.672, .35, .23, .15, .3))
warp("Up", 0 * xx, -26 * (g2(.325 * W, .305 * H, 210, 62) + g2(.672 * W, .305 * H, 210, 62)), full)
iris = g2(357, 609, 46, 60) + g2(720, 609, 46, 60)
warp("Left", -17 * iris, 0 * xx, full); warp("Right", 17 * iris, 0 * xx, full)
