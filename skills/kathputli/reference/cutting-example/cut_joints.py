"""Clean joints: no tabs, no pins. Run after prep.py and cut_hands.py.
torso3  = torso without the round shoulder tabs          towel   = the gamchha alone, lies over the shoulder
sleeveA/B = sleeve that fades into the torso cloth at the shoulder and ends at the cuff (elbow comes out from under it)
fore*2  = forearms with an outline all round the elbow"""
import cv2, numpy as np, shutil
from scipy import ndimage as nd
R = lambda n: cv2.imread(f"cut/{n}.png", -1)
W = lambda n, i: cv2.imwrite(f"cut/{n}.png", i.round().clip(0, 255).astype(np.uint8))
CLOTH, SKIN = (28, 66, 112), (32, 52, 98)      # outline colours, BGR
def cut(im, region, line, col, th=9, s=1.):
    """drop everything inside region, ink the new edge"""
    q = lambda p: (np.array(p, float) * s * 8).round().astype(np.int32)
    a0 = im[..., 3].astype(np.float32); m = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m, [q(region)], 255, cv2.LINE_AA, 3)
    ink = np.zeros_like(m); cv2.polylines(ink, [q(line)], False, 255, max(1, round(th * s)), cv2.LINE_AA, 3)
    ink = cv2.GaussianBlur(ink, (0, 0), 1.0).astype(np.float32) / 255 * (a0 / 255)
    a = a0 * (1 - cv2.GaussianBlur(m, (0, 0), .8) / 255.); a = np.maximum(a, a0 * np.clip(ink * 1.3, 0, 1))
    rgb = im[..., :3] * (1 - ink[..., None]) + np.array(col) * ink[..., None]
    return np.dstack([rgb, a])
# torso
t = R("torso2"); s = t.shape[1] / 1197
t = cut(t, [(-9, 325), (172, 325), (150, 360), (138, 420), (142, 500), (152, 575), (160, 640), (-9, 640)], [(141, 405), (138, 420), (142, 500), (152, 575), (158, 625)], CLOTH, 9, s)
t = cut(t, [(1210, 325), (1036, 325), (1054, 360), (1064, 420), (1060, 500), (1050, 575), (1042, 640), (1210, 640)], [(1062, 405), (1064, 420), (1060, 500), (1050, 575), (1044, 625)], CLOTH, 9, s)
# bare chest fades up into the neck behind it, no straight edge
hs = cv2.cvtColor(t[..., :3].clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV); yy, xx = np.mgrid[:t.shape[0], :t.shape[1]] / s
sk = (hs[..., 0] < 13) & (hs[..., 2] > 125) & (xx > 440) & (xx < 750) & (yy > 240) & (yy < 480)
sk = cv2.GaussianBlur(nd.binary_closing(sk, iterations=4).astype(np.float32), (0, 0), 1.5)
r = np.clip((yy - 262) / 95, 0, 1); r = r * r * (3 - 2 * r); t[..., 3] *= 1 - sk * (1 - r)
W("torso3", t)
# towel
im = R("torso2"); hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV); H, S = hsv[..., 0], hsv[..., 1]
yy, xx = np.mgrid[:im.shape[0], :im.shape[1]] / s
red = ((H < 7) | (H > 168)) & (S > 70) & (xx > 685) & (xx < 1045) & (yy > 195) & (yy < 1065) & (im[..., 3] > 128)
red = nd.binary_closing(np.pad(red, 40), iterations=int(20 * s))[40:-40, 40:-40]; red = nd.binary_fill_holes(nd.binary_opening(red, iterations=4))
l, n = nd.label(red); red = l == 1 + np.argmax(nd.sum(red, l, range(1, n + 1))); red = nd.binary_dilation(red, iterations=2)
w = im.astype(np.float32); w[..., 3] *= cv2.GaussianBlur(red.astype(np.float32), (0, 0), 1.0); W("towel", w)
# sleeves
ss = lambda k: (lambda k: k * k * (3 - 2 * k))(np.clip(k, 0, 1))
def sleeve(src, out, region, line, flip):
    i = cut(R(src), region, line, CLOTH); h, w = i.shape[:2]; y, x = np.mgrid[:h, :w].astype(np.float32)
    i[..., 3] *= ss(np.maximum((525 - x) / 120, (y - 282) / 45)) if not flip else ss(np.maximum((x - 188) / 120, (y - 292) / 45)); W(out, i)
sleeve("upA", "sleeveA", [(-9, 676), (40, 681), (87, 675), (140, 678), (200, 692), (260, 720), (301, 747), (332, 773), (380, 752), (430, 900), (-9, 900)],
       [(10, 672), (40, 677), (87, 670), (140, 673), (200, 687), (260, 715), (301, 741), (332, 767), (372, 748)], False)
sleeve("upB", "sleeveB", [(335, 742), (412, 760), (440, 735), (490, 693), (540, 663), (590, 641), (625, 631), (685, 638), (735, 644), (735, 900), (335, 900)],
       [(352, 742), (412, 755), (440, 730), (490, 688), (540, 658), (590, 636), (625, 626), (685, 633), (712, 636)], True)
# elbow outline
for n, (px, py) in dict(foreFist=(110, 614), foreOpen=(125, 119), foreRest=(130, 130)).items():
    i = R(n).astype(np.float32); h, w = i.shape[:2]; y, x = np.mgrid[:h, :w]
    A = np.pad(cv2.GaussianBlur(i[..., 3], (0, 0), 3) > 128, 1); d = nd.distance_transform_edt(A)[1:-1, 1:-1]
    k = np.clip((10.5 - d) / 3, 0, 1) * ss((250 - np.hypot(x - px, y - py)) / 60)
    dark = i[..., :3].sum(-1) / 3; k *= np.clip((dark - 55) / 30, 0, 1)
    i[..., :3] = i[..., :3] * (1 - k[..., None]) + np.array(SKIN) * k[..., None]
    i[..., 3] = np.where(np.hypot(x - px, y - py) < 220, np.minimum(i[..., 3], np.clip(d * 128, 0, 255)), i[..., 3]); W(n + "2", i)
N = "torso3 towel sleeveA sleeveB foreFist2 foreOpen2".split()
for n in N: [shutil.copy(f"cut/{n}.png", f"../{p}/assets/") for p in ("puppet", "diorama")]
shutil.copy("cut/foreRest2.png", "../diorama/assets/")
o = np.full((900, 2300, 3), (170, 160, 120), np.float32); X = 0
for n in ["torso3", "towel", "sleeveA", "sleeveB", "foreFist2", "foreOpen2"]:
    i = R(n).astype(np.float32); f = .5 if n in ("torso3", "towel") else .55
    i[..., :3] *= i[..., 3:] / 255; i = cv2.resize(i, None, fx=f, fy=f, interpolation=cv2.INTER_AREA); h, w = i.shape[:2]
    if n == "towel": i = i[:, 280:]; w = i.shape[1]
    p = o[:h, X:X + w]; i = i[:, :p.shape[1]]; o[:h, X:X + w] = p * (1 - i[..., 3:] / 255) + i[..., :3]; X += w + 10
cv2.imwrite("chk.png", o)
