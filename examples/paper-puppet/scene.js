/* Scene 1, paper puppet. Mirchi wants the last mango. He stretches. Jamun is simply taller. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, { seg, smooth, outCubic, inCubic, spring, keys, clamp, lerp } = P;
  const DUR = 10.8, F = 1 / 24, V1 = A.make(LINES.m1, { at: 0.75 }), V2 = A.make(LINES.m2, { at: 4.15 }), V3 = A.make(LINES.m3, { at: 7.62 }), J1 = A.make(LINES.j1, { at: 8.6 });
  const CUE = { aam: V1.word(1), mera: V1.word(4), bas: V2.word(0), thoda: V2.word(1), aur: V2.word(2), grab: 7.0, pick: 7.16, are: 7.62, thanks: 8.6, V1: 0.75, V2: 4.15, V3: 7.62, J1: 8.6 };
  const M = [-0.03, 2.16], MH = 0.4, XM = -0.52, XJ = 0.76;
  let stage, scene, cam, key, mi, ja, mango, branch, bushA, bushB, floor;
  async function init(canvas) {
    const NAMES = { ...CAST.files(), branch: "branch.webp", mango: "mango.webp", bushA: "bushA.webp", bushB: "bushB.webp", jungle: "jungle.jpg" }, img = {}, tex = {};
    await Promise.all(Object.entries(NAMES).map(async ([k, f]) => { img[k] = await P.loadImage("assets/" + f); tex[k] = P.texture(img[k]); }));
    stage = P.stage(canvas, 1080, 1920, { samples: 16, clear: 0xf7e7b0 });
    scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1080 / 1920, 0.5, 40);
    scene.add(new T.HemisphereLight(0xfffaf0, 0xd8d0b8, 2.1));
    key = new T.DirectionalLight(0xfff0d0, 1.35); key.castShadow = true; key.position.set(2.4, 5.2, 6); key.target.position.set(0, 1.2, 0); scene.add(key, key.target);
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 14 }); key.shadow.bias = -0.0004;
    const H = (n, q) => q * img[n].height / img[n].width;
    const put = (n, q, x, y, z, o = {}) => { const c = P.card(tex[n], q, H(n, q), { back: false, ...o }); c.position.set(x, y, z); scene.add(c); return c; };
    put("jungle", 4.7, 0, -1.55, -1.6, { py: 1, cast: false }).traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
    const c2 = document.createElement("canvas"); c2.width = c2.height = 256; const x2 = c2.getContext("2d"), g2 = x2.createRadialGradient(128, 128, 0, 128, 128, 128); g2.addColorStop(0, "rgba(58,74,34,.55)"); g2.addColorStop(0.5, "rgba(58,74,34,.3)"); g2.addColorStop(1, "rgba(58,74,34,0)"); x2.fillStyle = g2; x2.fillRect(0, 0, 256, 256);
    const st = new T.CanvasTexture(c2); st.colorSpace = T.SRGBColorSpace; floor = [0.62, 1.05].map((w) => { const m = new T.Mesh(new T.PlaneGeometry(w, w * 0.16), new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false })); m.position.z = -0.12; m.renderOrder = -5; scene.add(m); return m; });
    branch = put("branch", 2.9, -1.75, 2.36, -0.12, { px: 0, py: 0.72 });
    mango = put("mango", MH * img.mango.width / img.mango.height, 0, 0, 0.03, { px: 0.42, py: 0.02 });
    bushA = put("bushA", 1.25, 0.95, -0.3, 0.55, { py: 1 }); bushB = put("bushB", 0.95, -1.36, -0.32, 0.5, { py: 1 });
    ja = P.animal(CAST.textures(img, tex, "jamun"), RIGS.jamun, CAST.jamun); ja.position.z = -0.0; scene.add(ja);
    mi = P.animal(CAST.textures(img, tex, "mirchi"), RIGS.mirchi, CAST.mirchi); mi.position.z = 0.14; scene.add(mi);
    if (window.GUARD) { GUARD.part("mango", mango); GUARD.part("branch", branch); GUARD.part("bushA", bushA); GUARD.part("bushB", bushB); }
  }
  const pose = A.pose, D2R = Math.PI / 180;
  function draw(t) {
    const f = Math.floor(t * 24 + 1e-3), q = Math.floor(f / 2) * 2 * F, m1 = f * F, br = A.breath(q, 2.6);
    // ---- Mirchi
    const nod = A.nods(q + F * 2, [[V1.word(0), 0.8], [CUE.aam, 1.1], [V1.word(3), 0.6], [CUE.mera, 1.4], [CUE.are, 1.5]]);
    const strain = q > CUE.bas && q < CUE.pick ? smooth(seg(q, CUE.bas, CUE.aur)) : 0, shiver = strain * Math.sin(q * 75) * 0.006 * (q > CUE.thoda ? 1 : 0);
    const snap = q - CUE.pick, rec = snap > 0 ? Math.exp(-snap * 5) * Math.cos(snap * 17) : 0;                      // the arm lets go like a rubber band
    const tip = pose(q, [[CUE.bas - 0.3, 0], [CUE.bas + 0.1, 0.03, 0.3], [CUE.thoda + 0.2, 0.07, 0.3], [CUE.aur + 0.2, 0.1, 0.3], [CUE.pick + 0.24, 0, 0.22]], { ant: 0.3 });
    const reach = pose(q, [[0, [0.3, 0.6]], [0.62, [0.31, 0.58], 0.3], [CUE.aam - 0.05, [0.5, 1.12], 0.34], [V1.word(2) + 0.05, [0.35, 0.72], 0.34], [CUE.mera, [0.31, 0.56], 0.26],
      [CUE.bas + 0.12, [0.47, 1.2], 0.26], [CUE.thoda + 0.22, [0.48, 1.4], 0.26], [CUE.aur + 0.25, [0.47, 1.62], 0.3], [CUE.pick + 0.3, [0.33, 0.62], 0.3], [CUE.are + 0.08, [0.34, 0.86], 0.2], [CUE.thanks - 0.1, [0.31, 0.56], 0.4], [9.95, [0.1, 0.62], 0.3]], { ant: 0.08, over: 0.05 });
    if (snap > 0 && snap < 1) { reach[0] += rec * 0.05; reach[1] += rec * 0.09; }
    const other = pose(q, [[0, [-0.3, 0.55]], [CUE.mera, [-0.17, 0.5], 0.26], [CUE.bas - 0.42, [-0.3, 0.55], 0.3], [CUE.bas, [-0.34, 0.55], 0.3], [CUE.aur, [-0.4, 0.66], 0.4], [CUE.pick + 0.3, [-0.3, 0.55], 0.3], [CUE.are + 0.08, [-0.35, 0.84], 0.2], [CUE.thanks - 0.1, [-0.3, 0.55], 0.4], [9.95, [-0.1, 0.60], 0.3]], { ant: 0.1, over: 0.06 });
    const pat = pose(q, [[0, 0], [CUE.mera, 1.0, 0.26], [CUE.bas - 0.42, 0, 0.3]]);
    const shock = q > CUE.are - 0.1 && q < CUE.thanks - 0.05, hand = q < CUE.aam - 0.2 ? "Rest" : q < V1.word(2) - 0.1 ? "PointBack" : q < CUE.bas - 0.08 ? "Rest" : q < CUE.pick + 0.1 ? "Reach" : shock ? "Open" : q < 9.8 ? "Rest" : "Fist";
    const blink = A.blink(q, [0.42, V1.word(2) - 0.12, CUE.bas - 0.35, CUE.are - 0.24, 8.36, 9.7]);
    let eyes = "None", gaze = [0, 0];
    if (q < 0.42) gaze = [0.75, 1]; else if (q >= CUE.aam - 0.2 && q < V1.word(2) - 0.12) gaze = [0.8, 0.9]; else if (q >= CUE.mera - 0.05 && q < CUE.bas - 0.35) eyes = "Sly";
    else if (q >= CUE.bas - 0.27 && q < CUE.are - 0.24) gaze = [0.75, 1]; else if (q >= CUE.are - 0.16 && q < 8.36) eyes = "Wow"; else if (q >= 8.44 && q < 9.7) gaze = [1, 0.55]; else if (q >= 9.78) eyes = "Sly";
    if (blink) eyes = "Blink";
    const mouth = m1 < V2.at - 0.05 ? V1.mouth(m1) : m1 < V3.at - 0.05 ? (V2.mouth(m1) === "X" && m1 > V2.word(1) - 0.3 && m1 < CUE.pick + 0.2 ? "G" : V2.mouth(m1)) : m1 < V3.end ? ({ X: "E", B: "G", C: "E", A: "G" }[V3.mouth(m1)] || V3.mouth(m1)) : m1 < 8.36 ? "E" : m1 < 9.7 ? "F" : "X";
    const tilt = pose(q, [[0, 0.16], [0.7, -0.03, 0.3], [CUE.aam, 0.1, 0.28], [V1.word(2), -0.05, 0.3], [CUE.mera, 0.07, 0.24], [CUE.bas, 0.14, 0.3], [CUE.aur + 0.2, 0.2, 0.3], [CUE.are, -0.06, 0.24], [CUE.thanks, -0.12, 0.3], [9.9, 0.03, 0.3]], { over: 0.12 });
    const lean = pose(q, [[0, -0.03], [CUE.aam, -0.05, 0.3], [CUE.mera, 0.03, 0.26], [CUE.bas + 0.1, -0.05, 0.3], [CUE.aur + 0.2, -0.1, 0.3], [CUE.pick + 0.2, 0.07, 0.2], [CUE.are + 0.2, 0, 0.3]], { over: 0.15 });
    const sq = 1 + br * 0.012 + strain * 0.07 + (snap > 0 && snap < 1.2 ? -Math.exp(-snap * 6) * Math.cos(snap * 16) * 0.09 : 0) - nod * 0.012;
    mi.position.x = XM + shiver;
    const h = mi.pose({ lean, sq, hip: [0, tip], head: { mouth, eyes, gaze, tilt, dy: br * 0.006 - nod * 0.02 }, A: { to: other, turn: pat, side: shock ? 1 : undefined, aim: shock ? 1.94 : undefined, hand: q >= 9.8 ? "Fist" : shock ? "Open" : pat > 0.35 ? "Flat" : "Rest" }, B: { to: reach, hand, side: shock || reach[1] > 0.95 ? -1 : 1, aim: shock ? 1.2 : undefined, max: 2.6 },
      feet: { A: [-0.15, tip * 0.75, 0], B: [0.15, tip * 0.75, 0] }, tail: { base: -0.25 + strain * 0.3, curl: 2.2 + strain * 0.8, wave: q * 3.2, amp: 0.28 } });
    // ---- Jamun strolls in, three soft steps on eights, and just takes it
    const W0 = 5.35, ST = 1 / 3, step = clamp((q - W0) / ST, 0, 4), sN = Math.floor(step), sF = step - sN, XS = 2.25, X = lerp(XS, XJ, step / 4), foot = (k) => { // feet plant and swap, body glides
      const a = (n) => lerp(XS, XJ, clamp(n / 4)), on = (sN + k) % 2 === 0, from = a(Math.max(sN - 1, 0)), to = a(Math.min(sN + 1, 4)), e = smooth(sF); if (step >= 4 || step <= 0) return [X, 0]; return on ? [lerp(from, to, e), Math.sin(Math.PI * sF) * 0.09] : [a(sN), 0]; };
    const walk = step > 0 && step < 4 ? 1 : 0, bobJ = walk * Math.abs(Math.sin(Math.PI * step)) * 0.035, roll = walk * Math.sin(Math.PI * step) * 0.05;
    ja.visible = q > W0 - 0.1; ja.position.x = X;
    const bj = A.breath(q + 1, 3.2), fA = foot(0), fB = foot(1), mx = M[0] - X;
    const jr = pose(q, [[W0, [-0.52, 0.75]], [CUE.grab, [mx + 0.1, M[1] - 0.34], 0.34], [CUE.pick, [mx + 0.1, M[1] - 0.36], 0.1], [CUE.pick + 0.45, [-0.40, 0.84], 0.36], [CUE.thanks + 0.1, [-0.48, 0.92], 0.3], [CUE.thanks + 1.05, [-0.38, 0.84], 0.34]], { ant: 0.1, over: 0.05 }); jr[0] -= 0.34 * Math.sin(Math.PI * seg(q, CUE.pick + 0.02, CUE.pick + 0.47)); // the mango comes down round his head, not behind it
    const jo = pose(q, [[W0, [0.5, 0.74]], [CUE.thanks - 0.1, [0.5, 0.8], 0.3], [CUE.thanks + 1.1, [0.48, 0.74], 0.3]]);
    const jb = A.blink(q, [6.5, CUE.grab + 0.35, CUE.thanks - 0.2, 9.6]);
    const jt = pose(q, [[W0, 0.04], [6.6, 0.02], [CUE.grab - 0.1, 0.08, 0.3], [CUE.pick + 0.5, 0.02, 0.3], [CUE.thanks, 0.13, 0.3], [CUE.thanks + 1.1, -0.03, 0.34]], { over: 0.12 }) - roll * 0.7, jn = A.nods(q + F * 2, [[CUE.thanks, 1.2], [J1.word(2), 0.8]]);
    let je = "None"; if (q > CUE.thanks + 0.9) je = "Happy"; if (jb) je = "Blink";
    const g = ja.pose({ lean: roll + (q > CUE.grab - 0.3 && q < CUE.pick + 0.3 ? 0.02 : 0), sq: 1 + bj * 0.012 - bobJ * 0.3, bob: bobJ, head: { mouth: J1.mouth(m1), eyes: je, tilt: jt, dy: bj * 0.008 - jn * 0.025 }, A: { to: jr, hand: q < CUE.grab - 0.25 ? "Rest" : q < CUE.pick - 0.02 ? "Reach" : "Hold", side: jr[1] > 1.3 ? 1 : -1, aim: q < CUE.pick + 0.2 ? undefined : 0.1, z: jr[1] > 1.12 ? 2 : 6 }, B: { to: [jo[0], jo[1] + bj * 0.01], hand: "Rest" },
      feet: { A: [fA[0] - X - 0.28, fA[1], 0], B: [fB[0] - X + 0.28, fB[1], 0] } });
    floor[0].position.x = XM; floor[0].position.y = 0.015; floor[1].position.x = X; floor[1].position.y = 0.02; floor[1].visible = ja.visible;
    // ---- mango: sways, is snapped off, then travels in the paw
    const held = q >= CUE.pick, sway = Math.sin(q * 2.1) * 0.05, tug = q > CUE.grab && !held ? smooth(seg(q, CUE.grab, CUE.pick)) : 0, w = ja.at(g.A);
    branch.rotation.z = Math.sin(q * 1.3) * 0.006 + (held ? Math.exp(-(q - CUE.pick) * 4) * Math.sin((q - CUE.pick) * 20) * 0.03 : -tug * 0.02);
    if (!held) { mango.position.set(M[0], M[1] + 0.2 - tug * 0.04, 6.6 * ja.Z); mango.rotation.z = sway + tug * 0.06; } else { const k = smooth(seg(q, CUE.pick, CUE.pick + 0.12)); const c = P.inPaw(g); mango.position.set(lerp(M[0], X + c[0], k), lerp(M[1] + 0.16, c[1], k), c[2]); mango.rotation.z = lerp(0.06, 0.12, k); }
    bushA.rotation.z = Math.sin(q * 1.7) * 0.012 + walk * Math.sin(q * 18) * 0.012; bushB.rotation.z = Math.sin(q * 1.5 + 2) * 0.012;
    // ---- camera on ones: close on Mirchi, back and up for the reach, wide for Jamun, in for the last look
    const c = keys(t, [[0, [-0.24, 1.25, 6.35]], [0.5, [-0.26, 1.2, 6.1]], [CUE.mera, [-0.3, 1.12, 5.0]], [CUE.bas - 0.2, [-0.3, 1.12, 4.95]], [CUE.thoda, [-0.12, 1.3, 6.1]], [CUE.aur + 0.3, [-0.02, 1.38, 6.6]], [CUE.grab, [0.2, 1.38, 8.1]], [CUE.thanks, [0.22, 1.34, 7.9]], [9.55, [0.2, 1.32, 7.7]], [10.15, [0.06, 1.24, 7.0]], [DUR, [0.04, 1.23, 6.85]]], smooth);
    cam.position.set(c[0] * 1.5, c[1] + 0.05, c[2]); cam.lookAt(c[0], c[1], 0);
    key.position.set(2.4, 5.2, 6);
    stage.draw(scene, cam, { focus: c[2] - 0.12, aperture: 0.045, light: key, lightR: 0.4 });
  }
  return { init, draw, DUR, CUE };
})();
