/* Sprite stage: painted sheets played on twos or threes, looping strips, and paint that sits in a wall.
   Everything is in film px: x from the left, y from the bottom of the 1080 x 1920 frame. Needs paper.js and flat.js. */
(function () {
  const T = THREE, P = PAPER, F = FLAT, S = {}, U = 1e-3;
  S.fr = (t) => Math.floor(t * 24 + 1e-4);
  S.on = (f, n) => Math.floor(f / n) * n;
  S.load = async (o) => { const R = await F.load(o); for (const k in R.tex) { const t = R.tex[k]; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; } return R; };
  S.canvas = (w, h, fn, repeat) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = P.texture(c); if (repeat) { t.wrapS = T.RepeatWrapping; t.needsUpdate = true; } return t; };
  /* every sheet can be mixed toward one colour (air, silhouettes), softened, and boiled a little */
  const HEAD = "uniform vec4 mc; uniform float soft; uniform vec3 boil;" + F.NOISE;
  const uni = (o) => ({ mc: { value: new T.Vector4(...(o.mix || [0, 0, 0, 0])) }, soft: { value: o.soft || 0 }, boil: { value: new T.Vector3(0, o.boil || 0, 40) }, ...(o.u || {}) });
  const BOIL = "if (boil.y > 0.) { vec2 b = q * boil.z + boil.x * 17.3; q += (vec2(sn(b), sn(b + 41.7)) - .5) * boil.y / vec2(textureSize(map, 0)); }";
  const SOFT = "if (soft > 0.) { vec4 z = vec4(0.); vec2 e = exp2(soft) * .7 / vec2(textureSize(map, 0)); for (int i = 0; i < 9; i++) { vec4 k = textureLod(map, q + vec2(float(i / 3) - 1., mod(float(i), 3.) - 1.) * e, soft); z += vec4(k.rgb * k.a, k.a) / 9.; } c = vec4(z.rgb / max(z.a, 1e-3), z.a); } c.rgb = mix(c.rgb, mc.rgb, mc.a);";
  const put = (m) => { m.put = (x, y, s = 1, r = 0, sy = s) => { m.position.set(x * U, y * U, 0); m.scale.set(s, sy, 1); m.rotation.z = r; return m; }; m.show = (v) => { m.visible = v; return m; };
    /* a painter's reserve: a thin gap of bare wall round a figure, so it never melts into what is painted behind it. px wide */
    m.reserve = (px, w, h, cell) => { const p = 0.08, g = m.geometry.clone(), c = new T.Vector3(); g.computeBoundingBox(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, 0).scale(1 + 2 * p, 1 + 2 * p, 1).translate(c.x, c.y, 0);
      const q = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { map: m.u.map, cell: m.u.cell || { value: null }, e: { value: new T.Vector2(px / w, px / h) } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
        fragmentShader: `varying vec2 v; uniform sampler2D map; uniform vec2 cell, e; float A(vec2 q){ q = clamp(q, 0., 1.); ${cell ? "q = (vec2(q.x, 1. - q.y) * .998 + .001 + cell) / vec2(4., 2.); q.y = 1. - q.y;" : ""} return texture2D(map, q).a; } void main(){ vec2 q = (v - .5) * ${(1 + 2 * p).toFixed(2)} + .5; float a = A(q); for (int i = 0; i < 16; i++) { float t = float(i) * .3927; a = max(a, max(A(q + vec2(cos(t), sin(t)) * e), A(q + vec2(cos(t), sin(t)) * e * .5))); } gl_FragColor = vec4(0., 0., 0., smoothstep(.35, .65, a)); }` }));
      q.renderOrder = -0.01; q.frustumCulled = false; m.add(q); q.onBeforeRender = () => {}; q.renderOrder = m.renderOrder - 0.05; return m; }; m.fade = (a) => { m.u.op.value = a; return m; }; return m; };
  /* room round a picture for its blur, made once per picture (doing this in the shader lost 8 of 9 taps on some drivers) */
  const padded = (tex, pd) => { if (tex.padded) return tex.padded; const im = tex.image, k = 1 + 2 * pd, c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, im.width * pd, im.height * pd); return (tex.padded = P.texture(c)); };
  /* one painted thing, h px tall, standing on its own bottom edge */
  S.prop = (tex, h, order, o = {}) => { const im = tex.image, w = h * im.width / im.height, pd = o.soft ? 0.22 : 0, k = 1 + 2 * pd; if (pd) tex = padded(tex, pd); const m = put(F.sheet(tex, w * k * U, h * k * U, order, { px: ((o.px ?? 0.5) + pd) / k, py: ((o.py ?? 1) + pd) / k, u: uni(o), head: HEAD + (o.head || ""), uv: BOIL + (o.uv || ""), frag: SOFT + (o.frag || "") })); m.w = w; m.h = h; if (o.reserve) m.reserve(o.reserve, w, h); return m; };
  /* a cut sheet (tools/sprites.py): H = height of the standing figure in px. at(n) shows drawing n, 0 to 7. go(dist) picks the drawing from ground covered, so feet hold */
  S.actor = (tex, J, H, order, o = {}) => {
    const w = J.cw * H, h = J.ch * H, step = (o.step ?? J.step) * H;
    const m = put(F.sheet(tex, w * U, h * U, order, { px: J.gx, py: 1 - J.gy, u: { cell: { value: new T.Vector2() }, ...uni(o) }, head: "uniform vec2 cell;" + HEAD + (o.head || ""), uv: "q = (vec2(q.x, 1. - q.y) * .998 + .001 + cell) / vec2(4., 2.); q.y = 1. - q.y;" + BOIL, frag: SOFT + (o.frag || "") }));
    Object.assign(m, { H, step, J, n: 0, at(n) { n = ((n % 8) + 8) % 8; m.n = n; m.u.cell.value.set(n % 4, Math.floor(n / 4)); return m; }, go(d, phase = 0) { return m.at(Math.floor(d / step + phase + 1e-4)); } });
    if (o.reserve) m.reserve(o.reserve, w, h, true); return m.at(0);
  };
  /* a band of a wide picture that never ends: mirrored at its ends. top/bot = rows of the picture as 0..1 from its top, feather in the same measure */
  S.strip = (tex, fullH, order, o = {}) => {
    const im = tex.image, top = o.top ?? 0, bot = o.bot ?? 1, W = fullH * im.width / im.height, h = fullH * (bot - top); tex.wrapS = T.MirroredRepeatWrapping; tex.needsUpdate = true;
    const m = put(F.sheet(tex, 1.3, h * U, order, { px: 0, py: 1, u: { sx: { value: 0 }, ...uni(o) }, head: "uniform float sx;" + HEAD, uv: `float row = 1. - v.y; q = vec2(sx + v.x * ${(1300 / W).toFixed(6)}, 1. - mix(${top.toFixed(5)}, ${bot.toFixed(5)}, row));`, frag: SOFT + `c.a *= smoothstep(0., ${((o.fTop ?? 1e-4) / (bot - top)).toFixed(5)}, row) * smoothstep(0., ${((o.fBot ?? 1e-4) / (bot - top)).toFixed(5)}, 1. - row);` + (o.frag || "") }));
    m.scroll = (x, y) => { m.position.set(-0.1, y * U, 0); m.u.sx.value = (x - 100 + (o.shift || 0)) / W; return m; };
    return m;
  };
  /* flat colour field, two colours top to bottom */
  S.field = (y0, y1, top, bot, order) => put(F.sheet(null, 1.4, (y1 - y0) * U, order, { px: 0, py: 1, u: { ct: { value: new T.Color(top) }, cb: { value: new T.Color(bot) } }, head: "uniform vec3 ct, cb;", frag: "c = vec4(mix(cb, ct, v.y), 1.);" })).put(-160, y0);
  /* contact shadow on the ground */
  S.contact = (w, h, color, k, order) => put(F.sheet(null, w * U, h * U, order, { u: { gc: { value: new T.Color(color) } }, head: "uniform vec3 gc;", frag: `float d = length(v - .5) * 2.; c = vec4(gc, smoothstep(1., .25, d) * ${k.toFixed(2)});` }));

  /* PAINT IN A WALL. Figures are drawn flat into a clear buffer, then one pass lays them into the plaster:
     maps (tools/wallmaps.py) = relief, crack, wear. Objects in w.paint use wall px, so painted things stay put on the plaster. */
  S.wall = (st, wallTex, mapTex, o) => {
    const K = 1.5, W = o.wallH * wallTex.image.width / wallTex.image.height, rt = new T.WebGLRenderTarget(1080 * K, 1920 * K, { samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), paint = new T.Scene(), cam = new T.OrthographicCamera(0, 1.08, 1.92, 0, -10, 10);
    wallTex.wrapS = mapTex.wrapS = T.MirroredRepeatWrapping; mapTex.colorSpace = T.NoColorSpace; wallTex.needsUpdate = mapTex.needsUpdate = true;
    const V = (a) => new T.Vector3(...a), u = { maps: { value: mapTex }, paint: { value: rt.texture }, wallPx: { value: new T.Vector2(W, o.wallH) }, tx: { value: new T.Vector2(1.5 / W, 1.5 / o.wallH) }, camX: { value: 0 }, wear: { value: o.wear ?? 0.06 }, body: { value: o.body ?? 0.6 }, bump: { value: o.bump ?? 1.6 }, rake: { value: o.rake ?? 0.2 }, mean: { value: V(o.mean) }, L: { value: V(o.L || [-0.8, 0.45, 0.4]).normalize() }, pool: { value: new T.Vector4(...(o.pool || [0.5, 0.55, 0.62, 1.1])) }, yaw: { value: o.yaw ?? 0.03 }, guard: { value: [new T.Vector4(-9, 0, 1, 1), new T.Vector4(-9, 0, 1, 1)] } };
    const m = F.sheet(wallTex, 1.12, 1.96, 0, { u, head: "uniform sampler2D maps, paint; uniform vec2 wallPx, tx; uniform float camX, wear, body, bump, rake, yaw; uniform vec3 mean, L; uniform vec4 pool, guard[2];", frag: `
      vec2 z = (v - .5) * vec2(1.12 / 1.08, 1.96 / 1.92); z /= 1. + z.x * yaw * 2.; z += .5;
      vec2 a = vec2(z.x * 1080. + camX, 40. + z.y * 1840.) / wallPx; float gd = 0.; for (int i = 0; i < 2; i++) { vec2 e = (z * vec2(1080., 1920.) - guard[i].xy) / guard[i].zw; gd = max(gd, smoothstep(1.25, .75, length(e))); } vec3 k = texture2D(maps, a).rgb, Q = texture2D(map, a).rgb;
      vec2 g = vec2(texture2D(maps, a + vec2(tx.x, 0.)).r - texture2D(maps, a - vec2(tx.x, 0.)).r, texture2D(maps, a + vec2(0., tx.y)).r - texture2D(maps, a - vec2(0., tx.y)).r);
      vec4 B = texture2D(paint, z + g * 2.5 / vec2(1080., 1920.)); vec3 pig = B.rgb / max(B.a, 1e-3);
      float wr = mix(wear, -.12, gd), keep = smoothstep(wr - .05, wr + .05, k.b - (k.r - .5) * .1) * (1. - smoothstep(.25, .7, k.g) * mix(1., .35, gd)), al = smoothstep(.12, .62, B.a + (k.r - .5) * .35 * step(.01, B.a)) * keep * mix(.86, 1., smoothstep(wear, wear + .5, k.b));
      vec3 r = clamp(Q / mean, 0., 1.9); float lr = dot(r, vec3(.2126, .7152, .0722));
      vec3 col = mix(Q * pig, pig * mix(1., lr, .85) * mix(vec3(1.), r / max(lr, 1e-3), .35), body); col = mix(col, col * col / max(max(col.r, max(col.g, col.b)), 1e-3), (.5 - k.r) * .5);
      vec3 y = mix(Q, col, al), n = normalize(vec3(-g * bump, 1.)); y *= 1. + rake * (dot(n, L) / L.z - 1.);
      vec2 d = (v - pool.xy) * vec2(1.15, 1.25); y *= mix(pool.z, pool.w, exp(-dot(d, d) * 2.6)); c = vec4(y, 1.);` });
    m.position.set(0.54, 0.96, 0); st.scene.add(m);
    return { paint, u, W, guard(...g) { g.forEach((q, i) => u.guard.value[i].set(...q)); }, add(...a) { a.forEach((q) => paint.add(q)); return a[0]; }, draw(x) { u.camX.value = x; cam.position.x = x * U; const R = st.stage.renderer; R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(paint, cam); R.setRenderTarget(null); } };
  };
  /* dust in the lamp light, in front of a wall */
  S.dust = (st, n, color, order = 90) => { const D = []; for (let i = 0; i < n; i++) { const h = P.hash, m = F.glow(0.003 + 0.006 * h(i + 3), color, order); st.scene.add(m); D.push([m, h(i + 11) * 1300, 300 + h(i + 23) * 1400, 1.4 + h(i + 31), h(i + 47)]); } return (t, x) => D.forEach(([m, a, b, k, p]) => { m.position.set((((a - x * k * 0.25 + 9 * Math.sin(t * 0.7 + p * 9)) % 1300 + 1300) % 1300 - 100) * U, (b + 26 * Math.sin(t * 0.5 + p * 20)) * U, 0); m.u.op.value = 0.16 + 0.14 * Math.sin(t * 1.3 + p * 30); }); };
  /* thrown thing: from [x, y] to [x, y] in k 0..1, rising h above the higher end */
  S.arc = (a, b, h, k) => { const top = Math.max(a[1], b[1]) + h, u = Math.sqrt(top - a[1]), d = Math.sqrt(top - b[1]), s = k * (u + d) - u; return [a[0] + (b[0] - a[0]) * k, top - s * s]; };
  S.start = (canvas, samples = 6, clear = 0) => { const st = F.start(canvas, samples, clear); st.show = (z = 1, x = 540, y = 960, roll = 0) => st.draw(x * U, y * U, z, roll); return st; };
  window.SPRITE = S;
})();
