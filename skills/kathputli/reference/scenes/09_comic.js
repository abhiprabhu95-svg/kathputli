/* Scene 8, comic page. She leaves panel one, crosses the gutters and lands in panel three. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, F = FLAT, { seg, smooth, outCubic, inCubic, keys, clamp, lerp } = P;
  const DUR = 5.8, V = A.make(LINES.s8_munni, { at: 1.75 }), CUE = { go: 0.8, g1: 1.55, g2: 3.2, land: 3.62, s1: 4.55, s2: 4.8 };
  const K = 0.00027, BOX = [[1288, 1208], [1644, 1332], [1864, 984], [1172, 1100], [1548, 1208], [1384, 1224]], PV = [[0.52, 0.985], [0.5, 0.5], [0.55, 0.45], [0.5, 0.55], [0.5, 0.45], [0.55, 0.985]];
  let S, page, pose = [], stamp = [], burst, lines, bear, sh = [];
  const DOTS = F.NOISE;
  async function init(canvas) {
    const o = { page: "cm_page.jpg", bear: "bear.png" }; for (let i = 0; i < 6; i++) o["p" + i] = `cm${i}.png`; const { img, tex } = await F.load(o); S = F.start(canvas, 8, 0xffffff);
    page = F.sheet(tex.page, 1.08, 1.92, 0, { u: { j: { value: new T.Vector3() }, fall: { value: 0 } }, head: "uniform vec3 j; uniform float fall;" + DOTS,
      // only the falling water moves in the picture
      uv: "vec2 g = (w - vec2(.69, 1.)) / vec2(.12, .2); q.y += smoothstep(1., .3, length(g)) * sin(w.y * 90. + fall) * .0016;",
      frag: "c.rgb = mix(c.rgb, vec3(1.), .0);" });
    page.position.set(0.54, 0.96, 0); S.scene.add(page);
    // Jamun is his own cut-out, hinged at the waist, so he can flinch without the forest moving
    bear = F.jointed(tex.bear, [408.82, 941.42, 642.4, 1275.74], 1.08 / 750, [0, -1.92], 3, [{ h: [532, 1195], d: [0, -1], s: [5, 95] }, { h: [530, 1070], d: [0, -1], s: [0, 26] }], [532, 1268]); S.scene.add(bear);
    // ink shadow on the path, one under each of them: solid at the feet, breaking into dots
    for (let i = 0; i < 2; i++) { const m = F.sheet(null, 0.36, 0.06, 2, { frag: "float d = length((v - .5) * 2.); float dt = length(fract(mat2(.8, -.6, .6, .8) * w * 95.) - .5); c = vec4(.035, .02, .03, step(dt, .95 - d * .95) * .85);" }); S.scene.add(m); sh.push(m); }
    const sheet = (i, order) => { const m = F.sheet(tex["p" + i], BOX[i][0] * K, BOX[i][1] * K, order, { px: PV[i][0], py: PV[i][1] }); m.visible = false; S.scene.add(m); return m; };
    for (let i = 0; i < 6; i++) pose.push(sheet(i, 6)); stamp = [sheet(1, 5), sheet(2, 5)];
    // ink: tapered speed strokes behind her, and a starburst where she lands
    lines = F.sheet(null, 0.62, 0.3, 4, { px: 1, u: { s: { value: 0 } }, head: "uniform float s;" + DOTS, frag: "float r = floor(v.y * 11.), f = abs(fract(v.y * 11.) - .5), a0 = n1(vec2(r, floor(s))), l = .25 + .7 * n1(vec2(r, 4. + floor(s))); float x = (v.x - (1. - l)) / l * step(1. - l, v.x); float ink = step(f, .30 * x * (.4 + a0)) * step(.25, a0) * step(v.x, .93 - .3 * n1(vec2(r, 8.))); c = vec4(vec3(.01), ink);" });
    burst = F.sheet(null, 0.62, 0.62, 5, { u: { s: { value: 0 } }, head: "uniform float s;" + DOTS, frag: "vec2 p = (v - .5) * 2.; float a = atan(p.y, p.x) / 6.2832 * 17., i = floor(a), e = abs(fract(a) - .5) * 2., R = mix(.55, .72 + .28 * n1(vec2(i, 3.)), 1. - e); float d = length(p); vec3 k = d < R * .78 ? vec3(1., .82, .22) : vec3(1.); k = mix(k, vec3(1., .55, .1), step(d, R * .78) * step(length(fract(w * 70.) - .5), .34 * smoothstep(.2, .75, d))); k = mix(k, vec3(.005), step(R * .94, d)); c = vec4(k, step(d, R));" });
    S.scene.add(lines, burst);
    if (window.GUARD) { pose.forEach((m, i) => GUARD.part("pose" + i, m)); GUARD.part("bear", bear); GUARD.stand("landed", pose[5], F.soles(img.p5, BOX[5][0] * K, BOX[5][1] * K, ...PV[5]), () => [0.06, 0.16]); }
  }
  // path of her middle, and the pose on it
  const A0 = [0.30, 1.60];
  function at(t) {
    if (t < CUE.go) return { i: 0, x: A0[0], y: A0[1], f: 1 };
    if (t < CUE.g1 + 0.1) { const u = (t - CUE.go) / (CUE.g1 + 0.1 - CUE.go); return { i: u < 0.52 ? 1 : 3, x: lerp(A0[0] + 0.06, 0.86, 1 - (1 - u) ** 1.25), y: A0[1] + 0.07 + 0.24 * u - 0.72 * u * u, f: 1, spin: u < 0.52 ? 0.15 - u * 0.8 : -(u - 0.52) * 9 }; }
    const y0 = A0[1] + 0.07 - 0.48;
    if (t < CUE.g2 - 0.12) { const u = (t - CUE.g1 - 0.1) / (CUE.g2 - 0.12 - CUE.g1 - 0.1), e = lerp(u, smooth(u), 0.25), tuck = u < 0.09; return { i: tuck ? 3 : 2, x: lerp(0.86, 0.33, e), y: y0 - 0.3 * u + 0.09 * Math.sin(Math.PI * Math.min(1, u * 1.1)), f: tuck ? 1 : -1, spin: tuck ? -4.3 - u * 20 : 0.1 - 0.34 * u, float: 1 }; }
    if (t < CUE.land) { const u = (t - CUE.g2 + 0.12) / (CUE.land - CUE.g2 + 0.12); return { i: 4, x: 0.33, y: lerp(y0 - 0.3, 0.27, u * u * 0.8 + u * 0.2), f: 1, spin: -0.25 + 0.4 * u }; }
    return { i: 5, x: 0.33, y: 0.112, f: 1 };
  }
  function draw(t) {
    const q = Math.floor(t * 24 + 1e-3) / 24, k = at(q), v = at(q - 1 / 24), sp = Math.hypot(k.x - v.x, k.y - v.y) * 24, m = pose[k.i]; pose.forEach((o, i) => (o.visible = i === k.i));
    let sx = 1, sy = 1, rot = k.spin || 0, x = k.x, y = k.y; const lv = V.level(t);
    if (k.i === 0) { const w = smooth(seg(q, 0.45, 0.72)); sy = 1 + 0.015 * A.breath(q, 1.2) - 0.16 * w; sx = 1 + 0.08 * w; x += 0.007 * Math.sin(q * 26) * smooth(seg(q, 0.15, 0.3)) * (1 - w); }
    if (k.float) { x += 0.004 * Math.sin(t * 13); rot += 0.03 * Math.sin(t * 9); sx = 1 + 0.05 * lv; sy = 1 + 0.03 * lv; }
    if (k.i === 5) { const u = q - CUE.land, s = Math.exp(-u * 9) * Math.cos(u * 24) * 0.24; sy = 1 - s + 0.014 * A.breath(q, 1.4); sx = 1 + s * 0.6; }
    m.position.set(x, y, 0); m.rotation.z = rot; m.scale.set(k.f * sx, sy, 1); m.renderOrder = 6;
    const fast = k.i > 0 && k.i < 5 && k.i !== 3 && v.i === k.i; lines.visible = fast && sp > 0.25; lines.position.set(x - (k.x - v.x) * 1.5, y - (k.y - v.y) * 1.5, 0); lines.rotation.z = Math.atan2(k.y - v.y, k.x - v.x); lines.u.s.value = Math.floor(t * 12); lines.scale.set(clamp(sp * 0.6, 0.4, 1), k.i === 4 ? 0.8 : 0.9, 1);
    const b = q - CUE.land; burst.visible = b >= 0 && b < 0.34; burst.position.set(0.33, 0.2, 0); burst.scale.setScalar(0.7 + 0.5 * outCubic(clamp(b / 0.2))); burst.u.op.value = b > 0.25 ? 0.6 : 1;
    // the page keeps her earlier selves, the way a comic does
    [[CUE.s1, 0.62, 1.66, 1, 0.1], [CUE.s2, 0.56, 1.0, -1, -0.02]].forEach(([c, a, h, f, r], i) => { const s = stamp[i], u = q - c; s.visible = u >= 0; const e = 1 + 0.35 * Math.exp(-u * 12) * Math.cos(u * 30); s.position.set(a, h, 0); s.scale.set(f * e, e, 1); s.rotation.z = r; });
    const j = q - CUE.land, shiver = Math.exp(-Math.max(j, 0) * 0.9) * 0.012 * (Math.floor(q * 12) % 2 ? 1 : -1) * (j > -0.35 ? 1 : 0), jump = j > 0 ? 0.10 * Math.exp(-j * 7) * Math.cos(j * 22) : 0;
    bear.set(0, (j > 0 ? -0.07 * smooth(clamp(j / 0.15)) : 0) + shiver); bear.set(1, (j > 0 ? 0.05 * smooth(clamp((j - 0.05) / 0.2)) : 0) - shiver * 0.7); bear.squash(1 + 0.012 * A.breath(q, 1.8) + jump * 0.6); page.u.fall.value = -t * 22;
    sh[0].position.set(0.768, 0.098, 0); sh[1].visible = k.i >= 4; { const hgt = k.i === 5 ? 0 : clamp((y - 0.27) / 0.5); sh[1].position.set(0.335, 0.105, 0); sh[1].scale.setScalar(1.1 - 0.6 * hgt); sh[1].u.op.value = 1 - 0.8 * hgt; }
    const shk = j > 0 ? Math.exp(-j * 11) * Math.cos(j * 50) * 0.014 : 0;
    const c = keys(t, [[0, [0.44, 1.56, 1.5]], [0.75, [0.44, 1.57, 1.56]], [1.6, [0.60, 1.18, 1.38]], [2.1, [0.56, 1.0, 1.36]], [3.0, [0.5, 0.93, 1.36]], [CUE.land, [0.5, 0.56, 1.36]], [4.25, [0.52, 0.55, 1.4]], [5.05, [0.54, 0.96, 1]]], smooth), z = c[2];
    S.draw(clamp(c[0], 0.54 / z, 1.08 - 0.54 / z), clamp(c[1], 0.96 / z, 1.92 - 0.96 / z) + shk, z);
  }
  return { init, draw, DUR, CUE };
})();
