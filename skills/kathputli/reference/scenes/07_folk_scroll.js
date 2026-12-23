/* Scene 6, folk scroll. Two sewn sheets of a painted scroll unroll ahead of the camera; the mango is handed down it.
   y runs down the scroll: world y = -y. Points are read off the paintings at 750 x 1333 px per sheet. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, F = FLAT, { seg, smooth, outCubic, keys, clamp, lerp } = P, pose = A.pose;
  const DUR = 8.8, V = A.make(LINES.s6_kavya, { at: 6.65 }), U = 1.08 / 750, a = (x, y) => [x * U, y * U], b = (x, y) => [x * U, y * U + 1.92];
  const CUE = { roll: 0.95, splash: 1.3, trunk: 2.25, toss1: 2.6, beak: 3.2, toss2: 3.5, tiger: 4.15, bat: 4.5, croc: 5.0, spit: 5.4, got: 6.0 };
  let S, sheet, mango, sh, ring;
  // the painting stays still. The six animals are their own cut-outs, laid back exactly where they were painted, with joints at neck, trunk, jaw, waist and tail
  const O = [0, 0], B2 = [0, 1.92], AN = [
    { box: [156.86, 209.15, 549.84, 412.58], off: O, foot: [350, 400], J: [{ h: [392, 318], d: [0.96, -0.28], s: [0, 55] }] },
    { box: [195.26, 442.81, 622.55, 881.54], off: O, foot: [500, 868], J: [{ h: [275, 600], d: [-0.25, -0.97], s: [15, 150] }] },
    { box: [111.11, 959.15, 482.03, 1314.54], off: O, foot: [380, 1250], J: [{ h: [428, 1125], d: [0.1, -0.99], s: [0, 75] }, { h: [292, 1190], d: [-0.85, 0.52], s: [0, 130] }] },
    { box: [298.2, 169.12, 610.29, 553.1], off: B2, foot: [520, 510], J: [{ h: [530, 430], d: [-0.6, -0.8], s: [45, 150] }, { h: [575, 480], d: [-0.35, 0.94], s: [30, 90] }] },
    { box: [116.01, 644.61, 504.9, 881.54], off: B2, foot: [260, 850], J: [{ h: [345, 745], d: [0.93, -0.37], s: [0, 50] }, { h: [402, 742], d: [-0.43, -0.9], s: [3, 22], m: [0.9, -0.43, -8, 34] }, { h: [165, 760], d: [-0.2, -0.98], s: [0, 80] }] },
    { box: [370.1, 985.29, 618.46, 1200.98], off: B2, foot: [470, 1190], J: [{ h: [495, 1150], d: [-0.35, -0.94], s: [35, 95] }, { h: [528, 1160], d: [0.85, -0.52], s: [22, 85] }] }];
  let an = [];
  async function init(canvas) {
    const { tex } = await F.load({ a: "sc_a.jpg", b: "sc_b.jpg", ra: "riv_a.jpg", rb: "riv_b.jpg", an0: "an0.png", an1: "an1.png", an2: "an2.png", an3: "an3.png", an4: "an4.png", an5: "an5.png", mango: "mango.png" }); S = F.start(canvas, 8, 0x1a0d08);
    const table = F.sheet(null, 1.4, 6, 0, { head: F.NOISE, frag: "float g = sn(vec2(w.x * 9., w.y * 1.4)) * .6 + sn(vec2(w.x * 60., w.y * 3.)) * .4; c = vec4(mix(vec3(.050, .018, .010), vec3(.105, .040, .020), g), 1.);" }); table.position.set(0.54, -1.9, 0); S.scene.add(table);
    sheet = F.sheet(tex.a, 1.3, 4.6, 1, { u: { b: { value: tex.b }, rl: { value: 1 }, t: { value: 0 }, ra: { value: tex.ra }, rb: { value: tex.rb } }, head: "uniform sampler2D b; uniform sampler2D ra, rb; uniform float rl, t;" + F.NOISE + `
      float bx(float x){ x *= 750.; x = x < 37. ? mix(28., 60., x / 37.) : x < 105. ? mix(60., 108., (x - 37.) / 68.) : x < 645. ? mix(108., 645., (x - 105.) / 540.) : x < 717. ? mix(645., 690., (x - 645.) / 72.) : mix(690., 715., (x - 717.) / 33.); return x / 750.; }
      vec3 tx(vec2 p){ return p.y < 1.92 ? texture2D(map, vec2(p.x / 1.08, 1. - p.y / 1.92)).rgb : texture2D(b, vec2(bx(p.x / 1.08), 1. - min(p.y - 1.92, 1.915) / 1.92)).rgb; }
      float wet(vec2 p){ return p.y < 1.92 ? texture2D(ra, vec2(p.x / 1.08, 1. - p.y / 1.92)).r : texture2D(rb, vec2(bx(p.x / 1.08), 1. - min(p.y - 1.92, 1.915) / 1.92)).r; }
      vec3 paint(vec2 p){ float k = smoothstep(.15, .9, wet(p)); return tx(p + k * .0026 * vec2(sin(p.y * 34. - t * 3.4), cos(p.x * 40. + t * 2.6))); }`,
      frag: `vec2 p = vec2(w.x, -w.y); float edge = .004 * sn(vec2(p.y * 14., 2.)) + .003 * sn(vec2(p.y * 60., 5.)), r0 = .055; c = vec4(0.);
        float inx = smoothstep(.0, .0015, p.x - .012 - edge) * smoothstep(.0, .0015, 1.066 + edge - p.x);
        float shx = smoothstep(-.03, .02, p.x - .02) * smoothstep(1.10, 1.05, p.x);
        if (p.y < rl) { vec3 k = paint(p); float s = p.y - 1.92; k *= 1. - .30 * smoothstep(.018, .0, s) * step(0., s); k *= 1. + .12 * smoothstep(.006, .0, abs(s + .004)); float st = step(abs(s - .012), .0016) * step(.35, fract(p.x * 42.)); k = mix(k, vec3(.80, .66, .44), st * .85);
          k *= .97 + .07 * sn(p * 7.) ; k *= 1. - .34 * smoothstep(.16, .0, rl - p.y); c = vec4(k, inx); c = mix(vec4(0., 0., 0., shx * .5), c, inx); }
        else if (p.y < rl + 2. * r0) { float u = (p.y - rl) / r0 - 1.; float an = asin(clamp(u, -1., 1.)); vec3 k = mix(vec3(.62, .47, .29), vec3(.70, .56, .36), sn(vec2(p.x * 30., an * 4. + rl * 18.))); k *= .30 + .85 * pow(max(0., cos(an + .55)), .8); float knob = step(p.x, .012) + step(1.066, p.x); float sp = step(abs(u), .42) * step(-.012, p.x) * step(p.x, 1.092); vec3 wd = vec3(.32, .10, .05) * (.4 + .9 * cos(u * 2.6 + .5)); c = knob > .5 ? vec4(wd, sp) : vec4(k, 1.); }
        else { float d = (p.y - rl - 2. * r0) / .09; c = vec4(0., 0., 0., .6 * smoothstep(1., 0., d) * shx); }` });
    sheet.position.set(0.54, -2.2, 0); S.scene.add(sheet);
    an = AN.map((n, i) => { const m = F.jointed(tex["an" + i], n.box, U, n.off, 2, n.J, n.foot, { u: { rl: { value: 9 } }, head: "uniform float rl;" + F.NOISE, frag: "c.rgb *= (.97 + .07 * sn(w * 7.)) * (1. - .34 * smoothstep(.16, .0, rl + w.y)); c.a *= step(-w.y, rl);" }); m.n = n; S.scene.add(m); if (window.GUARD) GUARD.part("animal" + i, m); return m; });
    const mw = 0.092, mh = mw * 656 / 489; sh = F.shadow(tex.mango, mw, mh, 2, { k: 0.5, blur: 4.5, color: 0x120400 }); mango = F.sheet(tex.mango, mw, mh, 3, { head: F.NOISE, frag: "c.rgb = floor(pow(c.rgb, vec3(.4545)) * 9. + .5) / 9.; c.rgb = pow(c.rgb, vec3(2.2)) * vec3(1., .94, .85) * (.9 + .2 * sn(v * 14.));" });
    ring = F.sheet(null, 0.3, 0.14, 2.5, { u: { k: { value: 0 } }, head: "uniform float k;", frag: "float d = length((v - .5) * 2.); float e = .03 + .03 * (1. - k); float r1 = smoothstep(e, e * .4, abs(d - k * .9)), r2 = smoothstep(e, e * .4, abs(d - k * .55)); c = vec4(vec3(.86, .90, .84), max(r1, r2 * .8) * (1. - k));" }); S.scene.add(ring, sh, mango);
    if (window.GUARD) GUARD.part("mango", mango);
  }
  const hop = (t, t0, t1, p, q, h) => { const u = clamp((t - t0) / (t1 - t0)); return [lerp(p[0], q[0], u), lerp(p[1], q[1], u) - h * 4 * u * (1 - u), u]; };
  const PT = [[532, 312], [226, 462], [484, 1026], [318, 306], [466, 706], [378, 1046]], HP = PT.map((p, i) => (i < 3 ? a : b)(...p)), HOLD = { bear: HP[0], trunk: HP[1], beak: HP[2], tiger: HP[3], croc: HP[4], sq: HP[5] };
  const path = keysOf([[CUE.splash, a(596, 372)], [1.55, a(585, 418)], [1.85, a(440, 462)], [2.1, a(300, 484)], [CUE.trunk, HOLD.trunk]]);
  function keysOf(k) { return (t) => { let i = 1; while (i < k.length - 1 && t > k[i][0]) i++; const g = (j) => k[clamp(j, 0, k.length - 1)][1], u = clamp((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])), c = (n) => 0.5 * (2 * g(i - 1)[n] + (g(i)[n] - g(i - 2)[n]) * u + (2 * g(i - 2)[n] - 5 * g(i - 1)[n] + 4 * g(i)[n] - g(i + 1)[n]) * u * u + (3 * g(i - 1)[n] - g(i - 2)[n] - 3 * g(i)[n] + g(i + 1)[n]) * u ** 3); return [c(0), c(1)]; }; }
  function draw(t) {
    const q = Math.floor(t * 12 + 1e-3) / 12, C = CUE, lv = V.level(t), set = (i, ang, j = 0) => an[i].set(j, ang);
    const br = A.breath(q, 2.6), after = (c, f = 20, d = 6) => (q < c ? 0 : Math.exp(-(q - c) * d) * Math.cos((q - c) * f));
    // each one gives a small wind up, the throw, and a settle; positive turns the picture anticlockwise on screen
    set(0, 0.012 * br + 0.04 * after(C.roll, 9, 3)); an[0].squash(1 + 0.018 * br); an[1].squash(1 + 0.006 * A.breath(q + 1, 3)); an[2].squash(1 + 0.008 * A.breath(q, 1.9)); an[3].squash(1 + 0.008 * A.breath(q + 2, 2.4)); set(2, 0.03 * Math.sin(q * 1.8), 1); set(3, 0.05 * Math.sin(q * 2.2), 1); set(4, 0.05 * Math.sin(q * 2.6), 2);
    const tr = pose(q, [[0, 0.04], [C.trunk - 0.05, -0.06, 0.4], [C.toss1 - 0.08, 0.14, 0.25], [C.toss1 + 0.12, -0.16, 0.2], [C.toss1 + 0.7, 0, 0.4]], { over: 0.2 }); set(1, tr);
    set(2, pose(q, [[0, 0.05], [C.beak - 0.05, -0.08, 0.3], [C.beak + 0.1, 0.05, 0.14], [C.toss2 - 0.08, 0.13, 0.2], [C.toss2 + 0.1, -0.14, 0.16], [C.toss2 + 0.6, 0, 0.35]], { over: 0.2 }));
    set(3, pose(q, [[0, 0.02], [C.tiger - 0.05, -0.05, 0.3], [C.tiger + 0.1, 0.04, 0.15], [C.bat - 0.06, -0.07, 0.2], [C.bat + 0.08, 0.09, 0.14], [C.bat + 0.6, 0, 0.3]], { over: 0.2 }) + 0.008 * Math.sin(q * 3));
    set(4, pose(q, [[0, 0], [C.croc - 0.04, 0.05, 0.3], [C.croc + 0.08, -0.05, 0.12], [C.spit - 0.04, -0.07, 0.12], [C.spit + 0.08, 0.09, 0.12], [C.spit + 0.6, 0.01, 0.3]], { over: 0.2 }));
    set(4, pose(q, [[0, 0], [C.croc - 0.1, 0.16, 0.3], [C.croc + 0.06, -0.07, 0.1], [C.spit - 0.05, -0.09, 0.12], [C.spit + 0.06, 0.2, 0.1], [C.spit + 0.6, 0, 0.3]], { over: 0.15 }), 1);
    set(5, pose(q, [[0, 0], [C.got - 0.05, 0.05, 0.3], [C.got + 0.1, -0.05, 0.14], [C.got + 0.45, 0.01, 0.3]], { over: 0.2 }) + 0.03 * lv * Math.sin(q * 11)); an[5].squash(1 + 0.008 * br + 0.02 * lv - 0.04 * after(C.got, 24, 7)); set(5, 0.05 * Math.sin(q * 4.2) * (q > C.got ? 1.5 : 0.7), 1);
    // where a held mango goes when its holder moves
    const ride = (i) => { held = true; const [x, y] = an[i].at(PT[i]); return [x, y]; }; let held = false;
    let m, rot = 0.1, s = 1, fl = 0;
    if (t < C.roll) { m = ride(0, HOLD.bear); rot = 0.1 + 0.05 * Math.sin(q * 5) * seg(q, 0.5, 0.9); }
    else if (t < C.splash) { const h = hop(t, C.roll, C.splash, HOLD.bear, a(596, 372), 0.045); m = h; rot = 0.1 - h[2] * 2.2; }
    else if (t < C.trunk) { m = path(t); m[1] += 0.004 * Math.sin(t * 13); rot = -2.1 + 2.1 * smooth(seg(t, 1.4, C.trunk)) + 0.14 * Math.sin(t * 9); }
    else if (t < C.toss1) { m = ride(1, HOLD.trunk); rot = tr; }
    else { const L = [[C.toss1, C.beak, HOLD.trunk, HOLD.beak, 0.20, 2, C.toss2], [C.toss2, C.tiger, HOLD.beak, HOLD.tiger, 0.14, 3, C.bat], [C.bat, C.croc, HOLD.tiger, HOLD.croc, 0.12, 4, C.spit], [C.spit, C.got, HOLD.croc, HOLD.sq, 0.16, 5, 99]];
      for (const [t0, t1, p, e, h, i, t2] of L) if (t >= t0 && t < t2) { if (t < t1) { const o = hop(t, t0, t1, p, e, h); m = o; fl = Math.sin(Math.PI * o[2]); rot = -6.283 * smooth(o[2]) * (e[0] > p[0] ? 1 : -1); s = 1 + 0.22 * fl; } else { m = ride(i, e); rot = -0.06; s = 1 - 0.1 * after(t1, 28, 9); } } }
    if (t >= C.got + 0.35) { m[0] += 0.010 * smooth(seg(t, C.got + 0.35, C.got + 0.7)); rot += 0.05 * Math.sin(q * 11) * lv; }
    mango.position.set(m[0], -m[1], 0); mango.rotation.z = rot; mango.scale.set(s, s, 1); sh.position.set(m[0] + 0.008 + 0.03 * fl, -m[1] - 0.012 - 0.05 * fl, 0); sh.rotation.z = rot; sh.scale.set(s, s, 1); sh.u.op.value = 1 - 0.35 * fl;
    const rk = (t - C.splash) / 0.6; ring.visible = rk > 0 && rk < 1; if (ring.visible) { ring.position.set(...[596 * U, -(384 * U)], 0); ring.u.k.value = outCubic(rk); }
    // the view follows the mango, the roll runs ahead of the view
    const cy = keys(t, [[0, 0.80], [1.1, 0.82], [2.3, 0.90], [3.2, 1.42], [4.2, 2.32], [5.05, 2.85], [6.0, 3.18], [7.2, 3.3], [DUR, 3.32]], smooth), z = keys(t, [[0, 1.12], [5.4, 1.1], [7.4, 1.36], [DUR, 1.42]], smooth), top = 0.96 / z;
    sheet.u.rl.value = t < 1 ? keys(t, [[0, 0.58], [1, cy + 0.62]], outCubic) : cy + 0.62; sheet.u.t.value = q; for (const m of an) m.u.rl.value = sheet.u.rl.value; mango.renderOrder = held ? 1.5 : 3; sh.visible = !held;
    S.draw(clamp(0.54 + (z - 1.1) * 0.12, 0.54 / z, 1.08 - 0.54 / z), -clamp(cy, top + 0.012, 3.822 - top), z);
  }
  return { init, draw, DUR, CUE };
})();
