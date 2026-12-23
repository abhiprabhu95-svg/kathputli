"""Extra hands for an animal puppet. A sheet of hands pointing DOWN -> pieces pointing UP, wrist in one place, plus pins in rig.json.
python cut_hands.py settings.json   (run in the art folder)
settings: {out, sheet, names: [left to right, null = skip], wrist: width of the wrist in rig px, tuck: rig px of wrist hidden behind the arm's cuff,
           bare: rig px of wrist kept above its narrowest point, skin: {hand: row where its own fur cuff starts}}"""
import cv2, json, sys, numpy as np
from scipy import ndimage as nd
C = json.load(open(sys.argv[1])); O = C["out"]; R = json.load(open(f"{O}/rig.json")); R.setdefault("pin", {}); tuck = C["tuck"]
def save(n, i, s=.5):
    a = i[..., 3:] / 255; p = cv2.resize(np.dstack([i[..., :3] * a, i[..., 3]]), None, fx=s, fy=s, interpolation=cv2.INTER_AREA); a = p[..., 3]; rgb = p[..., :3] / np.maximum(a[..., None], 1) * 255; ok = a > 200
    ix = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); rgb = np.where(ok[..., None], rgb, rgb[ix[0], ix[1]]); cv2.imwrite(f"{O}/{n}.png", np.dstack([rgb, a]).round().clip(0, 255).astype(np.uint8))
im = cv2.imread(C["sheet"]).astype(np.float32); lab = cv2.cvtColor((im / 255), cv2.COLOR_BGR2LAB); bg = np.median(np.r_[lab[:60].reshape(-1, 3), lab[-60:].reshape(-1, 3)], 0)
near = np.linalg.norm(lab - bg, axis=2) < 7; l, _ = nd.label(near[::4, ::4]); e = np.unique(np.r_[l[0], l[-1]]); k = np.isin(l, e[e > 0]); out = cv2.resize(k.astype(np.uint8), im.shape[1::-1], interpolation=cv2.INTER_NEAREST) > 0
m = nd.binary_erosion(nd.binary_opening(~(out & near), iterations=3), iterations=3); q, n = nd.label(m[::4, ::4]); ar = nd.sum(m[::4, ::4], q, range(1, n + 1)); big = np.argsort(-ar)[:len(C["names"])] + 1; box = nd.find_objects(q); big = sorted(big, key=lambda i: box[i - 1][1].start)
q = cv2.resize(q.astype(np.int32).astype(np.float32), im.shape[1::-1], interpolation=cv2.INTER_NEAREST).astype(int)
for name, i in zip(C["names"], big):
    if not name: continue
    s = box[i - 1]; y0, y1, x0, x1 = [int(v) for v in (max(s[0].start * 4 - 12, 0), s[0].stop * 4 + 12, max(s[1].start * 4 - 12, 0), s[1].stop * 4 + 12)]; a = nd.binary_fill_holes((q[y0:y1, x0:x1] == i) & m[y0:y1, x0:x1]).astype(np.float32); p = np.dstack([im[y0:y1, x0:x1], cv2.GaussianBlur(a * 255, (0, 0), 1.6)])
    h = len(a); wd = a[: h // 2].sum(1); top = int(h * .06); neck = top + int(np.argmin(wd[top:int(h * .34)])); sc = C["wrist"] / wd[neck]; cut = max(top, int(neck - C.get("bare", 0) / sc)); p = p[cut:]
    x = np.where(a[neck] > .5)[0].mean(); p = cv2.resize(p, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC); p = p[::-1]; H, W = p.shape[:2]
    R["px"][name] = [W, H]; R["pin"][name] = [round(float(x * sc / W), 4), round(float((H - tuck) / H), 4)]; save(name, p); print(name, R["px"][name], R["pin"][name], "scale", round(float(sc), 3))
for name, y in C.get("skin", {}).items():            # y = row (rig px) where the hand's own fur cuff begins: everything below it goes, the arm brings the only cuff
    p = cv2.imread(f"{O}/{name}.png", -1); y //= 2; w = p.shape[1]; row = np.where(p[y - 4, :, 3] > 128)[0]; p = p[:y]; H = len(p) * 2; R["px"][name] = [w * 2, H]; R["pin"][name] = [round(float(row.mean() / w), 4), round((H - tuck) / H, 4)]; cv2.imwrite(f"{O}/{name}.png", p); print(name, R["px"][name], R["pin"][name], "wrist", int(row[-1] - row[0]) * 2)
json.dump(R, open(f"{O}/rig.json", "w"), indent=1)
