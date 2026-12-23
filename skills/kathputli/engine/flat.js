/* Flat stage: painted sheets stacked in order, for print, scroll, comic, papercut and felt looks.
   Units: 1 = 1000 px of the 1080 x 1920 frame, origin bottom left. */
(function () {
  const T = THREE, P = PAPER, F = {};
  F.load = async (o) => { const img = {}, tex = {}; await Promise.all(Object.keys(o).map(async (k) => { img[k] = await P.loadImage("assets/" + o[k]); tex[k] = P.texture(img[k]); })); return { img, tex }; };
  F.start = (canvas, samples = 8, clear = 0) => {
    const stage = P.stage(canvas, 1080, 1920, { samples, clear }), scene = new T.Scene(), cam = new T.PerspectiveCamera(2 * Math.atan(0.96 / 8) * 180 / Math.PI, 1080 / 1920, 0.5, 40), key = new T.DirectionalLight(0xffffff, 0);
    /* view: centre x, y and zoom (1 = whole 1.08 x 1.92 frame) */
    return { stage, scene, cam, draw(x, y, z = 1, roll = 0) { cam.position.set(x, y, 8 / z); cam.rotation.set(0, 0, roll); stage.draw(scene, cam, { focus: 8 / z, aperture: 0, light: key, lightR: 0 }); } };
  };
  const VS = "varying vec2 v; varying vec2 w; void main(){ v = uv; vec4 p = modelMatrix * vec4(position, 1.); w = p.xy; gl_Position = projectionMatrix * viewMatrix * p; }";
  /* a sheet with its pivot at (px, py) of the picture, py = 1 is the bottom edge. uv may move q, frag may change c */
  F.sheet = (tex, w, h, order, o = {}) => {
    const g = new T.PlaneGeometry(w, h); g.translate(w * (0.5 - (o.px ?? 0.5)), h * ((o.py ?? 0.5) - 0.5), 0);
    const u = { map: { value: tex }, op: { value: 1 }, ...(o.u || {}) };
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, uniforms: u, vertexShader: VS, blending: o.blending ?? T.NormalBlending, premultipliedAlpha: o.blending === T.MultiplyBlending,
      fragmentShader: `varying vec2 v; varying vec2 w; uniform sampler2D map; uniform float op; ${o.head || ""} void main(){ vec2 q = v; ${o.uv || ""} vec4 c = ${tex ? "texture2D(map, q)" : "vec4(1.)"}; ${o.frag || ""} gl_FragColor = vec4(c.rgb, c.a * op); }` }));
    if (tex) m.material.map = tex; m.renderOrder = order; m.frustumCulled = false; m.u = u; return m;
  };
  /* soft shadow of a sheet on whatever lies under it: same picture, low mip, one colour */
  F.shadow = (tex, w, h, order, o = {}) => F.sheet(tex, w, h, order, { ...o, u: { sc: { value: new T.Color(o.color ?? 0x000000) }, blur: { value: o.blur ?? 4 }, ...(o.u || {}) }, head: "uniform vec3 sc; uniform float blur;" + (o.head || ""),
    frag: `float sa = 0.; for (int i = 0; i < 9; i++) sa += texture2D(map, q + vec2(float(i / 3) - 1., mod(float(i), 3.) - 1.) * exp2(blur) * .6 / vec2(textureSize(map, 0)), blur).a / 9.; c = vec4(sc, sa * ${(o.k ?? 0.5).toFixed(3)}); ${o.frag || ""}` });
  /* where a figure touches the ground: middle of every run of columns that comes down to its lowest edge, in the sheet's own units */
  F.soles = (im, w, h, px, py, near = 0.05) => { const c = document.createElement("canvas"), W = c.width = 200, H = c.height = Math.round(200 * im.height / im.width), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, low = []; for (let x = 0; x < W; x++) { let y = H - 1; while (y >= 0 && d[(y * W + x) * 4 + 3] < 128) y--; low.push(y); }
    const base = Math.max(...low), out = []; let a = -1; for (let x = 0; x <= W; x++) { const on = x < W && low[x] > base - H * near; if (on && a < 0) a = x; if (!on && a >= 0) { if (x - a > 3) { const m = (a + x) >> 1; out.push([(m / W - px) * w, (py - low[m] / H) * h]); } a = -1; } } return out; };
  /* one drawing with joints: the picture never bends, only the short band at each joint does. box = where the cut-out sits in its painting (painting px, y down), U = units per px.
     joint: h hinge, d direction into the moving part, s [start, end] of the band along d, m = optional second limit [dx, dy, start, end]. set(i, angle), squash about foot, at(point) = where a point of the picture went */
  F.jointed = (tex, box, U, off, order, J, foot, o = {}) => {
    const [x0, y0, x1, y1] = box, pd = 0.35, W = x1 - x0, H = y1 - y0, n = J.length, sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const m = F.sheet(tex, W * (1 + 2 * pd) * U, H * (1 + 2 * pd) * U, order, { u: { bx: { value: new T.Vector4(x0, y0, W, H) }, h: { value: J.map((j) => new T.Vector4(...j.h, ...j.d)) }, s: { value: J.map((j) => new T.Vector4(...j.s, 0, 0)) }, mm: { value: J.map((j) => new T.Vector4(...(j.m || [0, 0, -2, -1]))) }, fo: { value: new T.Vector3(...foot, 1) }, ...(o.u || {}) },
      head: `uniform vec4 bx, h[${n}], s[${n}], mm[${n}]; uniform vec3 fo; ${o.head || ""}`,
      uv: `vec2 p = bx.xy + bx.zw * (vec2(v.x, 1. - v.y) * ${(1 + 2 * pd).toFixed(3)} - ${pd.toFixed(3)}); p.y = fo.y + (p.y - fo.y) / fo.z; p.x = fo.x + (p.x - fo.x) * sqrt(fo.z);
        for (int i = 0; i < ${n}; i++) { vec2 r = p, z = p; for (int j = 0; j < 5; j++) { vec2 e = r - h[i].xy; float k = smoothstep(s[i].x, s[i].y, dot(e, h[i].zw)) * smoothstep(mm[i].z, mm[i].w, dot(e, mm[i].xy)); float a = s[i].z * k; vec2 g = z - h[i].xy; r = h[i].xy + vec2(g.x * cos(a) - g.y * sin(a), g.x * sin(a) + g.y * cos(a)); } p = r; }
        q = vec2((p.x - bx.x) / bx.z, 1. - (p.y - bx.y) / bx.w); float inb = step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.);`, frag: "c.a *= inb;" + (o.frag || "") });
    m.position.set((x0 + W / 2) * U + off[0], -((y0 + H / 2) * U + off[1]), 0);
    m.set = (i, a) => { m.u.s.value[i].z = a; }; m.squash = (k) => { m.u.fo.value.z = k; };
    m.at = (pt) => { let [x, y] = pt; for (let i = n - 1; i >= 0; i--) { const j = J[i], ex = x - j.h[0], ey = y - j.h[1], k = sm(j.s[0], j.s[1], ex * j.d[0] + ey * j.d[1]) * (j.m ? sm(j.m[2], j.m[3], ex * j.m[0] + ey * j.m[1]) : 1), a = m.u.s.value[i].z * k; x = j.h[0] + ex * Math.cos(a) + ey * Math.sin(a); y = j.h[1] - ex * Math.sin(a) + ey * Math.cos(a); } const z = m.u.fo.value.z; return [(foot[0] + (x - foot[0]) / Math.sqrt(z)) * U + off[0], (foot[1] + (y - foot[1]) * z) * U + off[1]]; };
    return m;
  };
  /* round glow, added to what is under it */
  F.glow = (r, color, order) => F.sheet(null, r * 2, r * 2, order, { blending: T.AdditiveBlending, u: { gc: { value: new T.Color(color) } }, head: "uniform vec3 gc;", frag: "float d = length(v - .5) * 2.; c = vec4(gc, pow(max(0., 1. - d), 2.2));" });
  F.NOISE = "float n1(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); } float sn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(n1(i), n1(i+vec2(1,0)), f.x), mix(n1(i+vec2(0,1)), n1(i+vec2(1,1)), f.x), f.y); }";
  window.FLAT = F;
})();
