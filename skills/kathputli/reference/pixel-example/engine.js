// Tiny pixel rasteriser in the nineties-kid look: flat palette, 4 dithered tones, ink lines.
// Pure functions only, so the browser render and the node preview give identical frames.
(function (g) {
  const W = 270, H = 480;
  const PAL = {
    ink: [25,20,18], skin: [236,168,124], copper: [196,92,40], teal: [28,150,142], ochre: [217,150,38],
    steel: [170,178,186], dark: [62,56,66], white: [247,243,232], brown: [122,76,44], blue: [46,100,176],
    red: [196,48,44], gold: [246,190,30], yellow: [255,222,50], green: [60,140,80], lime: [130,200,60],
    purple: [112,70,150], pink: [231,120,160], sand: [214,172,104], stone: [150,140,130], night: [34,40,78],
    shirt: [96,110,128], jeans: [58,84,124], quilt: [150,100,140], mauve: [186,140,120], shadow: [20,22,40],
  };
  const NAMES = Object.keys(PAL), IDX = Object.fromEntries(NAMES.map((n, i) => [n, i]));
  const bay = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map((v) => (v + 0.5) / 16);
  const th = (x, y) => bay[((y & 3) << 2) | (x & 3)];
  const rgb = new Uint8ClampedArray(W * H * 3);
  const col = new Uint8Array(W * H), ton = new Float32Array(W * H), id = new Int16Array(W * H);
  let nid = 1, mat = [1,0,0,1,0,0];

  const mul = (m, n) => [m[0]*n[0]+m[2]*n[1], m[1]*n[0]+m[3]*n[1], m[0]*n[2]+m[2]*n[3], m[1]*n[2]+m[3]*n[3], m[0]*n[4]+m[2]*n[5]+m[4], m[1]*n[4]+m[3]*n[5]+m[5]];
  const stack = [];
  const push = (x = 0, y = 0, rot = 0, sx = 1, sy = sx) => {
    stack.push(mat);
    const c = Math.cos(rot), s = Math.sin(rot);
    mat = mul(mat, [c*sx, s*sx, -s*sy, c*sy, x, y]);
  };
  const pop = () => { mat = stack.pop(); };
  const tp = ([x, y]) => [mat[0]*x + mat[2]*y + mat[4], mat[1]*x + mat[3]*y + mat[5]];
  const sc = () => Math.hypot(mat[0], mat[1]);

  // ---- sprite shapes (get ink lines) ----
  const plot = (x, y, c, t, i) => { const k = y * W + x; col[k] = c + 1; ton[k] = t; id[k] = i; };
  // capsule from a to b with radii r0..r1, lit from the upper left
  function limb(a, b, r0, r1, name, base = 2, part) {
    const i = part || nid++, c = IDX[name], s = sc();
    const [ax, ay] = tp(a), [bx, by] = tp(b), ra = r0 * s, rb = r1 * s, R = Math.max(ra, rb);
    const dx = bx - ax, dy = by - ay, L = dx*dx + dy*dy || 1e-6;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - R)); y <= Math.min(H-1, Math.ceil(Math.max(ay, by) + R)); y++)
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(W-1, Math.ceil(Math.max(ax, bx) + R)); x++) {
        let u = ((x-ax)*dx + (y-ay)*dy) / L; u = u < 0 ? 0 : u > 1 ? 1 : u;
        const px_ = x - ax - dx*u, py = y - ay - dy*u, r = ra + (rb-ra)*u;
        if (Math.hypot(px_, py) > r) continue;
        const lit = (-0.6*px_ - 0.8*py) / (r || 1);
        plot(x, y, c, base + lit * 0.9, i);
      }
    return i;
  }
  const ball = (p, r, name, base, part) => limb(p, p, r, r, name, base, part);
  function poly(pts, name, base = 2, part, grad = 0.9) {
    const i = part || nid++, c = IDX[name], P = pts.map(tp);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H-1, Math.ceil(y1)); y++) {
      const xs = [];
      for (let k = 0; k < P.length; k++) {
        const [ax, ay] = P[k], [bx, by] = P[(k+1) % P.length];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y-ay)/(by-ay)*(bx-ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.max(0, Math.ceil(xs[k])); x <= Math.min(W-1, Math.floor(xs[k+1])); x++) {
          const u = (x - x0) / (x1 - x0 || 1), v = (y - y0) / (y1 - y0 || 1);
          plot(x, y, c, base + (0.5 - (u + v) / 2) * grad * 2, i);
        }
    }
    return i;
  }
  const clearSprites = () => { col.fill(0); id.fill(0); nid = 1; };
  const tone = (c, i) => i <= 0 ? [c[0]*0.45, c[1]*0.45, c[2]*0.5] : i === 1 ? [c[0]*0.72, c[1]*0.72, c[2]*0.76] : i === 2 ? c : [c[0]+(255-c[0])*0.38, c[1]+(255-c[1])*0.38, c[2]+(255-c[2])*0.38];
  const set = (x, y, r, gg, b) => { const k = (y*W + x) * 3; rgb[k] = r; rgb[k+1] = gg; rgb[k+2] = b; };
  // composite the sprite layer over the picture; tint = [r,g,b,amount] lights the figure from its world
  function flush(tint) {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const k = y*W + x;
        if (col[k]) {
          let t = ton[k]; const f = Math.floor(t); t = f + (t - f > th(x, y) ? 1 : 0);
          let c = tone(PAL[NAMES[col[k]-1]], Math.max(0, Math.min(3, t)));
          if ((x < W-1 && col[k+1] && id[k+1] !== id[k]) || (y < H-1 && col[k+W] && id[k+W] !== id[k])) c = PAL.ink;
          if (tint) c = [c[0]+(tint[0]-c[0])*tint[3], c[1]+(tint[1]-c[1])*tint[3], c[2]+(tint[2]-c[2])*tint[3]];
          set(x, y, c[0], c[1], c[2]);
        } else if ((x > 0 && col[k-1]) || (x < W-1 && col[k+1]) || (y > 0 && col[k-W]) || (y < H-1 && col[k+W])) set(x, y, ...PAL.ink);
      }
    clearSprites();
  }
  // ---- direct drawing (no ink): skies, scenery, light ----
  const px = (x, y, c, a = 1) => {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    if (a < 1 && a <= th(x, y)) return;
    set(x, y, c[0], c[1], c[2]);
  };
  const add = (x, y, c, a) => {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const k = (y*W + x) * 3, q = Math.floor(a * 6 + th(x, y)) / 6;
    rgb[k] += c[0]*q; rgb[k+1] += c[1]*q; rgb[k+2] += c[2]*q;
  };
  const glow = (cx, cy, r, c, a = 1) => {
    for (let y = Math.max(0, cy-r|0); y <= Math.min(H-1, cy+r|0); y++)
      for (let x = Math.max(0, cx-r|0); x <= Math.min(W-1, cx+r|0); x++) {
        const d = Math.hypot(x-cx, y-cy) / r;
        if (d < 1) add(x, y, c, a * (1-d) * (1-d));
      }
  };
  const disc = (cx, cy, r, c, a = 1) => {
    for (let y = cy-r|0; y <= cy+r; y++) for (let x = cx-r|0; x <= cx+r; x++) if (Math.hypot(x-cx, y-cy) <= r) px(x, y, c, a);
  };
  const rect = (x0, y0, w, h, c, a = 1) => {
    for (let y = Math.max(0, y0|0); y < Math.min(H, (y0+h)|0); y++) for (let x = Math.max(0, x0|0); x < Math.min(W, (x0+w)|0); x++) px(x, y, c, a);
  };
  const line = (ax, ay, bx, by, c, w = 1, a = 1) => {
    const n = Math.ceil(Math.hypot(bx-ax, by-ay)) || 1;
    for (let i = 0; i <= n; i++) rect(Math.round(ax + (bx-ax)*i/n - w/2), Math.round(ay + (by-ay)*i/n - w/2), Math.max(1, w), Math.max(1, w), c, a);
  };
  const rnd = (i, k = 0) => { const s = Math.sin(i*127.1 + k*311.7) * 43758.5453; return s - Math.floor(s); };
  // jagged lightning with a glowing halo
  function bolt(ax, ay, bx, by, seed, c = [255,240,120], amp = 14, halo = [120,90,0]) {
    let p = [ax, ay];
    for (let i = 1; i <= 9; i++) {
      const u = i/9, j = i < 9 ? (rnd(seed, i) - 0.5) * amp * 2 : 0, l = Math.hypot(bx-ax, by-ay) || 1;
      const q = [ax + (bx-ax)*u - (by-ay)/l*j, ay + (by-ay)*u + (bx-ax)/l*j];
      glow((p[0]+q[0])/2, (p[1]+q[1])/2, 11, halo, 0.7);
      line(p[0], p[1], q[0], q[1], c, 2);
      p = q;
    }
  }
  g.E = { W, H, PAL, rgb, th, push, pop, tp, limb, ball, poly, flush, clearSprites, px, add, glow, disc, rect, line, bolt, rnd };
})(typeof window !== "undefined" ? window : globalThis);
