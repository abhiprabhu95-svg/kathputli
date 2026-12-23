/* Guardrails: looks at the real picture geometry and reports joint faults, for any rig or style.
   GUARD.watch(P) goes before the scene is built. Then GUARD.check(t) after a draw returns a list of faults:
   slice  = one card passes through another, so part of it is in front and part behind (sharp sliced corners)
   end    = the raw cut end of a part (neck stub, elbow, sleeve top) can be seen
   gap    = background shows through a small hole between parts at a joint
   float / sunk = feet above or below the surface they should stand on
   palm   = a hanging hand shows its palm
   reach  = a hand cannot reach the spot it was sent to, so it lets go of its prop */
(function () {
  const T = THREE, G = { cards: [], joints: [], reach: [], scene: null, cam: null, r: null, allow: [] };
  const W = 432, H = 768, EPS = 0.002;
  G.part = (name, obj, o = {}) => { G.cards.push({ name, obj, ...o }); return obj; };          // o.body: part of the character
  G.joint = (name, obj, x, y, r, o = {}) => G.joints.push({ name, obj, x, y, r, ...o });        // o.end: part name whose cut end must stay hidden
  G.ok = (a, b) => G.allow.push(a + "|" + b, b + "|" + a);                                      // sewn together on purpose
  /* o stands: soles = points in obj's own space (list, or a function giving world points), band(x) = [lowest, highest] height that still counts as on the surface */
  G.stands = []; G.stand = (name, obj, soles, band) => G.stands.push({ name, obj, soles, band });
  let rt, buf, sc, mats = new Map();
  const mat = (src) => {
    if (!mats.has(src)) mats.set(src, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { map: { value: src.map || null }, on: { value: src.map ? 1 : 0 } },
      vertexShader: "varying vec2 v; varying float d; void main(){ v = uv; vec4 p = modelViewMatrix * vec4(position, 1.); d = -p.z; gl_Position = projectionMatrix * p; }",
      fragmentShader: "varying vec2 v; varying float d; uniform sampler2D map; uniform float on; void main(){ if (on > .5 && texture2D(map, v).a < .6) discard; gl_FragColor = vec4(d, 0., 0., 1.); }" }));
    const m = mats.get(src); if (src.map) m.uniforms.map.value = src.map; return m;
  };
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const depth = (c) => {
    sc.clear(); let any = false;
    c.obj.traverse((m) => {
      if (!m.isMesh || !shown(m) || m.material.colorWrite === false || m.material.side === T.BackSide) return;
      const q = new T.Mesh(m.geometry, mat(m.material)); q.matrixAutoUpdate = false; q.matrixWorldAutoUpdate = false; q.matrixWorld.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); any = true;
    });
    if (!any) return null;
    G.r.setRenderTarget(rt); G.r.setClearColor(0, 0); G.r.clear(); G.r.render(sc, G.cam); G.r.readRenderTargetPixels(rt, 0, 0, W, H, buf);
    const d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) d[i] = buf[i * 4]; return d;
  };
  G.check = () => {
    if (!rt) { rt = new T.WebGLRenderTarget(W, H, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); buf = new Float32Array(W * H * 4); sc = new T.Scene(); }
    G.scene.updateMatrixWorld(true); G.cam.updateMatrixWorld();
    const out = [], L = G.cards.map((c) => ({ ...c, d: depth(c) })).filter((c) => c.d);
    G.r.setRenderTarget(null);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; if (G.allow.includes(a.name + "|" + b.name) || a.name.replace(/\.arm([AB])$/, ".hand$1") === b.name) continue; // a folded arm: band over the wrist, hand over the upper arm
      let f = 0, k = 0; const A = [0, 0], B = [0, 0];
      for (let p = 0; p < a.d.length; p++) if (a.d[p] && b.d[p]) { const e = a.d[p] - b.d[p]; if (e < -EPS) { f++; A[0] += p % W; A[1] += Math.floor(p / W); } else if (e > EPS) { k++; B[0] += p % W; B[1] += Math.floor(p / W); } }
      const least = Math.min(f, k); if (least > 25) { const q = f < k ? A : B; out.push({ kind: "slice", what: a.name + " x " + b.name, px: least, at: [q[0] / least, H - 1 - q[1] / least] }); }
    }
    const top = new Int16Array(W * H).fill(-1), body = new Uint8Array(W * H);
    for (let p = 0; p < top.length; p++) { let z = 1e9; L.forEach((c, i) => { if (c.d[p]) { if (c.d[p] < z) { z = c.d[p]; top[p] = i; } if (c.body) body[p] = 1; } }); }
    const v = new T.Vector3();
    for (const J of G.joints) {
      if (!shown(J.obj)) continue;
      v.set(J.x, J.y, 0).applyMatrix4(J.obj.matrixWorld); const e = new T.Vector3(J.x + J.r, J.y, 0).applyMatrix4(J.obj.matrixWorld); // follows the puppet's own scale
      v.project(G.cam); e.project(G.cam);
      const cx = (v.x + 1) / 2 * W, cy = (v.y + 1) / 2 * H, R = Math.hypot((e.x - v.x) / 2 * W, (e.y - v.y) / 2 * H), x0 = Math.floor(cx - R), y0 = Math.floor(cy - R), n = Math.ceil(2 * R) + 1;
      if (J.end) {
        let c = 0; for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (x >= 0 && y >= 0 && x < W && y < H && Math.hypot(x - cx, y - cy) < R) { const q = top[y * W + x]; if (q >= 0 && L[q].name === J.end) c++; }
        if (c > 12) out.push({ kind: "end", what: J.name, px: c, at: [Math.round(cx), H - 1 - Math.round(cy)] });
      } else {
        // background trapped inside the joint circle: flood from the rim, whatever is not reached is a hole
        const s = new Uint8Array(n * n), st = [], mine = J.of && L.filter((c) => J.of.includes(c.name)), bg = (x, y) => { const X = x + x0, Y = y + y0, p = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H) return true; return !(mine ? mine.some((c) => c.d[p]) : body[p]) && !(top[p] >= 0 && !L[top[p]].body); };
        const open = (x, y) => { const X = x + x0, Y = y + y0; return mine && X >= 0 && Y >= 0 && X < W && Y < H ? !mine.some((c) => c.d[Y * W + X]) : bg(x, y); }; // things in front (rope, cloud) do not close a hole
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x === 0 || y === 0 || x === n - 1 || y === n - 1) && open(x, y)) { s[y * n + x] = 1; st.push([x, y]); }
        while (st.length) { const [x, y] = st.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < n && Y < n && !s[Y * n + X] && open(X, Y)) { s[Y * n + X] = 1; st.push([X, Y]); } } }
        let c = 0, hx = 0, hy = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!s[y * n + x] && bg(x, y)) { c++; hx += x; hy += y; }
        if (c > 6) out.push({ kind: "gap", what: J.name, px: c, at: [x0 + hx / c, H - 1 - y0 - hy / c] });
      }
    }
    for (const s of G.stands) if (shown(s.obj)) for (const p of typeof s.soles === "function" ? s.soles() : s.soles) { if (typeof s.soles === "function") v.set(p[0], p[1], p[2] || 0); else v.set(p[0], p[1], 0).applyMatrix4(s.obj.matrixWorld); const b = s.band(v.x), e = v.y > b[1] ? v.y - b[1] : v.y < b[0] ? b[0] - v.y : 0; if (e > 0.012) { const w = v.clone().project(G.cam); out.push({ kind: v.y > b[1] ? "float" : "sunk", what: s.name, px: Math.round(e * 1000), at: [(w.x + 1) / 2 * W, (1 - w.y) / 2 * H] }); } }
    for (const q of G.palms || []) out.push({ kind: "palm", what: q, px: 1, at: [0, 0] }); if (G.palms) G.palms.length = 0;
    for (const q of G.reach) if (q.miss > 0.02) out.push({ kind: "reach", what: q.name, px: Math.round(q.miss * 1000), at: [0, 0] });
    G.reach.length = 0;
    return out;
  };
  window.GUARD = G;
})();
