"""python new_scene.py <scene folder> <seconds> [puppet|animal|flat]
Page, engine copies, libraries and voice data for a puppet, animal or flat scene. Run again after a new voice line: it only refreshes data.js and the engine.
Every audio/*.lips.json becomes LINES.<file name>. Any data-*.json in the folder becomes window.<NAME> (data-rig.json -> window.RIG). Then write scene.js."""
import sys, os, glob, json; from kit import start
d, s = sys.argv[1:3]; k = sys.argv[3] if len(sys.argv) > 3 else "puppet"
start(d, s, {"puppet": ["guard", "paper", "act"], "animal": ["guard", "paper", "animal", "act"], "flat": ["guard", "paper", "act", "flat"]}[k])
J = lambda f: json.load(open(f, encoding="utf-8")); L = {os.path.basename(f).split(".")[0]: J(f) for f in glob.glob(f"{d}/audio/*.lips.json")}; X = {os.path.basename(f)[5:-5].upper(): J(f) for f in glob.glob(f"{d}/data-*.json")}
open(f"{d}/data.js", "w", encoding="utf-8").write("window.LINES=" + json.dumps(L, ensure_ascii=False) + ";" + "".join(f"window.{n}={json.dumps(v, ensure_ascii=False)};" for n, v in X.items())); print(d, s, k, "lines", list(L), "data", list(X))
