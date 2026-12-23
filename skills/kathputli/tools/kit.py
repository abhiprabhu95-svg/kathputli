"""Shared by new_scene.py and new_sprite_scene.py: page, engine copies, libraries, silent track."""
import os, shutil, subprocess, urllib.request
SK = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); GSAP = "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"
def start(d, seconds, engine):
    for f in ("assets", "audio"): os.makedirs(f"{d}/{f}", exist_ok=True)
    h = open(f"{SK}/templates/index.html", encoding="utf-8").read().replace("{{DUR}}", str(seconds)).replace("{{ENGINE}}", "".join(f'    <script src="{e}.js"></script>\n' for e in engine))
    open(f"{d}/index.html", "w", encoding="utf-8").write(h)
    for e in engine: shutil.copy(f"{SK}/engine/{e}.js", d)
    shutil.copy(f"{SK}/engine/lib/three.min.js", f"{d}/assets")
    g = f"{SK}/engine/lib/gsap.min.js"                      # GSAP has its own free licence, so it is fetched once instead of shipped
    if not os.path.exists(g): r = urllib.request.urlopen(urllib.request.Request(GSAP, headers={"User-Agent": "kathputli"}), timeout=60).read(); open(g, "wb").write(r)
    shutil.copy(g, f"{d}/assets")
    if not os.path.exists(f"{d}/audio/mix.wav"): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(seconds), f"{d}/audio/mix.wav"], check=True)
if __name__ == "__main__":                                  # python kit.py libs <scene folder> : libraries and a silent track for a scene that already has its page
    import sys, re
    d = sys.argv[2]; os.makedirs(f"{d}/assets", exist_ok=True); h = open(f"{d}/index.html", encoding="utf-8").read(); keep = {f: open(f"{d}/{f}", encoding="utf-8").read() for f in os.listdir(d) if f.endswith((".js", ".html"))}
    start(d, re.search(r'data-duration="([\d.]+)"', h)[1], []); [open(f"{d}/{f}", "w", encoding="utf-8").write(t) for f, t in keep.items()]; print("ready:", d)
