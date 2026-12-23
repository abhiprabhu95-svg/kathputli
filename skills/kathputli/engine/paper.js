/* Paper stage: textured card cut-outs in three.js, real cast shadows, lens blur by averaging
   several jittered camera and light positions per frame. Everything is a pure function of time. */
(function () {
  const T = THREE;
  const P = {};
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  P.clamp = clamp; P.lerp = lerp;
  P.seg = (t, a, b) => clamp((t - a) / (b - a));
  P.smooth = (k) => k * k * (3 - 2 * k);
  P.inOut = (k) => k * k * k * (k * (6 * k - 15) + 10);
  P.outCubic = (k) => 1 - Math.pow(1 - k, 3);
  P.inCubic = (k) => k * k * k;
  // settle with a little overshoot, like card springing upright
  P.spring = (x, f = 2.1, d = 5) => (x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x * 0.5));
  P.hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // eased keyframes: [[t, v], ...], v number or array
  P.keys = (t, ks, ease = P.inOut) => {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
      const e = (ks[i][2] || ease)((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
      const a = ks[i - 1][1], b = ks[i][1];
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], e)) : lerp(a, b, e);
    }
    return ks[ks.length - 1][1];
  };

  P.loadImage = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("missing " + src)); i.src = src; });
  P.texture = (img, repeat) => {
    const t = new T.Texture(img);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true;
    t.minFilter = T.LinearMipmapLinearFilter;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
    t.needsUpdate = true;
    return t;
  };

  /* A card: w x h, origin at pivot (px, py as 0..1 from left / top), painted front, plain cream back. */
  P.card = (tex, w, h, o = {}) => {
    const g = new T.Group();
    const geo = new T.PlaneGeometry(w, h, o.seg ?? 1, o.seg ?? 1);
    geo.translate(w * (0.5 - (o.px ?? 0.5)), h * ((o.py ?? 1) - 0.5), 0);
    const at = o.alphaTest ?? 0.5;
    const front = new T.Mesh(geo, new T.MeshLambertMaterial({ map: tex, alphaTest: at, transparent: !!o.soft, side: T.FrontSide, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: o.glow ?? 0 }));
    front.material.shadowSide = T.DoubleSide;
    front.castShadow = o.cast ?? true; front.receiveShadow = o.receive ?? true;
    g.add(front); g.front = front;
    if (o.back !== false) {
      const bm = new T.MeshLambertMaterial({ color: 0xd9cfbc, side: T.BackSide, alphaTest: at });
      bm.onBeforeCompile = (s) => { s.uniforms.aMap = { value: tex }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vU;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvU = uv;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vU; uniform sampler2D aMap;").replace("#include <alphatest_fragment>", "if (texture2D(aMap, vU).a < 0.5) discard;"); };
      const back = new T.Mesh(geo, bm); back.receiveShadow = true;
      g.add(back);
    }
    return g;
  };

  /* Renderer that averages N samples: soft shadows, lens blur and clean edges in one pass. */
  P.stage = (canvas, W, H, o = {}) => {
    const r = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: "high-performance" });
    r.setPixelRatio(1); r.setSize(W, H, false);
    r.localClippingEnabled = true; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = true;
    const N = o.samples ?? 16;
    const rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 0 });
    const acc = new T.WebGLRenderTarget(W, H, { type: T.FloatType, depthBuffer: false });
    const cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.PlaneGeometry(2, 2);
    const vs = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
    const add = new T.ShaderMaterial({ uniforms: { m: { value: rt.texture }, w: { value: 1 / N } }, vertexShader: vs, fragmentShader: "varying vec2 v; uniform sampler2D m; uniform float w; void main(){ gl_FragColor = vec4(min(texture2D(m, v).rgb, vec3(4.)) * w, 1.); }", blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false });
    const out = new T.ShaderMaterial({ uniforms: { m: { value: acc.texture } }, vertexShader: vs, fragmentShader: "varying vec2 v; uniform sampler2D m; vec3 s(vec3 c){ return mix(12.92*c, 1.055*pow(max(c,vec3(1e-5)), vec3(1./2.4))-.055, step(.0031308, c)); } void main(){ vec3 c = texture2D(m, v).rgb; c = mix(c, 1. - exp(-c * 1.35), smoothstep(.75, 1.6, max(c.r, max(c.g, c.b)))); gl_FragColor = vec4(s(clamp(c, 0., 1.)), 1.); }", depthTest: false });
    const sa = new T.Scene(), so = new T.Scene();
    sa.add(new T.Mesh(quad, add)); so.add(new T.Mesh(quad, out));
    const pts = [];
    for (let i = 0; i < N; i++) { const a = i * 2.399963, q = Math.sqrt((i + 0.5) / N); pts.push([Math.cos(a) * q, Math.sin(a) * q, P.hash(i + 1) - 0.5, P.hash(i + 51) - 0.5]); }
    const right = new T.Vector3(), up = new T.Vector3(), fwd = new T.Vector3(), base = new T.Vector3(), L0 = new T.Vector3();
    return {
      renderer: r,
      /* cam already placed; focus = distance in focus, aperture = lens radius; light jitters by lightR */
      draw(scene, cam, { focus, aperture, light, lightR = 0.6 }) {
        if (window.GUARD) { Object.assign(GUARD, { scene, cam, r }); if (GUARD.dry) return; }
        cam.updateMatrixWorld();
        cam.matrixWorld.extractBasis(right, up, fwd);
        base.copy(cam.position); L0.copy(light.position);
        r.autoClear = true;
        r.setRenderTarget(acc); r.setClearColor(0x000000, 1); r.clear();
        for (const [dx, dy, jx, jy] of pts) {
          cam.position.copy(base).addScaledVector(right, dx * aperture).addScaledVector(up, dy * aperture);
          light.position.set(L0.x + dy * lightR, L0.y + dx * lightR * 0.6, L0.z + dx * lightR);
          cam.updateMatrixWorld(); cam.updateProjectionMatrix();
          const e = cam.projectionMatrix.elements; // shift the frustum so the focus plane stays put
          e[8] += -(dx * aperture) * e[0] / focus + (2 * jx) / W;
          e[9] += -(dy * aperture) * e[5] / focus + (2 * jy) / H;
          cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
          r.setRenderTarget(rt); r.setClearColor(o.clear ?? 0x1a1420, 1); r.render(scene, cam);
          r.autoClear = false; r.setRenderTarget(acc); r.render(sa, cam2); r.autoClear = true;
        }
        cam.position.copy(base); cam.updateProjectionMatrix(); light.position.copy(L0);
        r.setRenderTarget(null); r.render(so, cam2);
      },
    };
  };

  /* Jointed paper puppet. The sizes and pins below are Bhola's; any other character passes its own table (same keys)
     as the third argument, from rig.json. Units are source pixels / 1000, y up, origin = middle of his collar line
     at torso-sheet point (596, 0). z steps separate the cards so they shadow each other. */
  const K = 1 / 1000;
  const BHOLA = { // piece size and pin points in source px
    torso: { w: 1197, h: 1789, pin: [596, 0], neck: [596, 231], shA: [125, 494], shB: [1068, 502] },
    head: { w: 712, h: 1027, pin: [355, 800] },
    plug: { w: 450, h: 330, y: 105, color: 0x9a6424 },   // dark inside of the collar, behind the neck, so the wall never shows through
    upA: { w: 704, h: 860, pin: [420, 150], tip: [189, 760] },
    upB: { w: 719, h: 823, pin: [265, 155], tip: [559, 708] },
    foreFist: { w: 746, h: 731, pin: [110, 614], tip: [638, 151] },
    foreOpen: { w: 1036, h: 586, pin: [125, 119], tip: [866, 343] },
    foreRest: { w: 975, h: 810, pin: [130, 130], tip: [740, 600] },
    kettle: { w: 921, h: 1009, pin: [327, 30], spout: [896, 452] },
    glass: { w: 362, h: 521, pin: [181, 300] },
  };
  P.S = BHOLA;
  P.puppet = (tex, Z = 0.012, S = BHOLA) => {
    const CX = S.torso.pin[0], J = { lead: 130, span: 390, armpit: 0.95, hip: 1.7, ...(S.joint || {}) };   // sleeve softness in source px, hip height in units
    const root = new T.Group(), m = {};
    const piece = (name, t, z, flip) => {
      const s = S[name], c = P.card(t, s.w * K, s.h * K, { px: flip ? 1 - s.pin[0] / s.w : s.pin[0] / s.w, py: s.pin[1] / s.h, back: false, seg: name.startsWith("fore") ? 24 : 1 });
      if (flip) { const uv = c.front.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
      c.position.z = z; return c;
    };
    const body = new T.Group(); root.add(body);
    m.torso = piece("torso", tex.torso, 0); Object.assign(m.torso.front.material, { transparent: true, alphaTest: 0.02 }); m.torso.front.renderOrder = -2; body.add(m.torso);
    m.heads = {};
    m.neck = new T.Group(); m.neck.position.set((S.torso.neck[0] - CX) * K, -S.torso.neck[1] * K, 0); body.add(m.neck);
    if (S.plug) { m.plug = new T.Mesh(new T.CircleGeometry(0.5, 40), new T.MeshLambertMaterial({ color: S.plug.color })); m.plug.scale.set(S.plug.w * K, S.plug.h * K, 1); m.plug.position.set((S.torso.neck[0] - CX) * K, -(S.torso.neck[1] + S.plug.y) * K, -1.6 * Z); body.add(m.plug); }
    m.eyes = {};
    for (const h in tex) {
      if (/^(head|mouth)/.test(h)) { const c = piece("head", tex[h], -Z); m.heads[h] = c; m.neck.add(c); }
      if (/^eyes/.test(h)) { const c = piece("head", tex[h], -Z + 0.002); Object.assign(c.front.material, { transparent: true, alphaTest: 0.004, depthWrite: false }); c.front.castShadow = false; c.front.renderOrder = -3; m.eyes[h] = c; m.neck.add(c); }
    }
    if (tex.towel) { m.towel = piece("torso", tex.towel, 3.3 * Z); body.add(m.towel); }     // lies over the shoulder seam
    /* Sleeve: one bendable sheet. Its shoulder end stays with the torso and fades into the cloth, the rest turns
       with the arm, so the joint bends like fabric. z climbs from the torso to just above the forearm. */
    const sleeve = (name, t) => {
      const s = S[name], n = 28, g = new T.PlaneGeometry(1, 1, n, n), uv = g.attributes.uv, pos = g.attributes.position, pts = [];
      const bx = s.tip[0] - s.pin[0], by = s.tip[1] - s.pin[1], L = Math.hypot(bx, by);
      for (let i = 0; i < uv.count; i++) {
        const x = uv.getX(i) * s.w - s.pin[0], y = (1 - uv.getY(i)) * s.h - s.pin[1], a = (x * bx + y * by) / L, inner = Math.max(0, (x * by - y * bx) / L * (bx < 0 ? 1 : -1));   // inner = towards the armpit, which stays sewn to the torso
        pts.push([x * K, -y * K, P.smooth(clamp((a - inner * J.armpit + J.lead) / J.span)), P.smooth(clamp((a - 20) / (L * 0.42)))]);
      }
      const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.02, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }));
      mesh.renderOrder = -1; mesh.receiveShadow = true; mesh.frustumCulled = false;
      // shadow only falls on what is behind him, never as a dark rim on his own shoulder
      const sh = new T.Mesh(g, new T.MeshLambertMaterial({ map: t, alphaTest: 0.5, colorWrite: false, depthWrite: false, side: T.DoubleSide })); sh.castShadow = true; sh.frustumCulled = false; mesh.add(sh);
      mesh.bend = (at, a0, a1, z0, z1) => {
        pts.forEach(([x, y, w, k], i) => { const q = lerp(a0, a1, w), c = Math.cos(q), d = Math.sin(q); pos.setXYZ(i, at[0] + x * c - y * d, at[1] + x * d + y * c, lerp(z0, z1, k)); });
        pos.needsUpdate = true; sh.position.z = -z1 - 1.5 * Z;
      };
      root.add(mesh); return mesh;
    };
    m.upA = sleeve("upA", tex.upA); m.upB = sleeve("upB", tex.upB);
    m.fist = piece("foreFist", tex.foreFist, 5 * Z); m.open = piece("foreOpen", tex.foreOpen, 5 * Z, true);
    for (const c of [m.fist, m.open]) root.add(c);
    if (tex.fistTop) { m.fistTop = piece("foreFist", tex.fistTop, 5 * Z); m.fistTop.front.castShadow = false; root.add(m.fistTop); }
    if (tex.foreRest) { m.rest = piece("foreRest", tex.foreRest, 5 * Z); root.add(m.rest); }   // palm down on a surface, his right arm
    // forearms lean forward from the elbow (just under the cuff) to the hand
    const tiltZ = (c, name, flip) => { const s = S[name], g = c.front.geometry, p = g.attributes.position, bx = (s.tip[0] - s.pin[0]) * (flip ? -1 : 1) * K, by = -(s.tip[1] - s.pin[1]) * K, L2 = bx * bx + by * by; const k = []; for (let i = 0; i < p.count; i++) k.push((p.getX(i) * bx + p.getY(i) * by) / L2); c.slope = (dz) => { k.forEach((u, i) => p.setZ(i, P.smooth(clamp((u - 0.2) / 0.4)) * dz)); p.needsUpdate = true; }; };
    tiltZ(m.fist, "foreFist"); tiltZ(m.open, "foreOpen", true); if (m.rest) tiltZ(m.rest, "foreRest");
    const v = (a, b) => [(b[0] - a[0]) * K, -(b[1] - a[1]) * K];
    const len = (a) => Math.hypot(a[0], a[1]), ang = (a) => Math.atan2(a[1], a[0]);
    const uA = v(S.upA.pin, S.upA.tip), uB = v(S.upB.pin, S.upB.tip), fF = v(S.foreFist.pin, S.foreFist.tip), fo = v(S.foreOpen.pin, S.foreOpen.tip), fO = [-fo[0], fo[1]], fR = v(S.foreRest.pin, S.foreRest.tip);
    const ik = (sh, to, l1, l2, bend) => {
      let dx = to[0] - sh[0], dy = to[1] - sh[1], d = Math.hypot(dx, dy);
      const max = (l1 + l2) * 0.998, min = Math.abs(l1 - l2) * 1.02 + 1e-3;
      const k = clamp(d, min, max) / (d || 1); dx *= k; dy *= k; d = clamp(d, min, max);
      const a = Math.atan2(dy, dx), c = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
      const a1 = a + bend * c, el = [sh[0] + Math.cos(a1) * l1, sh[1] + Math.sin(a1) * l1];
      const hand = [sh[0] + dx, sh[1] + dy];
      return { el, a1, a2: Math.atan2(hand[1] - el[1], hand[0] - el[0]), hand };
    };
    /* pose: {lean, bob, head: {face, tilt, dx, dy}, A: [x, y] fist target, B: [x, y] open-hand target, bendA, bendB} */
    root.pose = (p) => {
      const lean = p.lean || 0, piv = [0, -J.hip];
      const R = (q) => { const x = q[0] - piv[0], y = q[1] - piv[1]; return [piv[0] + x * Math.cos(lean) - y * Math.sin(lean), piv[1] + x * Math.sin(lean) + y * Math.cos(lean) + (p.bob || 0)]; };
      body.rotation.z = lean; const o = R([0, 0]); body.position.set(o[0], o[1], 0);
      const h = p.head || {};
      for (const k in m.heads) m.heads[k].visible = k === (h.mouth ? "mouth" + (h.mouth === "X" ? "A" : h.mouth) : h.face || "head");
      for (const k in m.eyes) m.eyes[k].visible = !!h.mouth && k === "eyes" + h.eyes;
      m.neck.rotation.z = (h.tilt || 0) - lean * 0.6;
      m.neck.position.set((S.torso.neck[0] - CX) * K + (h.dx || 0), -S.torso.neck[1] * K + (h.dy || 0), 0);
      const shA = R(v([CX, 0], S.torso.shA)), shB = R(v([CX, 0], S.torso.shB));
      const flat = p.flatA && m.rest, a = ik(shA, p.A, len(uA), len(flat ? fR : fF), p.bendA ?? 1), b = ik(shB, p.B, len(uB), len(fO), p.bendB ?? 1);
      // hanging arm: elbow points away from the body. It changes side only as the arm passes through straight.
      if (p.restA && p.raiseA < 1) {
        const r = ik(shA, p.restA, len(uA), len(fF), -1), T2 = Math.PI * 2, u = p.raiseA, pos = (x) => ((x % T2) + T2) % T2;
        a.a1 = lerp(pos(r.a1), pos(a.a1), u); a.a2 = lerp(pos(r.a2), pos(a.a2), u);
        a.el = [shA[0] + Math.cos(a.a1) * len(uA), shA[1] + Math.sin(a.a1) * len(uA)];
        a.hand = [a.el[0] + Math.cos(a.a2) * len(fF), a.el[1] + Math.sin(a.a2) * len(fF)];
      }
      const zA = (p.zA ?? 5) * Z, zB = (p.zB ?? 5) * Z + (p.nearB || 0), eA = zA, eB = zB;   // the whole forearm lies at one depth, so nothing can slice it
      const near = (x, y) => y + Math.PI * 2 * Math.round((x - y) / (Math.PI * 2));   // shortest way round
      m.upA.bend(shA, lean, near(lean, a.a1 - ang(uA)), 0.4 * Z, eA + 0.5 * Z);
      m.upB.bend(shB, lean, near(lean, b.a1 - ang(uB)), 0.4 * Z, eB + 0.5 * Z);
      m.fist.position.set(a.el[0], a.el[1], eA); m.fist.rotation.z = a.a2 - ang(fF); m.fist.visible = !flat; m.fist.slope(zA - eA);
      if (m.rest) { m.rest.visible = !!flat; m.rest.position.copy(m.fist.position); m.rest.rotation.z = a.a2 - ang(fR); m.rest.slope(zA - eA); }
      if (m.fistTop) { m.fistTop.position.set(a.el[0], a.el[1], 5 * Z); m.fistTop.rotation.z = m.fist.rotation.z; m.fistTop.visible = !!p.grip; }
      m.open.position.set(b.el[0], b.el[1], eB); m.open.rotation.z = b.a2 - ang(fO); m.open.slope(zB - eB);
      if (window.GUARD) { const far = (h, q) => Math.hypot(h[0] - q[0], h[1] - q[1]); if (!p.restA || p.raiseA >= 1) GUARD.reach.push({ name: (S.name || "puppet") + " hand A", miss: far(a.hand, p.A) }); GUARD.reach.push({ name: (S.name || "puppet") + " hand B", miss: far(b.hand, p.B) }); }
      return { A: a.hand, B: b.hand, forearmA: a.a2, forearmB: b.a2 };
    };
    root.parts = m; root.Z = Z;
    // every part and joint is handed to the guard, so no scene can skip the check
    if (window.GUARD) {
      const B = { body: true }, id = S.name || "puppet", N = (n) => id + "." + n, neck = S.head.pin;
      GUARD.part(N("torso"), m.torso, B); GUARD.part(N("head"), m.neck, B); if (m.plug) GUARD.part(N("plug"), m.plug, B); GUARD.part(N("sleeveA"), m.upA, B); GUARD.part(N("sleeveB"), m.upB, B);
      GUARD.part(N("armA"), m.fist, B); GUARD.part(N("armB"), m.open, B); if (m.rest) GUARD.part(N("armRest"), m.rest, B); if (m.towel) GUARD.part(N("towel"), m.towel, B);
      for (const k of ["sleeveA", "sleeveB"]) { GUARD.ok(N(k), N("torso")); GUARD.ok(N(k), N("head")); }
      GUARD.ok(N("sleeveB"), N("towel"));
      GUARD.joint(N("neck"), m.neck, 0, 0, 0.3, { of: [N("torso"), N("head"), N("towel"), N("plug")] }); GUARD.joint(N("elbowA"), m.fist, 0, 0, 0.22, { of: [N("armA"), N("sleeveA")] }); GUARD.joint(N("elbowB"), m.open, 0, 0, 0.22, { of: [N("armB"), N("sleeveB")] });
      GUARD.joint(N("neck stub"), m.neck, 0, -(S.head.h - neck[1]) * K, 0.12, { end: N("head") });
    }
    return root;
  };
  window.PAPER = P;
})();
