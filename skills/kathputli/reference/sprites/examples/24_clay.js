/* 24 Clay. Shot on twos: camera, set and puppets all move only when a new photograph is taken. */
window.SCENE = (() => {
  const S = SPRITE, P = PAPER, DUR = 7.5, G = 640, H = 430, CYC = [2, 4, 2, 4, 2, 4, 2, 4], TOT = 24, V = .1 * H * 8 / TOT; let st, A, X, sky, hills, ground, set, clouds, m, b, sh, mango, bird, fg;
  const pose = (f) => { let r = ((f % TOT) + TOT) % TOT; for (let i = 0; i < 8; i++) { r -= CYC[i]; if (r < 0) return i; } }, ST = [1500, 2900], BX = (f) => 640 + 10 * Math.sin(f / 30);
  const bump = (f) => { let y = 0; ST.forEach((x) => { const d = (x - (V * f + BX(f) + 300)) / 60; if (Math.abs(d) < 1) y = 16 * (1 - d * d); }); return y; }, BF = ST.map((x) => { for (let f = 0; f < 200; f += 2) if (V * f + BX(f) + 300 > x) return f; return 999; });
  return { DUR, CUE: { BF }, async init(cv) {
    st = S.start(cv, 6); A = await S.load(D._files); X = A.tex; const add = (q) => { st.scene.add(q); return q; };
    hills = add(S.strip(X.strip, 1760, 1, { bot: .81 })); add(S.field(1800, 1940, 0xa9cfdd, 0xa9cfdd, 0)); ground = add(S.strip(X.floor, 800, 4, { fTop: .02 }));
    const pr = (k, h, o, z) => { const sd = add(S.prop(X[k], h, o - .5, { mix: [.012, .035, .015, 1], soft: 3.4 }).fade(.42)), q = add(S.prop(X[k], h, o, z)); q.sd = sd; return q; };
    clouds = [["cloud1", 260, 1560, 170, .06], ["cloud2", 960, 1400, 150, .09], ["cloud1", 1560, 1600, 140, .07]].map(([k, x, y, h, r]) => [pr(k, h, 2), x, y, r]);
    set = [["tree1", 190, 520, 170, .62], ["tree3", 560, 330, 170, .62], ["tree2", 1010, 560, 170, .62], ["bush", 1300, 170, 160, .62], ["tree1", 1640, 540, 170, .62], ["tree3", 2020, 340, 170, .62], ["tree2", 2360, 560, 170, .62], ["tree1", 2760, 520, 170, .62]].map(([k, x, h, y, r]) => [pr(k, h, 5), x, G + y - 40, r, k]);
    set.push(...[["flower1", 150, 130, 60], ["grass", 420, 95, 50], ["flower2", 860, 130, 62], ["flower3", 1130, 125, 56], ["bush", 1720, 130, 66], ["flower1", 1950, 130, 58], ["grass", 2180, 95, 52], ["flower2", 2420, 135, 60], ["flower3", 2560, 125, 54], ["flower1", 3120, 130, 60]].map(([k, x, h, y]) => [pr(k, h, 6), x, G + y, 1, k])); ST.forEach((x) => set.push([pr("stones", 54, 7), x, G + 16, 1, "stones"]));
    bird = pr("bird", 105, 7); sh = [add(S.contact(620, 60, 0x1c3a1c, .55, 7.5)), add(S.contact(250, 46, 0x1c3a1c, .55, 7.5))];
    b = add(S.actor(X.b, D.b, H, 9)); mango = add(S.prop(X.mango, 74, 8.5, { py: .5 })); m = add(S.actor(X.m, D.m, 400, 11));
    fg = [["grass", 700, 420], ["flower3", 2300, 600], ["grass", 3900, 420]].map(([k, x, h]) => [add(S.prop(X[k], h, 20, { mix: [.03, .09, .04, .72], soft: 3.2 })), x]);
  }, draw(t) {
    const f = S.on(S.fr(t), 2), c = V * f, put = (q, x, y, s, r, sy) => { q.put(x, y, s, r, sy); if (q.sd) { q.sd.position.set((x + 16) * 1e-3, (y - 12) * 1e-3, 0); q.sd.scale.copy(q.scale); q.sd.rotation.z = r || 0; } };
    hills.scroll(c * .3, 510); ground.scroll(c, -6);
    clouds.forEach(([q, x, y, r], i) => put(q, x - c * r, y + (Math.floor(f / 8 + i) % 2) * 3, 1, 0)); const jig = (i) => (P.hash(Math.floor(f / 2) * 3.1 + i) - .5);
    set.forEach(([q, x, y, r, k], i) => put(q, x - c * r, y, 1, k === "stones" ? 0 : (k[0] === "f" || k === "grass" ? .05 * Math.sin(f / 9 + i) : .008 * jig(i))));
    const up = bump(f), bx = BX(f); b.at(pose(f)).put(bx, G + up * .5, 1, up * .0012); m.at(pose(f + 6)).put(190 + 14 * Math.sin(f / 40), G - 14); sh[0].put(bx + 120, G - 2); sh[1].put(196, G - 14);
    /* the stone kicks one mango out of the cart and it drops back in */
    let on = false; BF.forEach((s) => { const a = (f - s) / 20; if (a >= 0 && a <= 1) { const p = S.arc([bx + 215, G + 200], [bx + 235, G + 200], 300, a); mango.show(true).put(p[0], p[1], 1, -a * Math.PI * 2); on = true; } }); if (!on) mango.show(false);
    const hopk = Math.floor(f / 6) % 4; put(bird, 1130 - c * .62, G + 130 + 330 * 0 + (hopk === 1 ? 14 : 0), 1, 0);
    fg.forEach(([q, x], i) => q.put(x - c * 1.6, -120, 1, .03 * Math.sin(f / 10 + i))); st.show();
  } };
})();
