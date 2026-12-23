"""Cut every sheet into 8 figures, shrink / dither / ink them, and write ../sprites.js (palette-indexed).
Also writes pose_grid.png with every sprite numbered."""
import base64, json, os, cv2, numpy as np

os.chdir(os.path.dirname(os.path.abspath(__file__)))
# standing height in art pixels
HEIGHT = {"prince": 148, "team": 148, "exile": 145, "mourn": 146, "guard": 148, "ruin": 148,
          "forge": 150, "heavy": 140, "spring": 150, "doom": 150,
          "giant": 208, "golem": 206, "trick": 158, "elf": 182, "robot": 178, "death": 192,
          "titan": 178, "hunter": 180, "king": 160, "korg": 172, "allies": 92}
HEROES = ["prince", "team", "exile", "mourn", "ruin", "forge", "heavy", "spring", "doom"]
bay = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16


def cut(path, rows, cols):
    raw = cv2.imread(path, -1)
    img = raw[..., :3].astype(np.float32)
    if raw.shape[2] == 4 and raw[..., 3].min() < 10:
        fg = (raw[..., 3] > 110).astype(np.uint8)
    else:
        bg = np.median(np.concatenate([img[:8].reshape(-1, 3), img[-8:].reshape(-1, 3)]), 0)
        fg = (np.linalg.norm(img - bg, axis=2) > 24).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, cent = cv2.connectedComponentsWithStats(fg)
    N = rows * cols
    big = sorted(range(1, n), key=lambda i: -st[i, 4])
    main, rest = big[:N], [i for i in big[N:] if st[i, 4] > 150]
    assert len(main) == N and st[main[-1], 4] > st[main[0], 4] * 0.12, f"{path}: figures merged or missing"
    main.sort(key=lambda i: cent[i][1])
    main = [i for r in range(rows) for i in sorted(main[r * cols:(r + 1) * cols], key=lambda i: cent[i][0])]
    owner = {i: [i] for i in main}
    for r in rest:  # loose bits go to the nearest figure if they sit close
        def gap(m):
            dx = max(st[m, 0] - (st[r, 0] + st[r, 2]), st[r, 0] - (st[m, 0] + st[m, 2]), 0)
            dy = max(st[m, 1] - (st[r, 1] + st[r, 3]), st[r, 1] - (st[m, 1] + st[m, 3]), 0)
            return np.hypot(dx, dy)
        m = min(main, key=gap)
        if gap(m) < 25:
            owner[m].append(r)
    out = []
    for m in main:
        mask = np.isin(lab, owner[m]).astype(np.uint8)
        ys, xs = np.nonzero(mask)
        box = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
        out.append(np.dstack([img[box].astype(np.uint8), mask[box] * 255]))
    return out


def pixel(o, s):
    w, h = max(1, round(o.shape[1] * s)), max(1, round(o.shape[0] * s))
    a = o[:, :, 3:].astype(np.float32) / 255
    pm = cv2.resize(o[:, :, :3] * a, (w, h), interpolation=cv2.INTER_AREA)
    al = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)
    rgb = pm / np.maximum(al[..., None], 1e-3)
    t = np.tile(bay, (h // 4 + 1, w // 4 + 1))[:h, :w]
    rgb = np.clip(np.floor(rgb / 24 + t[..., None]) * 24, 0, 255)
    m = np.pad((al > 0.5).astype(np.uint8), 1)
    rgb = np.pad(rgb, ((1, 1), (1, 1), (0, 0)))
    ring = cv2.dilate(m, np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)) - m
    res = np.zeros((h + 2, w + 2, 4), np.uint8)
    res[..., :3] = rgb
    res[m > 0, 3] = 255
    res[ring > 0] = (18, 20, 25, 255)
    return res


def head_x(s):
    h = s.shape[0]
    ys, xs = np.nonzero(s[: max(4, int(h * 0.17)), :, 3])
    return float(np.median(xs))


K = 0.76  # on-screen size of every figure
sprites, meta, src = {}, {}, {}
for name, H in HEIGHT.items():
    path = f"sheets2/{name}.png"
    if name in HEROES:
        figs = cut(path, 3, 4)
        sc = H / np.median([f.shape[0] for f in figs[:8]])
        for k, f in enumerate(figs):
            key = f"{name}.{'w' if k < 8 else 'a'}{k if k < 8 else k - 8}"; src[key] = (f, sc); sprites[key] = pixel(f, sc * K)
    elif name == "guard":
        figs = cut(path, 2, 4)
        sc = H / np.median([f.shape[0] for f in figs[:4]])
        for k, f in enumerate(figs[4:]):
            sprites[f"guard.a{k}"] = pixel(f, sc * K)
    elif name == "allies":
        figs = cut(path, 2, 4)
        sc = H / np.median([f.shape[0] for f in figs])
        for k, f in enumerate(figs):
            sprites[f"ally{k % 4}.a{k // 4}"] = pixel(f, sc * (1.18 if k % 4 == 1 else 1))
    else:
        figs = cut(path, 1, 4)
        sc = H / figs[0].shape[0]
        for k, f in enumerate(figs):
            sprites[f"{name}.a{k}"] = pixel(f, sc * K)


def planted(head, length=26):
    h, w = head.shape[:2]
    out = np.zeros((h + length, w, 4), np.uint8)
    cx = w // 2
    out[:length + 3, cx - 4:cx + 4] = (18, 20, 25, 255)
    out[1:length + 3, cx - 2:cx + 2] = (36, 52, 82, 255)
    for y in range(4, length, 6):
        out[y:y + 2, cx - 2:cx + 2] = (24, 34, 56, 255)
    n, lab, st, _ = cv2.connectedComponentsWithStats((head[..., 3] > 0).astype(np.uint8))
    m = lab == 1 + int(np.argmax(st[1:, 4]))
    out[length:][m] = head[m]
    return out


sprites["hammer.a0"] = pixel(planted(pixel(*src["team.a1"])[0:22, 16:51]), K)
sprites["axe.a0"] = pixel(planted(pixel(*src["forge.a3"])[113:147, 80:118], 30), K)

# one shared palette, index 0 = clear
px = np.concatenate([v[v[..., 3] > 0][:, :3] for v in sprites.values()]).astype(np.float32)
cv2.setRNGSeed(1)
_, _, pal = cv2.kmeans(px[::7], 255, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 0.5), 2, cv2.KMEANS_PP_CENTERS)
pal = pal.astype(np.float32)
for k, v in sprites.items():
    h, w = v.shape[:2]
    m = v[..., 3] > 0
    d = ((v[m][:, None, :3].astype(np.float32) - pal[None]) ** 2).sum(-1)
    idx = np.zeros((h, w), np.uint8)
    idx[m] = d.argmin(1) + 1
    kind = k.split(".")[1]
    ax = w / 2
    if k.split(".")[0] in ("hammer", "axe"):
        ax = w / 2
    elif kind[0] == "w":
        ax = head_x(v) - 0.05 * K * HEIGHT[k.split(".")[0]]
    else:
        ys, xs = np.nonzero(v[int(h * 0.88):, :, 3])
        ax = float((xs.min() + xs.max()) / 2)
    meta[k] = {"w": w, "h": h, "ax": round(ax, 1), "hx": round(head_x(v), 1), "d": base64.b64encode(idx.tobytes()).decode()}
open("../sprites.js", "w").write("(function(g){g.SPRITES=" + json.dumps({"pal": [[int(c[2]), int(c[1]), int(c[0])] for c in pal], "s": meta})
                                 + ";})(typeof window!=='undefined'?window:globalThis);\n")

# numbered grid of all poses, 10 px ticks every 20 px
names = [k for k in sprites if k.split(".")[1][0] == "a"]
cw, ch = 220, 200
cells = []
for k in names:
    v = sprites[k]
    c = np.full((ch, cw, 3), (200, 200, 200), np.uint8)
    for x in range(0, cw, 20):
        cv2.line(c, (x, 0), (x, ch), (170, 170, 170), 1)
    for y in range(0, ch, 20):
        cv2.line(c, (0, y), (cw, y), (170, 170, 170), 1)
    h, w = v.shape[:2]
    m = v[..., 3] > 0
    h, w = min(h, ch), min(w, cw)
    m = m[:h, :w]
    c[:h, :w][m] = v[:h, :w, :3][m]
    cv2.putText(c, k, (4, ch - 6), 0, 0.5, (0, 0, 0), 1)
    cells.append(c)
while len(cells) % 8:
    cells.append(np.zeros((ch, cw, 3), np.uint8))
grid = np.vstack([np.hstack(cells[i:i + 8]) for i in range(0, len(cells), 8)])
cv2.imwrite("pose_grid.png", grid)
print(len(sprites), "sprites", os.path.getsize("../sprites.js"))
