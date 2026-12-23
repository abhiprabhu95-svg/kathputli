"""python join.py film.mp4 a.mp4 b.mp4 ... : picture copied untouched, every scene brought to one loudness, 40 ms fades at the joins. All clips 24 fps, same size.
Also writes film_cuts.json, the join times, for a sound check."""
import subprocess as S, json, os, sys, numpy as np, soundfile as sf, pyloudnorm as pl
OUT, N = sys.argv[1], [os.path.splitext(f)[0] for f in sys.argv[2:]]; SR = 48000; out = []; cuts = [0.0]
for n in N:
    fr = int(S.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", n + ".mp4"], capture_output=True, text=True).stdout.strip().strip(",")); L = fr * SR // 24
    S.run(["ffmpeg", "-v", "error", "-y", "-i", n + ".mp4", "-ac", "2", "-ar", str(SR), "_j.wav"], check=True); a, _ = sf.read("_j.wav"); a = np.vstack([a, np.zeros((max(0, L - len(a)), 2))])[:L]
    l = pl.Meter(SR).integrated_loudness(a); g = float(np.clip(-16.3 - l, -3, 5)); a *= 10 ** (g / 20); f = int(.04 * SR); a[:f] *= np.linspace(0, 1, f)[:, None]; a[-f:] *= np.linspace(1, 0, f)[:, None]; pk = np.abs(a).max(); a *= min(1, .82 / pk); out.append(a); cuts.append(cuts[-1] + fr / 24); print(n, fr, round(l, 1), round(g, 1), round(pk, 2))
sf.write("_film.wav", np.vstack(out), SR, subtype="PCM_24"); open("_l.txt", "w").write("".join(f"file '{os.path.abspath(n).replace(chr(92), '/')}.mp4'\n" for n in N)); json.dump(cuts[1:-1], open(os.path.splitext(OUT)[0] + "_cuts.json", "w"))
S.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "_l.txt", "-i", "_film.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", OUT], check=True); [os.remove(f) for f in ("_j.wav", "_film.wav", "_l.txt")]; print(cuts)
