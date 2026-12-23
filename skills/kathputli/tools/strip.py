"""python strip.py clip.mp4 start count step out.jpg [x,y,w,h] : consecutive frames, for limp, slip and landing checks"""
import sys, subprocess; from PIL import Image; import numpy as np
v, s, n, st, o = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; x, y, w, h = map(int, sys.argv[6].split(",")) if len(sys.argv) > 6 else (0, 0, 1080, 1920)
sel = "+".join(f"eq(n\\,{s + i * st})" for i in range(n)); r = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"select='{sel}',crop={w}:{h}:{x}:{y},scale=iw/2:-2", "-vsync", "0", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
W, H = w // 2, h // 2; a = np.frombuffer(r, np.uint8).reshape(-1, H, W, 3); c = 4 if W > 450 else 6 if W > 300 else 8; R = -(-len(a) // c); S = Image.new("RGB", (c * (W + 4), R * (H + 4)))
for i, f in enumerate(a): S.paste(Image.fromarray(f), ((i % c) * (W + 4), (i // c) * (H + 4)))
S.save(o, quality=86); print(S.size, len(a))
