"""python new_sprite_scene.py <scene folder> <seconds> name=picture ... [--art folder]
Page, engine and pictures for a sprite or wall scene. name=a:atlas takes atlas.webp and its atlas.json (made by sprites.py cut).
Pictures land in assets/ and are listed in D._files; atlas data lands in D.<name>. Then write scene.js, or copy the closest one from reference/sprites/examples."""
import sys, os, json, shutil; from kit import start
A = sys.argv[1:]; W = "."
if "--art" in A: i = A.index("--art"); W = A[i + 1]; del A[i:i + 2]
d, s = A[:2]; start(d, s, ["guard", "paper", "flat", "sprite"]); D = {"_files": {}}
for a in A[2:]:
    k, v = a.split("=", 1)
    if v.startswith("a:"): v = v[2:]; D[k] = json.load(open(f"{W}/{v}.json")); v += ".webp"
    e = os.path.splitext(v)[1]; shutil.copy(f"{W}/{v}", f"{d}/assets/{k}{e}"); D["_files"][k] = k + e
open(f"{d}/data.js", "w").write("window.D=" + json.dumps(D) + ";"); print(d, s, list(D["_files"]))
