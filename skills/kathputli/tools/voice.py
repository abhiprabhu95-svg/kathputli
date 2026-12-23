"""Voice line + letter timings from ElevenLabs.
python voice.py line.txt out_base --voice "Raju" [--model eleven_v3] [--stability .5] [--speed 1]
Writes out_base.mp3 and out_base.json {chars, start, end}. Needs ELEVENLABS_API_KEY in the environment. --voice is a name from your account or a voice id. Write Hindi in Devanagari, English words in Latin."""
import argparse, base64, json, os, sys, urllib.request, urllib.error
class E:
    def key():
        k = os.environ.get("ELEVENLABS_API_KEY")
        if not k and sys.platform == "win32":
            import winreg
            try: k = winreg.QueryValueEx(winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment"), "ELEVENLABS_API_KEY")[0]
            except OSError: pass
        return k or sys.exit("ELEVENLABS_API_KEY is not set")
    def call(method, path, body=None):
        q = urllib.request.Request("https://api.elevenlabs.io/v1" + path, method=method, headers={"xi-api-key": E.key(), "Content-Type": "application/json"}, data=json.dumps(body).encode() if body else None)
        try: return json.loads(urllib.request.urlopen(q, timeout=300).read())
        except urllib.error.HTTPError as e: sys.exit(f"ElevenLabs {e.code}: {e.read().decode('utf-8', 'replace')[:300]}")
    def find_voice(n):
        V = E.call("GET", "/voices")["voices"]; h = [v for v in V if n == v["voice_id"]] or [v for v in V if n.lower() in v["name"].lower()]
        return dict(id=h[0]["voice_id"], name=h[0]["name"]) if h else sys.exit(f"no voice like {n!r} in this account")
a = argparse.ArgumentParser(); a.add_argument("text"); a.add_argument("out"); a.add_argument("--voice", required=True)
a.add_argument("--model", default="eleven_v3"); a.add_argument("--stability", type=float, default=.5); a.add_argument("--speed", type=float, default=1.)
a = a.parse_args()
v = E.find_voice(a.voice)
r = E.call("POST", f"/text-to-speech/{v['id']}/with-timestamps?output_format=mp3_44100_192", {"text": open(a.text, encoding="utf-8").read().strip(), "model_id": a.model,
    "voice_settings": {"stability": a.stability, "similarity_boost": .75, "speed": a.speed}})
open(a.out + ".mp3", "wb").write(base64.b64decode(r["audio_base64"]))
g = r["alignment"]
json.dump({"voice": v["name"], "model": a.model, "chars": g["characters"], "start": g["character_start_times_seconds"], "end": g["character_end_times_seconds"]}, open(a.out + ".json", "w", encoding="utf-8"), ensure_ascii=False)
print(a.out, v["name"], a.model, "ends", g["character_end_times_seconds"][-1])
