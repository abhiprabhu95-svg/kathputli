/* Scene 2, living pop-up book. One page angle opens the cover and stands every layer up. Mirchi swings after Jamun and meets a tree. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, { seg, smooth, outCubic, inCubic, spring, keys, clamp, lerp } = P, pose = A.pose;
  const DUR = 7.8, F = 1 / 24, V = A.make(LINES.a, { at: 2.35 });
  const CUE = { open: 0.35, up: 1.35, swing: 1.75, splat: 4.92, slide: 5.55, V: 2.35 };
  const W = 2.7, D = 3.4, ZS = -1.5, PV = [0.2, 3.6], VL = 2.42, SM = 0.66, SJ = 0.6, GRIP = [0.62, 1.2], TX = 0.6; // spine at z = ZS
  let stage, scene, cam, key, mi, ja, mango, vine, layers = [], cover;
  async function init(canvas) {
    const NAMES = { ...CAST.files(), mango: "mango.png", jungle: "jungle.jpg", back: "p_back.png", mid: "p_mid.png", treeL: "p_treeL.png", treeR: "p_treeR.png", front: "p_front.png", vine: "p_vine.png" }, img = {}, tex = {};
    await Promise.all(Object.entries(NAMES).map(async ([k, f]) => { img[k] = await P.loadImage("assets/" + f); tex[k] = P.texture(img[k]); }));
    stage = P.stage(canvas, 1080, 1920, { samples: 16, clear: 0x5a3826 }); scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1080 / 1920, 0.5, 60);
    scene.add(new T.HemisphereLight(0xfff6e6, 0xc9b290, 1.75)); key = new T.DirectionalLight(0xffecc8, 1.75); key.castShadow = true; key.position.set(-3.2, 6.5, 6); key.target.position.set(0, 0.8, 0); scene.add(key, key.target);
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 1, far: 18 }); key.shadow.bias = -0.0006;
    const cvs = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const flat = (t, w, h) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t }));
    // table
    const wood = cvs(1024, 1024, (x) => { x.fillStyle = "#8a5a3a"; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 520; i++) { x.strokeStyle = `rgba(${P.hash(i) > 0.5 ? "60,32,16" : "176,120,80"},${0.05 + P.hash(i + 9) * 0.1})`; x.lineWidth = 1 + P.hash(i + 3) * 4; const y = P.hash(i + 5) * 1024; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(340, y + 14 * (P.hash(i + 7) - 0.5), 680, y + 20 * (P.hash(i + 8) - 0.5), 1024, y); x.stroke(); } });
    const tb = flat(wood, 12, 12); tb.rotation.x = -Math.PI / 2; tb.position.y = -0.13; tb.receiveShadow = true; scene.add(tb);
    // page block and the painted ground page
    const block = new T.Mesh(new T.BoxGeometry(W + 0.02, 0.11, D + 0.02), new T.MeshLambertMaterial({ color: 0xe9dcc0 })); block.position.set(0, -0.06, ZS + D / 2); block.castShadow = block.receiveShadow = true; scene.add(block);
    const board = new T.Mesh(new T.BoxGeometry(W + 0.12, 0.03, D + 0.12), new T.MeshLambertMaterial({ color: 0x1d5a57 })); board.position.set(0, -0.115, ZS + D / 2); board.castShadow = board.receiveShadow = true; scene.add(board);
    const part = (y0, y1) => { const t = tex.jungle.clone(); t.repeat.set(1, y1 - y0); t.offset.set(0, y0); t.needsUpdate = true; return t; };
    const page = flat(part(0.02, 0.3), W, D); page.rotation.x = -Math.PI / 2; page.position.set(0, 0.001, ZS + D / 2); page.receiveShadow = true; scene.add(page);
    // back page with the cover on its other side
    cover = new T.Group(); cover.position.set(0, 0.03, ZS); scene.add(cover);
    const sky = flat(part(0.24, 1), W, D); sky.position.set(0, D / 2, 0.012); sky.receiveShadow = false; cover.add(sky);
    const ct = cvs(1080, 1360, (x) => { x.translate(1080, 1360); x.rotate(Math.PI); x.fillStyle = "#1f6b66"; x.fillRect(0, 0, 1080, 1360); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${P.hash(i) > 0.5 ? "255,255,255" : "0,0,0"},.035)`; x.fillRect(P.hash(i + 1) * 1080, P.hash(i + 2) * 1360, 5, 2); } x.strokeStyle = "#e2b34c"; x.lineWidth = 12; x.strokeRect(56, 56, 968, 1248); x.lineWidth = 4; x.strokeRect(84, 84, 912, 1192);
      x.fillStyle = "#e2b34c"; for (const [a, b] of [[84, 84], [996, 84], [84, 1276], [996, 1276]]) { x.beginPath(); x.arc(a, b, 30, 0, 7); x.fill(); } x.beginPath(); x.ellipse(540, 690, 330, 400, 0, 0, 7); x.lineWidth = 10; x.fillStyle = "#f3dfa6"; x.fill(); x.stroke();
      const h = 620, w = h * img.mango.width / img.mango.height; x.drawImage(img.mango, 540 - w * 0.46, 690 - h / 2, w, h); });
    const cv = new T.Mesh(new T.BoxGeometry(W + 0.12, D + 0.08, 0.02), [0, 0, 0, 0, 0, 1].map((c) => new T.MeshLambertMaterial(c ? { map: ct } : { color: 0x1d5a57 }))); cv.position.set(0, D / 2, -0.004); cv.castShadow = true; cover.add(cv); // the outside faces away from us once open
    const lay = (k, w, x, d, o = {}) => { const g = new T.Group(), h = w * img[k].height / img[k].width, c = P.card(tex[k], w, h, { px: o.px ?? 0.5, py: 1 }); c.position.x = x; g.add(c); g.position.set(0, 0.004 + layers.length * 0.003, ZS + d); scene.add(g); layers.push(g); if (window.GUARD) GUARD.part(k, c); return g; };
    lay("back", 2.66, 0, 0.32); lay("treeL", 2.3, -0.22, 0.95); lay("mid", 2.3, -0.1, 1.3); lay("treeR", 1.85, TX - 0.24 * 1.85, 1.62); lay("front", 2.6, 0, 2.55);
    ja = P.animal(CAST.textures(img, tex, "jamun"), RIGS.jamun, CAST.jamun); ja.scale.setScalar(SJ); ja.position.z = ZS + 2.12; scene.add(ja);
    mi = P.animal(CAST.textures(img, tex, "mirchi"), RIGS.mirchi, CAST.mirchi); mi.scale.setScalar(SM); mi.position.z = ZS + 1.78; scene.add(mi);
    mango = P.card(tex.mango, 0.4 * img.mango.width / img.mango.height, 0.4, { back: false, px: 0.42, py: 0.02 }); ja.add(mango); if (window.GUARD) GUARD.part("mango", mango);
    vine = P.card(tex.vine, VL * 1.12, VL * 1.12 * img.vine.height / img.vine.width, { px: 0.02, py: 0.5 }); vine.position.set(PV[0], PV[1], ZS + 1.765); scene.add(vine); if (window.GUARD) GUARD.part("vine", vine);
  }
  const w0 = Math.PI / 1.36, swing = (t) => t >= 4.5 ? -0.27 + 0.5 * Math.pow(seg(t, 4.5, CUE.splat), 1.7) : keys(t, [[CUE.swing - 0.1, [-0.7]], [2.35, [-0.1]], [2.9, [-0.19]], [3.5, [-0.12]], [4.05, [-0.15]], [4.5, [-0.27]]], P.inOut)[0];
  function draw(t) {
    const f = Math.floor(t * 24 + 1e-3), q = Math.floor(f / 2) * 2 * F, m1 = f * F, H = Math.PI / 2;
    // one angle
    const ang = (u) => { const k = seg(u, CUE.open, CUE.up), a = k < 1 ? smooth(k) : 1 + Math.exp(-(u - CUE.up) * 6) * Math.sin((u - CUE.up) * 17) * 0.045; return H * (1 - a); };
    cover.rotation.x = Math.max(ang(t), -0.03); layers.forEach((g, i) => { g.rotation.x = ang(t - i * 0.022) + Math.sin(t * 1.4 + i * 1.7) * 0.006 * seg(t, 1.6, 2); });
    // Jamun trots off with the mango behind the ferns
    const J0 = 1.2, jx = lerp(-1.5, 1.6, clamp((q - J0) / 1.9)), ph = (q - J0) * Math.PI * 3.4, fo = (p) => [Math.cos(p) * 0.2, Math.max(0, Math.sin(p)) * 0.13]; ja.visible = q > J0 && q < J0 + 1.9; ja.position.x = jx; ja.position.y = 0;
    const g = ja.pose({ lean: -0.06 + Math.sin(ph * 2) * 0.02, bob: Math.abs(Math.sin(ph)) * 0.05, sq: 1, head: { mouth: "D", eyes: Math.sin(ph * 0.35) > 0.94 ? "Blink" : "Happy", tilt: Math.sin(ph) * 0.05 }, A: { to: [-0.42, 0.96 + Math.sin(ph) * 0.03], hand: "Hold", side: -1, aim: 0.1, z: 6 }, B: { to: [0.52, 0.8 - Math.sin(ph) * 0.08], hand: "Rest" }, feet: { A: [-0.26 + fo(ph)[0], fo(ph)[1], 0], B: [0.26 + fo(ph + Math.PI)[0], fo(ph + Math.PI)[1], 0] } });
    mango.position.set(...P.inPaw(g)); mango.rotation.z = 0.12;
    // Mirchi on the vine
    const on = q < CUE.splat, a = swing(q), va = (swing(q + 0.02) - swing(q - 0.02)) / 0.04; let mpos;
    const hand = (l, an) => [PV[0] + Math.sin(an) * l, PV[1] - Math.cos(an) * l];
    const hang = (an) => { const h = hand(VL, an), gx = GRIP[0] * SM, gy = GRIP[1] * SM; return [h[0] - Math.cos(an) * gx + Math.sin(an) * gy, h[1] - Math.sin(an) * gx - Math.cos(an) * gy, an]; }; // he hangs from one arm, held out beside the ear so the whole arm shows
    if (on) mpos = hang(a); else { const e = hang(swing(CUE.splat)), k = outCubic(seg(q, CUE.splat, CUE.splat + 0.09)), sl = seg(q, CUE.slide, CUE.slide + 1.0); mpos = [lerp(e[0], TX, k), lerp(e[1], 0.42, k) - 0.408 * inCubic(sl), lerp(e[2], 0, k)]; }
    mi.visible = q > CUE.swing - 0.3; mi.position.x = mpos[0]; mi.position.y = mpos[1]; mi.rotation.z = mpos[2];
    const sp = q - CUE.splat, hit = sp > 0 ? Math.exp(-sp * 7) * Math.cos(sp * 20) : 0, landed = q - (CUE.slide + 1.0), ld = landed > 0 ? Math.exp(-landed * 7) * Math.cos(landed * 18) : 0;
    const mouth = on ? (m1 < V.at ? "D" : m1 < V.end ? V.mouth(m1) : a > 0 && m1 > 4.3 ? "E" : "H") : sp < 0.6 ? "G" : sp < 1.6 ? "F" : "G";
    const eyes = on ? (q > 4.3 ? "Wow" : A.blink(q, [3.1]) ? "Blink" : "None") : sp < 0.5 ? "Blink" : A.blink(q, [6.9]) ? "Blink" : q < 6.7 ? "Wow" : "None";
    const tr = clamp(-va * 0.13, -0.3, 0.3), B = { to: GRIP, hand: "Fist", side: 1, max: 2.6 }, AA = { to: [-0.62 + tr * 0.2, 0.78 - tr * 0.6], hand: "Open", side: -1 };
    const hug = { a: pose(q, [[CUE.splat, [-0.68, 0.86]], [CUE.slide, [-0.66, 0.84]], [CUE.slide + 1, [-0.64, 1.0], 0.5], [6.95, [-0.32, 0.5], 0.4]]), b: pose(q, [[CUE.splat, [0.68, 0.86]], [CUE.slide, [0.66, 0.84]], [CUE.slide + 1, [0.64, 1.0], 0.5], [6.95, [0.32, 0.5], 0.4]]) }; // arms wide: a hand that comes out from behind the head reads as cut off
    mi.pose({ lean: on ? tr * 0.25 : 0, sq: on ? 1.05 : 1 - hit * 0.13 - ld * 0.1, head: { mouth, eyes, gaze: q > 6.7 ? [1, 0.2] : [0.7, 0.1], tilt: on ? -tr * 0.3 - a * 0.3 : pose(q, [[CUE.splat, 0.1], [CUE.slide, 0.02], [6.9, -0.14, 0.3]], { over: 0.15 }) },
      A: on ? AA : { to: hug.a, hand: q > 7.05 ? "Rest" : "Open", show: q > 6.9 }, B: on ? B : { to: hug.b, hand: q > 7.05 ? "Rest" : "Open", show: q > 6.9 }, feet: on ? { A: [-0.13 + tr, 0.05 + Math.abs(tr) * 0.25, tr * 0.8], B: [0.15 + tr * 1.25, 0.03 + Math.abs(tr) * 0.4, tr] } : { A: [lerp(-0.24, -0.15, seg(q, CUE.slide, CUE.slide + 1)), 0, 0], B: [lerp(0.24, 0.15, seg(q, CUE.slide, CUE.slide + 1)), 0, 0] },
      tail: { base: on ? -0.6 - tr : -0.2, curl: 2.2, wave: q * 4, amp: 0.3 } });
    const vq = on ? a : swing(CUE.splat) * Math.cos((q - CUE.splat) * w0) * Math.exp(-(q - CUE.splat) * 0.35); vine.visible = q > CUE.swing - 0.3; vine.rotation.z = -Math.PI / 2 + vq;
    // camera: down on the cover, then low into the jungle, then in on the crash
    const c = keys(t, [[0, [0, 7.6, 7.2, 0, 0, 0.15]], [CUE.open + 0.1, [0, 7.5, 7.1, 0, 0, 0.15]], [CUE.up + 0.35, [0, 1.75, 6.9, 0, 1.32, -0.4]], [3.1, [0.03, 1.62, 6.7, 0.0, 1.3, -0.4]], [CUE.splat, [0.14, 1.5, 6.2, 0.12, 1.24, -0.3]], [CUE.slide + 0.6, [0.34, 1.2, 5.0, 0.36, 1.02, 0]], [DUR, [0.36, 1.14, 4.7, 0.38, 0.95, 0]]], P.inOut), sh = sp > 0 ? Math.exp(-sp * 9) * Math.sin(sp * 60) * 0.02 : 0;
    cam.position.set(c[0], c[1] + sh, c[2]); cam.lookAt(c[3], c[4] + sh, c[5]); const fz = t < 1.2 ? cam.position.length() : cam.position.z - mi.position.z;
    stage.draw(scene, cam, { focus: fz, aperture: 0.035, light: key, lightR: 0.35 });
  }
  return { init, draw, DUR, CUE };
})();
