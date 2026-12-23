/* Bhola talks: a two-line joke about chai and the bill. Mouth on every frame, body on twos, camera on ones. */
window.SCENE = (function () {
  const T = THREE, P = PAPER, A = ACT, { seg, smooth, outCubic, spring, keys, clamp, lerp } = P;
  const DUR = 9.8, D2R = Math.PI / 180, Z = 0.03, F = 1 / 24;
  const NAMES = { torso: "torso3.png", towel: "towel.png", upA: "sleeveA.png", upB: "sleeveB.png", foreFist: "foreFist2.png", foreOpen: "foreOpen2.png", fistTop: "fistTop.png",
    glass: "glass.png", kettle: "kettle.png", stage: "stage.jpg", counter: "counter2.png", lantern: "lantern2.png", stove: "stove2.png", bill: "bill.png" };
  for (const m of "ABCDEFGH") NAMES["mouth" + m] = `mouth${m}.png`;
  for (const e of ["Blink", "Down", "Smile", "Up", "Left", "Right"]) NAMES["eyes" + e] = `eyes${e}.png`;
  const V = A.make(LIPS, { at: 0.9 }), w = (n) => V.word(n);
  // log kahte hain, chai(3) se neend udti hai | galat(8) | neend(9) to bill(11) dekh ke udti hai | chai(16) to bas(18) | saath(19) deti hai
  const CUE = { chai: w(3), galat: w(8), up: w(9) - 0.12, unroll: w(11) - 0.04, away: w(16) - 0.42, saath: w(19), end: V.end };
  const SURF = -1.6, GRIP0 = [-0.98, -0.2];
  let stage, scene, cam, key, warm, bhola, glass, lantern, steam = [], bill, roll, BW, BH;

  const ribbon = (color, op) => {
    const n = 28, g = new T.BufferGeometry(), pos = new Float32Array((n + 1) * 6), idx = [];
    for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, side: T.DoubleSide, transparent: true, opacity: op, depthWrite: false })); m.frustumCulled = false; scene.add(m);
    m.shape = (f) => { for (let i = 0; i <= n; i++) { const [x, y, q] = f(i / n); pos.set([x - q / 2, y, 0, x + q / 2, y, 0], i * 6); } g.attributes.position.needsUpdate = true; };
    return m;
  };

  async function init(canvas) {
    const img = {}, tex = {};
    await Promise.all(Object.entries(NAMES).map(async ([k, f]) => { img[k] = await P.loadImage("assets/" + f); tex[k] = P.texture(img[k]); }));
    stage = P.stage(canvas, 1080, 1920, { samples: 16, clear: 0x1a100a });
    scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1080 / 1920, 0.5, 40);
    scene.add(new T.HemisphereLight(0xfff1dc, 0xc9a888, 1.75));
    key = new T.DirectionalLight(0xffecd0, 1.75); key.castShadow = true; key.position.set(2.6, 4.2, 6.5); key.target.position.set(-0.1, -0.6, 0); scene.add(key, key.target);
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -3, near: 1, far: 14 }); key.shadow.bias = -0.0004;
    warm = new T.PointLight(0xffa850, 1.2, 4, 1.4); scene.add(warm);
    const H = (n, q) => q * img[n].height / img[n].width;
    const put = (n, q, x, y, z, o = {}) => { const c = P.card(tex[n], q, H(n, q), { back: false, ...o }); c.position.set(x, y, z); scene.add(c); return c; };
    put("stage", 2.85, -0.15, 2.72, -0.42, { py: 0 });
    put("counter", 4.3, -0.5, -1.4, 0.075, { py: 0 });
    put("stove", 0.98, -1.02, SURF - 0.1, 0.095);
    lantern = put("lantern", 0.44, 0.74, 1.5, 0.1, { py: 0.03, glow: 0.16 });
    const cord = new T.Mesh(new T.PlaneGeometry(0.014, 1.2), new T.MeshLambertMaterial({ color: 0x3a2416 })); cord.position.set(0, 0.6, -0.005); lantern.add(cord);
    bhola = P.puppet(tex, Z); scene.add(bhola);
    const S = P.S.kettle, kettle = P.card(tex.kettle, 0.921, 1.009, { px: S.pin[0] / 921, py: S.pin[1] / 1009, back: false }); kettle.position.set(...GRIP0, 0.1); scene.add(kettle);
    glass = P.card(tex.glass, 0.362, 0.521, { back: false }); scene.add(glass);
    // the bill: a strip that unrolls from his fist, with the rest of the paper still curled at the bottom
    BW = 0.4; BH = H("bill", BW);
    const g = new T.PlaneGeometry(BW, 1, 8, 60); bill = new T.Mesh(g, new T.MeshLambertMaterial({ map: tex.bill, alphaTest: 0.5, side: T.DoubleSide })); bill.material.shadowSide = T.DoubleSide; bill.castShadow = bill.receiveShadow = true; bill.frustumCulled = false; scene.add(bill);
    bill.hang = (x, y, z, L, sway) => {
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const u = (i % 9) / 8, k = Math.floor(i / 9) / 60, s = k * L, b = sway(k);
        p.setXYZ(i, x + (u - 0.5) * BW + b, y - s, z + 0.02 * Math.sin(k * 5 + u * 2) + 0.03 * k); uv.setXY(i, u, 1 - s / BH);
      }
      p.needsUpdate = uv.needsUpdate = true; g.computeVertexNormals();
      const left = 1 - L / BH, r = 0.018 + 0.055 * Math.sqrt(Math.max(left, 0)); roll.visible = left > 0.01; roll.position.set(x + sway(1), y - L, z + 0.03 + r); roll.scale.set(r, 1, r);
    };
    // curled end: the same painted paper wrapped round, inked at both ends
    const cv = document.createElement("canvas"), iw = img.bill.width, cx = cv.getContext("2d"); cv.width = 512; cv.height = iw; cx.translate(0, iw); cx.rotate(-Math.PI / 2); cx.drawImage(img.bill, 0, 900, iw, 512, 0, 0, iw, 512); const rt = P.texture(cv);
    roll = new T.Mesh(new T.CylinderGeometry(1, 1, BW, 28, 1), new T.MeshLambertMaterial({ map: rt, emissive: 0xffffff, emissiveMap: rt, emissiveIntensity: 0.22 })); roll.rotation.z = Math.PI / 2; roll.castShadow = true; scene.add(roll);
    steam = [0, 1, 2].map(() => ribbon(0xfff3e0, 0.24));
  }

  const pose = A.pose, back = (list) => list;
  function draw(t) {
    const f = Math.floor(t * 24 + 1e-3), q = Math.floor(f / 2) * 2 * F, m1 = f * F;      // q = body on twos, m1 = mouth on ones
    const br = A.breath(q + 0.6), lift = br * 0.012;
    const nod = A.nods(q + F * 2, back([[w(0), 0.4], [CUE.chai, 0.9], [w(6), 0.5], [CUE.galat, 1.5], [w(9), 0.5], [w(11), 1.3], [w(14), 0.5], [w(16), 0.7], [w(18), 0.8], [CUE.saath, 0.9]]));

    // body: one clear pose per phrase, then hold
    const lean = pose(q, [[0, 0.03], [0.75, -0.015, 0.4], [CUE.galat + 0.02, 0.055, 0.26], [CUE.up + 0.3, -0.03, 0.4], [CUE.away + 0.35, 0.01, 0.45], [CUE.saath, 0.035, 0.4]], { ant: 0.18, over: 0.12 });
    // no, no: two quick shakes on "galat", a slow wobble at the end
    const shake = Math.sin((q - CUE.galat + 0.06) * 15) * 5.5 * D2R * smooth(seg(q, CUE.galat - 0.08, CUE.galat + 0.06)) * (1 - smooth(seg(q, CUE.galat + 0.25, CUE.galat + 0.75)));
    const wob = Math.sin((q - CUE.saath - 0.2) * 7) * 7 * D2R * smooth(seg(q, CUE.saath + 0.1, CUE.saath + 0.35)) * (1 - smooth(seg(q, DUR - 0.75, DUR - 0.2)));
    const tilt = pose(q, [[0, 0.1], [0.7, -0.035, 0.34], [CUE.chai, 0.035, 0.3], [CUE.galat, -0.05, 0.22], [CUE.up + 0.12, 0.08, 0.3], [CUE.unroll + 0.5, 0.13, 0.3], [w(14), 0.02, 0.34], [CUE.away + 0.2, -0.07, 0.34], [CUE.saath, -0.03, 0.34]], { over: 0.1 }) + shake + wob;
    const push = pose(q, [[0, 0], [CUE.galat, 1, 0.22], [CUE.galat + 0.9, 0.2, 0.4], [CUE.away, 0, 0.3]], { ant: 0.3, over: 0.1 });

    // hands. B holds the glass, A lifts the bill. The bill never leaves the fist.
    const B = pose(q, [[0, [0.12, -1.02]], [CUE.chai, [0.13, -0.82], 0.36], [CUE.galat, [0.17, -1.0], 0.26], [CUE.up + 0.3, [0.2, -1.05], 0.4], [CUE.away + 0.5, [0.12, -0.8], 0.42], [CUE.saath + 0.1, [0.08, -0.72], 0.36]], { ant: 0.1, over: 0.05 });
    const upA = q < CUE.away ? smooth(seg(q, CUE.up - 0.12, CUE.up + 0.3)) : 1 - smooth(seg(q, CUE.away + 0.2, CUE.away + 0.66));
    const hold = [-0.5, 0.02 + 0.05 * (1 - spring((q - CUE.up - 0.26) / 0.4, 2, 6))];
    const read = pose(q, [[0, [0, 0]], [CUE.unroll + 0.1, [0, 0.03], 0.16], [w(14), [-0.03, -0.01], 0.4]]);

    // face: eyes move first, a blink covers every change of look
    const blink = A.blink(q, [0.42, CUE.chai + 0.62, CUE.galat - 0.3, CUE.up - 0.08, w(12) + 0.28, CUE.away - 0.04, w(18) + 0.42, DUR - 0.42]);
    let eyes = "None";
    if (q < 0.42) eyes = "Down"; else if (q >= CUE.galat - 0.17 && q < CUE.galat + 0.62) eyes = "Up";
    else if (q >= CUE.up && q < w(12) + 0.28) eyes = "Left"; else if (q >= w(12) + 0.28 && q < CUE.away) eyes = "Up";
    else if (q >= CUE.away + 0.08 && q < w(18) + 0.42) eyes = "None"; else if (q >= CUE.saath + 0.3) eyes = "Smile";
    if (blink) eyes = "Blink";
    const mouth = V.mouth(m1);

    bhola.position.y = 0; bhola.position.z = 0;
    const h = bhola.pose({ lean, bob: lift, head: { mouth, eyes, tilt, dx: push * 0.012, dy: lift * 0.6 - nod * 0.022 - push * 0.02 },
      A: [hold[0] + read[0], hold[1] + read[1] + lift], B: [B[0], B[1] + lift - nod * 0.008], bendA: 1, restA: [-0.62, -1.84], raiseA: upA, bendB: 1, zA: lerp(2.2, 7, smooth(seg(upA, 0.3, 1))), zB: 5, nearB: 0.22, grip: false });

    glass.position.set(h.B[0] - 0.02, h.B[1] - 0.24, 4.3 * Z + 0.22); glass.rotation.z = -wob * 0.25;
    const gx = glass.position.x, gy = glass.position.y;
    steam.forEach((s, i) => { s.position.z = glass.position.z + 0.03; const n = q * 2.4 + i * 2.2; s.shape((u) => [gx + (i - 1) * 0.07 + Math.sin(u * 5 - n) * 0.04 * (0.3 + u), gy + 0.44 + u * (0.26 + 0.05 * i), 0.045 * Math.sin(Math.PI * clamp(u * 0.96 + 0.02)) * (0.6 + 0.4 * Math.sin(n + i))]); });

    // bill: falls open under its own weight, bounces once, then swings like cloth
    const drop = q - CUE.away, on = q < CUE.away + 0.75 && upA > 0.02; bill.visible = on; roll.visible = on;
    if (on) {
      const fall = q - CUE.unroll, full = BH * 0.97, L0 = 0.16, L = fall <= 0 ? L0 : Math.min(full, L0 + 0.5 * 26 * fall * fall), hit = CUE.unroll + Math.sqrt((full - L0) / 13);
      const jolt = q > hit ? Math.exp(-(q - hit) * 4) * Math.sin((q - hit) * 15) * 0.03 : 0, vx = Math.sin(q * 2.3) * 0.012 + jolt;
      // he lets go: it drops straight down past the counter, the arm follows empty
      const gone = drop > 0 ? 0.5 * 26 * drop * drop : 0, bx = drop > 0 ? hold[0] - 0.03 : h.A[0], by = drop > 0 ? hold[1] - 0.01 + lift : h.A[1];
      bill.hang(bx - 0.07 + drop * (drop > 0 ? 0.12 : 0), by + 0.05 - gone, 5.6 * Z, L + (q > hit ? jolt * 0.4 : 0), (k) => k * k * vx * 1.6 + Math.sin(k * 6 - q * 4) * 0.006 * k);
    }

    lantern.rotation.z = Math.sin(q * 2.2 + 0.5) * 0.04;
    warm.position.set(0.8, 0.95, 0.75); warm.intensity = 0.85 * (1 + 0.06 * Math.sin(q * 11) + 0.04 * Math.sin(q * 17.3));

    // camera on ones: a slow move in, a snap closer on "galat", back out for the bill, in again for the last line
    const c = keys(t, [[0, [-0.02, -0.36, 6.3]], [CUE.galat - 0.12, [0, -0.32, 5.95]], [CUE.galat + 0.1, [0.02, -0.16, 4.75]], [CUE.up - 0.05, [0.02, -0.16, 4.66]], [CUE.unroll + 0.1, [-0.14, -0.46, 6.75]], [CUE.away, [-0.14, -0.46, 6.65]], [CUE.saath, [0.02, -0.34, 5.7]], [DUR, [0.03, -0.33, 5.45]]], smooth);
    cam.position.set(c[0] * 2, c[1] + 0.1, c[2]); cam.lookAt(c[0], c[1], 0);
    stage.draw(scene, cam, { focus: cam.position.z - 0.08, aperture: 0.06, light: key, lightR: 0.34 });
  }
  return { init, draw, DUR, CUE };
})();
