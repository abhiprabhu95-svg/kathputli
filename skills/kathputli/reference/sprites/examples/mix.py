"""Effects for scenes 18-24. Times come from the same formulas the drawings use. python mixwalls.py 18"""
import sys, os, json, math
root = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, root); from mixlib import Mix
n = int(sys.argv[1]); os.chdir(f"{root}/s{n}"); os.makedirs("audio", exist_ok=True); m = Mix(7.5); T = lambda f: f / 24
t = open("data.js", encoding="utf8").read(); D = json.loads(t[t.index("{"):t.rindex("}") + 1])
FOOT = [(.28, .2), (1.45, .22), (2.65, .22), (4.0, .2)]
def foot(f, db, i, rate=1., sfx="barefoot"):
    if T(f) < 7.3: s = FOOT[i % 4]; m.put(sfx, T(f), db - (i % 2) * 1.5, skip=s[0], length=s[1], fout=.08, rate=rate * (1 + .03 * (i % 3 - 1)))
def ramp(V, hold): return lambda f: (lambda g: V * (g * g / 24 if g < 12 else g - 6))(max(0, f - hold))
def strikes(run, step, phase, every):   # frames where a new contact drawing (1 or 5) appears
    out, last = [], None
    for f in range(180):
        k = int(run(f - f % every) / step + phase + 1e-4)
        if k != last and last is not None and k % 4 == 0: out.append(f)
        last = k
    return out
if n == 18:
    r = ramp(15, 14); m.ambience("lapping", -35, 9)
    for i, f in enumerate(strikes(r, D["m"]["step"] * 400, 1, 3)): foot(f, -21, i, 1.1)
    for i, f in enumerate(strikes(lambda f: r(f) * .87, D["b"]["step"] * 440, 1, 3)): foot(f, -19, i + 1, .72)
    m.put("geese", T(50), -21, skip=32.5, length=4.2, fin=1.0, fout=1.4, peak=False)
    m.put("splash", T(112), -27, length=.6, fout=.3, rate=1.2)
if n == 19:
    r = ramp(32, 12); m.ambience("birds", -40, 20)
    m.put("bike", 3.4, -21, skip=7.6, length=7.0, fin=.6, fout=.5, peak=False); m.fx[:int(.5 * 48000)] *= 0
    for f in (16, 22, 118): m.put("bikebell", T(f), -19, rate=1. if f != 118 else 1.03)
    m.put("train", .6, -25, skip=11.2, length=6.6, fin=1.2, fout=1., peak=False)
    for i, f in enumerate(strikes(r, D["m"]["step"] * 370, 0, 2)): foot(f, -22, i, 1.15)
    m.put("parrots", T(75), -20, skip=.0, length=1.5, fout=.4, peak=False); m.put("pigeons", T(74), -23, skip=.95, length=1.3, fout=.5, rate=1.15, peak=False)
    m.put("elephant", 1.25, -29, skip=.8, length=1.7, fin=.1, fout=.4, peak=False)
if n == 20:
    r = ramp(28, 12); m.ambience("crickets", -43, 30)
    for i, f in enumerate(strikes(r, D["m"]["step"] * 310, 0, 2)): foot(f, -22, i, 1.1)
    for i, f in enumerate(range(21, 176, 10)): m.put("bodyfall", T(f), -19 - i % 2, skip=1.66, length=.2, fout=.1, rate=.95)
    for i, f in enumerate(range(12, 178, 12)):
        near = max(0, 1 - abs(f - 100) / 60); m.put("ghungroo", T(f), -34 + 12 * near, skip=.25, length=.35, fout=.2, rate=1 + .02 * (i % 2))
    m.put("leaves", T(60), -31, skip=1.2, length=1.2, fin=.2, fout=.5, peak=False)
if n == 21:
    LB, LM = (40, 97, 146), (0, 0, 0); BX = lambda f: 755 + 26 * math.sin(f / 24 * 1.1); sm = lambda k: k * k * (3 - 2 * k); MX = lambda f: 285 + 55 * sm(min(1, f / 150)); CR = (2300, 4560, 6480)
    LB = [next(f for f in range(200) if BX(f) + 39 * f >= c) for c in CR]; LM = [next(f for f in range(220) if MX(f) + 39 * f >= c) for c in CR]; print(LB, LM)
    m.ambience("street_amb", -39, 40); edges = [0] + sum(([z - 9, z + 9] for z in LB), []) + [180]
    for a, b in zip(edges[::2], edges[1::2]):
        if T(b - a) > .1: m.put("skate_roll", T(a), -20, skip=1.6 + a / 24, length=T(min(b, 179) - a), fin=.02, fout=.03, peak=False)
    for z in LB: m.put("skate_ollie", T(z - 9), -17, skip=3.42, length=.25, fout=.1); m.put("skate_ollie", T(z + 9), -14, skip=3.88, length=.4, fout=.2)
    i = 0; f = 0
    while f < 178:
        if not any(z - 10 < f < z + 9 for z in LM): foot(f, -21, i, 1.05); i += 1
        f += 8
    for z in LM: m.put("cloth", T(z - 8), -24, skip=18.2, length=.25, fout=.15); foot(z + 9, -16, 1, .85)
    m.put("cat", T(LB[1] + 5), -19, skip=.55, length=.9, fout=.3, peak=False); m.put("pigeons", T(14), -21, skip=1.0, length=1.4, fout=.6, peak=False)
if n == 22:
    for i, f in enumerate(range(0, 178, 12)): m.put("woodknock", T(f), -17 if i % 2 == 0 else -19, rate=.8 if i % 2 == 0 else 1.0, fout=.02)
    for f in range(6, 178, 12): m.put("hop", T(f), -31, length=.12, rate=1.3, fout=.06)
    for f in range(9, 176, 24): m.put("slidewhistle", T(f), -28, length=.45, rate=1.15, fout=.2, peak=False); m.put("pick", T(f + 12), -22, skip=.8, length=.15, rate=1.2)
    for f in (33, 81, 129): m.put("boing", T(f), -28, length=.35, rate=1.2, fout=.15)
    m.ambience("birds", -44, 20)
if n == 23:
    E, T0, T1 = 78, 118, 134; ps = round((.209 * 165 * (E - 13) + 640 - 330) / (.209 * 165))
    for i, f in enumerate(range(0, 112, 8)):
        d = max(0, f - ps); foot(f, -27 - d * .35, i, 1.35); m.put("splash", T(f), -25 - d * .35, length=.2, fout=.12, rate=1.3 + .05 * (i % 3))
    for i, f in enumerate((2, 26, 50)): m.put("brush1", T(f), -27, rate=.75 + .06 * i, fout=.2, peak=False)
    m.put("gust", 3.45, -20, skip=.3, length=2.8, fin=.2, fout=.8, peak=False); m.put("leaves", T(92), -25, skip=1.0, length=1.6, fin=.1, fout=.5, peak=False); m.put("pigeons", T(88), -25, skip=1.0, length=1.2, fout=.6, peak=False)
    m.put("pick", T(T0), -22, skip=.8, length=.15); m.put("bodyfall", T(T1), -17, skip=1.66, length=.2, rate=1.25, fout=.1); m.put("bite", T(158), -23, skip=.25, length=.3); m.ambience("crickets", -46, 30)
if n == 24:
    BF = [next(f for f in range(0, 200, 2) if .1 * 430 * 8 / 24 * f + 640 + 10 * math.sin(f / 30) + 300 > x) for x in (1500, 2900)]; print(BF)
    m.ambience("birds", -39, 20); m.put("cart", 0, -23, skip=.4, length=7.4, fin=.05, fout=.4, rate=.8, peak=False)
    for f in range(0, 178, 12): foot(f, -21, f // 12, .75)
    for f in range(6, 178, 12): foot(f, -23, f // 12 + 1, .95)
    for f in BF: m.put("bodyfall", T(f), -16, skip=1.66, length=.2, fout=.1, rate=1.1); m.put("boing", T(f + 1), -28, length=.3, rate=1.3, fout=.15); m.put("bodyfall", T(f + 20), -19, skip=1.66, length=.18, fout=.08, rate=1.4)
import numpy as np
for _ in range(2): m.save(); g = 10 ** (((-23 if n == 23 else -20.5) - m.lufs(__import__("mixlib").load("audio/mix.wav"))) / 20); m.fx *= g; m.bed *= g
m.save()
