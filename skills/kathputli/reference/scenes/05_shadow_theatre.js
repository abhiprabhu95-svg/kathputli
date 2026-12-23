/* Scene 4, shadow theatre. Leather puppets on a lamp-lit cloth. Units: 1 = 1000 px of the 1080 x 1920 frame, origin bottom left. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, { seg, smooth, outCubic, keys, clamp, lerp } = P, pose = A.pose;
  const DUR = 9.6, F = 1 / 24, V1 = A.make(LINES.a, { at: 2.95 }), V2 = A.make(LINES.b, { at: 6.45 });
  const CUE = { steps: [0.55, 1.1, 1.65, 2.2], koi: V1.word(0), hai: V1.word(1), look: 4.95, shrink: 5.45, land: 6.1, bhaiya: V2.word(0), bite: V2.word(2), V1: 2.95, V2: 6.45 };
  const S = 0.00052, GY = 0.36, Q = {};
  let stage, scene, cam, key, img = {}, tex = {}, cloth, ghost = [], rig = {};
  let twin = [];
  const flat = (t, w, h, px, py, order, o = {}) => { const g = new T.PlaneGeometry(w, h); g.translate(w * (0.5 - px), h * (py - 0.5), 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, ...o })); m.renderOrder = order; return m; };
  async function init(canvas) {
    await Promise.all(["head", "headOpen", "torso", "armU", "armL", "thigh", "shin", "shinW", "armLW", "mango", "squirrel", "banyan", "palm", "moon", "hut", "ground"].map(async (k) => { img[k] = await P.loadImage(`assets/${k}.png`); tex[k] = P.texture(img[k]); }));
    stage = P.stage(canvas, 1080, 1920, { samples: 16, clear: 0xffffff }); scene = new T.Scene(); cam = new T.PerspectiveCamera(2 * Math.atan(0.96 / 8) * 180 / Math.PI, 1080 / 1920, 0.5, 40); key = new T.DirectionalLight(0xffffff, 0);
    const put = (k, w, x, y, order, o = {}) => { const m = flat(tex[k], w, w * img[k].height / img[k].width, o.px ?? 0.5, o.py ?? 1, order); m.position.set(x, y, o.z || 0); scene.add(m); return (Q[k] = m); };
    put("moon", 0.2, 0.83, 1.62, 1, { py: 0.5, z: -0.5 }); put("banyan", 0.72, 0.16, GY - 0.02, 2, { z: -0.35 }); put("palm", 0.52, 0.83, GY - 0.02, 2, { z: -0.35 }); put("hut", 0.5, 1.2, GY - 0.02, 3, { z: -0.2 });
    // the giant: the squirrel close to the lamp, so its shadow is huge and soft
    const w = 512, h = Math.round(w * img.squirrel.height / img.squirrel.width), pad = 130;
    for (const b of [34, 18, 8, 3]) { const c = document.createElement("canvas"); c.width = w + pad * 2; c.height = h + pad * 2; const x = c.getContext("2d"); x.filter = `blur(${b}px)`; x.drawImage(img.squirrel, pad, pad, w, h); x.globalCompositeOperation = "source-in"; x.filter = "none"; x.fillStyle = "#2a1008"; x.fillRect(0, 0, c.width, c.height);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = flat(t, -c.width / w, c.height / w, 0.5, 1 - pad / c.height, 6); scene.add(m); ghost.push(m); }
    put("ground", 1.36, 0.5, GY - 0.062, 8, {});
    const skirt = new T.Mesh(new T.PlaneGeometry(3, 1), new T.MeshBasicMaterial({ color: 0x4a2a22, transparent: true, depthTest: false })); skirt.position.set(0.5, GY - 0.05 - 0.5, 0); skirt.renderOrder = 7; scene.add(skirt);
    // Jamun: every piece hangs from its own knot
    const piece = (k, pin, tip, order, tint) => { const W = img[k].width, H = img[k].height, m = flat(tex[k], W * S, H * S, pin[0] / W, pin[1] / H, order, tint ? { color: tint } : {}); m.userData = tip ? { L: Math.hypot(tip[0] - pin[0], tip[1] - pin[1]) * S, a: Math.atan2(-(tip[1] - pin[1]), tip[0] - pin[0]) } : {}; scene.add(m); return m; };
    const D = 0x9a8f88; rig = { torso: piece("torso", [171, 737], null, 12), head: piece("head", [249, 508], null, 15), headOpen: piece("headOpen", [247, 512], null, 15),
      upF: piece("armU", [201, 82], [223, 541], 9, D), loF: piece("armL", [123, 80], [378, 470], 9.5, D), upN: piece("armU", [201, 82], [223, 541], 17), loN: piece("armL", [123, 80], [378, 470], 18),
      thF: piece("thigh", [152, 85], [157, 379], 10, D), shF: piece("shin", [127, 72], [127, 467], 10.5, D), thN: piece("thigh", [152, 85], [157, 379], 13), shN: piece("shin", [127, 72], [127, 467], 13.5) };
    // smooth joints: every lower limb also hangs whole behind its upper one, so the outline runs on, while the front copy fades out over the joint
    twin = [["shF", "shinW", [127, 72], 9.9, D], ["shN", "shinW", [127, 72], 12.9], ["loF", "armLW", [123, 80], 8.9, D], ["loN", "armLW", [123, 80], 16.9]].map(([a, k, pin, o, c]) => [rig[a], piece(k, pin, null, o, c)]);
    rig.mango = flat(tex.mango, img.mango.width * S * 0.95, img.mango.height * S * 0.95, 0.45, 0.5, 17.5); scene.add(rig.mango);
    rig.sq = flat(tex.squirrel, -0.21, 0.21 * h / w, 0.5, 1, 16); scene.add(rig.sq);
    // cloth and lamp: one light multiplied over everything, holes glow because nothing covers them
    cloth = new T.Mesh(new T.PlaneGeometry(4, 4), new T.ShaderMaterial({ transparent: true, depthTest: false, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.ZeroFactor, uniforms: { t: { value: 0 }, f: { value: 1 }, c: { value: new T.Vector2(0.5, 0.75) } },
      vertexShader: "varying vec2 p; void main(){ p = position.xy + vec2(.54, .96); gl_Position = projectionMatrix * viewMatrix * vec4(position.xy + vec2(.54, .96), 0., 1.); }",
      fragmentShader: `varying vec2 p; uniform float t, f; uniform vec2 c; float n(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
        float sn(vec2 q){ vec2 i = floor(q), u = fract(q); u = u*u*(3.-2.*u); return mix(mix(n(i), n(i+vec2(1,0)), u.x), mix(n(i+vec2(0,1)), n(i+vec2(1,1)), u.x), u.y); }
        void main(){ float d = length((p - c) * vec2(1., .72)); float g = exp(-d * d * 2.6) * f; vec3 k = mix(vec3(.20, .045, .012), vec3(1.25, .84, .40), smoothstep(0., 1., g)); k += vec3(.25, .2, .12) * exp(-d * d * 14.) * f;
          float weave = .5 + .25 * sin(p.x * 1500.) + .25 * sin(p.y * 1500.); k *= .955 + .06 * weave; k *= .93 + .12 * sn(p * vec2(5., 2.4) + 3.); k *= .97 + .05 * sn(p * vec2(60., 6.)); gl_FragColor = vec4(k, 1.); }` }));
    cloth.renderOrder = 50; cloth.frustumCulled = false; scene.add(cloth);
    if (window.GUARD) { const J = (n, o) => { GUARD.part("j." + n, rig[n], { body: true }); }; ["torso", "head", "upN", "loN", "thN", "shN"].forEach(J); GUARD.part("mango", rig.mango); }
  }
  const bone = (m, x, y, ang) => { m.position.x = x; m.position.y = y; m.rotation.z = ang - m.userData.a; return [x + Math.cos(ang) * m.userData.L, y + Math.sin(ang) * m.userData.L]; };
  const ik = (a, b, x, y, tx, ty, side) => { const L1 = a.userData.L, L2 = b.userData.L, dx = tx - x, dy = ty - y, d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3), k = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), an = Math.atan2(dy, dx) + side * k, e = bone(a, x, y, an); return bone(b, e[0], e[1], Math.atan2(ty - e[1], tx - e[0])); };
  function draw(t) {
    const f = Math.floor(t * 24 + 1e-3), q = Math.floor(f / 2) * 2 * F, m1 = f * F, br = A.breath(q, 2.8);
    // four tiptoe steps: quick step, long hold
    const X0 = 0.2, ST = 0.07, n = CUE.steps.filter((s) => q >= s).length, k = n ? smooth(seg(q, CUE.steps[n - 1], CUE.steps[n - 1] + 0.34)) : 1, at = (i) => X0 + ST * i;
    const bx = n ? lerp(at(n - 1), at(n), k) : at(0), up = n ? Math.sin(Math.PI * k) : 0;
    const foot = (w) => { if (!n) return [at(0) + (w ? 0.035 : -0.035), 0]; const mv = n % 2 === w, last = mv ? n : n - 1, prev = Math.max(last - 2, 0), g = (i) => at(i) + (i === 0 && !w ? -0.035 : 0.035); return mv ? [lerp(g(prev), g(last), k), up * 0.11] : [g(last), 0]; };
    const scare = q >= CUE.look ? Math.exp(-(q - CUE.look) * 3.2) : 0, shiver = (q > CUE.look && q < CUE.shrink + 0.4 ? 1 : 0) * Math.sin(q * 80) * 0.004;
    const crouch = pose(q, [[0, 0.012], [CUE.koi, 0.03, 0.3], [CUE.look + 0.06, -0.03, 0.16], [CUE.look + 0.4, 0.075, 0.3], [CUE.land + 0.2, 0.01, 0.4]], { ant: 0.1 });
    const lean = pose(q, [[0, -0.1], [2.7, -0.02, 0.3], [CUE.koi, 0.05, 0.3], [CUE.look + 0.1, -0.12, 0.2], [CUE.land + 0.3, 0.02, 0.4], [CUE.bite, 0.07, 0.4]], { over: 0.1 }) - up * 0.04;
    const hx = bx + shiver, hy = GY + 0.352 - crouch + up * 0.02; rig.torso.position.set(hx, hy, 0); rig.torso.rotation.z = lean; rig.torso.scale.set(1, 1 + br * 0.008, 1);
    const on = (px, py) => { const x = (px - 171) * S, y = -(py - 737) * S; return [hx + x * Math.cos(lean) - y * Math.sin(lean), hy + x * Math.sin(lean) + y * Math.cos(lean)]; };
    const fn = foot(1), ff = foot(0), hpF = on(215, 737), hpN = on(171, 737);
    ik(rig.thF, rig.shF, hpF[0], hpF[1], ff[0], GY + ff[1], 1); ik(rig.thN, rig.shN, hpN[0], hpN[1], fn[0], GY + fn[1], 1);
    // the foot is one piece with the shin, so the shin stays close to upright and the thigh reaches for the knee under its round edge
    for (const [th, sh, ft, h] of [[rig.thF, rig.shF, ff, hpF], [rig.thN, rig.shN, fn, hpN]]) { const a = sh.rotation.z * 0.35 - ft[1] * 1.6, u = -Math.PI / 2 + a, kx = ft[0] - Math.cos(u) * sh.userData.L, ky = GY + ft[1] - Math.sin(u) * sh.userData.L; bone(sh, kx, ky, sh.userData.a + a); const d = Math.hypot(kx - h[0], ky - h[1]); bone(th, h[0], h[1], Math.atan2(ky - h[1], kx - h[0])); th.scale.set(1, d / th.userData.L, 1); }
    // head: a leather head can only face left or right, so he looks back by flipping, like the real ones
    const back = (q >= CUE.koi - 0.25 && q < CUE.koi + 1.05) ? 0 : q >= CUE.look - 0.12 ? 1 : 0, nk = on(375, 87), mouth = Math.max(m1 >= V1.at && m1 < V1.end ? V1.level(m1) : 0), open = mouth > 0.3 || (q >= CUE.look + 0.04 && q < CUE.land + 0.1);
    const flip = keys(q, [[0, 1], [CUE.look - 0.12, 1], [CUE.look + 0.05, -1]], smooth), tilt = pose(q, [[0, 0.02], [CUE.koi, -0.1, 0.3], [CUE.hai, 0.08, 0.26], [CUE.look + 0.05, 0.2, 0.16], [CUE.land, 0.02, 0.3], [CUE.bhaiya + 0.1, -0.12, 0.3], [CUE.bite, -0.2, 0.3]], { over: 0.14 }) + br * 0.012;
    for (const h of [rig.head, rig.headOpen]) { h.position.set(nk[0], nk[1] + scare * 0.02, 0); h.rotation.z = lean * 0.4 + tilt * flip; h.scale.set(Math.abs(flip) < 0.15 ? 0.15 * Math.sign(flip || 1) : flip, 1, 1); } rig.head.visible = !open; rig.headOpen.visible = open;
    // arms: both hold the mango out in front; he hugs it when frightened
    const hug = pose(q, [[0, 0], [CUE.look + 0.06, 1, 0.18], [CUE.land + 0.3, 0.55, 0.4], [CUE.bite, 0.75, 0.3]], { ant: 0.1 }), hp = [lerp(0.4, 0.27, hug), lerp(0.16, 0.2, hug) + br * 0.004 + up * 0.012], sN = on(150, 285), sF = on(205, 275), wp = [hx + hp[0], hy + hp[1]];
    ik(rig.upF, rig.loF, sF[0], sF[1], wp[0] + 0.01, wp[1] + 0.02, -1); const pw = ik(rig.upN, rig.loN, sN[0], sN[1], wp[0], wp[1], -1); rig.mango.position.set(pw[0] + 0.045, pw[1] - 0.03, 0); rig.mango.rotation.z = -0.25 + up * 0.08 + shiver * 12;
    // the giant grows, looms, then shrinks into a squirrel
    const grow = keys(q, [[2.3, 0], [3.3, 0.45], [4.5, 0.8], [CUE.look + 0.3, 1], [CUE.shrink, 1.02], [CUE.land, 0.0]], smooth), vis = smooth(seg(q, 2.3, 2.9)) * (1 - smooth(seg(q, CUE.land - 0.14, CUE.land))), size = q < CUE.shrink ? lerp(0.55, 1.42, grow) : lerp(0.21, 1.42, grow), gx = q < CUE.shrink ? lerp(0.02, 0.45, grow) : lerp(0.14, 0.45, grow), lv = q < CUE.shrink ? lerp(0, 2, grow) : lerp(3, 2, smooth(grow));
    ghost.forEach((m, i) => { m.material.opacity = 0.9 * vis * clamp(1 - Math.abs(lv - i)); m.visible = m.material.opacity > 0.004; m.position.set(gx + Math.sin(q * 2.2) * 0.012 * grow, GY - 0.03, 0); m.scale.set(size, size * (1 + 0.12 * grow), 1); });
    const land = q - CUE.land, talk = m1 >= V2.at && m1 < V2.end ? V2.level(m1) : 0, sqz = land > 0 ? Math.exp(-land * 9) * Math.cos(land * 26) * 0.22 : 0; rig.sq.visible = land >= -0.1; rig.sq.material.opacity = smooth(seg(q, CUE.land - 0.12, CUE.land)); rig.sq.position.set(0.14, GY - 0.012, 0); rig.sq.scale.set(1 + sqz * 0.7, 1 - sqz + talk * 0.05 + br * 0.01, 1); rig.sq.rotation.z = -talk * 0.05 + pose(q, [[CUE.land, 0], [CUE.bite, -0.08, 0.3]]);
    // lamp: uneasy flicker, dips as the giant grows
    const fl = 1 + 0.035 * Math.sin(t * 11.3) + 0.025 * Math.sin(t * 23.7 + 1) + 0.02 * Math.sin(t * 6.1), dip = keys(t, [[0, 1], [2.4, 1], [4.6, 0.86], [CUE.look + 0.3, 0.8], [CUE.shrink, 0.82], [CUE.land, 1.04], [6.6, 1]], smooth); cloth.material.uniforms.f.value = fl * dip * smooth(seg(t, -0.15, 0.4)); cloth.material.uniforms.c.value.set(0.52 + 0.006 * Math.sin(t * 7), 0.86);
    const c = keys(t, [[0, [0.46, 0.88, 7.0]], [2.4, [0.5, 0.9, 7.0]], [CUE.look, [0.54, 0.96, 7.9]], [CUE.shrink, [0.54, 0.96, 8.0]], [CUE.land + 0.5, [0.48, 0.84, 6.9]], [DUR, [0.48, 0.83, 6.75]]], smooth); cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[0], c[1], 0);
    for (const [a, b] of twin) { b.position.copy(a.position); b.rotation.copy(a.rotation); b.scale.copy(a.scale); }
    stage.draw(scene, cam, { focus: c[2], aperture: 0.05, light: key, lightR: 0 });
  }
  return { init, draw, DUR, CUE };
})();
