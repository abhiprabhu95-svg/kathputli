"""Finishing touches on the cut pieces, then copies what each clip needs into its assets folder."""
import cv2, numpy as np, os, shutil
from scipy import ndimage as nd
R = lambda n: cv2.imread(f"cut/{n}.png", cv2.IMREAD_UNCHANGED)
# torso: drop the bare neck tab so his real neck shows behind the collar
t = R("torso"); s = t.shape[0] / 1789
hsv = cv2.cvtColor(t[..., :3], cv2.COLOR_BGR2HSV)
yy, xx = np.mgrid[:t.shape[0], :t.shape[1]] / s
box = (yy < 255) & (xx > 455) & (xx < 740)
yellow = (hsv[..., 0] > 17) & (hsv[..., 1] > 90) & (hsv[..., 2] > 150)
yellow = nd.binary_dilation(nd.binary_opening(yellow, iterations=3), iterations=7)
kill = box & (~yellow | (yy < 120))
a = np.where(kill, 0, t[..., 3]).astype(np.uint8); t[..., 3] = cv2.GaussianBlur(a, (0, 0), 1); cv2.imwrite("cut/torso2.png", t)
# glass: empty version = the tea turned to pale clear glass
g = R("glass"); h2 = cv2.cvtColor(g[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32)
tea = np.clip((h2[..., 1] - 45) / 50, 0, 1) * (h2[..., 2] > 70)
grey = cv2.cvtColor(g[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32)
pale = np.clip(np.dstack([grey * .62 + 88, grey * .62 + 92, grey * .62 + 90]), 0, 235)
e = g.copy(); e[..., :3] = g[..., :3] * (1 - tea[..., None]) + pale * tea[..., None]; cv2.imwrite("cut/glassEmpty.png", e)
# stall front: the counter alone, to stand in front of him
st = R("stall"); k = st.shape[1] / 3825; cut = int(2150 * k)
f = st.copy(); f[:cut, :, 3] = 0; cv2.imwrite("cut/stallFront.png", f)
for n, w in [("sky", 1536), ("ground", 2048)]:
    im = cv2.imread(n + ".png"); cv2.imwrite(f"cut/{n}.jpg", cv2.resize(im, (w, round(w * im.shape[0] / im.shape[1])), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 94])
B = "head headBlink headDown headSmile headTalk upA upB foreFist foreOpen glass".split()
def give(p, names):
    for n in names:
        src = next(f"cut/{n}{e}" for e in (".png", ".jpg") if os.path.exists(f"cut/{n}{e}"))
        shutil.copy(src, f"../{p}/assets/")
give("diorama", B + "torso2 sky ground row left right stall stallFront auto bike lamp lady dog tulsi branch".split())
give("puppet", B + "torso2 kettle glassEmpty".split())
# fist alone: sits over the kettle handle while the forearm stays behind the kettle
f = R("foreFist"); h, w = f.shape[:2]; yy, xx = np.mgrid[:h, :w]
f[..., 3] = (f[..., 3] * np.clip(((xx - yy * .75) - 235) / 24, 0, 1)).astype(np.uint8); cv2.imwrite("cut/fistTop.png", f)
# stage props: take the white card border off so they match him and his kettle
for n in ["counter", "lantern", "stove"]:
    p = R(n); s = cv2.cvtColor(p[..., :3], cv2.COLOR_BGR2HSV); H = np.pad((s[..., 1] < 62) & (s[..., 2] > 165) | (p[..., 3] < 200), 1, constant_values=True)
    l, k = nd.label(H); ar = np.bincount(l.ravel()); keep = l == l[0, 0]
    if n == "lantern":
        for i in range(1, k + 1):
            c = nd.center_of_mass(l == i) if ar[i] > 2500 else None
            glowing = c and c[0] / H.shape[0] > .45 and .33 < c[1] / H.shape[1] < .67
            if c and not glowing: keep |= l == i
    m = nd.binary_erosion(~nd.binary_dilation(keep, iterations=2))[1:-1, 1:-1]
    p[..., 3] = cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), 1.1); cv2.imwrite(f"cut/{n}2.png", p)
g = cv2.imread("ground.png"); q = 150; g = g[q:-q, q:-q]
cv2.imwrite("../diorama/assets/ground.jpg", cv2.resize(g, (2048, 2048), interpolation=cv2.INTER_AREA), [1, 94])
give("puppet", ["fistTop", "counter2", "lantern2", "stove2"])
