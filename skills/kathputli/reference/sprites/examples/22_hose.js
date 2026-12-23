/* 22 Rubber hose. One step per beat at 120 a minute; everything alive bends its knees on it. */
window.SCENE = (() => {
  const S = SPRITE, P = PAPER, DUR = 7.5, G = 600, B = 12, V = 45 / 3; let st, A, X, m, b, hill, ground, mango, set, moon, clouds, sh, fgs, birds;
  /* bounce: lowest just after the beat, tallest half way */
  const bob = (f, off = 0) => { const k = (((f + off) % B) + B) % B / B; return Math.cos((k - .12) * Math.PI * 2); };
  const PALM = [[.40, .555], [.38, .345], [.40, .68], [.41, .79], [.40, .555], [.38, .345], [.40, .68], [.41, .79]];
  return { DUR, CUE: {}, async init(cv) {
    st = S.start(cv, 6); A = await S.load(D._files); X = A.tex; const add = (q) => { st.scene.add(q); return q; };
    add(S.field(0, 1920, 0xc9c6bc, 0xefece2, 0)); hill = add(S.strip(X.strip, 1500, 1, { bot: .80, fTop: .2, fBot: .02 })); ground = add(S.strip(X.floor, 690, 4, { fTop: .1 })); add(S.field(-20, 60, 0x8f8a80, 0x6d6961, 3));
    moon = add(S.prop(X.moon, 330, 2, { py: .5 })); clouds = [[180, 1500, 150, .05], [540, 1280, 105, .08], [1420, 1560, 130, .06]].map(([x, y, h, r]) => [add(S.prop(X.cloud, h, 2)), x, y, r]);
    set = [["tree1", 130, 560, 5], ["house", 760, 520, 5], ["tree2", 1240, 600, 5], ["tree1", 1720, 540, 5], ["house", 2300, 500, 5], ["tree2", 2760, 620, 5]].map(([k, x, h, o]) => [add(S.prop(X[k], h, o, { mix: [.86, .85, .8, .3] })), x, G + 130, .72, k]);
    set.push(...[["flower1", 420, 165], ["mushroom", 700, 125], ["flower2", 1040, 160], ["fence", 1330, 165], ["flower1", 1620, 170], ["flower2", 1790, 150], ["mushroom", 2080, 135], ["flower1", 2420, 165], ["fence", 2700, 165], ["flower2", 2980, 160], ["mushroom", 3240, 130]].map(([k, x, h]) => [add(S.prop(X[k], h, 6)), x, G + 52, 1, k]));
    birds = add(S.prop(X.bird, 150, 7)); sh = [add(S.contact(330, 40, 0x4a463f, .5, 7)), add(S.contact(260, 34, 0x4a463f, .5, 7))];
    b = add(S.actor(X.b, D.b, 500, 9)); mango = add(S.prop(X.mango, 118, 10, { py: .62 })); m = add(S.actor(X.m, D.m, 430, 11));
    fgs = [["flower2", 900, 620], ["mushroom", 2600, 520], ["flower1", 4100, 620]].map(([k, x, h]) => [add(S.prop(X[k], h, 20, { mix: [.09, .085, .08, .8], soft: 3.4 })), x]);
  }, draw(t) {
    const f = S.fr(t), c = V * f, n = Math.floor(f / 3), bx = 860 - f * 1.55, mx = 215 + 8 * Math.sin(t);
    hill.scroll(c * .3, 200 + 1500 * .2); ground.scroll(c, 12);
    set.forEach(([q, x, y, r, k], i) => { const a = k === "house" ? .025 : k === "fence" ? 0 : k.startsWith("tree") ? .045 : .09, z = bob(S.on(f, 1), i * 0); q.put(x - c * r, y, 1 + a * z * .6, k.startsWith("flower") ? .1 * Math.sin(f / 24 * Math.PI * 2 + i) : 0, 1 - a * z); });
    moon.put(850, 1560 + 8 * bob(f), 1, .06 * Math.sin(f / 24 * Math.PI)); clouds.forEach(([q, x, y, r], i) => q.put(x - c * r * 1.2, y, 1 + .02 * bob(f, 6), 0, 1 - .03 * bob(f, 6)));
    b.at(n).put(bx, G); m.at(n + 4).put(mx, G); sh[0].put(bx + 10, G + 2); sh[1].put(mx + 10, G + 2);
    /* mango: in the palm for drawings 8 1 2 3, thrown as the hand is highest */
    const cyc = ((f - 9) % 24 + 24) % 24, palm = (g) => { const i = ((Math.floor(g / 3) % 8) + 8) % 8, x = 860 - g * 1.55; return [x + PALM[i][0] * 500, G + PALM[i][1] * 500 + 34]; }; const f0 = f - cyc;
    if (cyc < 12) { const a = palm(f0), z = palm(f0 + 12), p = S.arc(a, z, 250, cyc / 12); mango.put(p[0], p[1], 1, cyc / 12 * Math.PI * 2); } else { const p = palm(f), sq = cyc < 15 ? .86 : 1; mango.put(p[0], p[1], 1 / Math.sqrt(sq), 0, sq); }
    const bi = f % B < 6 ? 0 : 1; birds.put(1330 - c + 4, G + 52 + 150, 1 + .05 * bob(f), 0, 1 - .07 * bob(f)); birds.scale.x *= 1;
    fgs.forEach(([q, x], i) => q.put(x - c * 1.6, -190, 1, .05 * Math.sin(f / 12 * Math.PI)));
    st.show();
  } };
})();
