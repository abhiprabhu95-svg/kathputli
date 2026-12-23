/* 21 Street cartoon. Bold outline, run on twos, action on ones, four depths. */
window.SCENE = (() => {
  const S = SPRITE, P = PAPER, DUR = 7.5, G = 560, V = 39; let st, A, X, m, j, b, far, mid, near, shM, shB, crates, cat, dust = [], pig, fg, props;
  const cam = (f) => V * f, CR = [2300, 4560, 6480], BX = (f) => 755 + 26 * Math.sin(f / 24 * 1.1), MX = (f) => 285 + 55 * P.smooth(P.seg(f, 0, 150));
  /* frame at which a figure at screen x meets a crate at wall x: jump is centred on it */
  const meet = (cx, sx) => { for (let f = 0; f < 200; f++) if (sx(f) + cam(f) >= cx) return f; return 999; };
  const LB = CR.map((x) => meet(x, BX)), LM = CR.map((x) => meet(x, MX));
  const hopB = (f) => { for (const c of LB) { const k = (f - (c - 9)) / 18; if (k > -.23 && k < 1.35) return k; } return null; }, hopM = (f) => { for (const c of LM) { const k = (f - (c - 9)) / 18; if (k > -.12 && k < 1.12) return k; } return null; };
  return { DUR, CUE: { LB, LM }, async init(cv) {
    st = S.start(cv, 6); A = await S.load(D._files); X = A.tex; const add = (q) => { st.scene.add(q); return q; };
    add(S.field(600, 1920, 0xf8d6bc, 0xfdeed6, 0));
    far = add(S.strip(X.strip, 1000, 1, { bot: .8, mix: [.93, .72, .6, .72], soft: 1.4, shift: 1400 })); mid = add(S.strip(X.strip, 1330, 2, {}));
    /* near pavement and road, drawn flat to match */
    near = add(S.prop(S.canvas(1200, 480, (g) => { g.fillStyle = "#e6cfb0"; g.fillRect(0, 0, 1200, 300); g.fillStyle = "#dcc3a2"; g.fillRect(0, 150, 1200, 150); g.strokeStyle = "#a88b6c"; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 300 + 60, 0); g.lineTo(i * 300 - 60, 300); g.stroke(); } g.beginPath(); g.moveTo(0, 122); g.lineTo(1200, 122); g.stroke(); g.fillStyle = "#b9a48f"; g.fillRect(0, 300, 1200, 56); g.fillStyle = "#4a3a34"; g.fillRect(0, 297, 1200, 5); g.fillRect(0, 354, 1200, 6); for (let i = 0; i < 4; i++) g.fillRect(i * 300 + 20, 300, 4, 56); g.fillRect(0, 0, 1200, 5); g.fillStyle = "#8d857b"; g.fillRect(0, 360, 1200, 120); }, true), 480 * 1.2, 3, { px: 0, head: "uniform float sx;", u: { sx: { value: 0 } }, uv: "q.x += sx;" })); 
    add(S.field(-20, 134, 0x8d857b, 0x7f776e, 3));
    props = [["hydrant", 900, 150], ["plant", 1500, 150], ["drum", 3260, 200], ["plant", 3520, 140], ["plant", 5450, 150], ["hydrant", 5900, 150], ["plant", 7000, 150], ["drum", 7350, 200]].map(([k, x, h]) => [add(S.prop(X[k], h, 5)), x, G + 74]);
    crates = CR.map((x) => [add(S.contact(420, 40, 0x7a5a48, .4, 6)), add(S.prop(X.crates, 150, 7)), x]);
    cat = [add(S.prop(X.cat1, 170, 8)), add(S.prop(X.cat2, 185, 8)), CR[1] + 330]; pig = [0, 1, 2, 3].map(() => [add(S.prop(X.pigeon1, 105, 8, { py: .6 })), add(S.prop(X.pigeon2, 88, 8, { py: .4 }))]);
    shB = add(S.contact(330, 44, 0x7a5a48, .5, 9)); shM = add(S.contact(240, 38, 0x7a5a48, .5, 9)); b = add(S.actor(X.b, D.b, 405, 10)); m = add(S.actor(X.m, D.m, 400, 11)); j = add(S.actor(X.j, D.j, 400, 11));
    for (let i = 0; i < 10; i++) dust.push(add(S.prop(X.dust, 70, 12, { py: .7 })));
    fg = [["plant", 3100, 560], ["plant", 7200, 620], ["plant", 11200, 560]].map(([k, x, h]) => [add(S.prop(X[k], h, 20, { mix: [.13, .08, .09, .82], soft: 3.6 })), x]);
  }, draw(t) {
    const f = S.fr(t), c = cam(f), bx = BX(f), mx = MX(f), k2 = S.on(f, 2);
    far.scroll(c * .12, 700); mid.scroll(c * .4, 640); near.u.sx.value = (c % 1440) / 1440; near.put(-60, 128);
    props.forEach(([q, x, y]) => q.put(x - c, y)); crates.forEach(([s, q, x]) => { s.put(x - c, G + 2); q.put(x - c, G - 2); });
    /* bear on the board */
    const h = hopB(f), air = h === null ? 0 : P.clamp(h) * (1 - P.clamp(h)) * 4 * 235; let bn = Math.floor(f / 8) % 2; if (h !== null) bn = h < 0 ? 4 : h < 1 ? 5 : 6; else if (LB.some((q) => f > q + 13 && f < q + 30)) bn = 3; if (f > LM[2] + 13) bn = 7; else if (f > LM[1] - 14 && f < LM[1] + 12 && h === null) bn = 2;
    b.at(bn).put(bx, G - 8 + air - (bn === 5 ? D.b.air[5] * 405 : 0) + (h === null && f % 6 < 2 ? 2 : 0)); shB.put(bx, G - 6, 1 - air / 500).fade(1 - air / 380);
    /* monkey: run drawings from ground covered, jump on its own sheet */
    const q = hopM(f), jump = q !== null; let y = 0; m.show(!jump); j.show(jump);
    if (jump) { const kk = P.clamp(q); y = kk * (1 - kk) * 4 * 215; const n = q < 0 ? 2 : q < .3 ? 3 : q < .66 ? 4 : q < 1 ? 5 : 6; j.at(n).put(mx, G - 6 + y - D.j.air[n] * 400); } else { const r = LM.reduce((a, z) => (f > z + 9 ? z + 11 : a), 0); m.at(Math.floor((f - r) / 2) + (r ? 1 : 0)).put(mx, G - 6); }
    const up = jump ? y : D.m.air[m.n] * 400; shM.put(mx, G - 6, 1 - up / 500).fade(1 - up / 380);
    /* puffs: left behind on the pavement */
    const ev = []; LB.forEach((z) => ev.push([z + 9, BX(z + 9) - 60], [z + 9, BX(z + 9) + 120])); LM.forEach((z) => ev.push([z - 9, MX(z - 9) - 30], [z + 9, MX(z + 9) + 10], [z + 10, MX(z + 9) + 80])); for (let s = 0; s < 180; s += 16) ev.push([s, MX(s) + 10]);
    const live = ev.filter(([s]) => f >= s && f < s + 9).slice(0, dust.length); dust.forEach((d, i) => { const e = live[i]; d.show(!!e); if (e) { const a = S.on(f - e[0], 2) / 9; d.put(e[1] - V * (f - e[0]) * .92, G + 6 + a * 26, .45 + a * .75).fade(1 - a * a); } });
    /* cat: asleep until the board goes over */
    const cf = LB[1] + 4, cx = cat[2] - c, ck = P.clamp((f - cf) / 16); cat[0].show(f < cf).put(cx, G + 14); const c2 = P.clamp((f - cf - 18) / 10); cat[1].show(f >= cf).put(cx + ck * 40 + c2 * 90, G + 14 + ck * (1 - ck) * 4 * 330 + c2 * (1 - c2) * 4 * 90, 1, ck < 1 ? .35 * Math.sin(ck * Math.PI) : 0);
    pig.forEach((Q, i) => { const s = 14 + i * 3, a = Math.max(0, f - s), wg = Math.floor(a / 2) % 2; Q.forEach((z, n) => z.show(n === wg).put(1090 + i * 80 - c * (a ? 1 : 1) + a * (46 + i * 5), G + 60 + i % 2 * 16 + a * a * .55 + a * (9 + i * 2))); });
    fg.forEach(([z, x]) => z.put(x - c * 1.67, -170));
    st.show();
  } };
})();
