/* Scene 5, papercut lightbox. Nine sheets of black paper with the light behind them; the mango is the only thing with colour. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, F = FLAT, { seg, smooth, keys, clamp, lerp } = P;
  const DUR = 7.4, V1 = A.make(LINES.s5_munni, { at: 0.75 }), V2 = A.make(LINES.s5b_munni, { at: 4.75 });
  const CUE = { duck: 3.35, stop: 4.35, sneak: 5.2, look: 6.9 };
  let air = false; // Jamun in the middle of his jump back into the trees
  const K = 0.00039, GY = 0.485, col = (h) => new T.Color(h), L = [], fr = { j: [], m: [] };
  // head x inside each frame, source height, and where the mango sits (from the sheet)
  const RJ = [[0.584, 1148, 1196, 1039, 346], [0.627, 1028, 1212, 1019, 385], [0.578, 1160, 1100, 920, 402], [0.557, 1140, 1200, 1016, 321]], RM = [[0.705, 1064, 1416], [0.78, 936, 1336], [0.796, 1028, 1064], [0.743, 1052, 1396]];
  let S, sky, stars, sun, moon, sunG, moonG, mango, mGlow, mGlow2, flies = [], arch = [];
  const HEAD = "uniform float x, y0, H, W, d, n, up; uniform vec2 g; uniform float gs; vec3 mixd(vec3 a, vec3 b, float k){ return mix(a, b, k); } float al(vec2 p, float lod){ vec2 q = vec2((p.x + x) / W, (p.y - y0) / H); float a = textureLod(map, vec2(q.x, clamp(q.y, .012, .985)), lod).a; if (q.y > .985) a = up > .5 ? 1. : 0.; if (q.y < .012) a = 1.; return a; } vec3 ink(float d, float n, vec2 p){ vec3 day = mix(vec3(.93, .40, .13), vec3(.03, .004, .012), pow(d, .42)), nt = mix(vec3(.10, .30, .52), vec3(.004, .007, .024), pow(d, .42)); vec3 c = mix(day, nt, n); float r = length((p - g) * vec2(1., .9)); c += mix(vec3(1., .55, .2), vec3(.45, .7, .95), n) * exp(-r * r * 9.) * .42 * pow(1. - d, 1.4); return c; } ";
  const layer = (tex, H, y0, d, sp, off, order, up = 1) => {
    const im = tex.image, W = H * im.width / im.height, U = () => ({ x: { value: 0 }, y0: { value: y0 }, H: { value: H }, W: { value: W }, d: { value: d }, n: { value: 0 }, up: { value: up }, g: { value: new T.Vector2() }, gs: { value: 0 } });
    tex.wrapS = T.MirroredRepeatWrapping; tex.needsUpdate = true;
    const sh = F.sheet(tex, 1.5, 2.3, order, { u: U(), head: HEAD, frag: "float a = 0.; for (int i = 0; i < 9; i++) a += al(w + vec2(-.012, .018) + vec2(float(i / 3) - 1., mod(float(i), 3.) - 1.) * .012, 3.5) / 9.; c = vec4(0., 0., .01, a * .55);" });
    // each sheet: flat colour by depth, a hair of light along the knife edge, paper tooth
    const m = F.sheet(tex, 1.5, 2.3, order + 0.1, { u: U(), head: HEAD + F.NOISE, frag: "float a = al(w, 0.); float e = clamp(a - al(w + vec2(.0022, -.0022), 1.), 0., 1.); vec3 k = ink(d, n, w); k += k * (sn(w * 520.) - .5) * .16; k += mix(vec3(1., .6, .3), vec3(.5, .75, 1.), n) * e * .16 * (1. - d * .75); c = vec4(k, a);" });
    for (const q of [sh, m]) { q.position.set(0.54, 0.96, 0); S.scene.add(q); } L.push({ sh, m, sp, off });
  };
  async function init(canvas) {
    const o = { mango: "mango.png" }; for (let i = 0; i < 3; i++) o["f" + i] = `forest${i}.png`; for (let i = 0; i < 4; i++) { o["j" + i] = `run_j${i}.png`; o["m" + i] = `run_m${i}.png`; }
    const { img, tex } = await F.load(o); S = F.start(canvas, 8);
    sky = F.sheet(null, 1.5, 2.3, 0, { u: { n: { value: 0 }, g: { value: new T.Vector2() }, t: { value: 0 } }, head: "uniform float n, t; uniform vec2 g;" + F.NOISE, frag: "vec3 dy = mix(vec3(1., .62, .22), vec3(.86, .26, .16), smoothstep(.5, 1.75, w.y)), nt = mix(vec3(.42, .72, .95), vec3(.05, .13, .36), smoothstep(.5, 1.8, w.y)); vec3 k = mix(dy, nt, n); vec2 s = w * 26., i = floor(s), f = fract(s) - .5 - (vec2(n1(i), n1(i + 7.)) - .5) * .6; float st = step(.72, n1(i + 3.)) * smoothstep(.075, .03, length(f)); k += st * n * (.6 + .4 * sin(t * 2.2 + n1(i) * 40.)) * vec3(.9, .95, 1.); c = vec4(k, 1.);" });
    sky.position.set(0.54, 0.96, 0); S.scene.add(sky);
    const disc = (r, c, o2) => { const m = F.sheet(null, r * 2, r * 2, 1, { u: { k: { value: col(c) } }, head: "uniform vec3 k;" + F.NOISE, frag: "float d = length(v - .5) * 2.; c = vec4(k * (.93 + .1 * sn(v * 9.)), smoothstep(1., .985, d));" }); S.scene.add(m); return m; };
    sunG = F.glow(0.75, 0xff9a3c, 0.9); moonG = F.glow(0.7, 0x5a93c8, 0.9); S.scene.add(sunG, moonG); sun = disc(0.17, 0xffe7a8); moon = disc(0.15, 0xf2f6ff);
    layer(tex.f0, 1.16, 0.56, 0.0, 0.14, 0.6, 2); layer(tex.f0.clone(), 1.36, 0.46, 0.16, 0.26, 3.2, 3); layer(tex.f1, 1.5, 0.36, 0.36, 0.42, 6.05, 4);
    layer(tex.f0.clone(), 2.1, 0.13, 0.62, 0.8, 5.3, 7);
    // ground: a cut path whose edge is where the feet are, so nobody runs on air. It scrolls with them and has the same paper look as its depth
    const ledge = (y, d, sp, order) => { for (const sh of [1, 0]) { const m = F.sheet(null, 1.5, 2.3, order + (sh ? 0 : 0.01), { u: { x: { value: 0 }, y0: { value: 0 }, H: { value: 1 }, W: { value: 1 }, d: { value: d }, n: { value: 0 }, up: { value: 0 }, g: { value: new T.Vector2() }, gs: { value: 0 }, ey: { value: y } }, head: "uniform float ey;" + HEAD.replace(/float al\(.*?return a; \} /, "") + F.NOISE + "float top(float X){ float g = 0.; for (int i = 0; i < 2; i++) { float f = X * (i == 0 ? 31. : 47.), c = floor(f), h = n1(vec2(c, float(i) + 2.)); g = max(g, step(.45, h) * (.010 + .020 * h) * pow(max(0., 1. - abs(fract(f) - .3 - .4 * n1(vec2(c, 9.))) * 3.4), 1.4)); } return ey + .005 * sn(vec2(X * 5., 1.)) + g; }",
      frag: sh ? "c = vec4(0., 0., .01, .5 * smoothstep(.03, -.004, w.y - top(w.x + x) - .004));" : "float e = top(w.x + x) - w.y; vec3 k = ink(d, n, w); k += k * (sn(w * 520.) - .5) * .16; k += mix(vec3(1., .6, .3), vec3(.5, .75, 1.), n) * smoothstep(.0035, .0, e) * .14; c = vec4(k, smoothstep(-.0007, .0007, e));" }); m.position.set(0.54, 0.96, 0); S.scene.add(m); (L[L.length - 1]?.led === sh + order ? 0 : L.push({ sh: m, m, sp, off: 0 })); } };
    ledge(0.578, 0.62, 0.8, 7.2); ledge(GY + 0.016, 0.72, 1.0, 8.5);
    const put = (who, i, R) => { const w = R[2] * K, h = R[1] * K, mk = (order, f) => f; const g = new T.Group(), s = F.shadow(tex[who + i], w, h, 9, { px: R[0], py: 1, blur: 4.5, k: 0.6 }), m = F.sheet(tex[who + i], w, h, 9.1, { px: R[0], py: 1, u: { n: { value: 0 }, lit: { value: 0 } }, head: "uniform float n, lit;", frag: "c = vec4(mix(vec3(.030, .006, .012), vec3(.004, .006, .018), n) + lit * vec3(.30, .12, .02) * smoothstep(.35, 1., v.x), c.a);" }); s.position.set(-0.012, -0.008, 0); g.add(s, m); g.sh = s; g.m = m; S.scene.add(g); return g; };
    for (let i = 0; i < 4; i++) { fr.j.push(put("j", i, RJ[i])); fr.m.push(put("m", i, RM[i])); }
    mGlow = F.glow(0.34, 0xff8a1e, 9.05); mGlow2 = F.glow(0.13, 0xffc060, 9.3); mango = F.sheet(tex.mango, 0.074, 0.074 * 656 / 489, 9.2, { frag: "c.rgb = c.rgb * 1.25 + vec3(.16, .07, 0.);" }); S.scene.add(mGlow, mGlow2, mango);
    layer(tex.f2, 0.46, 0.055, 0.84, 1.15, 0.4, 11, 0); layer(tex.f2.clone(), 0.7, -0.3, 0.95, 1.7, 3.1, 13, 0);
    for (let i = 0; i < 9; i++) { const f = F.glow(0.022, 0xd8ff8a, 12); S.scene.add(f); flies.push(f); }
    // the box itself: three stepped mats with an arched window
    for (let i = 0; i < 3; i++) for (const sh of [1, 0]) { const m = F.sheet(null, 1.5, 2.3, 15 + i + (sh ? 0 : 0.5), { u: { n: { value: 0 }, i: { value: i } }, head: "uniform float n, i;" + F.NOISE, frag: `vec2 p = w - vec2(.54, .0); float in0 = .075 - i * .026, hw = .54 - in0, top = 1.86 + i * .024 - hw, d; d = p.y > top ? length(vec2(p.x, p.y - top)) - hw : abs(p.x) - hw; d = max(d, .10 - i * .026 - p.y); ${sh ? "c = vec4(0., 0., .01, smoothstep(-.03, .004, d) * .6);" : "vec3 k = mix(mix(vec3(.17, .05, .05), vec3(.03, .05, .12), n), mix(vec3(.05, .012, .02), vec3(.008, .013, .04), n), i / 2.); k *= .93 + .14 * sn(w * 420.); k += mix(vec3(.5, .22, .1), vec3(.14, .24, .4), n) * smoothstep(.005, .0, d) * .5; c = vec4(k, smoothstep(-.0008, .0008, d));"}` }); m.position.set(0.54, 0.96, 0); S.scene.add(m); arch.push(m); }
    if (window.GUARD) { fr.j.forEach((g, i) => GUARD.part("jamun" + i, g.m)); fr.m.forEach((g, i) => GUARD.part("mirchi" + i, g.m)); [["j", RJ, "jamun"], ["m", RM, "mirchi"]].forEach(([k, R, n]) => fr[k].forEach((g, i) => { const h = R[i][1] * K; GUARD.stand(n + i, { visible: true, parent: g, matrixWorld: g.matrixWorld }, F.soles(img[k + i], R[i][2] * K, h, R[i][0], 1), () => (i === 3 || air ? [0.46, 0.72] : g.scale.y < 0.9 ? [0.5, 0.64] : [0.46, GY + 0.07])); })); }
  }
  function draw(t) {
    const q = Math.floor(t * 12 + 1e-3) / 12, n = smooth(seg(t, 1.0, 3.9));
    const speed = (x) => 1.3 * (x < 3.6 ? x : 3.6 + (x < 4.4 ? (x - 3.6) - (x - 3.6) ** 2 / 1.6 : 0.4)), X = speed(t) + 0.02 * Math.sin(t * 0.9) + seg(t, 4.4, DUR) * 0.05;
    const sy = lerp(1.22, 0.52, smooth(seg(t, 0, 3.0))), my = lerp(0.5, 1.33, smooth(seg(t, 1.9, 4.6))), g = n < 0.5 ? [0.66, sy] : [0.38, my];
    sun.position.set(0.66, sy, 0); sunG.position.copy(sun.position); moon.position.set(0.38, my, 0); moonG.position.copy(moon.position); sun.u.op.value = sunG.u.op.value = 1 - smooth(seg(n, 0.55, 0.95)); moon.u.op.value = smooth(seg(n, 0.1, 0.5)); moonG.u.op.value = 0.55 * n;
    sky.u.n.value = n; sky.u.t.value = t; for (const l of L) for (const m of [l.sh, l.m]) { m.u.x.value = X * l.sp + l.off; m.u.n.value = n; m.u.g.value.set(...g); } for (const m of arch) m.u.n.value = n;
    // Jamun: gallop on twos, then he slips one sheet deeper and holds his breath
    const f = Math.floor(t * 24 / 2 + 1e-3), cyc = [0, 1, 2, 3], hop = [0.012, 0, 0.008, 0.05], hid = q >= CUE.duck + 0.25, sn = seg(q, CUE.sneak, DUR + 0.6);
    let ji = cyc[f % 4], jx = keys(q, [[0, 0.71], [2.6, 0.76], [CUE.duck, 0.80], [CUE.duck + 0.5, 0.86], [4.4, 0.80]], smooth), jy = GY + hop[ji], js = 1, jf = 1;
    const deep = smooth(seg(q, CUE.duck, CUE.duck + 0.34)); if (hid) { ji = 2; js = 1; }
    js = lerp(1, 0.8, deep); jy = lerp(jy, 0.56, deep) + Math.sin(Math.PI * deep) * 0.12;
    if (q >= CUE.sneak) { const st = Math.floor((q - CUE.sneak) / 0.25), k = ((q - CUE.sneak) % 0.25) / 0.25; ji = [2, 1][st % 2] === 1 && k < 0.5 ? 2 : 2; jf = -1; jx = 0.80 - (st + smooth(clamp(k * 2))) * 0.112; jy = 0.56 + Math.sin(Math.PI * clamp(k * 2)) * 0.022; }
    air = deep > 0 && deep < 1; fr.j.forEach((o, i) => { o.visible = i === ji; o.position.set(jx, jy, 0); o.scale.set(js * jf, js, 1); o.rotation.z = q >= CUE.sneak ? 0.05 * Math.sin((q - CUE.sneak) * 12.5) : 0; const od = deep > 0.4 ? 6 : 9.6; o.sh.renderOrder = od; o.m.renderOrder = od + 0.1; o.m.u.n.value = n; o.m.u.lit.value = 0.5 + 0.5 * n; });
    const R = RJ[ji], mx = jx + (R[3] - R[0] * R[2]) * K * js * jf, mg = jy + (R[1] - R[4]) * K * js, od = deep > 0.4 ? 6 : 9.6, pl = 1 + 0.07 * Math.sin(t * 5);
    mango.position.set(mx, mg, 0); mango.scale.set(js * jf, js, 1); mango.renderOrder = od + 0.2; mGlow.renderOrder = od + 0.05; mGlow2.renderOrder = od + 0.3; mGlow.position.copy(mango.position); mGlow2.position.copy(mango.position); mGlow.u.op.value = lerp(0.35, 0.85, n) * pl; mGlow2.u.op.value = lerp(0.2, 0.55, n) * pl;
    // Mirchi: same gallop half a beat behind, skids, looks the wrong way
    let mi = cyc[(f + 2) % 4], x = keys(q, [[0, 0.30], [1.5, 0.345], [3.3, 0.33], [CUE.stop, 0.52]], smooth), y = GY + hop[mi], mf = 1, rot = 0; const lv = Math.max(V1.level(t), V2.level(t));
    if (q >= CUE.stop - 0.3) { mi = 2; y = GY; rot = 0.16 * (1 - smooth(seg(q, CUE.stop - 0.05, CUE.stop + 0.3))); }
    const turn = keys(q, [[0, 1], [4.5, 1], [4.62, -1], [6.0, -1], [6.12, 1], [CUE.look, 1], [CUE.look + 0.12, -1]], smooth); mf = Math.abs(turn) < 0.2 ? 0.2 : turn;
    const br = A.breath(q, q < 4.4 ? 1 : 1.5), sq = 1 + 0.02 * br + 0.05 * lv;
    fr.m.forEach((o, i) => { o.visible = i === mi; o.position.set(x, y, 0); o.scale.set(mf * (1 - 0.02 * lv), sq, 1); o.rotation.z = rot; o.sh.renderOrder = 9.8; o.m.renderOrder = 9.9; o.m.u.n.value = n; });
    flies.forEach((m, i) => { const h = (k) => P.hash(i * 7 + k); m.position.set(0.12 + 0.84 * h(1) + 0.05 * Math.sin(t * (0.6 + h(2)) + i), 0.5 + 0.62 * h(3) + 0.04 * Math.sin(t * (0.8 + h(4)) + i * 2), 0); m.u.op.value = n * clamp(Math.sin(t * (1.1 + h(5)) + h(6) * 9) * 1.6); });
    const z = keys(t, [[0, 1.06], [3.6, 1.04], [4.8, 1.1], [DUR, 1.17]], smooth); S.draw(0.54, 0.96 - (z - 1) * 0.95, z);
  }
  return { init, draw, DUR, CUE };
})();
