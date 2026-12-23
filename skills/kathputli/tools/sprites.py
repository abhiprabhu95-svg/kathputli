"""Sprite sheets for side-scrollers: pose guide in, checked and foot-locked atlas out. Rules: reference/sprites/RULES.md
python sprites.py guide walk|run|jump out.png [leg=0.46 head=0.30 arm=0.36 girth=0.10]   pose guide to attach as image 2
python sprites.py cut sheet.png outdir name kind=walk|run|jump|pose [h=700] [key=auto] [ground=row|all] [order=1,2,..]
   -> outdir/name.webp (4x2 atlas), outdir/name.json (sizes in standing heights), outdir/name_chk.jpg (contact sheet, feet marked)"""
import sys, json, math, os, numpy as np, cv2
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
A = [a for a in sys.argv[1:] if "=" not in a]; O = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
NEAR, FAR = (20, 20, 20), (255, 255, 255) # solid black = near, hollow = far. No colour: orange limbs once came back as an orange sleeve
ARMS = [(-46, 40), (-24, 26), (14, -14), (40, -40)] # near, far upper arm through one step, opposite to the legs
# thigh, knee in degrees (thigh + = forward, knee bends back), near then far; lean; lift of the whole body in body heights
WALK = [((24, 4), (-24, 18), 3, 0), ((14, 24), (-22, 52), 3, 0), ((-2, 6), (14, 66), 3, 0), ((-16, 4), (26, 28), 3, 0)]
RUN = [((30, 12), (-26, 78), 12, 0), ((10, 50), (-8, 108), 14, 0), ((-22, 8), (34, 92), 13, 0), ((-38, 34), (44, 26), 12, .10)]
JUMP = [((4, 6), (-2, 6), 0, 0, (-10, 10)), ((52, 96), (46, 94), 26, 0, (-70, 10)), ((-14, 6), (-22, 10), 10, 0, (60, 20)), ((-24, 14), (-34, 24), 14, .22, (120, 10)),
        ((58, 96), (40, 88), 8, .34, (70, 30)), ((26, 14), (12, 22), -2, .16, (100, 20)), ((60, 98), (52, 94), 22, 0, (40, 30)), ((14, 20), (6, 18), 4, 0, (-14, 20))]
def guide(kind, out):
    leg, head, arm, g = (float(O.get(k, d)) for k, d in (("leg", .46), ("head", .30), ("arm", .36), ("girth", .10))); W, H, S = 2560, 1440, 2; cw, ch = W // 4, H // 2
    P = JUMP if kind == "jump" else (WALK if kind == "walk" else RUN); P = P if kind == "jump" else P + [(p[1 - 1], p[1], *p[2:]) for p in P]
    im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im); B = ch * .66
    for i, p in enumerate(P):
        swap = kind != "jump" and i >= 4; near, far = (p[1], p[0]) if swap else (p[0], p[1]); cx, gy = (i % 4 + .5) * cw, (i // 4) * ch + ch * .88; R = math.radians
        def limb(o, a, b, l, sg=1):
            k = (o[0] + math.sin(R(a)) * l / 2, o[1] + math.cos(R(a)) * l / 2); c = a - sg * b; return [o, k, (k[0] + math.sin(R(c)) * l / 2, k[1] + math.cos(R(c)) * l / 2)], c
        legs = [limb((0, 0), *x, leg * B)[0] for x in (near, far)]; low = max(l[2][1] for l in legs); hip = (cx, gy - low - p[3] * B - .02 * B); T = B * (1 - leg - head); lean = R(p[2]); neck = (hip[0] + math.sin(lean) * T, hip[1] - math.cos(lean) * T)
        def draw(pts, col, w):
            for c, k in (((20, 20, 20), w + 7), (col, w)): d.line(pts, fill=c, width=int(k), joint="curve"); [d.ellipse((q[0] - k / 2, q[1] - k / 2, q[0] + k / 2, q[1] + k / 2), fill=c) for q in pts]
        def full(n):
            col = (NEAR, FAR)[n]; w = B * .055; L = [(x + hip[0], y + hip[1]) for x, y in legs[n]]; a = (near, far)[n]; sh = R(a[0] - a[1]) * (.5 if L[2][1] < gy - .06 * B else 0); f = (L[2][0] + math.cos(sh) * B * .11, L[2][1] - math.sin(sh) * B * .11); draw(L + [f], col, w)
        def fullarm(n):
            col = (NEAR, FAR)[n]; a = p[4] if kind == "jump" else (ARMS[i % 4][1 - n if swap else n] * (1 if kind == "run" else .62), 88 if kind == "run" else 22); draw(limb((neck[0] - math.sin(lean) * T * .1, neck[1] + T * .12), a[0] + (n * 8 if kind == "jump" else 0), a[1], arm * B, -1)[0], col, B * .045)
        d.line(((i % 4) * cw + cw * .08, gy, (i % 4 + 1) * cw - cw * .08, gy), fill=(150, 150, 150), width=5); fullarm(1); full(1)
        draw([hip, neck], (214, 214, 214), B * g * 2); r = head * B / 2; hc = (neck[0] + math.sin(lean) * r, neck[1] - r); d.ellipse((hc[0] - r, hc[1] - r, hc[0] + r, hc[1] + r), fill=(225, 225, 225), outline=(20, 20, 20), width=5); d.polygon([(hc[0] + r * .9, hc[1] - r * .2), (hc[0] + r * 1.25, hc[1] + r * .05), (hc[0] + r * .9, hc[1] + r * .3)], fill=(225, 225, 225)); full(0); fullarm(0)
    for x in range(1, 4): d.line((x * cw, 0, x * cw, H), fill=(228, 228, 228), width=4)
    d.line((0, ch, W, ch), fill=(228, 228, 228), width=4); im.save(out); print(out)
def alpha(im):
    a = np.array(im.convert("RGBA")).astype(np.float32)
    if a[..., 3].min() < 10 and O.get("key", "auto") == "auto": a[..., 3][a[..., 3] <= 6] = 0; return a
    bg = np.median(np.concatenate([a[:12, :, :3].reshape(-1, 3), a[-12:, :, :3].reshape(-1, 3)]), 0); dist = np.linalg.norm(a[..., :3] - bg, axis=2); k = np.clip((dist - 26) / 60, 0, 1); a[..., 3] = k * 255; e = np.maximum(k, .08)[..., None]; a[..., :3] = np.where(k[..., None] < 1, np.clip((a[..., :3] - bg * (1 - e)) / e, 0, 255), a[..., :3])
    if bg[0] > 180 and bg[2] > 180 and bg[1] < 90: m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; s = np.clip(m - 40, 0, None) * (k < .999); a[..., 0] -= s; a[..., 2] -= s # magenta left on the edge
    return a
def runs(b): p = np.flatnonzero(np.diff(np.concatenate([[0], b.astype(int), [0]]))); return list(zip(p[::2], p[1::2]))
def cut(src, out, name):
    kind, HP = O.get("kind", "run"), int(O.get("h", 700)); a = alpha(Image.open(src)); H, W = a.shape[:2]; fg = (a[..., 3] > 60).astype(np.uint8); n, lab, st, ce = cv2.connectedComponentsWithStats(fg); area = sorted((st[i, 4] for i in range(1, n)), reverse=True); bad, warn = [], []
    big = [i for i in range(1, n) if st[i, 4] > area[0] * .25]; big.sort(key=lambda i: ce[i][1])
    if len(big) != 8: bad.append(f"{len(big)} figures, not 8")
    rows = [sorted(big[:4], key=lambda i: ce[i][0]), sorted(big[4:8], key=lambda i: ce[i][0])]; big = rows[0] + rows[1]; own = {i: [i] for i in big}
    for i in range(1, n):
        if i in own or st[i, 4] < 60: continue
        gap = lambda m: np.hypot(max(st[m, 0] - st[i, 0] - st[i, 2], st[i, 0] - st[m, 0] - st[m, 2], 0), max(st[m, 1] - st[i, 1] - st[i, 3], st[i, 1] - st[m, 1] - st[m, 3], 0)); m = min(big, key=gap)
        if gap(m) < H * .05: own[m].append(i)
    F = []
    for i in big:
        m = np.isin(lab, own[i]).astype(np.uint8); m = cv2.dilate(m, np.ones((5, 5), np.uint8)); ys, xs = np.nonzero(m * (a[..., 3] > 60)); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        if min(x0, y0) < 3 or x1 > W - 3 or y1 > H - 3: bad.append(f"figure {len(F) + 1} touches the sheet edge")
        F.append(dict(m=m, box=(x0, y0, x1, y1)))
    if O.get("order"): F = [F[int(k) - 1] for k in O["order"].split(",")]; big = [big[int(k) - 1] for k in O["order"].split(",")]
    for r in (0, 1):
        g = [f for f, i in zip(F, big) if i in rows[r]]; gy = max(f["box"][3] for f in g)
        for f in g: f["gy"] = gy
    if O.get("ground") == "each":
        for f in F: f["gy"] = f["box"][3]
    tall = float(np.median([f["gy"] - f["box"][1] for f in F])) if kind != "jump" else float(F[0]["gy"] - F[0]["box"][1])
    for f in F: # body column: the solid middle of the figure at 40 to 60 % of its height
        x0, y0, x1, y1 = f["box"]; h = y1 - y0; band = f["m"][y0 + int(h * .42):y0 + int(h * .6), x0:x1].mean(0); c = runs(band > .8) or runs(band > .5) or [(0, x1 - x0)]; c = max(c, key=lambda r: r[1] - r[0]); f["bx"] = x0 + (c[0] + c[1]) / 2
        if O.get("anchor") == "right": f["bx"] = x1
        if O.get("anchor") == "base": q = np.flatnonzero(f["m"][y1 - int(h * .2):y1, x0:x1].any(0)); f["bx"] = x0 + (q[0] + q[-1]) / 2
        strip = (a[..., 3] > 120)[f["gy"] - int(tall * .022):f["gy"] + 2, x0:x1] & (f["m"][f["gy"] - int(tall * .022):f["gy"] + 2, x0:x1] > 0); f["soles"] = [((p + q) / 2 + x0 - f["bx"]) / tall for p, q in runs(strip.any(0)) if q - p > tall * .012]; f["air"] = (f["gy"] - y1) / tall
        hd = f["m"][y0:y0 + int(h * .22), x0:x1].sum(1); f["head"] = float(np.percentile(hd, 80)) / tall
    J = dict(kind=kind, n=len(F)); hs = [f["head"] for f in F]
    if max(hs) / min(hs) > 1.12: warn.append(f"head width drifts {max(hs) / min(hs):.2f}x (pose can cause some of it)")
    # planted foot through each step: contact 0, 1, 2 (and 3, 4 in a walk); speed = how fast it goes back under the body
    if kind in ("walk", "run"):
        V, P = [], []
        for s in (0, 4):
            idx = [s, s + 1, s + 2] + ([s + 3] if kind == "walk" else []); xs = []
            for j, k in enumerate(idx): S = F[k % len(F)]["soles"]; xs.append((max(S) if j == 0 else min(S, key=lambda q: abs(q - (xs[-1] - .12)) if xs and xs[-1] is not None else 0)) if S else None)
            P.append(xs); ok = [(j, x) for j, x in enumerate(xs) if x is not None]
            if len(ok) > 1: V.append(-np.polyfit(*zip(*ok), 1)[0])
            if None in xs: warn.append(f"no foot on the ground in drawing {idx[xs.index(None)] + 1}")
        J["foot"] = P; J["step"] = float(np.mean(V)) if V else .12
        if len(V) == 2 and max(V) / max(min(V), .01) > 1.35: warn.append(f"the two steps differ in length ({V[0]:.2f}, {V[1]:.2f})")
        for s, xs in zip((1, 5), P): warn += [f"drawing {s + j}: planted foot {abs(x - (xs[0] - J['step'] * j)) * 100:.0f}% of height off its mark" for j, x in enumerate(xs) if x is not None and xs[0] is not None and abs(x - (xs[0] - J["step"] * j)) > .06]
        if kind == "run" and max(f["air"] for f in F) < .02: warn.append("no drawing with both feet off the ground")
        if kind == "walk" and max(f["air"] for f in F) > .03: warn.append("a walking drawing floats")
    if kind in ("walk", "run"): # far limbs are painted darker: the leg that carries the weight must change shade between the two steps
        def shade(k):
            f = F[k]; x = (J["foot"][k // 4][k % 4] or 0) * tall + f["bx"]; X, Y = slice(max(int(x - tall * .1), 0), int(x + tall * .1)), slice(int(f["gy"] - tall * .25), int(f["gy"] - tall * .13)); p = a[Y, X, :3].mean(2)[(f["m"][Y, X] > 0) & (a[Y, X, 3] > 200)]; p = p[p > 28]; return float(np.median(p)) if len(p) > 40 else None
        S = [(shade(k), shade(k + 4)) for k in (0, 1, 2)]; dv = [None if None in q else q[0] - q[1] for q in S]; J["leg_shade"] = dv; big_ = max((abs(q) for q in dv if q is not None), default=0)
        if big_ > 12: sg = np.sign(sum(q for q in dv if q is not None)); warn += [f"drawings {k + 1} and {k + 5} may stand on the SAME leg (shade {q:+.0f}, others {big_:.0f})" for k, q in enumerate(dv) if q is not None and q * sg < big_ * .35]
        else: warn.append("near and far legs are the same shade: check by eye that the legs swap")
    l = max((f["bx"] - f["box"][0]) for f in F) + 12; r = max((f["box"][2] - f["bx"]) for f in F) + 12; u = max(f["gy"] - f["box"][1] for f in F) + 12; dn = max(max(f["box"][3] - f["gy"] for f in F), 0) + 12; s = HP / tall; cw, ch = round((l + r) * s), round((u + dn) * s); at = np.zeros((ch * 2, cw * 4, 4), np.uint8); sil = []
    for k, f in enumerate(F):
        M = np.float32([[s, 0, (l - f["bx"]) * s], [0, s, (u - f["gy"]) * s]]); q = a.copy(); q[..., 3] *= f["m"]; q[..., :3] *= q[..., 3:] / 255; q = cv2.warpAffine(q, M, (cw, ch), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC) if s > .5 else cv2.resize(cv2.warpAffine(q, M * 2, (cw * 2, ch * 2), flags=cv2.INTER_LINEAR), (cw, ch), interpolation=cv2.INTER_AREA); al = np.clip(q[..., 3:], 0, 255); q[..., :3] = np.clip(q[..., :3] / np.maximum(al / 255, 1e-3), 0, 255); q[..., 3:] = al
        # colour runs out past the edge so filtering never picks up black
        rgb = q[..., :3].astype(np.uint8); hole = (al[..., 0] < 8).astype(np.uint8); d, lb = cv2.distanceTransformWithLabels(hole, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        zz = np.zeros((lb.max() + 1, 3), np.uint8); zy, zx = np.nonzero(hole == 0); zz[lb[zy, zx]] = rgb[zy, zx]; rgb = np.where(hole[..., None] > 0, zz[lb], rgb); at[(k // 4) * ch:(k // 4 + 1) * ch, (k % 4) * cw:(k % 4 + 1) * cw] = np.dstack([rgb, al.astype(np.uint8)]); sil.append((cv2.resize(al, (128, 128)) > 90, cv2.resize(q[..., :3], (128, 128)).mean(2)))
    for i in range(8):
        for j in range(i + 1, 8):
            x, y = sil[i], sil[j]; o = (x[0] & y[0]).sum() / max((x[0] | y[0]).sum(), 1)
            if o > .95 and np.abs(x[1] - y[1])[x[0] & y[0]].mean() < 12: (bad if j == i + 1 else warn).append(f"drawings {i + 1} and {j + 1} are nearly the same")
    J.update(cw=cw / HP, ch=ch / HP, gx=l * s / HP, gy=dn * s / HP, air=[round(f["air"], 4) for f in F], soles=[[round(x, 4) for x in f["soles"]] for f in F], warn=warn, bad=bad); os.makedirs(out, exist_ok=True); Image.fromarray(at).save(f"{out}/{name}.webp", quality=95, method=5, exact=True); json.dump(J, open(f"{out}/{name}.json", "w"))
    bgc = Image.new("RGBA", (cw * 4, ch * 2), (236, 230, 220, 255)); bgc.alpha_composite(Image.fromarray(at)); d = ImageDraw.Draw(bgc)
    for k, f in enumerate(F):
        x, y = (k % 4) * cw, (k // 4) * ch + ch - round(dn * s); d.line((x, y, x + cw, y), fill=(200, 60, 40), width=3); d.line((x + l * s, y - HP, x + l * s, y), fill=(60, 120, 200), width=2); d.text((x + 10, y - ch + 40), str(k + 1), fill=(0, 0, 0))
        for q in f["soles"]: X = x + (l / tall + q) * HP; d.ellipse((X - 8, y - 8, X + 8, y + 8), fill=(20, 160, 60))
    bgc.convert("RGB").resize((1600, round(1600 * ch * 2 / (cw * 4)))).save(f"{out}/{name}_chk.jpg", quality=88); print(name, "BAD" if bad else "ok", "step/drawing", round(J.get("step", 0), 3), "feet", J.get("foot") and [[x and round(x, 2) for x in p] for p in J["foot"]], "air", J["air"]); [print("  FAIL", b) for b in bad]; [print("  look", w) for w in warn]
def parts(src, out, names):
    """loose props: one file per item, left to right in two rows, plus parts.json with sizes in sheet px"""
    a = alpha(Image.open(src)); H, W = a.shape[:2]; fg = cv2.dilate((a[..., 3] > 40).astype(np.uint8), np.ones((int(O.get("join", 9)),) * 2, np.uint8)); n, lab, st, ce = cv2.connectedComponentsWithStats(fg); names = names.split(","); ids = sorted(range(1, n), key=lambda i: -st[i, 4]); big = ids[:len(names)]; own = {i: [i] for i in big}
    for i in ids[len(names):]:
        gap = lambda m: np.hypot(max(st[m, 0] - st[i, 0] - st[i, 2], st[i, 0] - st[m, 0] - st[m, 2], 0), max(st[m, 1] - st[i, 1] - st[i, 3], st[i, 1] - st[m, 1] - st[m, 3], 0)); m = min(big, key=gap)
        if gap(m) < 60: own[m].append(i)
    mid = float(O.get("split", .55)) * H; big.sort(key=lambda i: (st[i, 1] + st[i, 3] / 2 > mid, ce[i][0])); os.makedirs(out, exist_ok=True); J = json.load(open(f"{out}/parts.json")) if os.path.exists(f"{out}/parts.json") else {}
    for nme, i in zip(names, big):
        m = np.isin(lab, own[i]); ys, xs = np.nonzero(m & (a[..., 3] > 10)); y0, y1, x0, x1 = max(ys.min() - 6, 0), ys.max() + 7, max(xs.min() - 6, 0), xs.max() + 7; q = a[y0:y1, x0:x1].copy(); q[..., 3] *= m[y0:y1, x0:x1]; hole = (q[..., 3] < 8).astype(np.uint8); d, lb = cv2.distanceTransformWithLabels(hole, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); rgb = q[..., :3].astype(np.uint8); zz = np.zeros((lb.max() + 1, 3), np.uint8); zy, zx = np.nonzero(hole == 0); zz[lb[zy, zx]] = rgb[zy, zx]; rgb = np.where(hole[..., None] > 0, zz[lb], rgb)
        Image.fromarray(np.dstack([rgb, q[..., 3].astype(np.uint8)])).save(f"{out}/{nme}.webp", quality=95, method=5, exact=True); J[nme] = [int(x1 - x0), int(y1 - y0)]
    json.dump(J, open(f"{out}/parts.json", "w")); print(src, {k: J[k] for k in names})
if A[0] == "parts": parts(A[1], A[2], A[3])
elif A[0] == "guide": guide(A[1], A[2])
else: cut(A[1], A[2], A[3])
