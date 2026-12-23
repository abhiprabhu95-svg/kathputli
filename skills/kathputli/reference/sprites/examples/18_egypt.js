/* 18 Egyptian wall. Everything is paint: no layers slide, the whole wall passes the lamp together. Drawings change on threes. */
window.SCENE = (() => {
  const S = SPRITE, P = PAPER, DUR = 7.5, N = 180, V = 15, G = 660; let st, w, m, b, A, goose, fish, water, dust, img;
  const RED = "#a8402c", BLUE = "#2f6f95", GRN = "#5f7d4a", YEL = "#d9a441", CRM = "#efe0bd", INK = "#33241c";
  const run = (f) => { const g = Math.max(0, f - 14); return V * (g < 12 ? g * g / 24 : g - 6); };
  const frieze = (g, W, H) => { const c = [RED, BLUE, YEL, GRN, CRM], n = 10, q = W / n; g.fillStyle = CRM; g.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { g.fillStyle = c[i % 5]; g.fillRect(i * q + 7, H * .1, q - 14, H * .42); g.fillStyle = c[(i + 2) % 5]; g.fillRect(i * q + 7 + q * .3, H * .1, q * .4 - 14, H * .42); g.fillStyle = c[(i + 3) % 5]; g.fillRect(i * q + q / 2 + 6, H * .64, q - 12, H * .22); if (i === n - 1) g.fillRect(-q / 2 + 6, H * .64, q - 12, H * .22); } g.fillStyle = INK; for (const y of [.03, .575, .93]) g.fillRect(0, H * y, W, H * .03); };
  const zig = (g, W, H) => { g.fillStyle = "#6fa3b5"; g.fillRect(0, 0, W, H); g.lineWidth = 9; g.lineJoin = "miter"; for (let r = 0; r < 12; r++) { g.strokeStyle = r % 2 ? "#2f6f95" : "#dfe6d8"; g.beginPath(); for (let i = -1; i <= 17; i++) g.lineTo(i * W / 16, H * (r + .5) / 12 + (i % 2 ? 11 : -11)); g.stroke(); } };
  return { DUR, CUE: {}, async init(cv) {
    st = S.start(cv, 5); A = await S.load(D._files); const X = A.tex;
    w = S.wall(st, X.wall, X.maps, { wallH: 1920, mean: [.6515, .507, .4293], body: .66, wear: .055, bump: 1.6, rake: .2, pool: [.5, .5, .6, 1.12] });
    const band = (fn, cw, ch, y, h, o) => { const n = Math.ceil(4300 / (h * cw / ch)); let last; const t = S.canvas(cw, ch, fn); for (let i = -1; i < n; i++) { last = S.prop(t, h, o, { px: 0 }).put(i * h * cw / ch, y); w.add(last); (band.all = band.all || []).push(last); } return h * cw / ch; };
    band(frieze, 1600, 260, 1590, 190, 1); band(frieze, 1600, 260, 262, 100, 1); band.all = []; const pw = band(zig, 1600, 400, 380, G - 380 - 10, 2); water = [band.all, pw];
    for (const y of [G - 6, 374]) for (let i = -1; i < 4; i++) w.add(S.prop(S.canvas(64, 8, (g) => { g.fillStyle = INK; g.fillRect(0, 0, 64, 8); }), 9, 3, { px: 0, uv: "" }).put(0, y)).scale.x = 80;
    const H = { palm1: 540, palm2: 470, papyrus: 380 }; [["palm1", 150], ["papyrus", 640], ["palm2", 1010], ["palm1", 1560], ["papyrus", 1900], ["palm2", 2240], ["palm1", 2760], ["papyrus", 3190]].forEach(([k, x]) => w.add(S.prop(X[k], H[k], 4).put(x, G)));
    [["lotus", 420], ["lotus", 1330], ["lotus", 1760], ["lotus", 2560], ["lotus", 3080]].forEach(([k, x]) => w.add(S.prop(X[k], 190, 6).put(x, 392)));
    fish = [["fish1", 250, 520, 105], ["fish3", 700, 430, 52], ["fish2", 900, 545, 78], ["fish1", 1560, 455, 100], ["fish2", 2050, 540, 78], ["fish3", 2330, 440, 52], ["fish1", 2900, 510, 105]].map(([k, x, y, h]) => [w.add(S.prop(X[k], h, 5, { py: .5 })), x, y]);
    goose = [0, 1, 2].map((i) => ["goose1", "goose2", "goose3"].map((k) => w.add(S.prop(X[k], 210 * A.img[k].height / 354 , 7, { py: k === "goose3" ? .28 : k === "goose1" ? .72 : .5 }))));
    b = w.add(S.actor(X.b, D.b, 440, 8, { reserve: 9 })); m = w.add(S.actor(X.m, D.m, 400, 9, { reserve: 9 })); w.add(b);
    dust = S.dust(st, 16, 0xffe2b0);
  }, draw(t) {
    const f = S.fr(t), d = run(f), k = S.on(f, 3), dk = run(k);
    m.go(dk, 1).put(236 + d, G - 2); const bd = dk * .87; b.go(bd, 1).put(850 + d - (d * .13), G - 2); w.guard([240, G + 200, 190, 250], [880 - d * .13, G + 230, 240, 270]);
    const zs = -(Math.floor(f / 3) % 4) * water[1] / 32; water[0].forEach((q, i) => q.put((i - 1) * water[1] + zs * (f > 14 ? 1 : 0), 382));
    const q4 = S.on(Math.max(0, f - 14), 4); fish.forEach(([q, x, y], i) => q.put(x + q4 * (1.6 + i % 3 * .5), y + (Math.floor(q4 / 4) % 4 < 2 ? 0 : 5)));
    const gk = S.on(Math.max(0, f - 30), 3); goose.forEach((G3, i) => { const wing = [0, 1, 2, 1][(Math.floor(gk / 3) + i) % 4]; G3.forEach((q, j) => q.show(j === wing).put(-330 + d + gk * 10 - i * 215, 1330 + (i === 1 ? 95 : i === 2 ? -40 : 0) + [6, 0, -6, 0][(Math.floor(gk / 3) + i) % 4])); });
    w.draw(d); dust(t, d); st.show();
  } };
})();
