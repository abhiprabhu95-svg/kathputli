"""Voice line -> mouth shapes. python lips.py base [--maxpause .55] [--fps 24] [--lead 1.5]
Reads base.mp3 + base.json (voice.py). Writes base_tight.wav (long pauses shortened) and base.lips.json
{dur, mouth: [[t, shape]], words: [[text, start, end, loud]], env: [100 per second]}.
Shapes: A closed (m b p) | B teeth (s t d n i) | C half open (e, short a) | D wide (aa) | E round (o) | F pucker (u w) | G teeth on lip (f v) | H tongue up (l) | X rest"""
import argparse, json, re, subprocess, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("base"); ap.add_argument("--maxpause", type=float, default=.55); ap.add_argument("--fps", type=int, default=24); ap.add_argument("--lead", type=float, default=1.5)
a = ap.parse_args(); R = 48000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", a.base + ".mp3", "-f", "f32le", "-ac", "1", "-ar", str(R), "-"], capture_output=True, check=True).stdout, np.float32)
d = json.load(open(a.base + ".json", encoding="utf-8")); ch, st, en = d["chars"], list(d["start"]), list(d["end"])
k, keep = 0, []                                              # [stage directions] are not spoken
for i, c in enumerate(ch):
    k += c == "["
    if not k: keep.append(i)
    k -= c == "]"
ch, st, en = [ch[i] for i in keep], [st[i] for i in keep], [en[i] for i in keep]
hop = R // 100
rms = lambda s: np.sqrt(np.convolve(s ** 2, np.ones(hop * 2) / hop / 2, "same")[::hop] + 1e-12)
e = rms(x); db = 20 * np.log10(e / np.percentile(e, 95)); loud = db > -30
# silences of 0.12 s or more
sil, i = [], 0
while i < len(loud):
    j = i
    while j < len(loud) and loud[j] == loud[i]: j += 1
    if not loud[i] and j - i >= 12: sil.append([i / 100, j / 100])
    i = j
# the timing service stretches the last sounds of a phrase over the pause: squeeze them back into the audible part
for s0, s1 in sil:
    late = [k for k in range(len(ch)) if en[k] > s0 + .03 and st[k] < s1 - .06 and ch[k].strip() and not re.match(r"[।,.!?…\-]", ch[k])]
    if not late: continue
    j, last = late[0], late[-1]
    while j > 0 and st[j] > s0 - .075 * (last - j + 1): j -= 1
    g = np.linspace(st[j], s0, last - j + 2)
    for n, k in enumerate(range(j, last + 1)): st[k], en[k] = g[n], g[n + 1]
# shorten pauses
cut = [(s0 + a.maxpause / 2, s1 - a.maxpause / 2) for s0, s1 in sil if s1 - s0 > a.maxpause and s0 > .05]
def mv(t): return t - sum(min(max(t - p, 0), q - p) for p, q in cut)
o, p0 = [], 0
for p, q in cut + [(len(x) / R, None)]:
    s = x[int(p0 * R):int(p * R)].copy(); f = min(240, len(s)); r = np.linspace(0, 1, f)
    if p0: s[:f] *= r
    if q: s[-f:] *= r[::-1]
    o.append(s); p0 = q
y = np.concatenate(o); st = [mv(t) for t in st]; en = [mv(t) for t in en]
import soundfile as sf; sf.write(a.base + "_tight.wav", y, R)
e = rms(y); top = np.percentile(e, 97); env = np.clip(e / top, 0, 1.2); quiet = 20 * np.log10(e / top) < -30
V = {**dict.fromkeys("आाऑॉ", "D"), **dict.fromkeys("इईिीयy", "B"), **dict.fromkeys("एऐेैअऍॅ", "C"), **dict.fromkeys("ओऔोौo", "E"), **dict.fromkeys("उऊुूuw", "F"), "a": "D", "e": "C", "i": "B"}
CO = {**dict.fromkeys("पबभमफpbm", "A"), **dict.fromkeys("वfv", "G"), **dict.fromkeys("लळl", "H"), **dict.fromkeys("कखगघहकङkgqxh", ""), }
isdev = lambda c: "\u0900" <= c <= "\u097f"
ev = []
for k, c in enumerate(ch):
    c = c.lower(); nx = ch[k + 1] if k + 1 < len(ch) else " "
    if nx == "़": nx = ch[k + 2] if k + 2 < len(ch) else " "
    if c in V: ev.append([st[k], en[k], V[c], 1]); continue
    if not c.isalpha() or c in "ंँः": continue
    s = "G" if c == "फ" and ch[k + 1:k + 2] == ["़"] else CO.get(c, "B")
    full = isdev(c) and nx not in V and nx != "्" and nx.strip() and isdev(nx)     # consonant carrying its own short a
    if full and s != "": m = st[k] + (en[k] - st[k]) * .5; ev += [[st[k], m, s, 0], [m, en[k], "C", 1]]
    elif full: ev.append([st[k], en[k], "C", 1])
    elif s: ev.append([st[k], en[k], s, 0])
ev.sort(); n = int(np.ceil(len(y) / R * a.fps)); fr = ["X"] * n
pri = dict(A=3, G=3, F=2, E=2, D=2, H=1, C=1, B=0)
for f in range(n):                                   # mouth leads the sound a little
    t0, t1 = (f + a.lead) / a.fps, (f + a.lead + 1) / a.fps; c = [(pri[v[2]], min(v[1], t1) - max(v[0], t0), v[2]) for v in ev if v[0] < t1 and v[1] > t0]
    if c: fr[f] = max(c)[2]
    q = slice(int(t0 * 100), max(int(t1 * 100), int(t0 * 100) + 1))
    lv = env[q].max() if len(env[q]) else 0
    if (len(quiet[q]) == 0 or quiet[q].all()): fr[f] = "X"
    elif fr[f] == "X" and c == []: fr[f] = "C" if lv > .35 else "X"
    elif fr[f] == "D" and lv < .3: fr[f] = "C"        # quiet vowels open less
# every shape holds two frames or more; lips shut and teeth-on-lip win over their neighbours
i = 0
while i < n:
    j = i
    while j < n and fr[j] == fr[i]: j += 1
    if j - i == 1 and j < n:
        if fr[i] in "AGFX" or (i and pri.get(fr[i], 0) >= pri.get(fr[j], 0) and fr[j] not in "AG"): fr[j] = fr[i]; j += 1
        else: fr[i] = fr[i - 1] if i else fr[j]
    i = j
mouth = [[round(f / a.fps, 4), fr[f]] for f in range(n) if f == 0 or fr[f] != fr[f - 1]]
words, w = [], None
for k, c in enumerate(ch + [" "]):
    if k < len(ch) and (c.strip() and c not in "।,.!?…-"):
        w = [w[0] + c, w[1], en[k]] if w else [c, st[k], en[k]]
    elif w: words.append([w[0], round(w[1], 3), round(w[2], 3), round(float(env[int(w[1] * 100):int(w[2] * 100) + 1].max()), 2)]); w = None
json.dump(dict(dur=round(len(y) / R, 3), fps=a.fps, mouth=mouth, words=words, env=[round(float(v), 2) for v in env]), open(a.base + ".lips.json", "w", encoding="utf-8"), ensure_ascii=False)
import sys; sys.stdout.reconfigure(encoding="utf-8")
print("dur", round(len(y) / R, 2), "switches/s", round(len(mouth) / (len(y) / R), 1)); print(words); print(" ".join(f"{t:.2f}{s}" for t, s in mouth))
