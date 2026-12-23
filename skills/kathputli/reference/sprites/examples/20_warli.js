/* 20 Warli. White rice paint on mud. Rigid drawings on threes, no squash; the dance ring turns one place at a time. */
window.SCENE = (() => {
  const S = SPRITE, P = PAPER, DUR = 7.5, V = 28, G = 700, WH = "#f3ece0"; let st, w, m, b, A, X, flips = [], birds, ring, cart, carts, dust;
  const EXTRA = 0, run = (f) => { const g = Math.max(0, f - 12); return V * (g < 12 ? g * g / 24 : g - 6); };
  const dancer = (g, x, y, r, s, k) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.fillStyle = g.strokeStyle = WH; g.lineWidth = 5; g.lineCap = "round"; const T3 = (a) => { g.beginPath(); a.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); }; T3([[-20, -62], [20, -62], [0, -30]]); T3([[0, -32], [17, 0], [-17, 0]]); g.beginPath(); g.arc(0, -78, 11, 0, 7); g.fill(); g.beginPath(); const a = k ? 1 : -1; g.moveTo(-8, 0); g.lineTo(-13 - 5 * a, 18); g.lineTo(-10 + 8 * a, 36); g.moveTo(8, 0); g.lineTo(13 - 5 * a, 18); g.lineTo(12 + 8 * a, 36); g.moveTo(-19, -60); g.lineTo(-40, -44); g.moveTo(19, -60); g.lineTo(40, -44); g.stroke(); g.restore(); };
  return { DUR, CUE: {}, async init(cv) {
    st = S.start(cv, 5); A = await S.load(D._files); X = A.tex;
    w = S.wall(st, X.wall, X.maps, { wallH: 1920, mean: [.2585, .0776, .0298], body: .95, wear: .07, bump: 1.6, rake: .2, pool: [.5, .52, .5, 1.15] });
    const zz = S.canvas(1600, 120, (g, W, H) => { g.strokeStyle = g.fillStyle = WH; g.lineWidth = 7; const n = 32, q = W / n; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(i * q + 4, H * .92); g.lineTo(i * q + q / 2, H * .5); g.lineTo(i * q + q - 4, H * .92); g.fill(); g.beginPath(); g.moveTo(i * q, H * .42); g.lineTo(i * q + q / 2, H * .1); g.lineTo(i * q + q, H * .42); g.stroke(); } g.fillRect(0, H * .94, W, 6); });
    for (let i = -1; i < 7; i++) { w.add(S.prop(zz, 84, 1, { px: 0 }).put(i * 1120, 1235)); const q = w.add(S.prop(zz, 84, 1, { px: 0 }).put(i * 1120, 640)); q.scale.y = -1; }
    const gr = S.canvas(1200, 40, (g) => { g.fillStyle = WH; for (let i = 0; i < 40; i++) { g.save(); g.translate(i * 30 + 15, 20); g.rotate((P.hash(i) - .5) * .5); g.beginPath(); g.ellipse(0, 0, 5, 14 + P.hash(i + 9) * 4, 0, 0, 7); g.fill(); g.restore(); } });
    for (let i = -1; i < 9; i++) w.add(S.prop(gr, 26, 2, { px: 0 }).put(i * 780, G - 30));
    [["hut1", 90, 270], ["palm", 330, 400], ["fence", 560, 110], ["tree", 930, 350], ["well", 1210, 200], ["hut2", 1470, 200], ["palm", 1700, 420], ["hut1", 1990, 270], ["peacock", 2290, 200], ["tree", 2560, 360], ["fence", 2800, 110], ["hut2", 3060, 210], ["palm", 3280, 400], ["well", 3900, 200], ["tree", 4120, 350], ["hut1", 4420, 270], ["palm", 4700, 420], ["fence", 4920, 110], ["peacock", 5160, 200], ["hut2", 5420, 210], ["tree", 5700, 360]].forEach(([k, x, h]) => w.add(S.prop(X[k], h, 3).put(x, G + 26)));
    flips = [["pots", 720, 185], ["pots", 2690, 185], ["pots", 3560, 185], ["tarpa", 3720, 175], ["pots", 4560, 185], ["tarpa", 5290, 175]].map(([k, x, h]) => [w.add(S.prop(X[k], h, 4)), x]);
    birds = [0, 1, 2].map(() => ["bird1", "bird2"].map((k) => w.add(S.prop(X[k], 84 * A.img[k].height / 227, 5, { py: .5 }))));
    /* dance ring: two drawings, each turned one place per step */
    ring = [0, 1].map((k) => S.prop(S.canvas(1000, 1000, (g) => { g.translate(500, 500); for (let i = 0; i < 22; i++) { const a = i / 24 * Math.PI * 2, r = 420; dancer(g, Math.cos(a) * r, Math.sin(a) * r, a + Math.PI / 2, 1.12, (i + k) % 2); } for (let i = 0; i < 12; i++) { const a = i / 14 * Math.PI * 2 + .3, r = 235; dancer(g, Math.cos(a) * r, Math.sin(a) * r, a + Math.PI / 2, .95, (i + k) % 2); } }), 470, 5, { py: .5 })); ring.forEach((q) => w.add(q));
    ring.piper = w.add(S.prop(X.tarpa, 100, 5, { py: .5 }));
    m = w.add(S.actor(X.m, D.m, 310, 9, { reserve: 12 })); b = w.add(S.prop(X.bear, 330, 8, { reserve: 12 })); dust = S.dust(st, 14, 0xffc890);
  }, draw(t) {
    const f = S.fr(t), d = run(f), k = S.on(f, 2), dk = run(k), go = f > 12;
    m.go(dk, 0).put(250 + d, G); w.guard([255, G + 160, 180, 200], [745, G + 180, 190, 220]); const hop = go ? S.on(f - 13, 2) % 10 : 0, side = Math.floor(Math.max(0, f - 13) / 10) % 2; b.put(735 + d + 25 * Math.sin(t * .9), G + (go ? [0, 26, 40, 26, 0][hop / 2] : 0), 1, go ? (side ? .07 : -.05) : 0);
    flips.forEach(([q, x], i) => { const s = Math.floor(f / 6 + i) % 2 ? 1 : -1; q.put(x, G + 26, 1); q.scale.x = i % 2 && q.u.map.value === X.tarpa ? 1 : 1; q.rotation.z = go ? s * .045 : 0; });
    birds.forEach((Q, i) => { const k3 = S.on(Math.max(0, f - 20), 3); Q.forEach((q, j) => q.show(j === (k3 / 3 + i) % 2).put(-140 + d + k3 * 9 - i * 120, 1170 - (i === 1 ? 45 : 0) + (k3 / 3 + i) % 2 * 8)); });
    const s = Math.floor(f / 6), rx = 560 + V * 82; ring.forEach((q, j) => q.show(j === s % 2).put(rx, 1560, 1, -s * Math.PI * 2 / 24)); ring.piper.put(rx, 1560, 1, (s % 2 ? .06 : -.06));
    w.draw(d); dust(t, d); st.show();
  } };
})();
