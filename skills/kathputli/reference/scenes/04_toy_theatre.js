/* Scene 3, toy theatre. Curtain, sets slide in on grooves, Jamun sings to his mango, Mirchi comes down on a cloud to complain. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, { seg, smooth, outCubic, inCubic, spring, keys, clamp, lerp } = P, pose = A.pose;
  const DUR = 9.8, F = 1 / 24, S1 = A.make(LINES.a, { at: 1.75 }), W1 = A.make(LINES.b, { at: 6.75 });
  const CUE = { open: 0.35, hills: 0.95, tree: 1.12, sun: 1.3, song: 1.75, cloud: 5.55, whisper: 6.75, look: 9.22 };
  const FY = 0.4, XJ = 0.17, XC = -0.3, SJ = 0.56, SM = 0.42, ZJ = -0.5, ZC = -0.3;
  let stage, scene, cam, key, mi, ja, mango, cloud, hills, tree, sun, cur = [];
  async function init(canvas) {
    const NAMES = { ...CAST.files(), mango: "mango.png", arch: "t_arch.png", curL: "t_curL.png", curR: "t_curR.png", sun: "t_sun.png", cloud: "t_cloud.png", hills: "t_hills.png", tree: "t_tree.png", podium: "t_podium.png" }, img = {}, tex = {};
    await Promise.all(Object.entries(NAMES).map(async ([k, f]) => { img[k] = await P.loadImage("assets/" + f); tex[k] = P.texture(img[k]); }));
    stage = P.stage(canvas, 1080, 1920, { samples: 16, clear: 0x2a1712 }); scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1080 / 1920, 0.3, 40);
    scene.add(new T.HemisphereLight(0xfff4e2, 0xd8b48a, 1.8)); key = new T.DirectionalLight(0xffe9c4, 1.7); key.castShadow = true; key.position.set(-1.6, 4.2, 5); key.target.position.set(0, 1.2, -0.5); scene.add(key, key.target);
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.2, bottom: -2.2, near: 0.5, far: 12 }); key.shadow.bias = -0.0005;
    const card = (k, w, o = {}) => { const c = P.card(tex[k], w, o.h || w * img[k].height / img[k].width, { px: o.px ?? 0.5, py: o.py ?? 1 }); scene.add(c); if (window.GUARD) GUARD.part(k, c); return c; };
    const arch = new T.Mesh(new T.PlaneGeometry(1.8, 3.2), new T.MeshLambertMaterial({ map: tex.arch, alphaTest: 0.5, side: T.DoubleSide })); arch.position.set(0, 1.6, 0); arch.receiveShadow = true; scene.add(arch);
    const cvs = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    const sky = cvs(1024, 1024, (x) => { const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#6fb3c4"); g.addColorStop(0.55, "#bfe0d2"); g.addColorStop(1, "#f6e3ae"); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + P.hash(i) * 0.03})`; x.beginPath(); x.ellipse(P.hash(i + 1) * 1024, P.hash(i + 2) * 1024, 40 + P.hash(i + 3) * 160, 12 + P.hash(i + 4) * 46, 0, 0, 7); x.fill(); } });
    const back = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshLambertMaterial({ map: sky })); back.position.set(0, 1.7, -1.4); back.receiveShadow = true; scene.add(back);
    const planks = cvs(1024, 512, (x) => { x.fillStyle = "#cf9f63"; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${P.hash(i) > 0.5 ? "255,226,170" : "110,62,24"},.12)`; x.fillRect(i * 64, 0, 64, 512); x.fillStyle = "rgba(84,46,18,.55)"; x.fillRect(i * 64, 0, 3, 512); } x.fillStyle = "rgba(60,32,12,.6)"; for (const y of [70, 160, 250]) x.fillRect(0, y, 1024, 7); }); // grooves the sets slide in
    const floor = new T.Mesh(new T.PlaneGeometry(2.4, 1.42), new T.MeshLambertMaterial({ map: planks })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, FY, -0.71); floor.receiveShadow = true; scene.add(floor);
    const lip = new T.Mesh(new T.PlaneGeometry(1.3, 0.2), new T.MeshLambertMaterial({ color: 0xc08f55 })); lip.position.set(0, FY - 0.09, -0.004); scene.add(lip);
    for (const s of [-1, 1]) { const w = new T.Mesh(new T.PlaneGeometry(1.5, 3), new T.MeshLambertMaterial({ color: 0x5b231d, side: T.DoubleSide })); w.rotation.y = Math.PI / 2; w.position.set(s * 0.98, 1.6, -0.76); w.receiveShadow = true; scene.add(w); }
    sun = card("sun", 0.5, { py: 0.98 }); hills = card("hills", 1.9); tree = card("tree", 0.95);
    const pod = card("podium", 0.74); pod.position.set(XJ, FY, ZJ - 0.05);
    ja = P.animal(CAST.textures(img, tex, "jamun"), RIGS.jamun, CAST.jamun); ja.scale.setScalar(SJ); ja.position.set(XJ, FY + 0.205, ZJ); scene.add(ja);
    mango = P.card(tex.mango, 0.42 * img.mango.width / img.mango.height, 0.42, { back: false, px: 0.42, py: 0.02 }); ja.add(mango); if (window.GUARD) GUARD.part("mango", mango);
    cloud = new T.Group(); scene.add(cloud); const cw = 0.64, ch = cw * img.cloud.height / img.cloud.width, cc = P.card(tex.cloud, cw, ch, { px: 0.5, py: 1 }); cloud.add(cc); if (window.GUARD) GUARD.part("cloud", cc);
    for (const u of [0.245, 0.792]) { const r = new T.Mesh(new T.PlaneGeometry(0.011, 2), new T.MeshLambertMaterial({ color: 0xb98d5e })); r.position.set((u - 0.5) * cw, ch + 0.99, 0.001); cloud.add(r); }
    mi = P.animal(CAST.textures(img, tex, "mirchi"), RIGS.mirchi, CAST.mirchi); mi.scale.setScalar(SM); mi.position.z = -0.05; cloud.add(mi);
    for (const [k, s] of [["curL", -1], ["curR", 1]]) { const w = 1.14, h = 2.0, g = new T.PlaneGeometry(w, h, 90, 14), m = new T.Mesh(g, new T.MeshLambertMaterial({ map: tex[k], alphaTest: 0.4, side: T.DoubleSide })); m.receiveShadow = true; m.position.z = -0.09 - (s > 0 ? 0.012 : 0); scene.add(m); cur.push({ m, s, w, h, base: g.attributes.position.array.slice() }); }
  }
  const slide = (t, at, d) => { const k = seg(t, at, at + d); return k >= 1 ? 1 + Math.exp(-(t - at - d) * 14) * Math.sin((t - at - d) * 40) * 0.012 : inCubic(k) * 0.35 + smooth(k) * 0.65; };
  function draw(t) {
    const f = Math.floor(t * 24 + 1e-3), q = Math.floor(f / 2) * 2 * F, m1 = f * F;
    for (const c of cur) { const p = c.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = (c.base[i * 3] / c.w + 0.5), v = c.base[i * 3 + 1] / c.h + 0.5, o = smooth(seg(t, CUE.open + (1 - v) * 0.14, CUE.open + 1.0 + (1 - v) * 0.2)), k = lerp(1, 0.36, o), out = c.s < 0 ? u : 1 - u, x = -1.12 + out * (c.w * k + 0.05 * (1 - o)); p.array[i * 3] = c.s < 0 ? x : -x; p.array[i * 3 + 1] = FY - 0.01 + v * c.h; p.array[i * 3 + 2] = Math.sin(out * 34 + v * 0.8) * (0.012 + 0.026 * o) + Math.sin(t * 2 + out * 6) * 0.004 * (1 - v); } p.needsUpdate = true; c.m.geometry.computeVertexNormals(); }
    // sets on their grooves
    hills.position.set(lerp(-2, 0, slide(t, CUE.hills, 0.5)), FY, -1.12); tree.position.set(lerp(1.7, 0.42, slide(t, CUE.tree, 0.5)), FY, -0.86);
    const up = q < CUE.sun ? 0 : spring(clamp((q - CUE.sun) / 0.9), 5, 11); sun.position.set(-0.3, lerp(0.35, 1.2, up), -1.26); sun.rotation.z = Math.sin(q * 2.3) * 0.05;
    // Jamun, star of the show
    const sing = q >= CUE.song && q < S1.end, lv = S1.level(q), beat = Math.sin((q - CUE.song) * Math.PI * 1.35), br = A.breath(q, 2.8), nod = A.nods(q + F * 2, [0, 1, 2, 3, 4, 5].filter((i) => LINES.a.words[i]).map((i) => [S1.word(i), 0.9]));
    const lean = (sing ? beat * 0.07 : 0) + pose(q, [[0, 0], [S1.end - 0.1, 0.06, 0.3], [S1.end + 0.5, 0, 0.4]]);
    const a = pose(q, [[0, [-0.44, 0.6]], [CUE.song - 0.2, [-0.54, 0.74], 0.34], [S1.word(3) - 0.05, [-0.44, 0.62], 0.3], [S1.word(4), [-0.58, 0.76], 0.36], [S1.end + 0.25, [-0.44, 0.62], 0.4]], { ant: 0.12, over: 0.06 });
    const b = pose(q, [[0, [0.44, 0.62]], [CUE.song - 0.1, [0.66, 0.98], 0.34], [S1.word(1), [0.6, 0.72], 0.3], [S1.word(2), [0.68, 1.06], 0.3], [S1.word(3), [0.3, 0.66], 0.3], [S1.word(4), [0.8, 1.12], 0.36], [S1.end + 0.25, [0.46, 0.62], 0.4]], { ant: 0.12, over: 0.06 });
    const jBlink = A.blink(q, [0.95, 1.5, CUE.look - 0.16]), jEyes = jBlink ? "Blink" : q < CUE.song - 0.1 ? "None" : q < CUE.look ? "Happy" : "Wow";
    const g = ja.pose({ lean, sq: 1 + br * 0.012 + lv * 0.05 - nod * 0.012, head: { mouth: m1 < S1.end ? S1.mouth(m1) : q < CUE.look ? "A" : "F", eyes: jEyes, tilt: (sing ? -beat * 0.06 : 0) + pose(q, [[0, 0], [CUE.song, 0.08, 0.3], [S1.word(3), -0.05, 0.3], [S1.word(4), 0.12, 0.3], [S1.end + 0.3, 0.02, 0.4], [CUE.look, 0.14, 0.22]], { over: 0.12 }), dy: lv * 0.03 - nod * 0.015 }, A: { to: [a[0] + 0.05, a[1] + 0.2], hand: "Hold", side: -1, aim: 0.1, z: 6 }, B: { to: b, hand: q > CUE.song - 0.2 && q < S1.end + 0.2 ? "Lift" : "Rest" }, feet: { A: [-0.25, 0, 0], B: [0.25, 0, 0] } });
    mango.position.set(...P.inPaw(g)); mango.rotation.z = 0.1 + (sing ? beat * 0.08 : 0);
    // the cloud comes down in three pulls of the rope
    const pull = (at) => outCubic(seg(q, at, at + 0.26)), d = (pull(CUE.cloud) + pull(CUE.cloud + 0.3) + pull(CUE.cloud + 0.6)) / 3, sw = Math.exp(-Math.max(0, q - CUE.cloud - 0.8) * 1.1) * Math.sin((q - CUE.cloud) * 5) * 0.05 * (q > CUE.cloud ? 1 : 0);
    cloud.position.set(XC, lerp(2.6, 1.34, d), ZC); cloud.rotation.z = sw; cloud.visible = q > CUE.cloud - 0.1;
    const duck = smooth(seg(q, CUE.look + 0.1, CUE.look + 0.28)), wl = W1.level(q), wn = A.nods(q + F * 2, LINES.b.words.map((_, i) => [W1.word(i), 0.7]));
    mi.position.x = 0.02; mi.position.y = 0.16 - duck * 0.24;
    const cup = pose(q, [[0, 0], [CUE.whisper - 0.25, 1, 0.28], [W1.end + 0.05, 0, 0.3]]);
    const mEyes = A.blink(q, [6.5, 8.0]) ? "Blink" : q < CUE.whisper + 0.1 ? "None" : q < W1.word(2) ? "None" : q < CUE.look ? "Sly" : "Wow";
    mi.pose({ lean: pose(q, [[0, 0], [CUE.whisper - 0.2, -0.05, 0.3], [W1.end, 0, 0.3]]), sq: 1 + br * 0.012 - wn * 0.01, head: { mouth: q < CUE.look ? (m1 < W1.at ? "G" : m1 < W1.end ? W1.mouth(m1) : "D") : "F", eyes: mEyes, gaze: q < CUE.whisper - 0.1 ? [1, -0.9] : [0, 0], tilt: pose(q, [[0, -0.08], [CUE.whisper - 0.2, 0.1, 0.28], [W1.word(2), 0.02, 0.3], [W1.end, 0.08, 0.3]], { over: 0.12 }), dy: -wn * 0.015 },
      A: { to: [-0.30, 0.55] }, B: { to: [lerp(0.30, 0.34, cup), lerp(0.55, 0.72, cup)], hand: cup > 0.4 ? "Side" : "Rest", side: cup > 0.4 ? -1 : 1, aim: cup > 0.4 ? 1.8 : undefined, z: 2 }, feet: { A: [-0.16, 0, 0], B: [0.16, 0, 0] }, tail: { base: -1.5, curl: 1.0, wave: q * 3.4, amp: 0.2 } });
    const c = keys(t, [[0, [0, 1.6, 5.86]], [0.4, [0, 1.6, 5.8]], [1.8, [0, 1.42, 4.7]], [5.2, [0.02, 1.36, 4.25]], [6.5, [-0.07, 1.46, 3.75]], [CUE.look, [-0.07, 1.47, 3.6]], [DUR, [-0.05, 1.45, 3.7]]], smooth);
    cam.position.set(c[0] * 1.2 + 0.05 * Math.sin(t * 0.5), c[1] + 0.12, c[2]); cam.lookAt(c[0], c[1], 0);
    stage.draw(scene, cam, { focus: c[2] + lerp(0.1, 0.45, seg(t, 0.5, 1.6)), aperture: 0.03, light: key, lightR: 0.22 });
  }
  return { init, draw, DUR, CUE };
})();
