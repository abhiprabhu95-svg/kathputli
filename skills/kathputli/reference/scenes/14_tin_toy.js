/* Scene 14, tin toy. Clockwork: wound up, rattles across the table and back, runs down where it began. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, F = FLAT, { seg, smooth, inOut, outCubic, inCubic, keys, clamp, lerp } = P, DUR = 6.6, PI = Math.PI;
  const CUE = { crank: [0.15, 0.5, 0.85], go: 1.3, stop: 5.75 }, R = 0.0021, K = 5.44, FY = 0.60, G0 = 512; let S, G, wR, wF, hM, hB, key, sh, sh2, glint = [];
  // everything below is placed in sheet px (the toy sheet, y down); W = wheel bottom line
  const Q = R / K * 0.93, OX = 1240, W = 2773, HUB = [[642, 2480], [2100, 2480]], RW = 668 * 0.92 / 2;
  async function init(canvas) {
    const { tex } = await F.load({ toy: "toy.png", toyf: "toyf.png", key: "key.png", hm: "t0.png", hb: "t3.png", bear: "t4.png", bearf: "bearf.png", wh: "t2.png" }); S = F.start(canvas, 8);
    const bg = F.sheet(null, 1.4, 2.2, 0, { head: F.NOISE, frag: "float fl = smoothstep(.70, .52, w.y); vec3 wall = mix(vec3(.80, .56, .20), vec3(.90, .69, .33), smoothstep(1.9, .7, w.y)), tb = mix(vec3(.93, .72, .37), vec3(.80, .54, .20), smoothstep(.55, .0, w.y)); c.rgb = mix(wall, tb, fl); c.rgb *= 1.06 - .34 * smoothstep(.25, 1.25, distance(w, vec2(.46, .9))); c.rgb += (n1(w * 700.) - .5) * .006;" }); bg.position.set(0.54, 0.96, 0); S.scene.add(bg);
    const soft = (rx, ry, k, e) => F.sheet(null, rx * 2, ry * 2, 1, { frag: `float d = length(v - .5) * 2.; c = vec4(.10, .04, .01, ${k} * pow(max(0., 1. - d), ${e}));` });
    sh = new T.Group(); for (const h of HUB) { const c = soft(0.105, 0.016, "0.95", "0.8"), w = soft(0.19, 0.036, "0.55", "1.3"); w.position.x = c.position.x = (h[0] - OX) * Q; w.position.y = -0.004; sh.add(w, c); } sh2 = soft(0.60, 0.085, "0.55", "1.5"); S.scene.add(sh2, sh); G = new T.Group(); S.scene.add(G);
    const SH = () => ({ u: { gl: { value: -9 } }, head: "uniform float gl;", frag: "float b = exp(-pow((v.x + v.y * .5 - gl) * 7., 2.)); c.rgb += c.rgb * b * .8 + b * .05;" });
    // a part of w x h px, its pivot (px, py) inside it, standing at (x, y) of its parent
    const put = (t, w, h, pv, s, order, shine, par, x, y) => { const m = F.sheet(tex[t], w * Q * s, h * Q * s, order, { px: pv[0] / w, py: pv[1] / h, ...(shine ? SH() : {}) }); m.position.set(x, y, 0); par.add(m); if (shine) glint.push(m); return m; }, at = (x, y) => [(x - OX) * Q, (W - y) * Q];
    wR = put("wh", 672, 668, [336, 334], 0.92, 3, 0, G, ...at(...HUB[0])); wF = put("wh", 672, 668, [336, 334], 0.92, 3, 0, G, ...at(...HUB[1])); const body = put("toy", 2224, 1808, [448, 1618], 1, 4, 1, G, ...at(642, 2480));
    hM = put("hm", 768, 852, [317, 730], 0.95, 5, 1, G, ...at(1228, 985)); put("toyf", 2224, 1808, [448, 1618], 1, 6, 1, G, ...at(642, 2480));
    const bG = new T.Group(); G.add(bG); G.bG = bG; bG.position.set(...at(478, 1800), 0); bG.scale.x = -1; const s = 0.64, bs = F.sheet(null, 420 * Q, 60 * Q, 6, { frag: "float d = length(v - .5) * 2.; c = vec4(.12, .01, .0, .7 * pow(max(0., 1. - d), 1.2));" }); bs.position.set(...at(480, 1812), 0); G.add(bs);
    put("bear", 1172, 1356, [272, 1096], s, 7, 1, bG, 0, 0); hB = put("hb", 724, 764, [318, 660], s * 0.95, 8, 1, bG, (3862 - 3634) * Q * s, (2462 - 1482) * Q * s); put("bearf", 1172, 1356, [272, 1096], s, 9, 1, bG, 0, 0);
    const ks = F.sheet(null, 560 * Q, 560 * Q, 6, { frag: "float d = length(v - .5) * 2.; c = vec4(.05, .03, .02, .55 * pow(max(0., 1. - d), 1.1));" }); ks.position.set(...at(700, 2310), 0); G.add(ks); key = put("key", 1624, 524, [809, 257], 0.40, 10, 0, G, ...at(676, 2280)); const post = F.sheet(null, 70 * Q, 70 * Q, 9, { frag: "float d = length(v - .5) * 2.; c = vec4(.10, .06, .02, smoothstep(1., .85, d));" }); post.position.set(...at(682, 2290), 0); G.add(post);
    if (window.GUARD) { GUARD.part("scooter", body); GUARD.part("wheel back", wR); GUARD.part("wheel front", wF); GUARD.stand("toy", G, [[(HUB[0][0] - OX) * Q, 0]], () => [FY - 0.02, FY + 0.03]); }
  }
  function draw(t) {
    const q = Math.floor(t * 12 + 1e-3) / 12, th = Math.floor(t * 24 + 1e-3); let key_a = 0; CUE.crank.forEach((c) => { key_a += outCubic(seg(t, c, c + 0.2)) * PI * 0.5; });
    // right and off, back across the other way, in again and running down
    let x, dir = 1, v = 0; const run = t - CUE.go;
    if (t < CUE.go) { x = 0.54; } else if (t < 2.5) { const k = seg(t, CUE.go, 2.3); x = 0.54 + 1.25 * k * k; v = 1; } else if (t < 3.75) { dir = -1; x = 1.6 - 2.2 * seg(t, 2.5, 3.75); v = 1; } else { const k = seg(t, 3.75, CUE.stop); x = -0.55 + 1.09 * (1 - Math.pow(1 - k, 2)); v = 1 - k; if (t >= CUE.stop) v = 0; }
    const near = dir < 0 ? 1 : 0, tick = v > 0 ? 1 : 0, wound = t < CUE.go ? seg(t, 0.2, 1.1) : 0, jit = tick * (0.35 + 0.65 * v), hz = 1, bz = (P.hash(th * 1.7) - 0.5) * 0.010 * jit + 0.006 * wound * (P.hash(th) - 0.5), roll = (P.hash(th * 2.3 + 4) - 0.5) * 0.02 * jit;
    const kick = t >= CUE.go && t < 2.4 ? 0.13 * Math.exp(-run * 3.6) * Math.sin(Math.min(run * 9, PI)) : 0, brake = t >= CUE.stop ? 0.05 * Math.exp(-(t - CUE.stop) * 6) * Math.sin((t - CUE.stop) * 20) : 0, s = near ? 1.0 : 1;
    G.position.set(x + bz * 0.4, FY + 0.001 + Math.abs(bz) * 0.7 + 0.14 * Math.max(0, kick), 0); G.rotation.z = dir * (kick - brake) + roll; G.scale.set(dir * s, s, 1); const roll_a = -(dir > 0 ? x : 2 - x) / (RW * Q); for (const w of [wR, wF]) w.rotation.z = t < CUE.go ? -0.54 / (RW * Q) : roll_a;
    const un = t < CUE.go ? 0 : -(t < CUE.stop ? run * 3.2 : (CUE.stop - CUE.go) * 3.2) ; key.rotation.z = -(key_a) - un; const wob = (f, p) => Math.sin(Math.floor(t * 12) / 12 * f + p);
    const nod = 0.11 * wob(26, 0) * jit + 0.05 * wound * wob(40, 1), end = t > CUE.stop ? 0.16 * Math.exp(-(t - CUE.stop) * 5) * Math.sin((t - CUE.stop) * 16) : 0; hM.rotation.z = nod - end + 0.015 * wob(3, 0); hB.rotation.z = -0.13 * wob(24, 1.4) * jit + end * 1.3 + 0.05 * wound * wob(38, 0); G.bG.rotation.z = 0.02 * wob(23, 0.5) * jit;
    const g = keys(t, [[0.2, -1], [1.25, 2.2], [1.26, -1], [3.0, -1], [3.7, 2.2], [3.71, -1], [5.2, -1], [6.4, 2.2]], (k) => k); glint.forEach((m) => { m.u.gl.value = g; });
    const air = Math.max(0, kick); sh.position.set(x, FY + 0.003, 0); sh2.position.set(x + 0.02, FY - 0.022, 0); sh.scale.set(dir, 1, 1); sh.children.forEach((c, i) => { c.u.op.value = 1 - air * (i > 1 ? 5 : 1); });
    const z = keys(t, [[0, 1.12], [1.1, 1.18], [1.9, 1.0], [3.75, 1.0], [5.7, 1.1], [DUR, 1.12]], smooth), cx = 0.54 + clamp((x - 0.54) * 0.12, -0.04, 0.04) * (v > 0 ? 1 : 0); S.draw(lerp(0.54, cx, seg(t, 1.3, 1.6) * (1 - seg(t, 5.3, 5.75))), keys(t, [[0, 0.99], [1.9, 0.97], [5.7, 0.99]], smooth) + bz * 0.12, z);
  }
  return { init, draw, DUR, CUE };
})();
