// Draws the palette-indexed art sprites into the pixel buffer. Same code in node and the browser.
(function (g) {
  const { W, H, rgb } = g.E, { pal, s: S } = g.SPRITES;
  const cache = {}, fade = { a: 1, inv: false }, E = g.E;
  const bytes = (b64) => typeof atob === "function"
    ? Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
    : new Uint8Array(Buffer.from(b64, "base64"));
  const get = (n) => { if (!S[n]) throw new Error("no sprite " + n); return cache[n] || (cache[n] = { ...S[n], px: bytes(S[n].d) }); };

  // draw sprite n with its anchor (ax, ay; default: feet) at screen x,y, rotated about that anchor.
  // Returns a function mapping a sprite pixel to the screen.
  function sprite(n, x, y, o = {}) {
    const sp = get(n), rot = o.rot || 0, k = o.s || 1, kx = k*(o.sx || 1), ky = k*(o.sy || 1), tint = o.tint;
    const ax = o.center ? sp.w / 2 : sp.ax, ay = o.center ? sp.h / 2 : sp.h - 1;
    const c = Math.cos(rot), s = Math.sin(rot);
    const at = (u, v) => [x + (u - ax) * kx * c - (v - ay) * ky * s, y + (u - ax) * kx * s + (v - ay) * ky * c];
    const P = [at(0, 0), at(sp.w, 0), at(0, sp.h), at(sp.w, sp.h)];
    const x0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[0])))), x1 = Math.min(W - 1, Math.ceil(Math.max(...P.map((p) => p[0]))));
    const y0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...P.map((p) => p[1]))));
    for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
      const dx = X - x, dy = Y - y;
      const u = Math.floor((dx * c + dy * s) / kx + ax + 0.5), v = Math.floor((-dx * s + dy * c) / ky + ay + 0.5);
      if (u < 0 || v < 0 || u >= sp.w || v >= sp.h) continue;
      const i = sp.px[v * sp.w + u];
      if (!i) continue;
      if (fade.a < 1) { const d = E.th(X, Y); if (fade.inv ? d < 1 - fade.a : d >= fade.a) continue; }
      const col = pal[i - 1], j = (Y * W + X) * 3;
      for (let q = 0; q < 3; q++) rgb[j + q] = tint ? col[q] + (tint[q] - col[q]) * tint[3] : col[q];
    }
    return at;
  }
  g.PIX = { sprite, info: get, fade };
})(typeof window !== "undefined" ? window : globalThis);
