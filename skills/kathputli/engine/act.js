/* Acting from a voice line. ACT.make(lips, {at}) -> mouth, voice level and word times in film time. Pure functions of time. */
(function () {
  const A = {}, P = PAPER;
  A.make = (lips, o = {}) => {
    const at = o.at || 0, M = lips.mouth, W = lips.words;
    return {
      at, end: at + lips.dur, words: W.map(([w, a, b, l]) => ({ w, a: a + at, b: b + at, loud: l })),
      /* mouth shape on this frame; X (rest) before, after and in silences */
      mouth(t) { const u = t - at + 1e-4; let s = "X"; for (const [a, m] of M) { if (a <= u) s = m; else break; } return u < 0 || u > lips.dur ? "X" : s; },
      level(t) { const u = Math.round((t - at) * 100); let v = 0; for (let k = -4; k <= 4; k++) v += lips.env[u + k] || 0; return v / 9; },
      /* nth word (from 0): its start in film time */
      word(n) { return W[n][1] + at; },
    };
  };
  /* small nod that peaks on each stressed word: list of [time, size] */
  A.nods = (t, list) => list.reduce((v, [c, s]) => { const x = t - c; return v + s * (x < -0.17 || x > 0.42 ? 0 : x < 0 ? P.smooth((x + 0.17) / 0.17) : 1 - P.smooth(x / 0.42)); }, 0);
  /* lids: shut 2 frames. list of times */
  A.blink = (t, list, len = 0.125) => list.some((b) => t >= b - 1e-3 && t < b + len - 1e-3);
  /* pose to pose with holds: [[time it lands, value, move length]], a dip against the move first, a little past the mark, then settle */
  A.pose = (t, ks, o = {}) => {
    const ant = o.ant ?? 0.12, over = o.over ?? 0.06, arr = (v) => (Array.isArray(v) ? v : [v]); let cur = arr(ks[0][1]);
    for (let i = 1; i < ks.length; i++) {
      const [T, v, len = 0.3] = ks[i], to = arr(v), a = T - len; if (t <= a) break;
      const u = (t - a) / len, d = to.map((q, j) => q - cur[j]);
      if (u < 1) { const k = u < 0.28 ? -ant * Math.sin(Math.PI * u / 0.56) : P.lerp(-ant, 1 + over, P.inOut((u - 0.28) / 0.72)); cur = cur.map((c, j) => c + d[j] * k); break; }
      const s = Math.min(1, (t - T) / 0.25); cur = to.map((q, j) => q + d[j] * over * (1 - P.smooth(s)));
    }
    return cur.length === 1 ? cur[0] : cur;
  };
  /* breath never stops: about 1 every 3.4 s, quick in, slow out */
  A.breath = (t, rate = 3.4) => { const u = (t / rate) % 1; return u < 0.38 ? P.smooth(u / 0.38) : 1 - P.smooth((u - 0.38) / 0.62); };
  window.ACT = A;
})();
