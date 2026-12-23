/* 19 Haveli fresco. The wall runs past; the bear pedals, the monkey chases. Drawings on twos and threes, picked from ground covered. */
window.SCENE = (() => {
  const S = SPRITE, P = PAPER, DUR = 7.5, V = 32, G = 650; let st, w, m, b, A, X, par, train, smoke, dust;
  const run = (f) => { const g = Math.max(0, f - 12); return V * (g < 12 ? g * g / 24 : g - 6); };
  return { DUR, CUE: {}, async init(cv) {
    st = S.start(cv, 5); A = await S.load(D._files); X = A.tex;
    w = S.wall(st, X.wall, X.maps, { wallH: 1920, mean: [.6515, .507, .4293].map((v, i) => [.68, .52, .33][i]), body: .7, wear: .045, bump: .8, rake: .15, pool: [.5, .52, .66, 1.1], yaw: .025 });
    const line = (y, h, c) => { const q = w.add(S.prop(S.canvas(64, 8, (g) => { g.fillStyle = c; g.fillRect(0, 0, 64, 8); }), h, 3, { px: 0 }).put(-200, y)); q.scale.x = 7000 / (h * 8); };
    const tw = 190 * 436 / 439; for (let i = -1; i < 36; i++) w.add(S.prop(X.tile, 190, 1, { px: 0 }).put(i * (tw - 3), 1600));
    const nw = 330 * 332 / 558; for (let i = -1; i < 36; i++) w.add(S.prop(X.niche, 330, 1, { px: 0 }).put(i * (nw - 4), 210));
    line(1588, 9, "#7d2f28"); line(1572, 6, "#2c3f66"); line(1794, 9, "#7d2f28"); line(556, 7, "#2c3f66"); line(570, 10, "#7d2f28"); line(G - 14, 10, "#7d2f28"); line(G - 26, 5, "#2c3f66"); line(1342, 5, "#8b6a48");
    [["mango", 60, 410], ["bush", 420, 180], ["banyan", 800, 440], ["elephant", 1330, 290], ["mango", 1830, 410], ["bush", 2140, 190], ["banyan", 2480, 440], ["mango", 2960, 410], ["elephant", 3480, 290], ["bush", 3830, 180], ["banyan", 4160, 440], ["mango", 4680, 410], ["bush", 5020, 180], ["banyan", 5400, 440], ["mango", 5900, 410]].forEach(([k, x, h]) => w.add(S.prop(X[k], h, 4).put(x, G + 200)));
    line(G + 192, 4, "#8b6a48");
    train = [w.add(S.prop(X.engine, 170, 5, { px: 0 })), ...[0, 1, 2].map(() => w.add(S.prop(X.coach, 170 * 234 / 386, 5, { px: 0 })))];
    par = [0, 1, 2, 3].map(() => ["parrot1", "parrot2", "parrot3"].map((k) => w.add(S.prop(X[k], 150 * A.img[k].height / 391, 7, { py: { parrot1: .72, parrot2: .5, parrot3: .3 }[k] }))));
    b = w.add(S.actor(X.b, D.b, 470, 8, { reserve: 9 })); m = w.add(S.actor(X.m, D.m, 370, 9, { reserve: 9 })); dust = S.dust(st, 12, 0xfff0cf);
  }, draw(t) {
    const f = S.fr(t), d = run(f), k = S.on(f, 2), dk = run(k), P2 = Math.PI * 2;
    m.go(dk, 0).put(225 + d + 30 * Math.sin(t * .8), G); b.at(Math.floor(dk / 96)).put(735 + d + 22 * Math.sin(t * .7 + 1), G);
    w.guard([240 + 30 * Math.sin(t * .8), G + 190, 200, 240], [745 + 22 * Math.sin(t * .7 + 1), G + 240, 270, 280]); const tx = 1500 + d * .55 - S.on(f, 2) * 4; let x = tx; train.forEach((q) => { q.put(x, 1346 + (Math.floor(f / 4) % 2 ? 0 : 1.5)); x += q.w - 4; });
    par.forEach((Q, i) => { const s = 74 + i * 5, k3 = S.on(Math.max(0, f - s), 3), up = f >= s, wing = up ? [0, 1, 2, 1][(k3 / 3 + i) % 4] : 1, bx = 2380 + i * 74, by = 1110 + [0, 46, 20, 60][i]; Q.forEach((q, j) => q.show(j === wing && (up)).put(bx + k3 * (33 + i * 2), by + k3 * (4.4 - i * .7) + [8, 0, -8, 0][(k3 / 3 + i) % 4])); });
    w.draw(d); dust(t, d); st.show();
  } };
})();
