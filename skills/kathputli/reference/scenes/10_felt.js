/* Scene 9, felt and embroidery. Two plush toys sewn on a felt picture share the mango. Everything soft bends:
   a sheet's centre line is a chain of smooth hinges, so arms fold and heads tilt without a joint to break. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, F = FLAT, { seg, smooth, keys, clamp, lerp } = P, pose = A.pose, K = 0.0005;
  const DUR = 8.8, V1 = A.make(LINES.s9_munni, { at: 0.9 }), V2 = A.make(LINES.s9b_bittu, { at: 5.75 });
  const CUE = { split: V1.word(0) + 0.02, mine: V1.word(3), bite: 4.75, bite2: 4.92, sweet: V2.word(0), lean: 7.1 };
  // bend a flat sheet about hinges: [distance along the line, length of the soft zone, angle]. dir = +1 line runs up from the pivot, -1 down
  function bendy(mesh, w, h, px, py, dir, nx = 8, ny = 48) {
    const g = new T.PlaneGeometry(w, h, nx, ny); g.translate(w * (0.5 - px), h * (py - 0.5), 0); mesh.geometry = g; const rest = g.attributes.position.array.slice(), L = dir > 0 ? h * py : h * (1 - py), N = 80;
    mesh.L = L; mesh.at = (H, x, s) => { let X = 0, Y = 0, a = 0; const n = Math.max(1, Math.round(Math.max(0, s) / L * N)), ds = Math.max(0, s) / n; for (let i = 0; i < n; i++) { const q = (i + 0.5) * ds; a = 0; for (const [c, z, an] of H) a += an * smooth(clamp((q - c) / z + 0.5)); X -= Math.sin(a) * ds * dir; Y += Math.cos(a) * ds * dir; } if (s < 0) Y = s * dir; return [X + x * Math.cos(a), Y + x * Math.sin(a), a]; };
    mesh.bend = (H) => { const p = g.attributes.position.array; for (let r = 0; r <= ny; r++) { const i0 = r * (nx + 1), s = rest[i0 * 3 + 1] * dir, c = mesh.at(H, 0, s), ca = Math.cos(c[2]), sa = Math.sin(c[2]); for (let j = 0; j <= nx; j++) { const i = (i0 + j) * 3, x = rest[i]; p[i] = c[0] + x * ca; p[i + 1] = c[1] + x * sa; } } g.attributes.position.needsUpdate = true; mesh.H = H; };
    return mesh;
  }
  // blink = felt lid over the bead, mouth = a thread sewn on the muzzle, both in the picture's own pixels so they bend with it
  const FACE = `uniform vec2 sz; uniform vec4 eye; uniform float er, bl, sm, op1, mw, hf; uniform vec2 mo; uniform vec3 th; uniform vec2 pt;` + F.NOISE + `
    float dc(vec2 p, float w, float k){ float b = 1e5; vec2 a = vec2(-w, 0.); for (int i = 1; i <= 16; i++) { float x = -w + 2. * w * float(i) / 16.; vec2 e = vec2(x, k * (1. - x * x / (w * w))); vec2 d = e - a; b = min(b, length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.))); a = e; } return b; }
    vec3 yarn(float al, vec2 p, vec3 k){ return k * (.72 + .42 * smoothstep(-.5, .8, sin(al * .9 + p.y * .9))) * (.92 + .16 * n1(floor(p * .8))); }`;
  const DRAW = `vec2 p = vec2(q.x, 1. - q.y) * sz;
    for (int i = 0; i < 2; i++) { vec2 e = i == 0 ? eye.xy : eye.zw, d = p - e; float r = length(d); if (bl > .01 && r < er + 3.) { float lid = mix(-er - 4., er * .55, bl) + d.x * d.x / er * -.18 * bl; vec3 f = texture2D(map, vec2(0., 1.) + vec2(1., -1.) * (pt + d * .32) / sz).rgb * (.95 - .15 * smoothstep(er * .5, er, r)); float s = smoothstep(er + 3., er, r) * smoothstep(1.5, -1.5, d.y - lid); c.rgb = mix(c.rgb, f, s); float ln = dc(vec2(d.x, d.y - er * .55 * bl), er * .95, -er * .15); if (bl > .9) { c.rgb = mix(c.rgb, f, smoothstep(er + 3., er, r)); ln = dc(vec2(d.x, d.y - er * .10), er * .9, er * .38); c.rgb = mix(c.rgb, yarn(d.x, d, th), smoothstep(4.6, 3.2, ln)); } } }
    vec2 d = p - mo; float o = op1 * 46., w = mw;
    if (o > 3.) { float k0 = sm * .35, up = k0 * (1. - d.x * d.x / (w * w)), dn = up + o * sqrt(max(0., 1. - d.x * d.x / (w * w))); float ins = step(abs(d.x), w) * smoothstep(-1.5, 1.5, d.y - up) * smoothstep(1.5, -1.5, d.y - dn); vec3 mk = mix(vec3(.10, .012, .02), vec3(.62, .13, .13), smoothstep(.55, .75, (d.y - up) / max(1., dn - up) + .12 * (1. - abs(d.x) / w))) * (.85 + .3 * n1(floor(p * .5))); c.rgb = mix(c.rgb, mk, ins);
      float b = 1e5; vec2 a = vec2(-w, 0.), a2 = a; for (int i = 1; i <= 20; i++) { float t = -cos(3.14159 * float(i) / 20.), x = w * t; vec2 e = vec2(x, k0 * (1. - t * t)), e2 = vec2(x, k0 * (1. - t * t) + o * sqrt(max(0., 1. - t * t))); vec2 g = e - a; b = min(b, length(d - a - g * clamp(dot(d - a, g) / dot(g, g), 0., 1.))); g = e2 - a2; b = min(b, length(d - a2 - g * clamp(dot(d - a2, g) / dot(g, g), 0., 1.))); a = e; a2 = e2; }
      c.rgb = mix(c.rgb, c.rgb * .55, smoothstep(10., 4., b) * .5); c.rgb = mix(c.rgb, yarn(d.x + d.y * .6, d, th), smoothstep(5.4, 4., b)); }
    else { float b = dc(d, w, sm); c.rgb = mix(c.rgb, c.rgb * .6, smoothstep(10., 4., length(vec2(0., 2.)) + b) * .5); c.rgb = mix(c.rgb, yarn(d.x + d.y * .5, d, th), smoothstep(5.4, 4., b)); }`;
  const MK = { n: "mk", W: 1064, H: 1300, ax: 505, at: [0.285, 0.365], eye: [400, 318, 595, 318], er: 36, mo: [498, 482], pt: [498, 262], th: 0x4a1a0c, sh: { l: [292, 622], r: [728, 622] }, arm: "arm_mk", aw: 344, ah: 789, apx: 150, inn: "r", neck: 560 };
  const BR = { n: "br", W: 1120, H: 1300, ax: 560, at: [0.795, 0.372], eye: [428, 312, 682, 312], er: 40, mo: [555, 482], pt: [682, 246], th: 0x16090a, sh: { l: [308, 622], r: [812, 622] }, arm: "arm_br", aw: 401, ah: 789, apx: 178, inn: "l", neck: 555 };
  const AK = K * 0.68, MW = 649 * K * 0.60, MHH = 756 * K * 0.60, HW = 531 * K * 0.60, HH = 681 * K * 0.60;
  let S, bg, C = [], mango, msh, half = [], bits = [], leaf = [];
  const vec = (c) => new T.Color(c);
  async function init(canvas) {
    const { tex } = await F.load({ bg: "ft_bg.jpg", mk: "mk.png", mk_sc: "mk_sc.png", br: "br.png", br_sc: "br_sc.png", arm_mk: "arm_mk.png", arm_br: "arm_br.png", mango: "mango.png", hl: "half_l.png", hr: "half_r.png" }); S = F.start(canvas, 8, 0x8a8478);
    bg = F.sheet(tex.bg, 1.08, 1.92, 0); bg.position.set(0.54, 0.96, 0); S.scene.add(bg);
    [MK, BR].forEach((c, n) => {
      const w = c.W * K, h = c.H * K, px = c.ax / c.W, o = 10 + n * 20, g = { c, root: new T.Group() }; S.scene.add(g.root);
      const add = (m, dir, ...a) => { bendy(m, ...a.slice(0, 4), dir); g.root.add(m); return m; };
      g.sh = add(F.shadow(tex[c.n], w, h, o, { k: 0.55, blur: 4.6, color: 0x0c1004 }), 1, w, h, px, 1);
      g.body = add(F.sheet(tex[c.n], w, h, o + 2, { u: { sz: { value: new T.Vector2(c.W, c.H) }, eye: { value: new T.Vector4(...c.eye) }, er: { value: c.er }, bl: { value: 0 }, sm: { value: 0 }, op1: { value: 0 }, mw: { value: 50 }, mo: { value: new T.Vector2(...c.mo) }, th: { value: vec(c.th) }, pt: { value: new T.Vector2(...c.pt) }, hf: { value: 0 } }, head: FACE, frag: DRAW }), 1, w, h, px, 1);
      g.scarf = add(F.sheet(tex[c.n + "_sc"], w, h, o + 6), 1, w, h, px, 1); g.arm = {};
      for (const s of ["l", "r"]) {
        const aw = c.aw * AK, ah = c.ah * AK, flip = s === "l", ap = flip ? 1 - c.apx / c.aw : c.apx / c.aw, uv = flip ? "q.x = 1. - q.x;" : "", R = {};
        R.sh = add(F.shadow(tex[c.arm], aw, ah, o + 3, { uv, k: 0.5, blur: 4.2, color: 0x080402 }), -1, aw, ah, ap, 90 / c.ah);
        R.lo = add(F.sheet(tex[c.arm], aw, ah, o + 4, { uv }), -1, aw, ah, ap, 90 / c.ah);
        // the lower half again above the scarf and the mango, so a raised hand is in front while the shoulder stays tucked in
        R.up = add(F.sheet(tex[c.arm], aw, ah, 60 + n * 4 + (s === c.inn ? 1 : 0), { uv, frag: "c.a *= smoothstep(.88, .81, v.y);" }), -1, aw, ah, ap, 90 / c.ah); g.arm[s] = R;
      }
      C.push(g); if (window.GUARD) { GUARD.part(c.n, g.body, { body: true }); for (const s of ["l", "r"]) GUARD.part(c.n + "_arm_" + s, g.arm[s].lo, { body: true }); }
    });
    msh = F.shadow(tex.mango, MW, MHH, 44, { k: 0.5, blur: 4.6, color: 0x140800 }); mango = F.sheet(tex.mango, MW, MHH, 46); S.scene.add(msh, mango);
    const BITE = "uniform float e; uniform vec2 bc;" + F.NOISE, BF = `if (e > .001) { vec2 b = (q - bc) * vec2(1., 1.28); float an = atan(b.y, b.x), r = length(b), R1 = e * (.235 + .022 * abs(sin(an * 4.5))); float m = smoothstep(R1 - .006, R1 + .006, r); c.rgb = mix(c.rgb, vec3(.93, .62, .10) * (.85 + .3 * sn(q * 60.)), smoothstep(R1 + .055, R1 + .02, r) * .75); c.a *= m; }`;
    for (const [k, bx] of [["hl", 0.44], ["hr", 0.56]]) { const u = () => ({ e: { value: 0 }, bc: { value: new T.Vector2(bx, 0.96) } }), s = F.shadow(tex[k], HW, HH, 45, { k: 0.5, blur: 4.4, color: 0x140800 }), m = F.sheet(tex[k], HW, HH, 47, { u: u(), head: BITE, frag: BF }); S.scene.add(s, m); half.push({ s, m }); }
    for (let i = 0; i < 26; i++) { const m = F.sheet(null, 0.022, 0.022, 70, { u: { sd: { value: i * 3.7 }, k: { value: vec([0xf4b21a, 0xf08a1c, 0xffd95a][i % 3]) } }, head: "uniform float sd; uniform vec3 k;" + F.NOISE, frag: "vec2 p = (v - .5) * 2.; float r = length(p), a = atan(p.y, p.x); c = vec4(k * (.8 + .4 * n1(floor(v * 14.) + sd)), smoothstep(.0, .25, .55 + .35 * sin(a * 3. + sd) * sin(a * 2. - sd) - r));" }); S.scene.add(m); bits.push(m); }
    for (let i = 0; i < 5; i++) { const m = F.sheet(null, 0.044, 0.022, 71, { u: { k: { value: vec([0xb9862c, 0x6c8a3a, 0xc7683a, 0x8d9a3c, 0xd39a3a][i]) } }, head: "uniform vec3 k;", frag: "vec2 p = (v - .5) * 2.; float e = 1. - p.x * p.x - abs(p.y) * 1.25; c = vec4(k * (.7 + .35 * abs(sin((p.x * 5. + abs(p.y) * 6.) * 3.))) * (abs(p.y) < .09 ? .7 : 1.), smoothstep(0., .12, e));" }); S.scene.add(m); leaf.push(m); }
  }
  // two-hinge reach: bend the arm so the palm lands on a point (root space), elbow on side sg
  function reach(arm, sx, sy, tx, ty, sg) {
    const L = arm.lo.L, el = L * 0.42, z = L * 0.34, sp = L * 0.86, H = (b) => [[el, z, b]], dx = tx - sx, dy = ty - sy, D = Math.hypot(dx, dy); let lo = 0, hi = 2.7;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, e = arm.lo.at(H(m * sg), 0, sp); if (Math.hypot(e[0], e[1]) > D) lo = m; else hi = m; }
    const h = H(lo * sg), e = arm.lo.at(h, 0, sp), rot = Math.atan2(dy, dx) - Math.atan2(e[1], e[0]); for (const k of ["sh", "lo", "up"]) { const m = arm[k]; m.bend(h); m.position.set(sx + (k === "sh" ? 0.006 : 0), sy - (k === "sh" ? 0.010 : 0), 0); m.rotation.z = rot; }
    return [sx + e[0] * Math.cos(rot) - e[1] * Math.sin(rot), sy + e[0] * Math.sin(rot) + e[1] * Math.cos(rot), rot + e[2]];
  }
  const OPEN = { X: 0, A: 0.05, B: 0.35, C: 0.62, D: 0.95, E: 0.7, F: 0.45, G: 0.25, H: 0.55 }, WIDE = { X: 1, A: 0.95, B: 1.08, C: 1.05, D: 1.02, E: 0.78, F: 0.6, G: 1, H: 1 };
  function draw(t) {
    const q = Math.floor(t * 12 + 1e-3) / 12, U = CUE, tug = 0.012 * Math.sin(q * 13) * (1 - seg(q, 0.62, 0.8)), af = q < U.split ? 0 : Math.exp(-(q - U.split) * 7) * Math.cos((q - U.split) * 24);
    const chew = (t0) => (q > t0 + 0.12 && q < t0 + 0.85 ? Math.abs(Math.sin((q - t0) * 13)) : 0);
    const L = U.lean, now = [
      { waist: pose(q, [[0, 0.03], [0.75, -0.01, 0.2], [U.split, 0.06, 0.24], [U.split + 0.5, 0.0, 0.3], [2.5, -0.035, 0.35], [U.mine + 0.1, 0.03, 0.25], [4.7, -0.02, 0.35], [L, -0.085, 0.5]]) - tug * 1.6,
        neck: pose(q, [[0, 0.05], [0.8, -0.05, 0.25], [U.split, 0.05, 0.2], [2.1, -0.10, 0.35], [U.mine + 0.05, 0.11, 0.3], [4.2, -0.07, 0.35], [U.bite, 0.03, 0.22], [5.7, -0.09, 0.3], [L + 0.05, -0.17, 0.5]]) + 0.03 * V1.level(t) * Math.sin(q * 9),
        sq: 0.035 * af + 0.02 * chew(U.bite), hand: pose(q, [[0, [0, 0]], [U.split + 0.02, [0.02, 0.01], 0.14], [1.9, [-0.105, -0.160], 0.4]]) , sm: pose(q, [[0, 2], [0.9, 10, 0.2], [4.0, 24, 0.3], [5.6, 22, 0.2], [L + 0.1, 34, 0.5]]), V: V1, bt: U.bite, blink: [0.42, 2.75, 5.2, 6.4, L + 0.5] },
      { waist: pose(q, [[0, -0.03], [0.75, 0.0, 0.2], [U.split, -0.06, 0.24], [U.split + 0.5, 0.01, 0.3], [2.3, 0.05, 0.35], [4.7, 0.02, 0.35], [6.0, -0.03, 0.3], [L, 0.075, 0.5]]) - tug * 1.6,
        neck: pose(q, [[0, -0.05], [0.8, 0.04, 0.25], [U.split, -0.05, 0.2], [2.2, 0.11, 0.35], [3.3, 0.05, 0.3], [4.25, 0.10, 0.35], [U.bite2, -0.03, 0.22], [5.7, 0.02, 0.3], [6.05, -0.09, 0.25], [L + 0.05, 0.16, 0.5]]) + 0.03 * V2.level(t) * Math.sin(q * 9),
        sq: 0.035 * af + 0.02 * chew(U.bite2), hand: pose(q, [[0, [0, 0]], [U.split + 0.04, [-0.02, 0.01], 0.14], [1.95, [0.105, -0.160], 0.4]]), sm: pose(q, [[0, -6], [0.8, -10, 0.2], [2.3, 16, 0.4], [4.0, 26, 0.3], [L + 0.1, 32, 0.5]]), V: V2, bt: U.bite2, blink: [0.55, 1.75, 3.4, 5.35, 6.75, L + 0.6] }];
    const mid = [0.535 + tug, 0.700 + 0.004 * Math.sin(q * 5)], split = q >= U.split;
    C.forEach((g, n) => {
      const c = g.c, s = now[n], br = 0.006 * A.breath(q + n * 1.3, 3), sx = n ? 1 : -1, hB = [[0.20, 0.22, s.waist], [(c.H - c.neck) * K + 0.02, 0.10, s.neck]]; g.root.position.set(...c.at, 0); g.root.scale.set(1 + s.sq * 0.7, 1 - s.sq + br, 1);
      for (const m of [g.sh, g.body, g.scarf]) m.bend(hB); g.sh.position.set(0.010, -0.014, 0);
      const pt = (x, y) => g.body.at(hB, (x - c.ax) * K, (c.H - y) * K), u = g.body.u, mth = s.V.mouth(t), talk = OPEN[mth] ?? 0, by = seg(q, s.bt - 0.34, s.bt - 0.1) * (1 - seg(q, s.bt, s.bt + 0.06)), ch = chew(s.bt);
      u.bl.value = A.blink(t, s.blink, 0.15) || (q > s.bt && q < s.bt + 0.6) ? 1 : 0; u.sm.value = ch ? 8 : s.sm; u.op1.value = Math.max(talk, by * 1.15, 0.12 * ch > 0.09 ? 0.12 : 0); u.mw.value = (ch ? 34 + 10 * ch : 50 * (WIDE[mth] ?? 1) + Math.max(0, s.sm - 16) * 0.9);
      // hands: mango side, own half, up to the mouth
      const inn = c.inn, S0 = pt(...c.sh[inn]), m0 = pt(...c.mo), isUp = seg(q, s.bt - 0.4, s.bt) * (1 - seg(q, s.bt + 0.55, s.bt + 1.03)), up = smooth(isUp);
      const o0 = s.hand, rest = [mid[0] - c.at[0] + sx * 0.050 + o0[0], mid[1] - c.at[1] - 0.045 + o0[1]], eat = [m0[0] - sx * 0.024, m0[1] - 0.132], tg = [lerp(rest[0], eat[0], up), lerp(rest[1], eat[1], up) - 0.035 * Math.sin(Math.PI * isUp)];
      const h = reach(g.arm[inn], S0[0], S0[1], tg[0], tg[1], (inn === "r" ? 1 : -1) * (isUp > 0 ? -1 : 1)), hw = [c.at[0] + h[0], c.at[1] + h[1]];
      const out = inn === "r" ? "l" : "r", O = pt(...c.sh[out]), wv = pose(q, [[0, 0], [U.split, 1, 0.2], [2.0, 0, 0.4], ...(n ? [[5.9, 1, 0.25], [6.8, 0, 0.4]] : [[U.mine, 0.9, 0.25], [4.0, 0, 0.4]])], { over: 0.15 });
      reach(g.arm[out], O[0], O[1], O[0] + sx * lerp(0.075, 0.125, wv), O[1] + lerp(-0.155, -0.045, wv) + 0.004 * Math.sin(q * 3 + n), out === "r" ? 1 : -1);
      // the half rides in the hand
      const H = half[n], hx = hw[0] - sx * 0.055 * (1 - up) + sx * 0.022 * up, hy = hw[1] + 0.030 + 0.037 * up, rz = sx * (-0.10 + 0.05 * up) + (n ? 1 : -1) * 0.12 * seg(q, U.split, U.split + 0.4) * (1 - up);
      for (const m of [H.s, H.m]) { m.visible = split; m.position.set(hx + (m === H.s ? 0.006 : 0), hy - (m === H.s ? 0.01 : 0), 0); m.rotation.z = rz; m.scale.setScalar(1 + 0.12 * af); } H.m.u.e.value = q >= s.bt ? 1 : 0;
    });
    for (const m of [mango, msh]) { m.visible = !split; m.position.set(mid[0] + (m === msh ? 0.006 : 0), mid[1] - (m === msh ? 0.012 : 0), 0); m.rotation.z = tug * 5; const k = seg(q, U.split - 0.2, U.split); m.scale.set(1 + 0.10 * k, 1 - 0.08 * k, 1); }
    bits.forEach((m, i) => { const b = i < 14 ? 0 : i < 20 ? 1 : 2, t0 = [U.split, U.bite, U.bite2][b], d = t - t0, r = P.rand ? P.rand(i + 1) : Math.abs(Math.sin(i * 91.7)), an = i * 2.4, v = (b ? 0.16 : 0.34) * (0.5 + 0.7 * r), at = b ? [half[b - 1].m.position.x, half[b - 1].m.position.y + 0.07] : mid; m.visible = d >= 0 && d < 0.9; if (!m.visible) return; const e = 1 - Math.exp(-d * 5); m.position.set(at[0] + Math.cos(an) * v * e, at[1] + Math.sin(an) * v * e * 0.8 - 0.35 * d * d, 0); m.rotation.z = an + d * 5; m.scale.setScalar((1 - smooth(seg(d, 0.55, 0.9))) * (0.7 + 0.8 * r)); });
    leaf.forEach((m, i) => { const t0 = [0.2, 2.4, 4.9, 6.6, 7.3][i], d = q - t0; m.visible = d >= 0 && d < 3.4; m.position.set(0.30 + i * 0.09 + 0.05 * Math.sin(d * 2.6 + i) + d * 0.07, 1.55 - d * 0.34, 0); m.rotation.z = 0.8 * Math.sin(d * 2.6 + i + 1); m.scale.set(1, 0.5 + 0.5 * Math.abs(Math.cos(d * 2.2 + i)), 1); });
    const z = keys(t, [[0, 1.17], [1.3, 1.22], [4.2, 1.2], [5.0, 1.26], [6.4, 1.2], [8.2, 1.0], [DUR, 1.0]], smooth), y = keys(t, [[0, 0.84], [6.4, 0.84], [8.2, 0.96], [DUR, 0.96]], smooth); S.draw(0.54, y, z);
  }
  return { init, draw, DUR, CUE };
})();
