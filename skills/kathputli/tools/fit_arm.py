"""Arm art -> an arm the engine can trust: spine on the middle of the picture, cuff square to it, nothing below the cuff that belongs to its inside.
python fit_arm.py settings.json   (run in the art folder, once, after cut_animal.py; keeps the first art as arm0.png / armRoot0.png)
settings: {out, spine: [[row, centre], ...] as shares of the picture (leave thread tails out), tilt: slope of the cuff (dy/dx), from: row where the squaring begins,
           wide: new width as a share of the old, hollow: row share after squaring below which the art is cut (the inside of the cuff), or null}"""
import cv2, json, sys, os, shutil, numpy as np
C = json.load(open(sys.argv[1])); O = C["out"]; R = json.load(open(f"{O}/rig.json"))
for n in ("arm", "armRoot"):
    if not os.path.exists(f"{O}/{n}0.png"): shutil.copy(f"{O}/{n}.png", f"{O}/{n}0.png")
    a = cv2.imread(f"{O}/{n}0.png", -1).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; h, w = a.shape[:2]; W = int(round(w * C["wide"])) // 2 * 2; H = h + int(abs(C["tilt"]) * w * .5)
    y, x = np.mgrid[:H, :W].astype(np.float32); d = x - W / 2; r, c = np.array(C["spine"]).T; k = np.clip((y / h - C["from"]) / .16, 0, 1); k = k * k * (3 - 2 * k)
    sy = y + d * C["tilt"] * k; p = np.polyfit(r, c, min(4, len(r) - 1)); sx = np.polyval(p, np.clip(sy / h, 0, 1)) * w + d
    b = cv2.remap(a, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderValue=0).clip(0, 255); al = b[..., 3:]; b[..., :3] = np.where(al > 2, b[..., :3] / np.maximum(al, 1) * 255, 0)
    if C.get("hollow"):
        e = C["hollow"] * h + C.get("sag", 0) * h * (1 - (d / (W * .36)) ** 2); b[..., 3] *= np.clip(e - y + .5, 0, 1); line = np.clip(1 - np.abs(y - (e - 3)) / 3.2, 0, 1)[..., None]; b[..., :3] = b[..., :3] * (1 - line) + np.array([35, 18, 40]) * line
    rows = np.where(b[..., 3].max(1) > 20)[0]; b = b[: rows[-1] + 3]; cv2.imwrite(f"{O}/{n}.png", b.clip(0, 255).astype(np.uint8)); print(n, b.shape)
R["px"]["arm"] = [b.shape[1] * 2, b.shape[0] * 2]; R["arm0"] = h * 2; json.dump(R, open(f"{O}/rig.json", "w"), indent=1)
