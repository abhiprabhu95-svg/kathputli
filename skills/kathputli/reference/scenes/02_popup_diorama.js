/* Pop-up diorama: a closed card opens, the monsoon street springs up, the camera pushes in to Bhola's stall. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, { seg, smooth, inOut, outCubic, spring, hash, keys, clamp, lerp } = P;
  const DUR = 7.4, D2R = Math.PI / 180;
  const NAMES = { torso: "torso3.png", towel: "towel.png", head: "head.png", headBlink: "headBlink.png", headDown: "headDown.png", headSmile: "headSmile.png", headTalk: "headTalk.png", upA: "sleeveA.png", upB: "sleeveB.png", foreFist: "foreFist2.png", foreRest: "foreRest2.png", foreOpen: "foreOpen2.png", glass: "glass.png",
    sky: "sky.jpg", ground: "ground.jpg", row: "row.png", left: "left.png", right: "right.png", table: "table.jpg", stall: "stallBack.png", stallFront: "stallFront.png", auto: "auto.png", bike: "bike.png", lamp: "lamp.png", lady: "lady.png", dog: "dog.png", tulsi: "tulsi.png", branch: "branch.png" };
  const W = 10, L = 17.6;                       // the card: width, page length
  // name, width, x, z, moment it springs up
  const SET = [
    ["row", 9.7, 0, 2.3, 1.02], ["left", 4.0, -2.95, 4.4, 1.2], ["right", 3.5, 3.15, 5.4, 1.34],
    ["lamp", 1.2, 2.75, 9.2, 1.7], ["bike", 2.0, 3.3, 10.6, 1.86], ["auto", 3.3, -3.1, 9.9, 1.78], ["dog", 0.72, -1.35, 9.3, 2.08], ["tulsi", 0.62, 2.15, 8.6, 2.0],
  ];
  const STALL_AT = 1.5, CUES = { open: 0.25, layers: SET.map((s) => s[4]).concat(STALL_AT).sort((a, b) => a - b), rain: 2.35, lamp: 2.55 };
  let stage, scene, cam, key, amb, lampL, lantL, sky, cover, cards = {}, stall, bhola, glass, lady, branch, rain, rings, halo = [];

  function coverTexture(img) {
    const c = document.createElement("canvas"); c.width = 1200; c.height = Math.round(1200 * L / W);
    const x = c.getContext("2d"), H = c.height;
    x.fillStyle = "#1f4e57"; x.fillRect(0, 0, 1200, H);
    for (let i = 0; i < 5200; i++) { x.fillStyle = i % 2 ? "rgba(255,240,210,.035)" : "rgba(0,20,30,.05)"; x.fillRect(hash(i) * 1200, hash(i + 9000) * H, 3 + hash(i + 5) * 70, 1.5 + hash(i + 7) * 4); }
    const rr = (m, r) => { x.beginPath(); x.roundRect(m, m, 1200 - 2 * m, H - 2 * m, r); };
    x.strokeStyle = "#e9d8b0"; x.lineWidth = 12; rr(62, 34); x.stroke(); x.lineWidth = 4; rr(88, 24); x.stroke();
    // painted sun disc with the glass of chai on it, rain falling around
    x.fillStyle = "#e8a24e"; x.beginPath(); x.arc(600, H * .5, 330, 0, 7); x.fill();
    x.strokeStyle = "rgba(233,216,176,.75)"; x.lineCap = "round"; x.lineWidth = 9;
    for (let i = 0; i < 74; i++) { const a = 130 + hash(i * 3) * 940, b = 150 + hash(i * 3 + 1) * (H - 380); if (Math.hypot(a - 600, b + 40 - H / 2) < 400) continue; x.beginPath(); x.moveTo(a, b); x.lineTo(a - 12, b + 60 + hash(i) * 30); x.stroke(); }
    const gw = 330, gh = gw * img.height / img.width;
    x.save(); x.shadowColor = "rgba(60,20,0,.45)"; x.shadowBlur = 26; x.shadowOffsetY = 16; x.drawImage(img, 600 - gw / 2, H * .5 - gh / 2, gw, gh); x.restore();
    const t = P.texture(c); t.flipY = false; return t;
  }
  function radial(inner) {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, inner); g.addColorStop(.35, inner.replace(/[\d.]+\)$/, ".22)")); g.addColorStop(1, inner.replace(/[\d.]+\)$/, "0)"));
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); return P.texture(c);
  }

  async function init(canvas) {
    const img = {}, tex = {};
    await Promise.all(Object.entries(NAMES).map(async ([k, f]) => { img[k] = await P.loadImage("assets/" + f); tex[k] = P.texture(img[k]); }));
    stage = P.stage(canvas, 1080, 1920, { samples: 20, clear: 0x1c0f09 });
    scene = new T.Scene(); scene.fog = new T.Fog(0x1c0f09, 44, 78);
    cam = new T.PerspectiveCamera(38, 1080 / 1920, 0.2, 120);
    amb = new T.HemisphereLight(0xffffff, 0xcfc4b8, 1.6); scene.add(amb);
    key = new T.DirectionalLight(0xffffff, 2.3); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -11, right: 11, top: 14, bottom: -12, near: 1, far: 50 });
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.target.position.set(0, 1, 8); scene.add(key, key.target);
    lampL = new T.PointLight(0xffb45a, 0, 9, 1.6); lampL.position.set(2.75, 3.55, 9.6); scene.add(lampL);
    lantL = new T.PointLight(0xffa64a, 0, 8, 1.5); scene.add(lantL);

    // table and the card's lower page
    const tt0 = P.texture(img.table, [6, 6]); tt0.wrapS = tt0.wrapT = T.MirroredRepeatWrapping;
    const table = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshLambertMaterial({ map: tt0, color: 0xb9a596 })); table.rotation.x = -Math.PI / 2; table.position.y = -0.09; table.receiveShadow = true; scene.add(table);
    const slab = new T.Mesh(new T.BoxGeometry(W + 0.16, 0.07, L + 0.16), new T.MeshLambertMaterial({ color: 0xe6dcc6 })); slab.position.set(0, -0.045, L / 2); slab.receiveShadow = slab.castShadow = true; scene.add(slab);
    const gt = P.texture(img.ground, [1.55, 1.55 * L / W]);
    gt.wrapS = gt.wrapT = T.MirroredRepeatWrapping;
    const page = new T.Mesh(new T.PlaneGeometry(W - 0.24, L - 0.24), new T.MeshLambertMaterial({ map: gt })); page.rotation.x = -Math.PI / 2; page.position.set(0, 0.001, L / 2); page.receiveShadow = true; scene.add(page);

    // back page: the painted sky, whose back is the card's cover
    sky = new T.Group(); scene.add(sky);
    const sg = new T.PlaneGeometry(W, L); sg.translate(0, L / 2, 0);
    const sf = new T.Mesh(sg, new T.MeshLambertMaterial({ map: tex.sky })); sf.receiveShadow = true; sf.position.z = 0.03; sky.add(sf);
    const cg = new T.PlaneGeometry(W + 0.16, L + 0.08); cg.translate(0, L / 2, 0);
    cover = new T.Mesh(cg, new T.MeshLambertMaterial({ map: coverTexture(img.glass), side: T.BackSide })); cover.position.z = -0.03; cover.castShadow = true; cover.receiveShadow = true; cover.material.shadowSide = T.DoubleSide; sky.add(cover);

    const H = (n, w) => w * img[n].height / img[n].width;
    SET.forEach(([n, w, x, z], i) => { const c = P.card(tex[n], w, H(n, w), { glow: n === "lamp" ? 0.1 : 0.03 }); c.position.set(x, 0.012 + i * 0.006, z); cards[n] = c; scene.add(c); });

    // stall with Bhola standing between its back wall and its counter
    stall = new T.Group(); stall.position.set(0, 0.06, 7.4); scene.add(stall);
    const sw = 4.4, sh = H("stall", sw);
    stall.add(P.card(tex.stall, sw, sh, { glow: 0.12 }));
    const fr = P.card(tex.stallFront, sw, sh, { back: false, glow: 0.05 }); fr.position.z = 0.2; stall.add(fr);
    bhola = P.puppet(tex); bhola.scale.setScalar(0.69); bhola.position.set(0.68, 2.12, 0.14); stall.add(bhola);
    glass = P.card(tex.glass, 0.362, 0.521, { py: 300 / 521, back: false }); bhola.add(glass);

    lady = P.card(tex.lady, 1.55, H("lady", 1.55), {}); scene.add(lady);
    branch = P.card(tex.branch, 3.6, H("branch", 3.6), { px: 1, py: 0 }); scene.add(branch);

    const glowTex = radial("rgba(255,190,110,.75)");
    for (const [s, par, p] of [[2.6, null, [2.75, 3.62, 9.24]], [2.4, stall, [-0.03, 1.98, 0.05]]]) {
      const h = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 }));
      h.position.set(...p); (par || scene).add(h); halo.push(h);
    }
    const NR = 230;
    rain = new T.InstancedMesh(new T.PlaneGeometry(0.017, 0.62), new T.MeshBasicMaterial({ color: 0xc9e2ea, transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }), NR); rain.frustumCulled = false; scene.add(rain);
    rings = Array.from({ length: 46 }, () => { const m = new T.Mesh(new T.RingGeometry(0.86, 1, 40), new T.MeshBasicMaterial({ color: 0xeaf4f4, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
  }

  // smooth path through timed points (no stops in between)
  const path = (t, k) => {
    if (t <= k[0][0]) return k[0][1]; const n = k.length; if (t >= k[n - 1][0]) return k[n - 1][1];
    let i = 0; while (t > k[i + 1][0]) i++;
    const m = (j) => { const a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1); return (j === 0 || j === n - 1) ? k[j][1].map(() => 0) : k[a][1].map((v, q) => (k[b][1][q] - v) / (k[b][0] - k[a][0])); };
    const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, A = m(i), B = m(i + 1), u2 = u * u, u3 = u2 * u;
    return k[i][1].map((v, q) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * A[q] + (-2 * u3 + 3 * u2) * k[i + 1][1][q] + (u3 - u2) * h * B[q]);
  };
  const CAM = [[0, [0, 30, 10.2, 0, 0, 8.85]], [0.35, [0, 29.2, 10.9, 0, 0, 8.8]], [1.3, [-0.6, 21, 27, 0, 2.6, 7.4]], [2.3, [-1.1, 9.4, 32, -0.05, 4.9, 6.0]], [4.2, [-0.25, 3.1, 20, 0.15, 2.75, 7]], [5.6, [0.42, 2.0, 14.4, 0.36, 1.86, 7.5]], [DUR, [0.5, 1.98, 13.7, 0.4, 1.88, 7.5]]];

  function draw(t) {
    // the card opens: 0 = closed flat, 1 = back page upright
    const o = seg(t, 0.25, 1.5), open = o < 1 ? inOut(o) : 1;
    sky.rotation.x = (1 - open) * 90 * D2R - 1.5 * D2R * Math.sin(Math.min(1, seg(t, 1.42, 2.1)) * Math.PI) * 1.2;
    sky.position.y = 0.16 * (1 - open);
    const rise = (at) => Math.min(spring((t - at) / 0.62, 2.0, 4.6), open * 0.98 + (t > at + 0.5 ? 1 : 0.1 * open));
    const wind = (i, a = 0.7) => Math.sin(t * 2.1 + i * 1.9) * a * D2R * seg(t, 2.4, 3.2);
    SET.forEach(([n, , , , at], i) => { const k = rise(at); cards[n].rotation.x = (1 - k) * 90 * D2R; cards[n].rotation.z = i > 2 ? wind(i, 0.5) : 0; });
    const tw = Math.floor(t * 12);   // small mechanical moves on twos
    cards.auto.position.y = 0.04 + (tw % 2) * 0.012; cards.auto.rotation.z = ((tw * 7) % 3 - 1) * 0.0035;
    cards.dog.rotation.z = Math.sin(t * 5.2) * 0.02;
    const ks = rise(STALL_AT); stall.rotation.x = (1 - ks) * 90 * D2R;

    // passer-by: rocks from foot to foot like a held stick puppet, one step at a time
    const st = clamp((t - 2.35) / 0.31, 0, 9), si = Math.floor(st), sf = st - si, step = si + smooth(clamp(sf / 0.7));
    lady.rotation.x = (1 - rise(1.95)) * 90 * D2R;
    lady.position.set(-4.3 + step * 1.12, 0.02 + Math.sin(clamp(sf / 0.7) * Math.PI) * 0.12, 12.0);
    lady.rotation.z = lerp(si % 2 ? 1 : -1, si % 2 ? -1 : 1, smooth(clamp(sf / 0.7))) * 2.6 * D2R;
    branch.visible = t > 2.9;
    branch.position.set(lerp(6.4, 2.65, outCubic(seg(t, 2.9, 4.3))), 5.0, 11.4); branch.rotation.z = (2.4 * Math.sin(t * 1.7) + 2) * D2R;

    // dusk falls as the rain begins, lamp and lantern warm up
    const dusk = smooth(seg(t, 1.9, 3.5)), fl = 1 + 0.05 * Math.sin(t * 9.1) + 0.03 * Math.sin(t * 15.7);
    amb.color.setRGB(lerp(1, .66, dusk), lerp(.97, .76, dusk), lerp(.92, 1, dusk)); amb.intensity = lerp(1.75, 1.45, dusk);
    key.color.setRGB(1, lerp(.95, .86, dusk), lerp(.86, .74, dusk)); key.intensity = lerp(2.5, 1.15, dusk);
    key.position.set(-8, 17, 19);
    const on = smooth(seg(t, CUES.lamp, CUES.lamp + 0.12)) * (t < CUES.lamp + 0.22 && t > CUES.lamp + 0.14 ? 0.35 : 1);
    lampL.intensity = 9 * on * fl; halo[0].material.opacity = 0.9 * on * fl;
    const lan = smooth(seg(t, 2.2, 3.0)); lantL.intensity = 3.6 * lan * fl; halo[1].material.opacity = 0.5 * lan * fl;
    stall.updateMatrixWorld(); lantL.position.set(0.1, 2.05, 8.45);

    // Bhola: looks up from his work, lifts a glass to the viewer, smiles and wobbles his head
    const lift = keys(t, [[0, 0], [4.55, 0], [4.72, -0.12], [5.25, 1.07], [5.5, 1]]), tt = Math.floor(t * 12) / 12;
    const wob = Math.sin((tt - 5.45) * 8.2) * 7.5 * D2R * smooth(seg(tt, 5.35, 5.6)) * (1 - smooth(seg(tt, 6.75, 7.2)));
    const face = tt < 4.35 ? "headDown" : tt < 4.46 ? "headBlink" : tt < 5.1 ? "head" : tt > 6.95 && tt < 7.06 ? "headBlink" : "headSmile";
    const br = Math.sin(t * 2.6) * 0.008;
    const h = bhola.pose({ lean: lerp(0.0, -0.035, lift), bob: br + lift * 0.03, head: { face, tilt: wob + lerp(-0.06, 0.03, clamp(lift)), dy: br * 0.6 }, A: [-0.6, -1.46], flatA: true, levelB: true, zA: 9, B: [lerp(0.12, 0.1, lift), lerp(-1.42, -0.86, lift) + br], bendA: -1, bendB: lift > -1 ? 1 : 1 });
    glass.position.set(h.B[0] - 0.03, h.B[1] + 0.03, 4.4 * bhola.Z); glass.rotation.z = -wob * 0.4;

    const M = new T.Matrix4(), wet = seg(t, CUES.rain, 3.3), q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -0.06)), one = new T.Vector3(1, 1, 1), z0 = new T.Vector3(0, 0, 0);
    for (let i = 0; i < rain.count; i++) {
      const front = i % 5 < 3, z = front ? 8.3 + hash(i) * 3.6 : 0.8 + hash(i) * 6, x = (hash(i + 400) - .5) * 9.6, sp = 11 + hash(i + 70) * 4, H0 = 10.5;
      const y = H0 - ((t * sp + hash(i + 900) * H0) % H0);
      const vis = hash(i + 33) < wet && t > CUES.rain + (H0 - y) / sp * 0.6;
      rain.setMatrixAt(i, M.compose(new T.Vector3(x + y * 0.06, y, z), q, vis ? one : z0));
    }
    rain.instanceMatrix.needsUpdate = true;
    rings.forEach((r, i) => {
      const per = 0.62 + hash(i + 5) * 0.4, c = (t + hash(i) * per) / per, n = Math.floor(c), u = c - n, id = i * 31 + n * 7;
      const x = (hash(id) - .5) * 9.2, z = 8.2 + hash(id + 3) * 8.6;
      r.visible = t > CUES.rain + 0.4 && hash(i + 2) < wet; r.position.set(x, 0.01, z); r.scale.setScalar(0.03 + u * 0.24); r.material.opacity = 0.55 * (1 - u);
    });

    const c = path(t, CAM); cam.position.set(c[0], c[1], c[2]); cam.up.set(0, 1, 0); cam.lookAt(c[3], c[4], c[5]);
    const f = new T.Vector3(); cam.getWorldDirection(f);
    const at = path(t, [[0, [0, 0, 8.8]], [1.4, [0, 1, 8]], [3, [0, 2, 8.5]], [5, [0.5, 1.9, 7.6]], [DUR, [0.5, 1.9, 7.6]]]);
    const focus = Math.max(2, new T.Vector3(...at).sub(cam.position).dot(f));
    stage.draw(scene, cam, { focus, aperture: keys(t, [[0, 0.1], [1.5, 0.12], [3, 0.16], [5.6, 0.11], [DUR, 0.11]]), light: key, lightR: 1.0 });
  }
  return { init, draw, DUR, CUES };
})();
