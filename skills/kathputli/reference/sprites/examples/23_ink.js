/* 23 Ink brush. Wet line on paper: run on twos, edge breathes every fourth frame, splashes stay where the foot struck. */
window.SCENE = (() => {
  const S = SPRITE, P = PAPER, DUR = 7.5, G = 640, H = 330, V = .209 * 330 / 2, E = 78; let st, A, X, m, b, hills, sun, ground, set, spl = [], mango, leaves, birds, gh = [];
  /* camera runs with the monkey, then settles on the pine while the monkey runs on */
  const cam = (f) => f < E - 26 ? V * f : f < E ? V * (E - 26) + V * 26 * (P.seg(f, E - 26, E) - P.seg(f, E - 26, E) ** 2 / 2) : V * (E - 26) + V * 13, END = V * (E - 13), PX = END + 640, MW = (f) => 330 + V * f, T0 = 118, T1 = 134;
  return { DUR, CUE: { E, T0, T1, pass: Math.round((END + 640 - 330) / V) }, async init(cv) {
    st = S.start(cv, 6); A = await S.load(D._files); X = A.tex; const add = (q) => { st.scene.add(q); return q; };
    hills = add(S.strip(X.strip, 1920, 0, { mix: [.895, .855, .765, .42] }));
    sun = add(S.prop(S.canvas(300, 300, (g) => { const r = g.createRadialGradient(140, 140, 20, 150, 150, 128); r.addColorStop(0, "rgba(226,92,66,.62)"); r.addColorStop(.86, "rgba(220,78,54,.82)"); r.addColorStop(.97, "rgba(206,62,44,.9)"); r.addColorStop(1, "rgba(206,62,44,0)"); g.fillStyle = r; g.beginPath(); g.arc(150, 150, 128, 0, 7); g.fill(); }), 190, 1, { py: .5 }));
    ground = [-700, 900, 2500, 4100].map((x, i) => [add(S.prop(X.ground, 82, 3)), x, i % 2]);
    set = [["grass1", 500, 80], ["rock", 1000, 200], ["bamboo", 1560, 430], ["grass2", 1840, 120], ["grass1", 2150, 85], ["bamboo", PX - 330, 330], ["grass2", PX - 190, 110], ["rock", PX + 470, 150]].map(([k, x, h]) => [add(S.prop(X[k], h, 4, { boil: 3 })), x]);
    set.push([add(S.prop(X.pine, 760, 4, { px: .78, boil: 3 })), PX + 250]);
    birds = [0, 1, 2].map(() => [add(S.prop(X.bird1, 78, 5, { py: .6 })), add(S.prop(X.bird2, 52, 5, { py: .4 }))]);
    b = add(S.actor(X.b, D.b, 300, 7, { boil: 5 })); mango = add(S.prop(X.mango, 74, 8, { py: .5 }));
    for (let i = 0; i < 12; i++) spl.push(add(S.prop(X.splash, 50, 6, { py: .5 })));
    for (let i = 0; i < 2; i++) gh.push(add(S.actor(X.m, D.m, H, 8, { mix: [.35, .33, .32, .55], soft: 3 }))); m = add(S.actor(X.m, D.m, H, 9, { boil: 5 }));
    leaves = [0, 1, 2, 3, 4, 5, 6].map((i) => add(S.prop(X.splash, 16 + i % 3 * 5, 8, { py: .5 })));
  }, draw(t) {
    const f = S.fr(t), c = cam(f), bk = Math.floor(f / 4), k = S.on(f, 2); hills.scroll(c * .3 + 300, 0); sun.put(770 - c * .02, 1290); sun.u.boil.value.x = bk;
    ground.forEach(([q, x, s]) => { q.put(x - c, G - 52); q.scale.x = s ? -1 : 1; }); const gust = P.seg(f, 84, 92) * (1 - P.seg(f, 108, 140));
    set.forEach(([q, x], i) => { q.put(x - c, G - (i === 8 ? 26 : 14), 1, gust * .012 * Math.sin(S.on(f, 2) * .9 + i)); q.u.boil.value.x = bk + i; });
    birds.forEach((Q, i) => { const s = 88 + i * 3, a = Math.max(0, f - s), wg = Math.floor(a / 3) % 2; Q.forEach((q, j) => q.show(f >= s && j === wg).put(PX - c + 20 + i * 70 - a * (9 + i), 1240 + i * 40 + a * (5 - i) + wg * 8, 1)); });
    const n = Math.floor(f / 2), mx = MW(k) - c + (f - k) * 0, on = mx < 1400; m.show(on).at(n).put(MW(f) - c, G - 10); m.u.boil.value.x = bk; gh.forEach((q, i) => { const p = n - 2 * (i + 1); q.show(on && p > 0).at(p).put(MW(f) - c - V * 2.0 * (i + 1), G - 10).fade(.22 - .1 * i); });
    /* a splash at every strike, dries in twelve frames */
    let si = 0; spl.forEach((q) => q.show(false)); for (let s = 0; s < 110; s += 8) if (f >= s && f < s + 14 && si < 12) { const a = (f - s) / 14, x = MW(s) + .17 * H - c; if (x < 1200) spl[si++].show(true).put(x + 14, G - 16 + 10 * Math.sin(a * 3), .5 + .9 * Math.min(1, a * 4), s, .35 + .4 * Math.min(1, a * 4)).fade(.75 * (1 - a * a)); }
    /* bear: asleep, wakes to the gust, looks up, catches */
    const bn = f < 86 ? 0 : f < 94 ? 1 : f < 104 ? 2 : f < 112 ? 3 : f < T1 - 1 ? 4 : f < T1 + 7 ? 5 : f < 164 ? 6 : 7; b.at(bn).put(PX - c, G - 14 + (bn === 0 ? 0 : 0), 1, 0, bn === 0 || bn > 5 ? 1 + .008 * Math.sin(f / 24 * Math.PI) : f - T1 >= 0 && f - T1 < 4 ? .95 : 1); b.u.boil.value.x = bk;
    const hang = [PX - c - 78, G + 640], hand = [PX - c - 34, G + 318]; let wob = gust * 7 * Math.sin(f * 1.1); if (f < T0) mango.show(true).put(hang[0] + wob, hang[1], .9, wob * .03); else { const a = P.clamp((f - T0) / (T1 - T0)); mango.show(f < T1 + 7).put(P.lerp(hang[0], hand[0], a), P.lerp(hang[1], hand[1], a * a), .9, a * 1.6); }
    leaves.forEach((q, i) => { const s = 90 + i * 4, a = (f - s) / 60; q.show(a > 0 && a < 1); if (a > 0 && a < 1) q.put(PX - c - 180 + i * 62 - a * 190 + 24 * Math.sin(a * 9 + i), G + 560 - a * 520, 1, a * 7 + i, .5).fade(.7 * (1 - a ** 4)); });
    st.show();
  } };
})();
