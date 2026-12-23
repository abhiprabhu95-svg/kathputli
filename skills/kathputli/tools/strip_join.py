# strip_join.py out.png V a.png [b.png ...] [--loop]   chain panels that share V px of overlap; --loop also closes the strip
import cv2, sys, numpy as np
loop = '--loop' in sys.argv; a = [x for x in sys.argv[1:] if x != '--loop']; out, V = a[0], int(a[1]); P = [cv2.imread(f)[..., :3].astype(np.float32) for f in a[2:]]
def cut(l, r, feather=5):                      # l = old picture's overlap, r = new picture's overlap
    e = ((cv2.GaussianBlur(l, (0, 0), 1.5) - cv2.GaussianBlur(r, (0, 0), 1.5)) ** 2).sum(2)
    g = np.abs(cv2.Sobel(l.mean(2), cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(r.mean(2), cv2.CV_32F, 1, 0)); e = e + 2 * g + 1   # stay out of outlines
    e[:, :12] = e[:, -12:] = 1e7; E = e.copy(); H, W = e.shape; I = 1e12
    for i in range(1, H): p = E[i - 1]; E[i] += np.minimum(p, np.minimum(np.r_[I, p[:-1]], np.r_[p[1:], I]))
    j = int(E[-1].argmin()); x = np.empty(H, np.float32)
    for i in range(H - 1, -1, -1):
        x[i] = j
        if i: lo = max(0, j - 1); j = lo + int(E[i - 1, lo:j + 2].argmin())
    m = np.clip((np.arange(W)[None] - x[:, None]) / feather + .5, 0, 1)[..., None]; return l * (1 - m) + r * m
def smooth(d): return cv2.GaussianBlur(d.mean(1, keepdims=True), (1, 361), 60).reshape(-1, 1, 3)   # light difference per row
def level(l, r, new):                          # match the new panel's light to the old one, fading out across the panel
    d = smooth(l - r); k = np.clip(1 - np.arange(new.shape[1]) / (new.shape[1] * .8), 0, 1)[None, :, None]; return (new + d * k).astype(np.float32)
S = P[0]
for n in P[1:]: n = level(S[:, -V:], n[:, :V], n); S = np.hstack([S[:, :-V], cut(S[:, -V:], n[:, :V]), n[:, V:]])
if loop:                                       # tail runs into the head: result is V px shorter and wraps
    k = np.linspace(0, 1, S.shape[1])[None, :, None]; S = (S + smooth(S[:, :V] - S[:, -V:]) * (k - .5)).astype(np.float32)
    S = np.hstack([cut(S[:, -V:], S[:, :V]), S[:, V:-V]])
cv2.imwrite(out, np.clip(S, 0, 255).astype(np.uint8)); print(S.shape)
