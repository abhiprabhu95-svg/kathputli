/* Children's animal puppet: one-piece bendable arms, legs and tail (no elbows, no knees), swappable hands, 8 mouths,
   4 eye overlays and free-moving pupils. PAPER.animal(tex, rig, table) -> group with .pose({...}). Origin = ground between the feet. */
(function () {
  const T = THREE, P = PAPER, { clamp, lerp, smooth } = P;
  /* a strip whose spine follows any curve. curve(u) -> [x, y, heading], u 0 at the root. stiff: part after this share keeps its own angle */
  P.noodle = (tex, w, h, o = {}) => {
    const nx = 4, ny = 40, g = new T.PlaneGeometry(1, 1, nx, ny), pos = g.attributes.position, uv = g.attributes.uv, V = [];
    for (let i = 0; i < uv.count; i++) { V.push([(uv.getX(i) - (o.px ?? 0.5)) * w * (o.flip ? -1 : 1), 1 - uv.getY(i)]); }
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: T.DoubleSide }));
    m.material.shadowSide = T.DoubleSide; m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = o.order ?? -1;
    const sh = new T.Mesh(g, new T.MeshLambertMaterial({ map: tex, alphaTest: 0.5, colorWrite: false, depthWrite: false, side: T.DoubleSide })); sh.castShadow = o.cast ?? true; sh.frustumCulled = false; m.add(sh);
    m.bend = (curve, thin = 1, stiff, z = 0) => { // thin only between the joints: root and wrist keep their drawn width. z = depth of the root against the tip
      const S = stiff && curve(stiff.from);
      V.forEach(([x, u], i) => {
        const c = curve(stiff ? Math.min(u, stiff.from) : u), a = c[2], q = stiff ? smooth(clamp((u - stiff.from + 0.12) / 0.12)) : 0, b = stiff ? lerp(a, stiff.ang - Math.PI / 2, q) : a;
        const w = lerp(thin, 1, smooth(clamp((u - 0.66) / 0.2)));
        let X = c[0] - Math.sin(b) * x * w, Y = c[1] + Math.cos(b) * x * w;
        if (stiff && u > stiff.from) { const d = (u - stiff.from) * h; X += Math.cos(b) * d; Y += Math.sin(b) * d; }
        pos.setXYZ(i, X, Y, z * (1 - smooth(clamp((u - 0.25) / 0.3))));
      });
      pos.needsUpdate = true;
    };
    return m;
  };
  /* root to tip in one even curve of length L (rubber hose). Too far: it goes straight and stretches. side +1 / -1 = which way it bows */
  P.hose = (a, b, L, side) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(Math.hypot(dx, dy), L * 0.4), dir = Math.atan2(dy, dx), r = d / L;
    let th = 0; if (r < 0.999) { let lo = 1e-3, hi = 2.6; for (let i = 0; i < 26; i++) { th = (lo + hi) / 2; if (Math.sin(th) / th > r) lo = th; else hi = th; } }
    const f = (u) => {
      if (th < 0.02) return [a[0] + Math.cos(dir) * d * u, a[1] + Math.sin(dir) * d * u, dir];
      const R = L / (2 * th), h0 = dir + side * th, h = h0 - side * 2 * th * u; // heading turns evenly
      return [a[0] + side * R * (Math.sin(h0) - Math.sin(h)), a[1] + side * R * (Math.cos(h) - Math.cos(h0)), h];
    };
    f.stretch = Math.max(1, r); return f;
  };
  /* the same curve, but the forearm turns by `turn` before the cuff, so hand and cuff always share one line and the skin never breaks at the wrist. at = where the hand sits */
  P.wrist = (f, L, turn, at, from = 0.5) => {
    const n = 48, pt = []; let x = f(from)[0], y = f(from)[1]; const st = f.stretch || 1;
    for (let i = 0; i <= n; i++) { const u = from + (1.1 - from) * i / n, h = f(u)[2] + turn * smooth(clamp((u - from) / (at - 0.06 - from))); if (i) { const d = L * st * (1.1 - from) / n, m = (h + pt[i - 1][2]) / 2; x += Math.cos(m) * d; y += Math.sin(m) * d; } pt.push([x, y, h]); }
    const g = (u) => { if (u <= from) return f(u); const q = clamp((u - from) / (1.1 - from)) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i; return [0, 1, 2].map((j) => lerp(pt[i][j], pt[i + 1][j], k)); };
    g.stretch = f.stretch; return g;
  };
  /* which side of the hand is drawn. His right hand (A) seen from the back has the thumb on the left when it points up, seen from the palm on the right; B is the mirror.
     All art is drawn pointing up with the thumb on the left, so: back view -> mirror B, palm view -> mirror A. A hanging arm shows the back; a palm is a gesture. */
  const BACK = /^(Rest|Side|Flat|PointBack|Hip|Hold|Lift|Back)$/, PALM = /^(Open|Reach|Point)$/;
  /* a round prop held in a "Hold" paw A: it sits in the bow between thumb and fingers, drawn behind the paw. Returns the prop's stem point (its height h above the lowest point) */
  P.inPaw = (g, h = 0.4, out = 0.13) => [g.A[0] + Math.cos(g.A[2]) * out, g.A[1] + Math.sin(g.A[2]) * out + h * 0.55, g.zA - g.Z * 0.8];
  P.animal = (tex, rig, S) => {
    const K = S.K, Z = S.Z ?? 0.012, px = rig.px, root = new T.Group(), body = new T.Group(), m = { hands: {} }; root.add(body);
    const flat = (t, w, h, o) => P.card(t, w, h, { back: false, ...o });
    m.torso = flat(tex.torso, px.torso[0] * K, px.torso[1] * K, { py: 1 }); m.torso.position.set(0, 0, 0); body.add(m.torso);
    m.scarf = flat(tex.scarf, px.scarf[0] * K * (S.scarf.s ?? 1), px.scarf[1] * K * (S.scarf.s ?? 1), { px: S.scarf.px, py: S.scarf.py }); m.scarf.position.set(S.scarf.x || 0, S.scarf.y, 3 * Z); body.add(m.scarf);
    const F = rig.face, fk = px.head[0] / F.w * K, fw = F.w * fk, fh = F.h * fk, chin = F.h0 / F.h;
    m.head = new T.Group(); m.head.position.set(0, S.head.y, 4 * Z); body.add(m.head); m.mouth = {}; m.eyes = {};
    for (const k of "ABCDEFGH") { const c = flat(tex["mouth" + k], fw, fh, { py: chin }); m.mouth[k] = c; m.head.add(c); }
    const over = (t, z) => { const c = flat(t, fw, fh, { py: chin, cast: false }); Object.assign(c.front.material, { transparent: true, alphaTest: 0.004, depthWrite: false }); c.position.z = z; m.head.add(c); return c; };
    if (F.eyes.length) m.pupils = over(tex.pupils, 0.2 * Z);
    for (const k of ["Blink", "Happy", "Wow", "Sly"]) m.eyes[k] = over(tex["eyes" + k], 0.4 * Z);
    const limb0 = (t, o) => { const q = P.noodle(t, px.arm[0] * K * S.arm.s * (S.arm.fat ?? 1), px.arm[1] * K * S.arm.s, o); root.add(q); return q; };
    const limb = (n, o) => { const q = P.noodle(tex[n], px[n][0] * K * S[n].s * (S[n].fat ?? 1), px[n][1] * K * S[n].s, o); root.add(q); return q; };
    if (tex.armRoot) { m.rootA = limb0(tex.armRoot, { flip: false, order: -2, cast: false }); m.rootB = limb0(tex.armRoot, { flip: true, order: -2, cast: false }); } // whole shoulder behind the body: a raised arm never ends in mid-air
    m.armA = limb("arm", { flip: false }); m.armB = limb("arm", { flip: true }); m.legA = limb("leg", { flip: true, px: S.leg.px }); m.legB = limb("leg", { px: S.leg.px });
    if (tex.tail) m.tail = limb("tail", {});
    const LA = px.arm[1] * K * S.arm.s, LL = px.leg[1] * K * S.leg.s, LT = tex.tail ? px.tail[1] * K * S.tail.s : 0, ank = S.leg.ankle ?? 0.8;
    for (const s of ["A", "B"]) { m.hands[s] = {}; for (const n in tex) if (/^hand/.test(n)) { const c = flat(tex[n], px[n][0] * K * S.hand.s, px[n][1] * K * S.hand.s, { px: rig.pin?.[n]?.[0] ?? 0.5, py: rig.pin?.[n]?.[1] ?? S.hand.py ?? 0.84 }); m.hands[s][n.slice(4)] = c; root.add(c); } }
    const G = window.GUARD, N = (n) => rig.name + "." + n;
    if (G) {
      const B = { body: true }; for (const n of ["torso", "scarf", "head", "armA", "armB", "legA", "legB", "tail"]) if (m[n]) G.part(N(n), m[n], B);
      for (const s of ["A", "B"]) { const h = new T.Group(); G.part(N("hand" + s), { traverse: (f) => Object.values(m.hands[s]).forEach((c) => c.traverse(f)) }, B); }
      G.joint(N("neck"), m.head, 0, 0, 0.3 * fw, { of: [N("torso"), N("scarf"), N("head")] });
      for (const s of ["A", "B"]) m["cuff" + s] = root.add(new T.Object3D()).children.at(-1), G.joint(N("wrist" + s), m["cuff" + s], 0, 0, 0.1 * fw, { of: [N("arm" + s), N("hand" + s)] });
    }
    /* pose: {lean, bob, sq, hip:[x,y], head:{mouth, eyes, gaze:[x,y], tilt, dx, dy}, A/B:{to:[x,y], side, hand, flip, turn, z}, feet:{A:[x,y,ang], B:...}, tail:{base, curl, wave}} all in his own space */
    root.pose = (p) => {
      const sq = p.sq ?? 1, hip = [(p.hip?.[0] || 0), S.torso.y + (p.hip?.[1] || 0)], lean = p.lean || 0, th = px.torso[1] * K;
      body.position.set(hip[0], hip[1] + (p.bob || 0), 0); body.rotation.z = lean; body.scale.set(1 / Math.sqrt(sq), sq, 1);
      const at = (x, y) => { const X = x * body.scale.x, Y = y * sq; return [body.position.x + X * Math.cos(lean) - Y * Math.sin(lean), body.position.y + X * Math.sin(lean) + Y * Math.cos(lean)]; };
      const h = p.head || {}, e = h.eyes || "None"; for (const k in m.mouth) m.mouth[k].visible = k === (h.mouth && h.mouth !== "X" ? h.mouth : "A"); for (const k in m.eyes) m.eyes[k].visible = k === e;
      if (m.pupils) { m.pupils.visible = e === "None"; const q = h.gaze || [0, 0]; m.pupils.position.set(q[0] * 0.021 * fw, q[1] * 0.021 * fw, 0.2 * Z); }
      m.head.rotation.z = (h.tilt || 0) - lean * 0.5; m.head.position.set(h.dx || 0, S.head.y + (h.dy || 0), 4 * Z); m.head.scale.set(1, 1, 1); m.scarf.rotation.z = (p.scarf || 0);
      const out = { Z };
      for (const s of ["A", "B"]) {
        const q = p[s], sg = s === "A" ? -1 : 1, sh = at(sg * S.arm.x, S.arm.y - S.torso.y), AT = S.hand.at ?? 0.93, f0 = P.hose(sh, q.to, LA, q.side ?? sg), want = f0(AT), diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), arm = m["arm" + s], z = (q.z ?? 2) * Z;
        // the wrist keeps its place while the forearm turns: aim the hose again until it lands where it did
        let f = f0, to = q.to; const want2 = q.aim ?? want[2] + clamp(q.turn || 0, -0.95, 0.95); if (Math.abs(diff(want2, want[2])) > 0.01) for (let i = 0; i < 5; i++) { const h = P.hose(sh, to, LA, q.side ?? sg); f = P.wrist(h, LA, clamp(diff(want2, h(AT)[2]), -0.95, 0.95), AT); const e = f(AT); if (i < 4) to = [to[0] + want[0] - e[0], to[1] + want[1] - e[1]]; }
        const end = f(AT);
        arm.position.z = z; arm.bend(f, 1 / Math.pow(f.stretch, 0.45), null, Math.min(0, 2 * Z - z)); // root always tucked under scarf and chin
        if (m["root" + s]) { const b = m["root" + s]; b.position.z = -0.7 * Z; b.bend(f, 1 / Math.pow(f.stretch, 0.45)); }
        let hn = q.hand || "Rest"; if (!q.show && PALM.test(hn) && Math.sin(end[2]) < -0.35) hn = "Rest"; /* a palm only opens once the arm is up */ const fl = q.flip ?? (BACK.test(hn) ? s === "B" : s === "A"), turn = 0; // aim: where the fingers point, as far as a wrist bends
        if (G && PALM.test(hn) && !q.show && Math.sin(end[2] + turn) < -0.35) (G.palms ||= []).push(N("hand" + s) + " " + hn);
        for (const n in m.hands[s]) { const c = m.hands[s][n]; c.visible = n === hn; c.position.set(end[0], end[1], z - 0.4 * Z); c.rotation.z = end[2] - Math.PI / 2 + turn; c.scale.set(fl ? -1 : 1, 1, 1); c.front.material.side = T.DoubleSide; }
        m["cuff" + s]?.position.set(end[0], end[1], z);
        const a = end[2] + turn, hl = S.hand.grip * px.handOpen[1] * K * S.hand.s; out[s] = [end[0] + Math.cos(a) * hl, end[1] + Math.sin(a) * hl, a]; out["z" + s] = z; out["wrist" + s] = end;
        if (G && f.stretch > (q.max ?? 2.2)) G.reach.push({ name: N("arm" + s) + " overstretched", miss: f.stretch - 1 });
        const ft = p.feet?.[s] || [sg * S.leg.stand, 0, 0], hp = [hip[0] + sg * S.leg.x, S.leg.y + (p.hip?.[1] || 0) + (p.bob || 0)], an = [ft[0], ft[1] + LL * (1 - ank)];
        const lf = P.hose(hp, an, LL * ank, ft[3] ?? sg), g2 = (u) => lf(u / ank); m["leg" + s].position.z = -1.5 * Z - (s === "A" ? 0 : 0.5 * Z); m["leg" + s].bend(g2, 1, { from: ank, ang: ft[2] || 0 });
      }
      if (m.tail) { const t = p.tail || {}, n = 24, C = [[S.tail.x + hip[0], S.tail.y + (p.hip?.[1] || 0), t.base ?? -0.4]]; for (let i = 1; i <= n; i++) { const u = i / n, c = C[i - 1], a = (t.base ?? -0.4) + (t.curl ?? 1.8) * u * u + Math.sin(u * 4 - (t.wave || 0)) * (t.amp ?? 0.25) * u; C.push([c[0] + Math.cos(a) * LT / n, c[1] + Math.sin(a) * LT / n, a]); } m.tail.position.z = -4 * Z; m.tail.bend((u) => { const k = Math.min(u * n, n - 1e-6), i = Math.floor(k), q = k - i; return C[i].map((v, j) => lerp(v, C[i + 1][j], q)); }); }
      return out;
    };
    root.parts = m; root.at = (q) => [root.position.x + q[0] * root.scale.x, root.position.y + q[1] * root.scale.y]; root.Z = Z;
    return root;
  };
})();
