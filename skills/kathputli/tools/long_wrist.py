"""Palm drawings cut close to their old cuff: clean the last rows and grow a plain wrist, so the palm clears the sleeve.
python long_wrist.py character "handOpen,handReach" [clean 26] [grow 60] [tuck 84]   (rig px; run in the art folder, once per hand)"""
import cv2, json, sys, numpy as np
O, N = sys.argv[1], sys.argv[2].split(","); clean, grow, tuck = [int(v) for v in (sys.argv[3:] + [26, 60, 84][len(sys.argv) - 3:])]; R = json.load(open(f"{O}/rig.json"))
for n in N:
    if n in R.setdefault("grown", []): print(n, "already done"); continue
    a = cv2.imread(f"{O}/{n}.png", -1).astype(np.float32); y = a.shape[0] - clean // 2; row = a[y - 6:y].mean(0); s = np.where(row[:, 3] > 128)[0]; l, r = s[0], s[-1]
    x = np.arange(a.shape[1]); wide = np.clip(np.minimum(x - l + 1.5, r - x + 1.5), 0, 1); ext = np.repeat(row[None], (grow + clean) // 2, 0); ext[..., 3] = 255 * wide
    b = np.vstack([a[:y], ext]); cv2.imwrite(f"{O}/{n}.png", b.clip(0, 255).astype(np.uint8)); H = b.shape[0] * 2; R["px"][n] = [a.shape[1] * 2, H]; R["pin"][n] = [round(float((l + r) / 2 / a.shape[1]), 4), round((H - tuck) / H, 4)]; R["grown"].append(n); print(n, R["px"][n], R["pin"][n], (r - l) * 2)
json.dump(R, open(f"{O}/rig.json", "w"), indent=1)
