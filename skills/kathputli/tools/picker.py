"""Style picker: styles/styles.json + short previews -> styles/picker.html (one file, moving previews, works offline) and styles/picker.jpg.
python tools/picker.py                 build the page from the previews already in styles/clips
python tools/picker.py --cut [--lab D] also cut previews from finished films. `src` in styles.json is relative to the lab folder D
                                       (or env KATHPUTLI_LAB). A film that is not there keeps the preview it has.
The branding lives in styles/brand/template.html; its fonts are embedded."""
import json, base64, subprocess as S, sys, os
from PIL import Image, ImageDraw, ImageFont
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "styles"); B = f"{H}/brand"; LAB = sys.argv[sys.argv.index("--lab") + 1] if "--lab" in sys.argv else os.environ.get("KATHPUTLI_LAB", os.path.expanduser("~/Videos/sprite-lab"))
L = json.load(open(f"{H}/styles.json", encoding="utf-8")); LEN = 4; os.makedirs(f"{H}/clips", exist_ok=True)
for s in L:
    f = f"{H}/clips/{s['n']:02d}.mp4"; src = os.path.join(LAB, s.get("src", "?"))
    if ("--cut" in sys.argv or not os.path.exists(f)) and os.path.isfile(src):
        S.run(["ffmpeg", "-v", "error", "-y", "-ss", str(s["at"]), "-t", str(LEN), "-i", src, "-an", "-vf", "scale=432:768:flags=lanczos", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", f], check=True)
        S.run(["ffmpeg", "-v", "error", "-y", "-ss", str(s.get("still", LEN / 2)), "-i", f, "-frames:v", "1", "-q:v", "3", f[:-3] + "jpg"], check=True)
    if not os.path.exists(f): sys.exit(f"style {s['n']} {s['name']}: no preview in styles/clips and no film at {src}")
b = lambda p: base64.b64encode(open(p, "rb").read()).decode()
D = json.dumps([{"n": s["n"], "name": s["name"], "look": s["look"], "motion": s["motion"], "v": "data:video/mp4;base64," + b(f"{H}/clips/{s['n']:02d}.mp4"), "p": "data:image/jpeg;base64," + b(f"{H}/clips/{s['n']:02d}.jpg")} for s in L]).replace("</", "<\\/")
# the word, one hanging letter at a time: advance widths of Rozha One at 170 px
ADV = [('क', 0.813), ('ठ', 0.532), ('पु', 0.562), ('त', 0.563), ('ली', 1.028)]
x, W = 0, []
for a, w in ADV: W.append(f'<g data-x="{x + w * 85:.1f}"><text x="{x:.1f}" y="144.5">{a}</text></g>'); x += w * 170
t = open(f"{B}/template.html", encoding="utf-8").read()
for k, v in dict(ROZHA=b(f"{B}/RozhaOne-Regular.woff2"), MUKTA5=b(f"{B}/Mukta-Medium.woff2"), MUKTA7=b(f"{B}/Mukta-Bold.woff2"), WW=str(round(x)), LETTERS="".join(W), COUNT=str(len(L)), DATA=D).items(): t = t.replace("{{" + k + "}}", v)
open(f"{H}/picker.html", "w", encoding="utf-8").write(t)
# the same choice as one picture, for places that cannot show a page
def font(z):
    for p in ("C:/Windows/Fonts/seguisb.ttf", "/System/Library/Fonts/Helvetica.ttc", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, z)
    return ImageFont.load_default(z)
c = 7; w, h, g = 300, 533, 24; rows = -(-len(L) // c); TW = c * (w + g) + g; top = Image.open(f"{B}/sign.png").convert("RGB"); top = top.resize((TW - 2 * g, round(top.height * (TW - 2 * g) / top.width)), Image.LANCZOS) if os.path.exists(f"{B}/sign.png") else None
y0 = g + top.height + g; im = Image.new("RGB", (TW, y0 + rows * (h + 70 + g)), (236, 234, 229)); d = ImageDraw.Draw(im); ft = font(27); im.paste(top, (g, g))
for i, s in enumerate(L):
    x, y = g + i % c * (w + g), y0 + i // c * (h + 70 + g); im.paste(Image.open(f"{H}/clips/{s['n']:02d}.jpg").resize((w, h), Image.LANCZOS), (x, y)); d.text((x, y + h + 12), str(s["n"]), font=ft, fill=(181, 51, 27)); d.text((x + 20 + 14 * len(str(s["n"])), y + h + 12), s["name"], font=ft, fill=(35, 26, 23))
im.save(f"{H}/picker.jpg", quality=88); print("picker.html", os.path.getsize(f"{H}/picker.html") // 1024, "KB", len(L), "styles")
