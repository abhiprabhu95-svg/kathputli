/* Scene 7, matchbox label. Six printed poses on threes, colours that never quite line up, one mango. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, F = FLAT, { seg, smooth, keys, clamp, lerp } = P;
  const DUR = 6.4, B0 = 1.3, V1 = A.make(LINES.s7_munni, { at: 1.25 }), V2 = A.make(LINES.s7b_bittu, { at: B0 });
  // pose, when, how it lands
  const CUT = [[0, 0], [1, 1.0], [2, 1.55], [3, 2.25], [2, 2.65], [3, 2.95], [4, 3.6], [5, 5.0]], CUE = { cuts: CUT.slice(1).map((c) => c[1]), pop: 4.72, thud: 5.0 };
  const K = 0.00056, GY = [0.318, 0.318, 0.318, 0.318, 0.322, 0.268], CREST = (x) => 0.43 - 0.42 * (x - 0.54) ** 2, BOX = [[1588, 1340], [1472, 1144], [1608, 1164], [1636, 1220], [1344, 1456], [1632, 1012]], AX = [0.5, 0.5, 0.5, 0.52, 0.52, 0.5];
  let S, label, pose = [], shade = [], mango, front;
  // letterpress: three inks laid down separately, each a little off, halftone in the mid tones, thin gaps in the ink
  const INK = "uniform float f; uniform vec2 px; uniform float day;" + F.NOISE + "vec2 off(float i){ return (vec2(n1(vec2(f, i)), n1(vec2(i, f + 9.))) - .5) * 3.6 * px; } ";
  const PRINT = "vec4 r = texture2D(map, q + off(1.) + vec2(3., 0.) * px), g = texture2D(map, q + off(2.)), b = texture2D(map, q + off(3.) - vec2(2., 2.) * px); vec3 k = vec3(mix(.86, r.r, r.a), mix(.52, g.g, g.a), mix(.10, b.b, b.a)); float a = max(r.a, max(g.a, b.a)); k = floor(pow(k, vec3(.4545)) * 7. + .5) / 7.; k = pow(k, vec3(2.2)); vec2 h = mat2(.8, -.6, .6, .8) * w * 150.; float dot_ = length(fract(h) - .5), lum = dot(k, vec3(.3, .6, .1)); k *= mix(1., .82, smoothstep(.36, .30, dot_) * smoothstep(.02, .2, lum)); vec2 gp = mat2(.8, -.6, .6, .8) * w; float gap = smoothstep(.70, .82, .5 * sn(gp * 170. + f * 3.) + .3 * sn(w * 310.) + .2 * sn(gp * 40.)) * .6; k = mix(k, vec3(.93, .74, .30), gap * .55); k = mix(vec3(.018, .014, .02), k, .94);";
  async function init(canvas) {
    const o = { label: "mb_label.jpg", mango: "mango.png", mask: "mask.png" }; for (let i = 0; i < 6; i++) o["p" + i] = `mb${i}.png`; const { img, tex } = await F.load(o); S = F.start(canvas, 8);
    label = F.sheet(tex.label, 1.08, 1.92, 0, { u: { mk: { value: tex.mask }, f: { value: 0 }, turn: { value: 0 }, beat: { value: 0 } }, head: "uniform sampler2D mk; uniform float f, turn, beat;" + F.NOISE,
      // the sunburst turns: inside the sun area the rays are redrawn over the printed ones
      frag: "vec2 s = w - vec2(.54, .86); float a = atan(s.y, s.x), r = length(s); float m = texture2D(mk, v).r; vec3 y1 = vec3(.93, .53, .02), y2 = vec3(.93, .72, .32); float ry = sin(a * 12. + turn); vec3 k = mix(y1, y2, smoothstep(-.03, .03, ry * r) * step(.13, r)); float d = length(fract(mat2(.8, -.6, .6, .8) * w * 120.) - .5); k *= 1. - .10 * smoothstep(.3, .22, d); k *= .95 + .09 * sn(w * 60.); c.rgb = mix(c.rgb, k, m); c.rgb *= .975 + .05 * n1(vec2(f, 2.));" });
    label.position.set(0.54, 0.96, 0); S.scene.add(label);
    for (let i = 0; i < 6; i++) { const w = BOX[i][0] * K, h = BOX[i][1] * K, u = () => ({ f: { value: 0 }, px: { value: new T.Vector2(1 / img["p" + i].width, 1 / img["p" + i].height) }, day: { value: 0 } }), m = F.sheet(tex["p" + i], w, h, 4, { px: AX[i], py: 1, u: u(), head: INK, frag: PRINT + "c = vec4(k, a);" }); S.scene.add(m); pose.push(m); }
    // surface: the same figure lies down as a printed shadow on the mound, and the front grass is printed over the feet
    for (let i = 0; i < 6; i++) { const w = BOX[i][0] * K, h = BOX[i][1] * K, m = F.sheet(tex["p" + i], w, h, 3, { px: AX[i], py: 0.965, frag: "float cr = .43 - .42 * (w.x - .54) * (w.x - .54); float dt = length(fract(mat2(.8, -.6, .6, .8) * w * 110.) - .5); float a = texture2D(map, q, 2.).a; c = vec4(.012, .055, .025, a * step(dt, .60) * .9 * step(w.y, cr - .008) * step(.255, w.y) * step(.118, w.x) * step(w.x, .962));" }); S.scene.add(m); shade.push(m); }
    front = F.sheet(tex.label, 1.08, 1.92, 5, { frag: "float l = dot(c.rgb, vec3(.3, .6, .1)); c.a = smoothstep(.055, .025, l) * smoothstep(.338, .325, w.y) * step(.262, w.y) * step(.122, w.x) * step(w.x, .958);" }); front.position.set(0.54, 0.96, 0); S.scene.add(front);
    mango = F.sheet(tex.mango, 0.165, 0.165 * 656 / 489, 6, { u: { f: { value: 0 }, px: { value: new T.Vector2(1 / 489, 1 / 656) }, day: { value: 0 } }, head: INK, frag: PRINT + "c = vec4(k, a);" }); S.scene.add(mango);
    if (window.GUARD) pose.forEach((m, i) => { GUARD.part("pose" + i, m); GUARD.stand("pose" + i, m, F.soles(img["p" + i], BOX[i][0] * K, BOX[i][1] * K, AX[i], 1), (x) => [0.26, CREST(x) - 0.02]); });
  }
  function draw(t) {
    const f3 = Math.floor(t * 8 + 1e-3), q = f3 / 8; let n = 0; CUT.forEach((c, i) => { if (t >= c[1] - 1e-3) n = i; }); const [i, at] = CUT[n], u = t - at, e = Math.floor(u * 24 + 1e-3) / 24;
    const lv = Math.max(V1.level(t), t > B0 + 1.8 ? V2.level(t) : 0);
    pose.forEach((m, k) => { m.visible = k === i; m.u.f.value = f3; }); label.u.f.value = f3; mango.u.f.value = f3; label.u.turn.value = q * 0.9;
    // every pose lands with a squash, then lives: pull, shiver, sway
    const sq = Math.exp(-e * 11) * Math.cos(e * 30) * (n ? 0.1 : 0), pull = i === 2 || i === 3 ? 1 : 0, dir = i === 2 ? -1 : 1, m = pose[i];
    let x = 0.54, y = GY[i], rot = 0, hopq = 0; if (pull) { x += dir * (0.012 * smooth(clamp(e / 0.3)) + 0.006 * Math.sin(f3 * 2.1)); rot = -dir * 0.03 * smooth(clamp(e / 0.4)); } if (i === 0) hopq = 0.018 * Math.abs(Math.sin(q * 5.2)); if (i === 1) x += 0.0035 * (f3 % 2 ? 1 : -1); if (i === 4) { rot = 0.075 * Math.sin(q * 7.5); x += 0.03 * Math.sin(q * 3.7); } if (i === 5) rot = 0.022 * Math.sin(q * 5) * Math.exp(-u * 0.6);
    m.position.set(x, y, 0); m.rotation.z = rot; m.scale.set(1 + sq * 0.6, 1 - sq + 0.028 * lv - hopq, 1); shade.forEach((h, k) => { h.visible = k === i; h.position.set(x, y + 0.012, 0); h.scale.set(1.02, 0.13, 1); });
    // the mango squirts out of his paw, up past the ribbon and out of the label
    const fly = t - CUE.pop; mango.visible = t >= 5.0; if (mango.visible) { mango.position.set(0.54 + 0.10 * Math.sin(fly * 2.4), 0.9 + 2.6 * (fly - 0.18), 0); mango.rotation.z = -Math.floor(fly * 12) / 12 * 7; }
    const shk = [1.55, 2.25, 2.65, 2.95, 5.0].reduce((v, c) => v + (t >= c ? Math.exp(-(t - c) * 13) * Math.cos((t - c) * 55) : 0), 0);
    const z = keys(t, [[0, 1.02], [1.0, 1.03], [2.6, 1.08], [3.5, 1.1], [4.6, 1.09], [5.4, 1.04], [DUR, 1.02]], smooth), cy = keys(t, [[0, 0.95], [1.0, 0.94], [2.6, 0.86], [4.0, 0.88], [5.3, 0.95]], smooth); S.draw(0.54 + shk * 0.006, clamp(cy, 0.96 / z, 1.92 - 0.96 / z) + shk * 0.008, z);
  }
  return { init, draw, DUR, CUE };
})();
