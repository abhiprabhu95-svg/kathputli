# Scrolling backgrounds and paint that moves on a wall

Researched 2026-12-23. 1080x1920, 24 fps, every frame a pure function of time.
Labels: **[S]** = read in a source (link given). **[S-snippet]** = seen only in a search summary, page itself would not open. **[T]** = tested here on our own wall plates. **[I]** = inference or working value to tune.
Speeds are film px per frame. "Focal" = the plane the character walks on.

## 0. The short version
1. A 6 to 10 s shot usually needs no tiling. At 6 px/frame, 10 s scrolls 1440 px, so the focal strip is only 2520 px wide. Generate one wide panel; loop only when the shot is longer or faster. [I, arithmetic]
2. Use 5 to 6 layers and set speeds from distance, not taste: `ratio = D / z`.
3. Make art at 2x and render supersampled. At 1x with one tap, sharpness swung 60 % as the scroll crossed a pixel; at 2x art with 4x4 supersampling, 4 %. [T]
4. Murals: draw figures and borders into a transparent PAINT buffer, then run one WALL shader over the frame. All masks are read in wall coordinates.
5. Derive maps from a BARE wall. On the painted haveli plate the crack finder picked up the train and the leaves as cracks. [T]
6. Multiply works for dark paint on pale plaster. It cannot make white paint on mud. Warli needs body colour (`body` about 0.95). [T]
7. A mural figure's position and pose change on the same drawing. Between drawings it is glued to the wall, or it skates over the cracks. [I]

---
# Part A. Side-scrollers

## A1. Layers and speed
What sources give:
- Disney's 1937 multiplane took up to seven layers, further = slower. [S: https://en.wikipedia.org/wiki/Multiplane_camera]
- Godot's own sample: forest 0.7, hills 0.5, low cloud 0.3, high cloud 0.2, sky 0.1, relative to the camera. [S: https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html]
- One indie devlog calls about 4 background layers a good start. [S: https://jesseeisenbart.itch.io/return-alpha/devlog/384936/return-devlog-02-creating-visual-depth-in-a-2d-pixel-world]
- Silksong's layers sit on a real Z axis seen by a 3D camera, so parallax follows from distance. [S: https://80.lv/articles/hollow-knight-silksong-s-game-world-isn-t-actually-2d]
- NOT found: published ratios or blur values for Hollow Knight, Ori, Rayman or Cuphead. Do not quote any.

Working table for 9:16 [I]. For a camera at distance D from the focal plane, a plane at z moves D/z.

| Layer | ratio | px/f at focal 6 | sharpness | treatment |
|---|---|---|---|---|
| sky, sun | 0 to 0.05 | 0 | soft | lightest, no line |
| far skyline / hills | 0.17 | 1 | blur 2 to 3 px | 2 or 3 values, sky hue mixed in 60 % |
| mid buildings / trees | 0.33 | 2 | blur 1 px | sky hue 35 %, thinner line |
| near buildings | 0.67 | 4 | sharp | sky hue 12 % |
| focal: road, props, cast | 1 | 6 | sharpest | full contrast, full line |
| near foreground | 1.67 | 10 | blur 6 to 10 px | dark, few details |
| very near wipe (optional) | 3 | 18 | blur 20 px + motion blur | one pole or leaf, under 8 frames on screen |

Whole px/frame speeds also keep the sampling phase constant (A4). During a speed ramp this no longer holds, so supersample too.

## A2. Depth without geometry
- Nearest plane has most saturation and strongest light/dark contrast; saturation falls and lightness rises with distance; hue drifts to the sky colour. Warm haze shifts hue to yellow instead of blue. [S: https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds]
- Do it in code so it is even across panels: `c = mix(c, skyAtHorizon, k)` with k from the table, then blur. Generate all layers at full contrast. [I]
- Style overrides [I]: bold cartoon = no blur, flatten values and thin the line instead. Rubber hose = soft blur on far wash paintings, crisp cels. Ink = no blur, use paler ink and fewer strokes. Clay = real lens blur.
- Cuphead: watercolour paintings behind, hand-inked figures in front. [S-snippet: https://www.gamespot.com/articles/how-cupheads-devs-gambled-on-a-dream/1100-6454860/]. The difference in medium is the depth cue.
- Rubber hose bonus: Fleischer's setback put cels before a miniature set on a turntable, vanishing point at its centre. [S-snippet: https://filmdaft.com/early-3d-in-animation-popeye-the-sailor-meets-sindbad-the-sailor-case-study/]. Code version: put layers on arcs around a pivot behind the set, rotate a few degrees. [I]

## A3. Vertical frame [I]
- Ground contact at y = 1300 to 1450 of 1920. Below it goes road, water band or dado, never empty.
- Width is only 1080: a figure 420 px wide leaves about 660 px of travel. Keep it at 35 to 45 % across, facing the open side.
- Height is the asset. Spend it on 2 or 3 stacked bands (sky/wires, mid storey, street), each on its own ratio.
- Foreground pieces enter from the bottom 15 % or top 12 % (wires, leaves, bunting). Tall poles crossing the face kill the shot: keep each under 90 px wide and fast.
- Keep key action out of the bottom 350 px and right 120 px (app interface).

## A4. Speed, judder, shimmer
- RED: at 24 fps and 180 degrees, pan no faster than one picture width in seven seconds. It is a rule of thumb, tied to constant pans; high contrast strobes sooner. [S: https://www.reddigitalcinema.com/red-101/camera-panning-speed]. For us 1080/168 = **6.4 px/frame**.
- When the eye follows a figure that stays put on screen, background strobing is less visible, so 8 to 14 is usable with blur. [I] Blur behind the figure only: average 8 sub-frames over half a frame.
- Shimmer measured on our plaster at 1080 wide (std of Laplacian, min to max over one pixel of travel, bilinear) [T]:

| set-up | swing |
|---|---|
| art 1x, 1 tap | 60 % |
| art 2x, 1 tap | 19 % (and aliasing) |
| art 1x, 2x2 supersample | 18 % |
| art 2x, 2x2 supersample | 14 % |
| art 2x, 4x4 supersample | **4 %** |

- Recipe: texels per film px between 1.5 and 2.5; `minFilter = LinearMipmapLinearFilter`, `generateMipmaps = true`; render 2x with 4 jittered passes, or 16 jittered camera passes at 1x (Kathputli `P.stage(..., {samples})` already does passes; use 16 for wall shots).
- Cut-outs: premultiplied alpha or bleed edge colour into clear pixels, otherwise dark fringes. [S-snippet: https://discourse.threejs.org/t/texture-alpha-channel-bad-quality/876.md]
- Snap to whole pixels only when speed is constant, or for true pixel art. Snapping a slow ease makes it step. Never snap one layer and float another at the same depth.
- Keep film grain and dither in SCREEN space, paper and plaster grain in WORLD space.

## A5. Making the strip
Width needed = `1080 + ratio * focalSpeed * frames` film px, times 2 for 2x art.
Nano Banana 4K at 21:9 is roughly 6144 x 2688 (reseller figure, unconfirmed; check the file you get). Scaled to 1920 high that is about 4390 film px: at 6 px/frame, 551 frames (23 s); at 14, 236 frames (9.8 s). That is only 1.4x art, so generate walls at higher density, in panels, when texture is the subject.

Order of preference:
1. **One wide panel, never looped.** No repeat possible.
2. **Chain by outpainting.** Give the model the last 25 to 30 % of panel A at the left of a new canvas, rest blank, and ask it to continue. Discard its copy of the overlap edge using the min-cut join below. Always outpaint from the previous panel AND attach panel 1 as the style and light anchor, or colour drifts panel by panel. [I]
3. **Loop.** Cut the tail into the head with the same min-cut. Works at once for plaster, mud, paper, foliage.
4. **Offset by half and inpaint** the centre seam when structures cross it (houses, borders). Standard practice. [S: https://github.com/carson-katri/dream-textures/wiki/Inpaint-and-Outpaint]. Mask 12 to 20 % of width with an irregular edge, then paste ONLY the masked area back, since the model may change the rest.
5. **Mirror: avoid.** It doubles every feature about an axis, the eye finds symmetry instantly, and the light direction flips. [I]

Min-cut seam (Efros and Freeman, SIGGRAPH 2001): `e = (B1 - B2)^2`, `E[i,j] = e[i,j] + min(E[i-1,j-1], E[i-1,j], E[i-1,j+1])`, trace back from the lowest value in the last row. They used overlap = 1/6 of block and tolerance 0.1. It fails on strict patterns such as a chessboard. [S: https://people.csail.mit.edu/billf/papers/efrosFreeman.pdf]
So repeat borders are drawn from ONE clean motif with an exact period, never cut. [I]

`join.py` below adds light matching per row and a penalty on strong edges. Tested on the Egyptian plaster and Warli mud plates with 500 px overlap: no seam I could see, including a second panel darkened by 10 %. [T]

Hiding repetition [I unless noted]:
- Strip period at least 2x the screen width past the visible window, and different per layer (focal 2520, mid 1730, far 1310) so the combination does not recur.
- Remove unique landmarks (one odd stain, one red door) from the looped strip; place them once as separate sprites.
- At Fate's End's art director: viewers spot identical 2D objects easily, so build trees and props from recombinable parts. [S: https://www.creativebloq.com/3d/video-game-design/how-at-fates-end-uses-3d-camera-tricks-to-make-its-2d-art-feel-alive]
- For pure texture only: Quilez's technique 3, two offset copies blended by low-frequency noise. [S: https://iquilezles.org/articles/texturerepetition/]. Take derivatives before the offsets. Never on a wall whose cracks drive masks, unless the maps use the same offsets.

Ground line and light across panels [I]:
- Put a flat 3-value guide in the reference: sky / wall / ground, with the ground line at the exact pixel. Afterwards detect it per panel and shift; do not trust the prompt.
- Ask for "flat even light, no vignette, no cast shadows from outside the frame". Vignettes are what make panels pulse. Remove residue: `c *= mean / blur(luma, 60 px)` at 70 % strength.
- Shadows in the picture all fall the same way; put moving characters' shadows on in code.

## A6. Clay set in code
- Slow Bros scanned hand-built sets, then treated scale and light as a real stop-motion set, and roughened motion with lower frame rates. [S-snippet: https://www.creativebloq.com/features/making-harold-halibut, https://www.inverse.com/gaming/harold-halibut-interview]
- Stop-motion light: one stronger key placed far off, a softer fill, and nothing moves between frames. [S-snippet]
Recipe [I]:
1. Real z for each layer, perspective camera about 25 degrees, so parallax is automatic.
2. One key direction for all. Each layer casts its own alpha onto the layer behind: offset = `gap * L.xy / L.z`, blur = `gap * 0.25`, strength 0.35 fading with gap.
3. Contact shadow: under each object a dark ellipse, tight (blur 4 px, 0.55) plus wide (blur 30 px, 0.2). Lift the foot 20 px and the tight one goes to zero.
4. Bevel: normal from blurred alpha (radius 10 to 14 px) lights the edge toward the key, so cut-outs gain thickness.
5. Shallow focus: focal plane sharp, front 10 px, back 3 px. Miniature scale comes from this more than from texture.
6. Characters on twos, camera on ones, light fixed. A thumbprint normal map swaps every 2 drawings at 15 % strength, on characters only.

## A7. Ink on paper
- Cunzi et al. (2003): a fixed paper under moving marks gives a "shower door"; their fix is to move the paper with a simple 2D motion matching one chosen distance. [S: https://graphicsinterface.org/wp-content/uploads/gi2003-15.pdf]
- So [I]: **paper scrolls 1:1 with the focal layer**, as one long handscroll. All focal ink is fixed to it. Far mountains may drift at 0.6 to 0.8 because they are pale wash, but read the paper grain at paper coordinates for every layer so grain never slides within itself.
- Alternative: camera still, paper still, brush draws the world as the figure runs. Then nothing scrolls. Do not mix the two in one shot.
- Ink over paper: `out = paper * exp(-density * k)`; per layer density adds, so overlaps darken like ink. Dry brush: `density *= smoothstep(load - .15, load + .15, grain)` with load falling along the stroke.
- Draw-on: store one time map per picture (R = when this pixel is painted, 0 to 1). Get it by hand-placing a centre line per stroke and giving each pixel the arc length of its nearest point. `a *= smoothstep(R, R + .02, t + (grain-.5)*.03)`. Wet edge: `density *= 1. + .5*(1.-smoothstep(0.,.06,t-R))`. Bleed: widen the threshold of a blurred alpha over the next 12 frames.
- Brush pace: fast start, slow in the turn, lift. A 600 px stroke takes 8 to 12 frames. Draw 0.5 to 1 s ahead of the runner.

---
# Part B. Paint on the wall

## B1. Order of work
1. Bare wall plate (no figures or borders), tiled or long enough. Run `wallmaps.py`.
2. Per frame, render figures + borders + birds flat, no shadow, to PAINT (HalfFloat, premultiplied, linear). Outline and fill only, no soft shading or gradients in the sprite.
3. Same for GHOST (previous drawings), if used.
4. Full-screen WALL shader. Then whole-picture lens, vignette, grain.
Our present plates have decor baked in. For motion ask the image model to remove all paint and return the same bare wall, then add the decor back as sprites through the same shader. Otherwise borders and figures age differently.

## B2. Maps from one wall photo: wallmaps.py [T]
- **relief** = band-pass of log luminance `0.6*(G0.8-G5) + 0.4*(G4-G28)`, tanh-limited. Big stains and lighting go. Luminance as height is a guess: a single photo cannot give true height. [S-snippet: https://github.com/realh/normalmap for luminance-as-height + Sobel]
- **crack** = morphological black-hat (thin and dark), two thresholds, kept only if long and not blob-shaped. Plus **chips**: areas whose Lab colour left the plaster family.
- **wear** = noise + ridges + nearness to cracks, then RANK-equalised, so `wear = 0.12` removes 12 % of the wall's area exactly. Locally it can be far more.
- Packed RGB = relief, crack, wear. No alpha (premultiply would damage it). Load with NoColorSpace.
- Always look at the crack map. If drawings appear in it, the plate was not bare.

```python
# wallmaps.py wall.png out_prefix [seed]   wall must already tile in x (or never wrap)
import cv2, sys, numpy as np
src, out, seed = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 7
im = cv2.imread(src)[..., :3].astype(np.float32) / 255
H, W = im.shape[:2]; S = W / 1080 if len(sys.argv) < 5 else float(sys.argv[4])   # S = wall px per film px
lin = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4)
L = np.log(np.maximum(lin @ np.array([.0722, .7152, .2126], np.float32), 1e-3)).astype(np.float32)
def G(a, s):                                   # blur that wraps in x
    p = int(4 * s * S) + 2; p = min(p, W); b = np.pad(a, ((0, 0), (p, p)), 'wrap')
    return cv2.GaussianBlur(b, (0, 0), s * S, borderType=cv2.BORDER_REFLECT)[:, p:-p]
def rank(a): r = np.empty(a.size, np.float32); r[np.argsort(a, axis=None)] = np.linspace(0, 1, a.size); return r.reshape(a.shape)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# 1 relief: band-pass of log luminance, big stains and lighting removed, saturating
d = .6 * (G(L, .8) - G(L, 5)) + .4 * (G(L, 4) - G(L, 28)); relief = .5 + .5 * np.tanh(d / (2.2 * d.std()))
# 2 cracks: thin AND dark AND long (black-hat, two thresholds, component length)
l8 = cv2.normalize(np.clip(G(L, .5), *np.percentile(L, [.5, 99.5])), None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(9 * S) | 1,) * 2); bh = cv2.morphologyEx(l8, cv2.MORPH_BLACKHAT, k).astype(np.float32)
lo, hi = np.percentile(bh, [95.5, 99]); n, lab, st, _ = cv2.connectedComponentsWithStats((bh > lo).astype(np.uint8), connectivity=8)
peak = np.zeros(n); np.maximum.at(peak, lab.ravel(), bh.ravel()); ln = np.maximum(st[:, 2], st[:, 3]); fill = st[:, 4] / np.maximum(1, st[:, 2] * st[:, 3])
ok = (peak > hi) & (ln > 45 * S) & (fill < .45); ok[0] = False
crack = G(ok[lab].astype(np.float32) * ss(lo * .7, hi, bh), .6); crack = np.clip(crack * 1.5, 0, 1)
# 2b chips: patches whose colour has left the plaster family (brick, bare mud)
lb = cv2.cvtColor(im, cv2.COLOR_BGR2LAB); dE = np.linalg.norm(np.dstack([G(lb[..., c], 2) - G(lb[..., c], 60) for c in range(3)]), axis=2); md = np.median(dE)
n2, l2, s2, _ = cv2.connectedComponentsWithStats((dE > max(16, md + 6 * np.median(np.abs(dE - md)))).astype(np.uint8)); big = s2[:, 4] > (14 * S) ** 2; big[0] = False
chip = ss(.35, .65, G(big[l2].astype(np.float32), 1)); crack = np.maximum(crack, chip); print('chip %', round(float(chip.mean() * 100), 2))
# 3 wear: RANK-equalised, so "wear < 0.12" removes exactly 12 % of the paint
rng = np.random.default_rng(seed); f = sum(G(rng.standard_normal((H, W)).astype(np.float32), s) * s * w for s, w in ((1.5, .25), (6, .5), (26, 1.)))
f = (f - f.mean()) / f.std(); near = G(ok[lab].astype(np.float32), 7); near /= near.max() + 1e-6
wear = rank(f - .9 * (relief - .5) * 2 - 2.2 * near)                                # low = goes first: ridges and crack lips
cv2.imwrite(out + '_maps.png', (np.dstack([wear, crack, relief]) * 255).astype(np.uint8))  # file RGB = relief, crack, wear
low = np.exp(G(L, 60)); print('mean', lin.reshape(-1, 3).mean(0)[::-1].round(4).tolist(), 'crack %', round(float((crack > .5).mean() * 100), 2), 'light range', (np.percentile(low, [2, 98]) / low.mean()).round(2))
```
Usage: `python wallmaps.py wall.png wall 7 2.0` (last value = wall px per film px). It prints `meanWall` for the shader.

## B3. The shader (compiled and run in three.js, WebGL2) [T]
```glsl

varying vec2 vUv;
uniform sampler2D wall, maps, paint, ghost;       // wall: sRGB texture. maps: RGB = relief, crack, wear (NoColorSpace)
uniform vec2 res, wallPx, texel;                  // film px, wall size in film px, 1/maps size
uniform float camX, wear, body, ghostK, bump, rake; uniform vec3 meanWall, L, wash;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 toS(vec3 c){ return mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); }
void main(){
  vec2 w=(vec2(vUv.x*res.x+camX,vUv.y*res.y))/wallPx;             // WALL space: every mask is read here
  vec3 m=texture2D(maps,w).rgb, P=texture2D(wall,w).rgb;
  vec2 g=vec2(texture2D(maps,w+vec2(texel.x,0.)).r-texture2D(maps,w-vec2(texel.x,0.)).r,
              texture2D(maps,w+vec2(0.,texel.y)).r-texture2D(maps,w-vec2(0.,texel.y)).r);
  vec2 s=vUv+g*2.5/res;                                            // outline rides the bumps, about 1 px
  vec4 F=texture2D(paint,s); vec4 O=texture2D(ghost,s);                // premultiplied, linear
  vec3 pig=F.rgb/max(F.a,1e-3);
  float dry=(m.r-.5)*.10;                                          // hollows keep paint, ridges lose it
  float keep=smoothstep(wear-.05,wear+.05,m.b-dry)*(1.-smoothstep(.25,.7,m.g));
  float edge=smoothstep(.12,.62,F.a+(m.r-.5)*.35);                 // sprite edge breaks on the grain
  float a=edge*keep*mix(.86,1.,smoothstep(wear,wear+.5,m.b));      // thin before it is gone
  vec3 r=clamp(P/meanWall,.0,1.9);                                 // the photo's own light, stain and grain as a ratio
  float lr=dot(r,vec3(.2126,.7152,.0722));
  vec3 glaze=P*pig, solid=pig*mix(1.,lr,.85)*mix(vec3(1.),r/max(lr,1e-3),.35);
  vec3 col=mix(glaze,solid,body);
  col=mix(col,col*col/max(max(col.r,max(col.g,col.b)),1e-3),(.5-m.r)*.5); // pigment pools in hollows
  float gh=O.a*(1.-m.g);
  vec3 base=mix(P,wash*lr,gh*ghostK);                              // scrubbed, limewashed patch
  base=mix(base,base*O.rgb/max(O.a,1e-3),gh*ghostK*.35);           // faint stain of the old drawing
  vec3 o=mix(base,col,a);
  vec3 n=normalize(vec3(-g*bump,1.)); o*=1.+rake*(dot(n,L)/L.z-1.); // one raking light over wall AND paint
  gl_FragColor=vec4(toS(o)+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}
```
three.js set-up: `renderer.outputColorSpace = LinearSRGBColorSpace` (the shader encodes itself); wall and sprites `SRGBColorSpace`, maps `NoColorSpace`; both wall textures `wrapS = RepeatWrapping`, trilinear. `texel = 1.5 / wallPx`. `wash = meanWall * (1.18, 1.24, 1.38)`. `L = normalize(-.8, .45, .4)`: match it to the light in the photo.
In Kathputli, the same maths can replace the frag of one full-frame `F.sheet`.

Values:

| | Egypt | haveli | Warli |
|---|---|---|---|
| body (0 = stain/multiply, 1 = thick paint) | .6 | .6 | .95 |
| wear, figures | .05 to .08 | .04 to .06 | .06 to .10 |
| wear, borders | .12 to .20 | .10 to .15 | .10 |
| bump / rake | 1.6 / .20 | .8 / .15 | 1.6 / .20 |
| ghostK | .3 | .15 | 0 to .15 |

Seen in tests: at `wear .12` a face can fall into one bad patch and vanish. Fixes: figures .05 to .08; route the walk line past the worst patch; or draw a soft "keep" blob over the face into a spare channel and use `wear * (1. - .7*keep)`. `rake .35` made the wall look embossed because the photo already has light in it; .2 was right.
NOT solved: at ghostK .35 the ghost was barely visible, because the pale wash and the dark stain nearly cancel. Use one or the other, and judge in motion.

Why each line is there:
- `P / meanWall` carries the photo's light, stains and grain into the paint. This is the main step; the rest is trim.
- Alpha is broken by relief (`edge`), so the outline is not a clean vector edge. Same idea as height blending: compare height plus opacity in place of plain alpha. [S: https://www.gamedeveloper.com/programming/advanced-terrain-texture-splatting, `m = max(h1,h2)-d; w = max(h-m,0)`, d = 0.2]
- Lighting multiplies wall AND paint after compositing. The 80.lv mosaic mural does the same: flipbook fox composited before the light pass, depth map used to occlude it. [S: https://80.lv/articles/making-an-animated-mosaic-mural-using-substance-3d-unreal-engine]
- No drop shadow, no outline glow, no separate grain on the figure. Any of the three lifts it off the wall.
- Match saturation: `rgb = mix(luma, rgb, .8) * .9` on sprites before the paint buffer, or repaint in earth pigments.

Checks: freeze two frames, subtract; cracks must be identical in wall space. Blink the figure on and off: only colour may change, not plaster grain. View the figure in greyscale: grain contrast inside and outside should be close.

## B4. Camera along the wall
Moves 1:1 with the wall: plaster, cracks, wear, borders, painted sky and hills, ghosts. Painted "distance" gets NO parallax; it is paint. [I]
Depth comes from [I]:
1. **Light that does not travel with the wall**: a lamp pool or window patch fixed to the camera or the room, so plaster passes through it. `o *= .55 + .75*exp(-dot(q,q))`, q in screen space. Strongest cue. For a torch, move L.x with screen position: `L.x = (lampX - x)/600.`.
2. **Relief parallax**, tiny: `w += (relief-.5) * (vUv.x-.5) * 3./wallPx.x`. Over 4 px it swims.
3. **Lens**: slight yaw of 3 to 6 degrees on the wall plane, edge softness of 1 to 2 px, gentle vignette.
4. **Dust** in front at ratio 1.3 to 2.5, 15 to 30 motes, blurred, lit only inside the pool.
5. **One real foreground object**: pillar edge, oil lamp, jali shadow at ratio 1.8, dark and soft. A jali shadow projected on the wall does the work with no object.
6. Deep niches or missing blocks at 0.95.

Figure on twos under a moving camera [I]: with `j = floor(t*12)`, take BOTH pose and wall x from j. It then rides the wall for two frames. A figure walking at the camera's speed therefore jitters on screen by one frame of travel. So: camera at 2 to 4 px/frame and figures slightly faster or slower than it; or camera stops while they walk; or figures on ones for long tracking shots. Foot contact stays fixed in wall px.

## B5. Precedents
- **BLU, Muto (2008)**: painted, photographed, painted over, alone, simple digital camera, improvised on the wall. [S: https://motionographer.com/2008/05/16/muto-a-stop-action-wall-painting-by-blu/]. The wall is repeatedly whitewashed; viewers single out the visible traces. [S-snippet: https://mediacommons.org/imr/node/3061, https://ladiesandgentlemenstudio.com/journal/2009/4/24/muto-awesome-animation.html]. Handheld shake and shifting daylight are part of it. No frame rate is published. Production time is reported inconsistently (a winter; several months; a year).
- **Kentridge**: one sheet per scene, erase and redraw, two film frames per change, imperfect erasure leaves a grey trail. [S-snippet: https://www.thenation.com/article/archive/drawing-projection/]. That is animation on twos, the best sourced reason for 12 drawings/s.
- **The Prince of Egypt, hieroglyph nightmare**: painted animated characters on a wall with bevel-cut stone and sand texture; custom filters made colour-texture and displacement maps from the 2D animation, rendered in PowerAnimator. [S-snippet: https://www.awn.com/animationworld/respect-tradition-combined-technological-excellence-drives-cambridge-animations]. So the drawings drove the relief. For a carved Egyptian look: add blurred paint alpha to relief before taking g: `h = relief - .4*smoothstep(0.,1.,blurredAlpha)`.
- **The Met, Color the Temple (Dendur)**: vector outlines of each carved shape filled with colour and aligned to the stone; colour chosen from surveys and other temples. [S-snippet: https://www.metmuseum.org/perspectives/color-the-temple]. Projected light can only multiply the stone, which is why it looks in the stone.
- **Call of Osiris murals**: imperfect brushes, uneven paint, patina, painted height maps; legibility beat the urge to fill all space. [S-snippet: https://www.moddb.com/news/paint-like-an-egyptian]
- **Coca-Cola, Come Home on Deepawali (2010)**: Warli figures by a Warli artist, animated ad. [S-snippet: https://www.afaqs.com/news/advertising/28612_coca-cola-celebrates-homecoming-this-diwali]. Technique not documented. It also drew criticism over cultural use, so credit the art form.
- **Nina Sabnani, Hum Chitra Banate Hain**: Bhil paintings unfold dot by dot, made with artist Sher Singh Bhil. [S-snippet: https://homegrown.co.in/homegrown-creators/watch-an-animated-short-film-that-captures-the-powerful-magic-of-bhil-folklore-art]. Growth by the art's own mark is a good reveal for Warli and haveli too.
- No making-of found for: animated Ajanta murals, phad films, temple projection in India.

What they share [I]: real surface, visible cost of each drawing, flat staging, and only one or two things alive at a time.

Period facts for detail: Egyptian painters snapped red cord for straight lines and sketched in red, corrected in black. [S-snippet: https://australian.museum/learn/cultures/international-collection/ancient-egyptian/the-painter-in-ancient-egypt/] A walk can start as red line and fill in. Shekhawati araish is lime with marble powder, polished with agate, slightly shiny; interiors were often painted dry. [S-snippet: https://en.wikipedia.org/wiki/Shekhawati_painting] So it needs smooth relief and a faint sheen.

## B6. Ghosts, deterministic
```js
const j = Math.floor(t * 12);                       // drawing number
draw(PAINT, pose(j), wallX(j));
for (let k = 3; k >= 1; k--) draw(GHOST, pose(j - 3*k), wallX(j - 3*k), [.6,.35,.15][k-1]);   // every 3rd drawing
```
Blend GHOST with max, not add. Use as pale scrubbed patches for plaster, thin white smears for Warli, none for the haveli's polished lime. Let ghosts fade over 9 to 12 drawings; permanent ghosts fill the wall. [I]

## B7. How much life
Budgets [I]:
- One hero action, one secondary, one ambient. At least 70 % of painted area still at any moment.
- **Border**: still by default. It may answer the hero: a wave of 1 motif lit or turned as the figure passes, 8 frames each. A border scrolling by itself reads as a screen.
- **Water band**: slide the zigzag by whole pattern steps, 1/4 period every 3 drawings (loop = 12 drawings). Fish on fours, 2 px bob.
- **Birds**: 3 wing drawings, on threes, one crossing per 4 s. **Lotus/tree**: 3 redrawn versions on fours, no bending warp.
- **Warli**: tarpa spiral turns one dancer-step per 4 drawings; limbs swap between two triangles and sticks poses.
- Allowed motion: replaced drawings, stepped slides. Forbidden: easing scale, rotation of whole sprites, warps, squash, motion blur on paint, glow.
- Boil: redraw line offset under 1.5 px every 2 drawings, on the moving figure only. If all paint boils the wall turns to video.
- Start fully still for 12 to 18 frames so it is read as a wall, then one thing moves.
- Figures may walk over a crack, pause at a missing patch, or step around it. Using the damage sells the surface better than any shader.

---
## join.py (chain panels, close loops) [T]
```python
# join.py out.png V a.png [b.png ...] [--loop]   chain panels that share V px of overlap; --loop also closes the strip
import cv2, sys, numpy as np
loop = '--loop' in sys.argv; a = [x for x in sys.argv[1:] if x != '--loop']; out, V = a[0], int(a[1]); P = [cv2.imread(f)[..., :3].astype(np.float32) for f in a[2:]]
def cut(l, r, feather=5):                      # l = old picture's overlap, r = new picture's overlap
    e = ((cv2.GaussianBlur(l, (0, 0), 1.5) - cv2.GaussianBlur(r, (0, 0), 1.5)) ** 2).sum(2)
    g = np.abs(cv2.Sobel(l.mean(2), cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(r.mean(2), cv2.CV_32F, 1, 0)); e = e + 2 * g + 1   # stay out of outlines
    e[:, :12] = e[:, -12:] = 1e7; E = e.copy(); H, W = e.shape; I = 1e12
    for i in range(1, H): p = E[i - 1]; E[i] += np.minimum(p, np.minimum(np.r_[I, p[:-1]], np.r_[p[1:], I]))
    j = int(E[-1].argmin()); x = np.empty(H, np.float32)
    for i in range(H - 1, -1, -1):
        x[i] = j
        if i: lo = max(0, j - 1); j = lo + int(E[i - 1, lo:j + 2].argmin())
    m = np.clip((np.arange(W)[None] - x[:, None]) / feather + .5, 0, 1)[..., None]; return l * (1 - m) + r * m
def smooth(d): return cv2.GaussianBlur(d.mean(1, keepdims=True), (1, 361), 60).reshape(-1, 1, 3)   # light difference per row
def level(l, r, new):                          # match the new panel's light to the old one, fading out across the panel
    d = smooth(l - r); k = np.clip(1 - np.arange(new.shape[1]) / (new.shape[1] * .8), 0, 1)[None, :, None]; return (new + d * k).astype(np.float32)
S = P[0]
for n in P[1:]: n = level(S[:, -V:], n[:, :V], n); S = np.hstack([S[:, :-V], cut(S[:, -V:], n[:, :V]), n[:, V:]])
if loop:                                       # tail runs into the head: result is V px shorter and wraps
    k = np.linspace(0, 1, S.shape[1])[None, :, None]; S = (S + smooth(S[:, :V] - S[:, -V:]) * (k - .5)).astype(np.float32)
    S = np.hstack([cut(S[:, -V:], S[:, :V]), S[:, V:-V]])
cv2.imwrite(out, np.clip(S, 0, 255).astype(np.uint8)); print(S.shape)
```
Usage: `python join.py strip.png 500 a.png b.png c.png --loop`. Panels must share V px of the same picture; align the ground line first.

## Gaps
- 403/404/429 or bot-blocked: ModDB, AWN, Met page body, Yarhouse essay, Bousseau watercolour paper. Those points rest on search summaries.
- The shader was checked on stills at 1080x600 with software GL and one cartoon runner, not in a full clip.
- Speeds, blur and life budgets marked [I] need one motion test per look.
