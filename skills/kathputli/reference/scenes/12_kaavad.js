/* Scene 12, story cabinet. Painted doors on real hinges: each pair shows the next pictures, the last one opens the niche. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, F = FLAT, { seg, smooth, inOut, outCubic, keys, clamp, lerp } = P, DUR = 7.6, PI = Math.PI;
  const CUE = { a: [0.55, 1.35], b: [2.35, 3.15], drop: 3.9, take: 4.75, shutB: 6.35, shutA: 7.2 }, XL = 0.3055, XR = 0.7695, DW = 0.2355, DH = 1.0, Y0 = 0.466; let S, D = [], sh = [], mk, mango, b0, b1, arch, dark;
  async function init(canvas) {
    const o = { bg: "bg.jpg", arch: "arch.png", mk: "monkey.png", b0: "bear0.png", b1: "bear1.png", mango: "mango.png" }; for (let i = 0; i < 8; i++) o["d" + i] = `d${i}.png`; const { tex } = await F.load(o); S = F.start(canvas, 8);
    const bg = F.sheet(tex.bg, 1.08, 1.92, 0); bg.position.set(0.54, 0.96, 0); S.scene.add(bg);
    const sb = F.shadow(tex.b0, 0.31, 0.31 * 1652 / 1200, 1, { py: 1, k: 0.6, blur: 4 }); sb.position.set(0.555, 0.482, 0); S.scene.add(sb);
    b0 = F.sheet(tex.b0, 0.31, 0.31 * 1652 / 1200, 2, { py: 0.993 }); b1 = F.sheet(tex.b1, 0.31, 0.31 * 1652 / 1200, 2, { py: 0.993 }); for (const b of [b0, b1]) { b.position.set(0.537, 0.487, 0); S.scene.add(b); }
    const IN = "c.a *= step(w.y, 1.47);"; // nothing inside the cabinet shows above its roof
    mk = F.sheet(tex.mk, 0.270, 0.270 * 2160 / 1012, 3, { px: 0.62, py: 0.02, frag: IN }); mango = F.sheet(tex.mango, 0.125, 0.125 * 1404 / 1176, 4, { py: 0.93, frag: IN }); S.scene.add(mk, mango);
    dark = F.sheet(null, 0.39, 0.98, 5, { u: { k: { value: 1 } }, head: "uniform float k;", frag: "c = vec4(.010, .002, .001, k * .93);" }); dark.position.set(0.54, 0.96, 0); S.scene.add(dark);
    arch = F.sheet(tex.arch, 0.58, 0.4, 6); arch.position.set(0.25 + 0.29, 1.92 - 0.35 - 0.2, 0); S.scene.add(arch);
    // two pairs of doors, hinged on the outer edges, each with its own picture on the back
    [[0, 1, 2, 3], [4, 5, 6, 7]].forEach((r, n) => [0, 1].forEach((side) => {
      const g = new T.Group(), dir = side ? -1 : 1, L = "float e = smoothstep(0., .012, v.x) * smoothstep(1., .988, v.x); c.rgb *= lt * (.8 + .2 * e);", mkd = (tx) => F.sheet(tx, DW, DH, 0, { px: 0, py: 1, u: { lt: { value: 1 } }, head: "uniform float lt;", frag: L });
      const f = mkd(tex["d" + r[side]]), b = mkd(tex["d" + r[2 + side]]); f.position.x = side ? -DW : 0; b.rotation.y = PI; b.position.x = side ? 0 : DW; g.add(f, b); g.position.set(side ? XR : XL, Y0, 0); S.scene.add(g);
      const s = F.shadow(tex["d" + r[side]], DW, DH, 7, { px: side ? 1 : 0, py: 1, k: 0.6, blur: 5.5 }); s.position.set(side ? XR : XL, Y0 - 0.014, 0); S.scene.add(s); D.push({ g, f, b, s, n, side, dir });
    }));
    if (window.GUARD) { GUARD.part("bear", b0); GUARD.stand("bear", b0, [[0, 0]], () => [0.465, 0.515]); GUARD.part("monkey", mk); }
  }
  function draw(t) {
    const q = Math.floor(t * 12 + 1e-3) / 12, op = [[CUE.a, 6.9], [CUE.b, 6.05]];
    D.forEach((d) => {
      const [[a0, a1], c0] = op[d.n], lag = d.side * 0.1, k1 = seg(t, a0 + lag, a1 + lag), k2 = seg(t, c0 + lag * 0.5, c0 + 0.55 + lag * 0.5), u = t - a1 - lag, max = d.n ? 2.86 : 2.98;
      const a = (max * inOut(k1) + (u > 0 ? 0.07 * Math.exp(-u * 6) * Math.sin(u * 17) : 0)) * (1 - inOut(k2)); d.g.rotation.y = -d.dir * a; const c = Math.cos(a), openF = c > 0; d.f.visible = openF; d.b.visible = !openF;
      // stacking: shut, the second pair lies behind the first; open, it lies on top of it
      const ord = openF ? (d.n ? 8 : 12) : (d.n ? 16 : 14); d.f.renderOrder = d.b.renderOrder = ord; d.s.renderOrder = ord - 0.5; const face = d.side ? 1 : -1; d.f.u.lt.value = 1 - 0.45 * Math.sin(Math.min(a, PI / 2)) * (face > 0 ? 0.6 : 1); d.b.u.lt.value = 1 - 0.4 * Math.sin(a);
      d.s.scale.x = c >= 0 ? Math.max(c, 0.02) : Math.min(c, -0.02) * 1.03; d.s.position.x = (d.side ? XR : XL) + (c < 0 ? 0.012 : 0); d.s.visible = a > 0.02 && !(d.n === 0 && c > 0.999);
    });
    // the niche: he drops in on his tail, lifts the mango off the sleeper's head
    const nich = seg(t, CUE.b[0] + 0.15, CUE.b[1]) * (1 - seg(t, 6.15, 6.6)); dark.u.k.value = 1 - nich; const dr = P.spring(t - CUE.drop, 1.5, 4.2), up = inOut(seg(t, 5.0, 5.75)), sw = 0.05 * Math.sin((q - CUE.drop) * 4.4) * Math.exp(-Math.max(0, q - CUE.drop) * 0.5);
    const my = 2.04 - 0.555 * dr + 0.60 * up, laugh = q >= 5.15; mk.visible = t > CUE.drop - 0.05 && t < 5.9; mk.position.set(0.565, my, 0); mk.rotation.z = sw; const hx = 0.565 + 0.56 * sw - 0.032, hy = my - 0.535; 
    const sq = 0.012 * Math.sin(q * 3.4) + (laugh ? 0.022 * Math.sin(q * 19) : 0) - 0.05 * Math.exp(-Math.max(0, q - CUE.take) * 9) * (q >= CUE.take ? -1 : 0), tilt = laugh ? 0.03 * Math.sin(q * 6) : 0.016 * Math.sin(q * 2.2); for (const b of [b0, b1]) { b.scale.set(1 - sq * 0.5, 1 + sq, 1); b.rotation.z = tilt; } b0.visible = !laugh; b1.visible = laugh;
    const held = t >= CUE.take, top = 0.487 + 0.408 * (1 + sq), k = outCubic(seg(t, CUE.take, CUE.take + 0.2)), hm = [hx, hy - 0.075]; mango.visible = t < 5.9; mango.position.set(lerp(0.537 - tilt * 0.41, hm[0], held ? k : 0), lerp(top - 0.012, hm[1], held ? k : 0), 0); mango.rotation.z = held ? sw * k + tilt * (1 - k) : tilt * 1.6;
    const z = keys(t, [[0, 1.02], [0.5, 1.02], [1.5, 1.0], [2.3, 1.03], [3.3, 1.08], [4.0, 1.42], [5.6, 1.48], [6.5, 1.03], [DUR, 1.02]], smooth), cy = keys(t, [[0, 0.96], [2.3, 0.96], [3.3, 0.96], [4.0, 0.94], [5.6, 0.92], [6.5, 0.96]], smooth); S.draw(0.54, clamp(cy, 0.96 / z, 1.92 - 0.96 / z), z);
  }
  return { init, draw, DUR, CUE };
})();
