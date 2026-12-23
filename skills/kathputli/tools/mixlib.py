"""One mixer for all scenes, run from the scene folder: voices at -16 LUFS on top, effects placed by peak or start, bed ducked under speech."""
import json, subprocess, numpy as np, os
R = 48000; SFX = os.environ.get("KATHPUTLI_SFX") or next((d for d in ("sfx", "../sfx", "../../sfx", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sfx")) if os.path.isdir(d)), "sfx")   # folder of name.mp3 effects
def load(p, ch=2): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", str(ch), "-ar", str(R), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).copy()
class Mix:
    def __init__(s, D): s.D = D; s.N = int(D * R); s.fx = np.zeros((s.N, 2)); s.vo = np.zeros((s.N, 2)); s.env = np.zeros(s.N); s.bed = np.zeros((s.N, 2)); s.cues = []
    def lufs(s, x): r = subprocess.run(["ffmpeg", "-f", "f32le", "-ac", "2", "-ar", str(R), "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode(errors="ignore"); return float(r.rsplit("I:", 1)[1].split()[0])
    def voice(s, f, at, db=0):
        L = json.load(open(f"audio/{f}.lips.json", encoding="utf8")); v = load(f"audio/{f}_tight.wav", 1); p = int(at * R); m = min(len(v), s.N - p); v *= .13 / np.sqrt((v[np.abs(v) > .02 * np.abs(v).max() / .5] ** 2).mean()) * 10 ** (db / 20); s.vo[p:p + m] += v[:m]
        e = np.convolve(L["env"], np.ones(25) / 25, "same"); s.env = np.maximum(s.env, np.interp(np.arange(s.N) / R, at + np.arange(len(e)) / 100, e, left=0, right=0)); return [at + w[1] for w in L["words"]]
    def put(s, n, at, db, skip=0, length=None, fin=.004, fout=.08, rate=1., peak=True):
        a = load(f"{SFX}/{n}.mp3")[int(skip * R):]; a = a[:int(length * R)] if length else a
        if rate != 1: i = np.arange(0, len(a) - 1, rate); a = np.stack([np.interp(i, np.arange(len(a)), a[:, c]) for c in (0, 1)], 1)
        a = a / np.abs(a).max() * 10 ** (db / 20); hit = np.abs(a).max(1).argmax() if peak else 0
        k = min(len(a), int(fin * R)); a[:k] *= np.linspace(0, 1, k)[:, None]; k = min(len(a), int(fout * R)); a[-k:] *= np.linspace(1, 0, k)[:, None]
        p = int(at * R) - hit; q = max(0, -p); m = min(len(a), s.N - p); s.fx[max(p, 0):p + m] += a[q:m]
        if peak: s.cues.append(round(at, 3))
    def ambience(s, n, db, skip=0): b = load(f"{SFX}/{n}.mp3")[int(skip * R):][:s.N]; b *= 10 ** (db / 20) / np.sqrt((b ** 2).mean()); k = int(.3 * R); b[:k] *= np.linspace(0, 1, k)[:, None]; s.bed[:len(b)] += b
    def save(s):
        v = s.vo * 10 ** ((-16 - s.lufs(s.vo)) / 20) if np.abs(s.vo).max() > 0 else s.vo; o = v + s.fx + s.bed * (1 - .45 * np.clip(s.env * 1.6, 0, 1))[:, None]; k = int(.35 * R); o[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(R), "-i", "-", "-af", "alimiter=limit=0.8:level=0:attack=2:release=80", "-c:a", "pcm_s16le", "audio/mix.wav"], input=o.astype(np.float32).tobytes(), check=True); json.dump(s.cues, open("audio/cues.json", "w")); print("cues", s.cues, "lufs", s.lufs(load("audio/mix.wav")))
