/**
 * Sculpts the artwork for the relief designs (lace, agbada, coral, gate, paper, glow, lock, veil) and the aso ebi couple and writes it to public/relief.
 *
 *   node scripts/relief-art.mjs [lace|agbada|coral|gate|people|paper|glow|lock|veil|shared]
 *
 * Each piece is drawn as a height map, lit from the top left, and saved as neutral grey light and
 * shadow with a cut-out edge. The page lays that over a flat colour (hard-light), so one set of
 * files works in any colours the host picks. Part a, b and c of a piece are its separate colours.
 */
import { mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import sharp from 'sharp';
import { FACE, vines } from '../lib/scrollwork.ts';

const S = 2; // drawn at twice the size, then scaled down for smooth edges
const TAU = Math.PI * 2;
const rand = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

class Relief {
  constructor(w, h, wrap = false) {
    Object.assign(this, { w: w * S, h: h * S, wrap });
    this.z = new Float32Array(this.w * this.h);
    this.part = new Uint8Array(this.w * this.h);
  }
  put(x, y, z, part) {
    if (this.wrap) { x = ((x % this.w) + this.w) % this.w; y = ((y % this.h) + this.h) % this.h; }
    else if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    if (this.part[i] && this.z[i] > z) return;
    this.z[i] = z; this.part[i] = part;
  }
  /** Runs shape(u, v) over a turned box; it returns a height, or -1 outside the shape. */
  stamp(x, y, angle, x0, x1, y0, y1, shape, base, part) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.max(Math.hypot(x0, y0), Math.hypot(x1, y0), Math.hypot(x0, y1), Math.hypot(x1, y1));
    for (let py = Math.floor((y - r) * S); py <= (y + r) * S; py++) for (let px = Math.floor((x - r) * S); px <= (x + r) * S; px++) {
      const dx = px / S - x, dy = py / S - y;
      const u = dx * c + dy * s, v = dy * c - dx * s;
      if (u < x0 || u > x1 || v < y0 || v > y1) continue;
      const height = shape(u, v);
      if (height >= 0) this.put(px, py, base + height, part);
    }
  }
  /** A satin-stitched leaf: domed, threads slanting off a centre vein. */
  leaf(x, y, angle, L, W, { base = 0, part = 1, h = W * 0.55, bend = 0 } = {}) {
    this.stamp(x, y, angle, 0, L, -W - Math.abs(bend) * L, W + Math.abs(bend) * L, (u, v0) => {
      const t = u / L, v = v0 - bend * L * Math.sin(Math.PI * t), w = W * Math.sin(Math.PI * t ** 0.8) ** 0.85;
      if (Math.abs(v) > w) return -1;
      const dome = Math.sqrt(1 - (v / w) ** 2);
      return h * dome ** 0.7 + 0.42 * Math.abs(Math.sin((u - Math.abs(v) * 0.9) * 1.15)) * dome - 1.6 * Math.exp(-((v / 0.9) ** 2));
    }, base, part);
  }
  petal(x, y, angle, L, W, { base = 0, part = 1, h = 9 } = {}) {
    this.stamp(x, y, angle, 0, L * 1.06, -W * 1.15, W * 1.15, (u, v) => {
      const t = u / L, side = v / W;
      if (u > L * (1 - 0.16 * side * side + 0.035 * Math.sin(side * 9))) return -1;
      const w = W * Math.min(1, 0.2 + 1.2 * t ** 0.75) * (t > 0.7 ? Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.42) ** 2)) : 1);
      if (Math.abs(v) > w) return -1;
      const q = v / w;
      // cupped in the middle, lifting to a rolled rim, with threads fanning from the heart
      const rim = Math.min(1 - Math.abs(q), (1.02 - t) * 1.6);
      return Math.max(0, h * (0.2 + 0.85 * t) * (0.55 + 0.45 * q * q) + h * 0.3 * Math.exp(-(((rim - 0.12) / 0.1) ** 2)) - h * 0.55 * Math.exp(-((rim / 0.07) ** 2)) + 0.5 * Math.abs(Math.sin(q * W * 0.75)) - h * 0.16 * Math.exp(-((q / 0.05) ** 2)));
    }, base, part);
  }
  bead(x, y, r, { base = 0, part = 1, squash = 1 } = {}) {
    this.stamp(x, y, 0, -r, r, -r, r, (u, v) => { const d = (u * u + v * v) / (r * r); return d > 1 ? -1 : Math.sqrt(1 - d) * r * squash; }, base, part);
  }
  cowrie(x, y, angle, r, { base = 0, part = 3 } = {}) {
    this.stamp(x, y, angle, -r * 1.42, r * 1.42, -r, r, (u, v) => {
      const a = u / (r * 1.4), b = v / (r * (0.97 - 0.12 * a)), d = a * a + b * b;
      if (d > 1) return -1;
      const slit = Math.exp(-((v / (r * 0.13)) ** 2)) * (Math.abs(a) < 0.86 ? 1 : 0);
      const teeth = Math.exp(-(((Math.abs(v) - r * 0.2) / (r * 0.13)) ** 2)) * Math.sin(u * (19 / r));
      return Math.max(0, Math.sqrt(1 - d) * r * 0.8 - slit * r * 0.62 + teeth * r * 0.07);
    }, base, part);
  }
  /** A cord laid along a path of [x, y] points. twist 0 gives a smooth pipe. */
  cord(points, r, { base = 0, part = 1, twist = 1, taper = 0 } = {}) {
    let run = 0;
    const total = points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1], [bx, by] = points[i];
      const L = Math.hypot(bx - ax, by - ay); if (!L) continue;
      const at = run, rr = r * (1 - taper * (run / total));
      this.stamp(ax, ay, Math.atan2(by - ay, bx - ax), -rr * 0.35, L + rr * 0.35, -rr, rr, (u, v) => {
        const d = (v / rr) ** 2; if (d > 1) return -1;
        return Math.sqrt(1 - d) * rr + (twist ? twist * rr * 0.28 * Math.sin((at + u + v * 1.1) * (2.3 / rr)) * Math.sqrt(1 - d) : 0);
      }, base, part);
      run += L;
    }
  }
  /** A flat shape with rounded edges. relief(x, y) adds folds. */
  shape(points, h, { base = 0, part = 1, round = 12, relief = () => 0 } = {}) {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    for (let py = Math.floor(Math.min(...ys) * S); py <= Math.max(...ys) * S; py++) for (let px = Math.floor(Math.min(...xs) * S); px <= Math.max(...xs) * S; px++) {
      const x = px / S, y = py / S; let inside = false, near = Infinity;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [ax, ay] = points[i], [bx, by] = points[j];
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
        const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        near = Math.min(near, Math.hypot(x - ax - t * dx, y - ay - t * dy));
      }
      if (!inside) continue;
      const k = Math.min(1, near / round), edge = Math.sqrt(1 - (1 - k) ** 2);
      this.put(px, py, base + h * edge + relief(x, y) * edge, part);
    }
  }
  strand(points, r, options = {}) { for (const [x, y] of spaced(points, r * (options.gap ?? 1.96))) this.bead(x, y, r, options); }

  /** Light the height map. Returns grey values around 128 (no change). */
  shade({ depth = 0.62, shine = 0.3, gloss = 26, hollow = 0.5, ground = 0, seed = 7 } = {}) {
    const { w, h, z, part, wrap } = this, random = rand(seed), out = new Uint8Array(w * h);
    const soft = blur(z, w, h, 7 * S, wrap);
    const at = (x, y) => z[(wrap ? (y + h) % h : Math.min(h - 1, Math.max(0, y))) * w + (wrap ? (x + w) % w : Math.min(w - 1, Math.max(0, x)))];
    const l = [-0.32, -0.56, 0.764], half = [-0.17, -0.3, 0.94], hl = Math.hypot(...half);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      // at a cut edge, read the slope from inside the piece only
      const same = (a) => (part[i] && Math.abs(a - z[i]) > 9 ? z[i] : a);
      const gx = ((same(at(x + 1, y)) - same(at(x - 1, y))) / 2) * S * 0.75, gy = ((same(at(x, y + 1)) - same(at(x, y - 1))) / 2) * S * 0.75;
      const n = 1 / Math.sqrt(gx * gx + gy * gy + 1);
      const light = (-gx * l[0] - gy * l[1] + l[2]) * n - l[2];
      const spec = Math.max(0, ((-gx * half[0] - gy * half[1] + half[2]) * n) / hl) ** gloss - Math.max(0, half[2] / hl) ** gloss;
      const cavity = Math.min(1, Math.max(0, (soft[i] - z[i]) / 9));
      const grain = (random() - 0.5) * 0.03;
      const k = part[i] ? 1 : ground || 1;
      out[i] = Math.max(0, Math.min(255, 128 + 127 * k * (depth * light * (light < 0 ? 0.85 : 1.25) + shine * Math.max(0, spec) - hollow * cavity + grain)));
    }
    return out;
  }
  async save(name, { parts = [1, 2, 3], quality = 62, ...light } = {}) {
    const grey = this.shade(light), { w, h } = this, size = { width: w / S, height: h / S };
    for (const id of parts) {
      const raw = Buffer.alloc(w * h * 4); let any = false;
      for (let i = 0; i < w * h; i++) {
        raw[i * 4] = raw[i * 4 + 1] = raw[i * 4 + 2] = id && this.part[i] !== id ? 128 : grey[i];
        raw[i * 4 + 3] = !id || this.part[i] === id ? 255 : 0; if (raw[i * 4 + 3]) any = true;
      }
      if (!any) continue;
      const image = sharp(raw, { raw: { width: w, height: h, channels: 4 } }).resize({ ...size, kernel: 'lanczos3' });
      await (id ? image : image.removeAlpha()).webp({ quality, alphaQuality: 80, effort: 6 }).toFile(`public/relief/${name}${id ? `-${'abc'[id - 1]}` : ''}.webp`);
    }
  }
}

function blur(source, w, h, r, wrap) {
  let from = Float32Array.from(source), to = new Float32Array(w * h);
  const pass = (lines, length, step, stride) => {
    for (let line = 0; line < lines; line++) {
      const o = line * stride; const get = (i) => from[o + (wrap ? (i + length * 4) % length : Math.min(length - 1, Math.max(0, i))) * step];
      let sum = 0; for (let i = -r; i <= r; i++) sum += get(i);
      for (let i = 0; i < length; i++) { to[o + i * step] = sum / (2 * r + 1); sum += get(i + r + 1) - get(i - r); }
    }
    [from, to] = [to, from];
  };
  for (let n = 0; n < 2; n++) { pass(h, w, 1, w); pass(w, h, w, 1); }
  return from;
}

// ---- paths
const line = (f, n = 80) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const bez = (a, b, c, d) => line((t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]));
const arc = (x, y, r, a0, a1, n = 60) => line((t) => { const a = a0 + (a1 - a0) * t; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }, n);
const spiral = (x, y, r, turns, start, dir = 1) => line((t) => { const a = start + dir * turns * TAU * t, d = r * (1 - 0.88 * t); return [x + d * Math.cos(a), y + d * Math.sin(a)]; }, Math.ceil(turns * 40));
const sag = (x0, y0, x1, y1, depth) => line((t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + depth * 4 * t * (1 - t)]);
const flip = (points, W) => points.map(([x, y]) => [W - x, y]);
function spaced(points, gap) {
  const out = [points[0]]; let need = gap;
  for (let i = 1; i < points.length; i++) {
    let [ax, ay] = points[i - 1]; const [bx, by] = points[i]; let L = Math.hypot(bx - ax, by - ay);
    while (L >= need) { ax += ((bx - ax) * need) / L; ay += ((by - ay) * need) / L; out.push([ax, ay]); L = Math.hypot(bx - ax, by - ay); need = gap; }
    need -= L;
  }
  return out;
}

// ---- pieces built from the shapes above
function hibiscus(art, x, y, r, turn, { base = 14, part = 2, centre = 3 } = {}) {
  for (let i = 0; i < 5; i++) art.petal(x, y, turn + (i * TAU) / 5, r, r * 0.52, { base: base + i * r * 0.034, part, h: r * 0.15 });
  const a = turn + 0.35, tip = [x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86];
  art.cord(bez([x, y], [x + Math.cos(a - 0.3) * r * 0.3, y + Math.sin(a - 0.3) * r * 0.3], [x + Math.cos(a - 0.1) * r * 0.6, y + Math.sin(a - 0.1) * r * 0.6], tip), r * 0.045, { base: base + 20, part: centre, twist: 0 });
  for (let i = 0; i < 9; i++) { const t = 0.5 + i * 0.058, s = i % 2 ? 1 : -1; art.bead(x + Math.cos(a) * r * t - Math.sin(a) * s * r * 0.075, y + Math.sin(a) * r * t + Math.cos(a) * s * r * 0.075, r * 0.045, { base: base + 22, part: centre }); }
  art.bead(x, y, r * 0.09, { base: base + 14, part: centre });
}
/** A stem with paired leaves. */
function spray(art, path, { size = 52, every = 40, base = 2, part = 1, taper = 0.55, buds = 0 } = {}) {
  art.cord(path, 3.2, { base, part, taper: 0.4 });
  const stops = spaced(path, every);
  stops.forEach(([x, y], i) => {
    if (!i) return;
    const [px, py] = stops[i - 1], a = Math.atan2(y - py, x - px), k = 1 - taper * (i / stops.length), s = i % 2 ? 1 : -1;
    art.leaf(x, y, a + s * 0.85, size * k, size * 0.24 * k, { base: base + 2 + (i % 3), part, bend: 0.1 * s });
    if (i % 2) art.leaf(x, y, a - s * 1.0, size * 0.72 * k, size * 0.2 * k, { base: base + 2, part, bend: -0.1 * s });
    if (buds && i % buds === 0) art.bead(x + Math.cos(a - s) * size * 0.42 * k, y + Math.sin(a - s) * size * 0.42 * k, 5.5, { base: base + 7, part: 3 });
  });
  const [ex, ey] = path.at(-1), [qx, qy] = path.at(-4);
  art.leaf(ex, ey, Math.atan2(ey - qy, ex - qx), size * (1 - taper) * 1.1, size * (1 - taper) * 0.25, { base: base + 3, part });
}
const both = (W, draw) => { draw((p) => p, 1); draw((p) => flip(p, W), -1); };
const mirror = (W, side, x) => (side > 0 ? x : W - x);

const make = {
  async shared() {
    // A close weave with a little slub. Sits under everything.
    const cloth = new Relief(160, 160, true); const random = rand(3);
    const slub = Array.from({ length: 40 }, () => 0.75 + random() * 0.5), warp = Array.from({ length: 40 }, () => 0.75 + random() * 0.5);
    for (let y = 0; y < cloth.h; y++) for (let x = 0; x < cloth.w; x++) {
      const cx = Math.floor(x / 8), cy = Math.floor(y / 8), over = (cx + cy) % 2;
      cloth.put(x, y, over ? Math.sin((((y % 8) + 0.5) / 8) * Math.PI) * 1.5 * slub[cy] : Math.sin((((x % 8) + 0.5) / 8) * Math.PI) * 1.2 * warp[cx], 1);
    }
    await cloth.save('weave', { parts: [0], depth: 0.34, shine: 0.05, hollow: 0, quality: 85 });
    // Silk pulled in to a knot: folds that gather towards the right-hand end.
    const silk = new Relief(620, 380);
    for (let y = 0; y < silk.h; y++) for (let x = 0; x < silk.w; x++) {
      const t = x / silk.w, gather = 1 - t ** 1.4, half = 40 + 104 * gather + 7 * Math.sin(t * 7) * gather, v = (y / S - 190 - 16 * Math.sin(t * 3) * gather) / half;
      if (Math.abs(v) > 1) continue;
      const fold = 13 * Math.abs(Math.sin(v * 4.4 + Math.sin(t * 5 + v * 2) * 0.55 * gather)) ** 0.8 + 6 * Math.sin(v * 11 + t * 3.4) + 2.4 * Math.sin(v * 23 - t * 6);
      silk.put(x, y, 20 + fold * (0.55 + 0.5 * t) * Math.sqrt(1 - v ** 6), 1);
    }
    await silk.save('sash', { depth: 0.6, shine: 0.2, gloss: 14, hollow: 0.35, quality: 60 });
    const knot = new Relief(220, 260);
    const tail = (x0, bend, len) => { for (let i = -4; i <= 4; i++) knot.cord(bez([110 + i * 5, 92], [110 + x0 + i * 7, 130], [110 + x0 * 1.6 + bend + i * 9, 180], [110 + x0 * 2 + i * 10, len + Math.abs(i) * -3]), 9.5, { base: 4 + (i % 2 ? 0 : 3), twist: 0 }); };
    tail(-22, 10, 238); tail(24, -6, 214);
    for (let i = -3; i <= 3; i++) knot.cord(bez([64, 66 + i * 11], [88, 50 + i * 15], [132, 50 + i * 15], [156, 66 + i * 11]), 10.5, { base: 26 + (i % 2 ? 0 : 4) - Math.abs(i), twist: 0 });
    await knot.save('knot', { depth: 0.6, shine: 0.2, gloss: 14, quality: 60 });
  },

  async lace() {
    const T = 360, wall = new Relief(T, T, true);
    for (let j = 0; j < 40; j++) for (let i = 0; i < 36; i++) wall.cord(arc(i * 10 + (j % 2) * 5, j * 9, 4.6, 0, TAU, 10), 1, { base: 0, part: 1, twist: 0 });
    for (const [x, y, t] of [[90, 90, 0.2], [270, 270, 0.9]]) {
      for (const k of [0, 1, 2, 3]) { const a = t + (k * TAU) / 4 + 0.4; spray(wall, bez([x, y], [x + 70 * Math.cos(a), y + 70 * Math.sin(a)], [x + 120 * Math.cos(a + 0.35), y + 120 * Math.sin(a + 0.35)], [x + 132 * Math.cos(a + 0.85), y + 132 * Math.sin(a + 0.85)]), { size: 40, every: 26, part: 2, base: 3 }); }
      hibiscus(wall, x, y, 62, t, { part: 2, centre: 2, base: 10 });
    }
    for (const [x, y] of [[270, 90], [90, 270]]) { hibiscus(wall, x, y, 40, 0.5, { part: 2, centre: 2, base: 8 }); wall.strand(arc(x, y, 56, 0, TAU), 3.4, { base: 4, part: 2, gap: 2.9 }); }
    await wall.save('lace-wall', { depth: 0.5, shine: 0.16 });

    const W = 860, top = new Relief(W, 700);
    both(W, (m, s) => {
      const X = (x) => mirror(W, s, x);
      spray(top, m(bez([120, 70], [30, 220], [60, 420], [44, 690])), { size: 74, every: 40, buds: 3 });
      spray(top, m(bez([110, 60], [130, 210], [170, 270], [120, 420])), { size: 58, every: 34, buds: 4 });
      spray(top, m(bez([140, 70], [250, 150], [320, 40], [420, 96])), { size: 60, every: 36, taper: 0.3, buds: 3 });
      spray(top, m(bez([130, 40], [220, 10], [300, 30], [372, 8])), { size: 52, every: 34 });
      hibiscus(top, X(116), 96, 100, s > 0 ? 0.3 : 2.4, {}); hibiscus(top, X(62), 268, 66, s > 0 ? 1.1 : 1.9, {}); hibiscus(top, X(262), 66, 56, s > 0 ? 0.8 : 2.1, {}); hibiscus(top, X(48), 424, 42, s > 0 ? 0.1 : 2.9, {});
      top.strand(m(sag(190, 120, 430, 128, 70)), 6, { base: 6, part: 3 }); top.strand(m(sag(176, 140, 430, 136, 116)), 5, { base: 5, part: 3 });
    });
    top.bead(W / 2, 214, 12, { base: 10, part: 3 }); top.bead(W / 2, 240, 8, { base: 9, part: 3 }); hibiscus(top, W / 2, 96, 58, -0.95);
    await top.save('lace-top');

    const foot = new Relief(W, 560);
    both(W, (m, s) => {
      const X = (x) => mirror(W, s, x);
      spray(foot, m(bez([90, 500], [20, 380], [70, 200], [40, 10])), { size: 70, every: 38, buds: 3 });
      spray(foot, m(bez([150, 470], [170, 330], [110, 260], [150, 150])), { size: 54, every: 34, buds: 4 });
      spray(foot, m(bez([240, 480], [300, 380], [330, 400], [404, 330])), { size: 56, every: 34 });
      foot.strand(m(sag(0, 420, 430, 410, 60)), 6, { base: 5, part: 3 });
      for (let i = 0; i < 6; i++) foot.leaf(X(40 + i * 72), 560, -Math.PI / 2 + (i % 2 ? 0.5 : -0.4) * s, 120, 26, { base: 1 });
      hibiscus(foot, X(104), 452, 108, s > 0 ? 0.6 : 2, {}); hibiscus(foot, X(276), 486, 82, s > 0 ? 0.2 : 2.6, { base: 18 }); hibiscus(foot, X(56), 300, 54, 1.2, {});
    });
    hibiscus(foot, W / 2, 456, 92, -0.95, { base: 24 });
    await foot.save('lace-foot');

    const seal = new Relief(360, 360); // wax: an uneven pool, a pressed face, a cord ring
    seal.stamp(180, 180, 0, -176, 176, -176, 176, (u, v) => {
      const a = Math.atan2(v, u), d = Math.hypot(u, v), edge = 158 + 6 * Math.sin(a * 3 + 1) + 5 * Math.sin(a * 5 + 0.4) + 3 * Math.sin(a * 9);
      if (d > edge) return -1;
      const rim = d > 120 ? 26 * Math.sqrt(Math.max(0, 1 - (((d - 120) / (edge - 120)) * 2 - 0.9) ** 2 / 1.25)) : 0;
      return d > 120 ? Math.max(8, rim + 6) : 10 + 1.2 * Math.sin(u * 0.05) * Math.cos(v * 0.06);
    }, 0, 1);
    seal.cord(arc(180, 180, 106, 0, TAU, 90), 4, { base: 10, part: 1 });
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; seal.leaf(180 + 92 * Math.cos(a), 180 + 92 * Math.sin(a), a + 1.9, 26, 6, { base: 10, part: 1 }); }
    await seal.save('lace-seal', { shine: 0.42, gloss: 34 });
    const ring = new Relief(240, 240); ring.strand(arc(120, 120, 106, 0, TAU, 160), 7, { gap: 1.982 }); ring.cord(arc(120, 120, 92, 0, TAU, 90), 2.4); await ring.save('lace-ring');
  },

  async agbada() {
    const T = 300, wall = new Relief(T, T, true);
    const star = (x, y, k) => {
      for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + TAU / 8; wall.cord(spiral(x + 40 * k * Math.cos(a), y + 40 * k * Math.sin(a), 24 * k, 1.7, a + Math.PI, 1), 2.7, { part: 1, base: 2 }); wall.leaf(x + 14 * k * Math.cos(a + TAU / 8), y + 14 * k * Math.sin(a + TAU / 8), a + TAU / 8, 58 * k, 8 * k, { part: 1, base: 3 }); }
      wall.cord(arc(x, y, 13 * k, 0, TAU, 40), 2.6, { part: 1, base: 6 }); wall.bead(x, y, 5 * k, { part: 2, base: 6 });
    };
    star(75, 75, 1); star(225, 225, 1); star(225, 75, 0.45); star(75, 225, 0.45);
    await wall.save('agbada-wall');

    const W = 860, top = new Relief(W, 700), cx = W / 2;
    // The chest of a grand boubou: ropes of cord falling into a deep V, filled with coils and "knife" points.
    const yoke = (inset, drop) => (s) => bez([cx + s * (cx - inset), -10], [cx + s * (cx - inset - 6), 190 + drop], [cx + s * 210, 250 + drop], [cx, 330 + drop]);
    for (const s of [1, -1]) {
      for (const [inset, r, part] of [[196, 5, 1], [182, 3.4, 2], [170, 5, 1], [60, 3.6, 1], [48, 5.4, 1], [34, 3.4, 2], [22, 5.4, 1]]) top.cord(yoke(inset, inset > 100 ? -(inset - 170) * 1.6 - 120 : (60 - inset) * 1.4)(s), r, { part, base: 3 });
      const middle = line((t) => { const a = yoke(170, -120)(s), b = yoke(60, 0)(s), i = Math.round(t * 80); return [(a[i][0] + b[i][0]) / 2, (a[i][1] + b[i][1]) / 2]; });
      spaced(middle, 54).forEach(([x, y], i) => { if (i > 0 && Math.abs(x - cx) > 40) { top.cord(spiral(x, y, 23, 1.9, i * 1.3 * s, s), 3.3, { base: 5 }); top.bead(x, y, 4.4, { part: 2, base: 9 }); } });
      const outer = yoke(22, 54)(s); spaced(outer, 34).forEach(([x, y], i, all) => { if (!i || i > all.length - 2) return; const [px, py] = all[i - 1], a = Math.atan2(y - py, x - px) - (Math.PI / 2) * s * -1; if (y > 60 && Math.abs(x - cx) < cx - 40) top.leaf(x, y, a, 40, 8, { base: 1, part: i % 2 ? 1 : 2 }); });
      top.cord(line((t) => [cx + s * (cx - 20), 90 + 520 * t]), 4.6, { base: 2, taper: 0.5 }); top.cord(line((t) => [cx + s * (cx - 8), 90 + 540 * t]), 3, { base: 2, part: 2 }); top.leaf(cx + s * (cx - 16), 622, Math.PI / 2, 70, 9, { base: 3 }); top.bead(cx + s * (cx - 16), 620, 7, { base: 5, part: 2 });
      for (let i = 0; i < 6; i++) { const y = 300 + i * 58, x = cx + s * (cx - 54 + (i % 2) * 6), r = 25 - i * 1.4; top.cord(spiral(x, y, r, 1.9, s > 0 ? 0 : Math.PI, s * (i % 2 ? 1 : -1)), 3.3, { base: 4 }); top.bead(x, y, 4, { part: 2, base: 8 }); }
    }
    for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i - 4) * 0.3; top.leaf(cx + 24 * Math.cos(a), 414 + 24 * Math.sin(a), a, 62 - Math.abs(i - 4) * 7, 9, { base: 6, part: i % 2 ? 2 : 1 }); }
    top.cord(spiral(cx, 412, 36, 2.4, 0, 1), 4, { base: 9 }); top.bead(cx, 412, 7, { part: 2, base: 14 });
    await top.save('agbada-top');

    const foot = new Relief(W, 560);
    // The round back medallion, half risen, between two smaller ones.
    const medal = (x, y, R) => {
      for (const [k, r, part] of [[1, 5.4, 1], [0.955, 3, 2], [0.91, 4.4, 1], [0.6, 4.4, 1], [0.555, 3, 2]]) foot.cord(arc(x, y, R * k, 0, TAU, 160), r * Math.min(1, R / 220 + 0.25), { part, base: 5 });
      const n = Math.round(R / 13); for (let i = 0; i < n; i++) { const a = (i * TAU) / n + TAU / 4; foot.cord(spiral(x + R * 0.755 * Math.cos(a), y + R * 0.755 * Math.sin(a), R * 0.115, 1.8, a, i % 2 ? 1 : -1), Math.max(2.4, R * 0.014), { base: 6 }); foot.leaf(x + R * 1.03 * Math.cos(a), y + R * 1.03 * Math.sin(a), a, R * 0.2, R * 0.045, { base: 3, part: i % 2 ? 2 : 1 }); }
      for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; foot.leaf(x + R * 0.12 * Math.cos(a), y + R * 0.12 * Math.sin(a), a, R * 0.4, R * 0.07, { base: 6 }); foot.bead(x + R * 0.42 * Math.cos(a + TAU / 16), y + R * 0.42 * Math.sin(a + TAU / 16), R * 0.03, { part: 2, base: 6 }); }
      foot.cord(spiral(x, y, R * 0.12, 2, 0), 3.4, { base: 10 });
    };
    medal(40, 416, 86); medal(W - 40, 416, 86);
    medal(cx, 520, 250);
    await foot.save('agbada-foot');

    const seal = new Relief(360, 360); // a stitched badge
    const edge = (a) => 146 + 13 * Math.abs(Math.cos(a * 4)) ** 0.6;
    seal.stamp(180, 180, 0, -170, 170, -170, 170, (u, v) => { const d = Math.hypot(u, v), e = edge(Math.atan2(v, u)); return d > e ? -1 : 6 * Math.min(1, (e - d) / 5) + 0.35 * Math.abs(Math.sin((u + v) * 0.9)); }, 0, 3);
    const rim = (k) => line((t) => { const a = t * TAU; return [180 + (edge(a) - k) * Math.cos(a), 180 + (edge(a) - k) * Math.sin(a)]; }, 220);
    seal.cord(rim(9), 5, { base: 6 }); seal.cord(rim(22), 2.6, { base: 6, part: 2 });
    for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; seal.cord(spiral(180 + 110 * Math.cos(a), 180 + 110 * Math.sin(a), 15, 1.6, a, i % 2 ? 1 : -1), 2.8, { base: 6 }); }
    await seal.save('agbada-seal');
    const ring = new Relief(240, 240); ring.cord(arc(120, 120, 110, 0, TAU, 140), 6); ring.cord(arc(120, 120, 97, 0, TAU, 120), 3.4); for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; ring.bead(120 + 88 * Math.cos(a), 120 + 88 * Math.sin(a), 3); } await ring.save('agbada-ring');
  },

  async coral() {
    const glass = { shine: 0.6, gloss: 40, depth: 0.7, hollow: 0.75 };
    const wall = new Relief(240, 336, true); // a curtain of strung coral
    for (let c = 0; c < 10; c++) for (let r = 0; r < 16; r++) { const y = r * 21 + (c % 2) * 10.5, gold = (r + c * 3) % 8 === 0; wall.bead(c * 24 + 12, y, gold ? 9 : 11.4, { part: gold ? 2 : 1, base: gold ? 0 : 1 }); if (gold) { wall.bead(c * 24 + 12, y - 10, 5, { part: 2 }); wall.bead(c * 24 + 12, y + 10, 5, { part: 2 }); } }
    await wall.save('coral-wall', glass);

    const W = 860, top = new Relief(W, 700), cx = W / 2;
    for (const s of [1, -1]) {
      const X = (x) => cx + s * (cx - x);
      // side falls, longest at the edge
      [630, 566, 470, 380, 280].forEach((len, i) => { const x = 14 + i * 25; top.strand(line((t) => [X(x), t * len]), 10.6, { base: 2 + (i % 2) }); top.bead(X(x), len + 14, 7, { base: 3, part: 2 }); top.cowrie(X(x), len + 38, Math.PI / 2, 13, { base: 4 }); });
    }
    [[0, 60], [0, 104], [0, 150], [0, 200]].forEach(([, depth], i) => { top.strand(sag(108, -6 + i * 6, W - 108, -6 + i * 6, depth), i % 2 ? 9 : 11.4, { base: 14 - i * 2, part: i % 2 ? 2 : 1 }); });
    const low = sag(108, 12, W - 108, 12, 200);
    spaced(low, 62).forEach(([x, y], i, all) => { if (i && i < all.length - 1) { top.strand(line((t) => [x, y + 16 + t * (30 + 26 * Math.sin((i / all.length) * Math.PI))]), 6, { base: 4 }); const end = y + 34 + 30 + 26 * Math.sin((i / all.length) * Math.PI); top.cowrie(x, end, Math.PI / 2, 12, { base: 5 }); } });
    await top.save('coral-top', glass);

    const foot = new Relief(W, 560);
    // A beaded collar seen from the front, cowries between the rows
    const row = (k, r, part, base) => foot.strand(line((t) => { const a = Math.PI + t * Math.PI; return [cx + (cx + 90 - k) * Math.cos(a), 600 + (430 - k * 0.8) * Math.sin(a)]; }, 200), r, { part, base });
    const band = [[0, 9, 2], [26, 14, 1], [60, 14, 1], [94, 9, 2]]; band.forEach(([k, r, p]) => row(k, r, p, 6));
    const mid = line((t) => { const a = Math.PI + t * Math.PI; return [cx + (cx + 90 - 132) * Math.cos(a), 600 + (430 - 132 * 0.8) * Math.sin(a)]; }, 200);
    spaced(mid, 44).forEach(([x, y]) => foot.cowrie(x, y, Math.atan2(y - 600, (x - cx) * 0.8), 17, { base: 6 }));
    [[168, 9, 2], [196, 14, 1], [230, 14, 1], [264, 14, 1], [296, 9, 2]].forEach(([k, r, p]) => row(k, r, p, 6));
    const mid2 = line((t) => { const a = Math.PI + t * Math.PI; return [cx + (cx + 90 - 334) * Math.cos(a), 600 + (430 - 334 * 0.8) * Math.sin(a)]; }, 200);
    spaced(mid2, 44).forEach(([x, y]) => foot.cowrie(x, y, Math.atan2(y - 600, (x - cx) * 0.7), 17, { base: 6 }));
    row(370, 9, 2, 6); row(400, 14, 1, 6);
    await foot.save('coral-foot', glass);

    const seal = new Relief(360, 360);
    seal.stamp(180, 180, 0, -132, 132, -132, 132, (u, v) => { const d = Math.hypot(u, v); return d > 130 ? -1 : 12 + 9 * Math.exp(-(((d - 112) / 9) ** 2)) + 0.5 * Math.sin(d * 0.9) * (d > 84 ? 1 : 0); }, 0, 2);
    seal.strand(arc(180, 180, 148, 0, TAU, 200), 14.5, { base: 4, gap: 1.985 });
    for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; seal.bead(180 + 97 * Math.cos(a), 180 + 97 * Math.sin(a), 4, { base: 12, part: 2 }); }
    await seal.save('coral-seal', glass);
    const ring = new Relief(240, 240); ring.strand(arc(120, 120, 107, 0, TAU, 160), 10.4, { gap: 1.95 }); await ring.save('coral-ring', glass);
  },

  async gate() {
    const T = 340, wall = new Relief(T, T, true);
    for (const [x, y, a] of [[60, 130, -1.1], [230, 300, -1.9], [250, 110, -0.7], [80, 300, -2.3]]) spray(wall, bez([x, y], [x + 40 * Math.cos(a), y + 40 * Math.sin(a)], [x + 80 * Math.cos(a + 0.3), y + 80 * Math.sin(a + 0.3)], [x + 112 * Math.cos(a + 0.7), y + 112 * Math.sin(a + 0.7)]), { size: 40, every: 24, taper: 0.5 });
    hibiscus(wall, 150, 190, 34, 0.3, { centre: 1, base: 6 }); hibiscus(wall, 320, 20, 26, 1.2, { centre: 1, base: 6 });
    await wall.save('gate-wall');

    // Up the outer edge of each curved panel
    const panel = new Relief(300, 1180);
    spray(panel, bez([10, 1170], [90, 1010], [-20, 860], [60, 690]), { size: 78, every: 44, taper: 0.35 });
    spray(panel, bez([30, 760], [120, 640], [-10, 470], [70, 300]), { size: 74, every: 42, taper: 0.35 });
    spray(panel, bez([40, 380], [130, 270], [40, 130], [120, 24]), { size: 66, every: 40, taper: 0.55 });
    spray(panel, bez([24, 980], [110, 930], [150, 850], [168, 760]), { size: 50, every: 32 });
    spray(panel, bez([30, 560], [110, 520], [150, 450], [176, 350]), { size: 48, every: 32 });
    for (const [x, y, r, t] of [[36, 1040, 70, 0.4], [30, 800, 52, 1.3], [62, 640, 66, 0.1], [24, 470, 46, 0.9], [58, 330, 54, 1.7]]) hibiscus(panel, x, y, r, t, { centre: 1 });
    for (const [x, y] of [[150, 660], [120, 250], [168, 590], [140, 1000], [96, 150]]) { panel.cord(bez([x - 40, y + 46], [x - 26, y + 26], [x - 10, y + 12], [x, y]), 2.2, { base: 1 }); panel.bead(x, y, 9, { base: 4, part: 2 }); panel.leaf(x, y, -2.4, 16, 5, { base: 3 }); }
    await panel.save('gate-panel');

    const W = 860, top = new Relief(W, 700), foot = new Relief(W, 560);
    both(W, (m, s) => {
      const X = (x) => mirror(W, s, x), turn = (a) => (s > 0 ? a : Math.PI - a);
      spray(top, m(bez([60, 40], [30, 200], [90, 360], [40, 600])), { size: 72, every: 42, taper: 0.6 });
      spray(top, m(bez([90, 40], [220, 30], [280, 120], [390, 70])), { size: 62, every: 38, taper: 0.6 });
      spray(top, m(bez([80, 80], [150, 140], [170, 220], [160, 330])), { size: 50, every: 32 });
      hibiscus(top, X(80), 70, 92, turn(0.5), { centre: 1 }); hibiscus(top, X(48), 250, 58, turn(1.1), { centre: 1 }); hibiscus(top, X(232), 44, 50, turn(0.2), { centre: 1 });
      spray(foot, m(bez([60, 520], [30, 380], [90, 220], [40, 20])), { size: 72, every: 42, taper: 0.6 });
      spray(foot, m(bez([120, 510], [220, 500], [290, 400], [396, 470])), { size: 62, every: 38, taper: 0.6 });
      spray(foot, m(bez([90, 470], [170, 420], [180, 320], [170, 230])), { size: 50, every: 32 });
      hibiscus(foot, X(86), 476, 98, turn(0.2), { centre: 1 }); hibiscus(foot, X(50), 290, 56, turn(0.9), { centre: 1 }); hibiscus(foot, X(236), 508, 60, turn(0.6), { centre: 1 });
    });
    await top.save('gate-top'); await foot.save('gate-foot');

    // A doubled cord, tied in a bow, with metal ends
    const bow = new Relief(W, 440), cy = 150;
    for (const s of [1, -1]) {
      const X = (x) => W / 2 + s * x;
      for (const y of [cy - 12, cy + 12]) bow.cord(line((t) => [X(-10 + 450 * t), y + 3 * Math.sin(t * 3)]), 9, { part: 1, base: 2 });
      for (const k of [0, 1]) bow.cord([...bez([X(0), cy], [X(60), cy - 110 - k * 16], [X(230 + k * 18), cy - 130 - k * 14], [X(238 + k * 18), cy - 44]), ...bez([X(238 + k * 18), cy - 44], [X(236 + k * 18), cy + 26], [X(90), cy + 14], [X(0), cy + 4])], 9, { part: 1, base: 8 + k * 5 });
      const tail = bez([X(6), cy + 6], [X(70), cy + 60], [X(120), cy + 130], [X(140), cy + 226]); bow.cord(tail, 9.5, { part: 1, base: 12 });
      const [ex, ey] = tail.at(-1); bow.cord([[ex, ey - 4], [ex + s * 7, ey + 44]], 12.5, { part: 2, base: 14, twist: 0 }); bow.cord([[ex - s * 1, ey - 2], [ex, ey + 6]], 15, { part: 2, base: 16, twist: 0 }); bow.bead(ex + s * 7.500, ey + 48, 12, { part: 2, base: 15 });
    }
    await bow.save('gate-bow');
    const ring = new Relief(240, 240);
    ring.cord(arc(120, 120, 98, 0, TAU, 120), 2.6);
    for (let i = 0; i < 30; i++) { const a = (i * TAU) / 30; ring.leaf(120 + 98 * Math.cos(a), 120 + 98 * Math.sin(a), a + Math.PI / 2 + (i % 2 ? 0.55 : -0.55), 25, 6, { base: 2 }); }
    await ring.save('gate-ring');
  },

  /** A couple in aso ebi. Part a is the outfit, b the gele, fila and trimmings, c is skin. */
  async people() {
    const smooth = (points, n = 14) => points.flatMap((p, i) => { const a = points.at(i - 1), b = points[(i + 1) % points.length], c = points[(i + 2) % points.length]; return Array.from({ length: n }, (_, k) => { const t = k / n; return [0, 1].map((d) => 0.5 * (2 * p[d] + (b[d] - a[d]) * t + (2 * a[d] - 5 * p[d] + 4 * b[d] - c[d]) * t * t + (3 * p[d] - a[d] - 3 * b[d] + c[d]) * t ** 3)); }); });
    const lit = { depth: 0.66, shine: 0.16, gloss: 18, hollow: 0.5, quality: 72 };

    const her = new Relief(400, 860), hx = 200;
    const lace = (x, y) => 1.3 * Math.max(0, Math.sin(x * 0.36 + Math.sin(y * 0.18) * 1.2) * Math.sin(y * 0.36)) ** 1.4;
    // wrapper: falls from the waist, overlapped at her left
    her.shape(smooth([[136, 372], [264, 372], [290, 470], [292, 640], [302, 812], [250, 826], [150, 826], [98, 812], [108, 640], [110, 470]]), 20, { base: 4, part: 1, round: 26, relief: (x, y) => 5 * Math.sin((x - hx) * (0.17 - y * 0.00007)) * Math.min(1, (y - 380) / 160) + lace(x, y) });
    her.cord(bez([246, 384], [262, 520], [252, 680], [272, 818]), 5, { base: 24, twist: 0 });
    her.strand(bez([108, 806], [160, 824], [240, 824], [292, 806]), 3.4, { base: 32, part: 2 });
    for (const s of [1, -1]) { // hands, then bell sleeves
      her.shape(smooth([[hx + s * 104, 396], [hx + s * 122, 402], [hx + s * 124, 440], [hx + s * 114, 462], [hx + s * 100, 446]]), 12, { base: 10, part: 3, round: 11 });
      her.shape(smooth([[hx + s * 46, 218], [hx + s * 92, 236], [hx + s * 122, 312], [hx + s * 146, 402], [hx + s * 112, 420], [hx + s * 82, 404], [hx + s * 70, 330], [hx + s * 58, 280]]), 20, { base: 14, part: 1, round: 20, relief: (x, y) => 3.4 * Math.sin((x - hx) * 0.2 + y * 0.05 * s) + lace(x, y) });
      her.strand(bez([hx + s * 146, 400], [hx + s * 128, 422], [hx + s * 100, 420], [hx + s * 82, 404]), 3.4, { base: 34, part: 2 });
    }
    // blouse
    her.shape(smooth([[158, 212], [178, 222], [200, 244], [222, 222], [242, 212], [262, 236], [262, 300], [272, 392], [200, 404], [128, 392], [138, 300], [138, 236]]), 22, { base: 16, part: 1, round: 30, relief: (x, y) => 2.6 * Math.sin((x - hx) * 0.16) * Math.max(0, (y - 290) / 110) + lace(x, y) });
    // shawl over her shoulder
    her.shape(smooth([[234, 212], [262, 222], [268, 340], [276, 500], [226, 506], [224, 350], [222, 250]]), 12, { base: 32, part: 2, round: 10, relief: (x) => 4 * Math.sin(x * 0.46) });
    for (let i = 0; i < 10; i++) her.cord(bez([228 + i * 5, 502], [228 + i * 5, 512], [229 + i * 5, 520], [227 + i * 5, 532]), 1.7, { base: 34, part: 2 });
    // neck, face, beads
    her.shape(smooth([[180, 168], [220, 168], [224, 208], [240, 222], [200, 250], [160, 222], [176, 208]]), 12, { base: 14, part: 3, round: 18 });
    her.stamp(hx, 142, 0, -37, 37, -47, 47, (u, v) => { const w = 36 * (v > 0 ? 1 - 0.16 * (v / 46) ** 2 : 1), d = (u / w) ** 2 + (v / 46) ** 2; return d > 1 ? -1 : 26 * Math.sqrt(1 - d); }, 28, 3);
    for (const s of [1, -1]) { her.bead(hx + s * 36, 160, 5.5, { base: 34, part: 2 }); her.bead(hx + s * 36, 172, 4, { base: 34, part: 2 }); }
    [[176, 196, 18, 4], [170, 204, 26, 4.600], [163, 212, 34, 5.200]].forEach(([x, y, d, r]) => her.strand(sag(x, y, 400 - x, y, d), r, { base: 40, part: 2 }));
    // gele: pleated fan with a band across the forehead
    for (let i = 0; i < 9; i++) { const k = [0, 8, 1, 7, 2, 6, 3, 5, 4][i], a = -Math.PI / 2 + (k - 4) * 0.36; her.petal(hx + (k - 4) * 3, 128, a, 104 + 12 * Math.cos((k - 4) * 0.6) - (k % 2) * 6, 42, { base: 46 + i * 3.4, part: 2, h: 13 }); }
    for (let i = 0; i < 3; i++) her.cord(bez([152 - i * 5, 130 - i * 11], [176, 98 - i * 13], [224, 98 - i * 13], [248 + i * 5, 130 - i * 11]), 8.5, { base: 78 + i * 2, part: 2, twist: 0 });
    await her.save('people-her', lit);

    const him = new Relief(460, 860), mx = 230;
    for (const s of [1, -1]) { // shoes, trousers
      him.shape(smooth([[mx + s * 20, 800], [mx + s * 58, 800], [mx + s * 74, 826], [mx + s * 22, 830]]), 12, { base: 30, part: 2, round: 9 });
      him.shape(smooth([[mx + s * 6, 600], [mx + s * 82, 600], [mx + s * 72, 806], [mx + s * 16, 806]]), 18, { base: 6, part: 1, round: 20, relief: (x) => 2.6 * Math.sin((x - mx) * 0.2) });
      him.cord([[mx + s * 17, 796], [mx + s * 71, 796]], 3.4, { base: 24, part: 2 });
      him.shape(smooth([[mx + s * 158, 520], [mx + s * 176, 524], [mx + s * 178, 562], [mx + s * 164, 582], [mx + s * 152, 560]]), 12, { base: 8, part: 3, round: 11 });
    }
    // the agbada: one wide cloth, gathered on the shoulders, falling in deep folds
    const folds = (x, y) => { const u = (x - mx) / (90 + (y - 210) * 0.42), side = Math.min(1, Math.abs(u) * 1.7); return 11 * side * Math.sin(u * 15 + Math.sin(y * 0.012) * 0.9) + 0.4 * Math.sin((x + y) * 0.9); };
    him.shape(smooth([[186, 214], [208, 224], [230, 232], [252, 224], [274, 214], [330, 246], [386, 380], [414, 552], [392, 604], [320, 650], [230, 664], [140, 650], [68, 604], [46, 552], [74, 380], [130, 246]]), 26, { base: 20, part: 1, round: 26, relief: folds });
    for (const s of [1, -1]) him.cord(bez([mx + s * 184, 552], [mx + s * 160, 612], [mx + s * 80, 656], [mx, 660]), 3.4, { base: 58, part: 2 });
    // chest embroidery
    const yoke = (k) => (s) => bez([mx + s * (30 + k), 222 + k * 0.2], [mx + s * (62 + k), 300 + k], [mx + s * (56 + k), 380 + k], [mx, 430 + k * 1.3]);
    for (const s of [1, -1]) { him.cord(yoke(0)(s), 3.6, { base: 54, part: 2 }); him.cord(yoke(11)(s), 2.4, { base: 54, part: 2 }); him.cord(yoke(20)(s), 3.6, { base: 54, part: 2 }); for (const [x, y, r] of [[24, 268, 13], [36, 304, 15], [36, 342, 15], [25, 378, 13]]) him.cord(spiral(mx + s * x, y, r, 1.8, s > 0 ? 0 : Math.PI, s), 2.7, { base: 54, part: 2 }); }
    him.cord(spiral(mx, 412, 10, 1.6, 0), 2.6, { base: 54, part: 2 }); him.cord([[mx, 246], [mx, 396]], 2.4, { base: 54, part: 2 });
    him.shape(smooth([[206, 172], [254, 172], [258, 212], [270, 226], [230, 246], [190, 226], [202, 212]]), 14, { base: 40, part: 3, round: 18 });
    him.stamp(mx, 146, 0, -42, 42, -50, 50, (u, v) => { const w = 40 * (v > 0 ? 1 - 0.1 * (v / 50) ** 2 : 1), d = (u / w) ** 2 + (v / 50) ** 2; return d > 1 ? -1 : 28 * Math.sqrt(1 - d); }, 50, 3);
    for (const s of [1, -1]) him.stamp(mx + s * 41, 150, 0, -7, 7, -12, 12, (u, v) => { const d = (u / 7) ** 2 + (v / 12) ** 2; return d > 1 ? -1 : 8 * Math.sqrt(1 - d); }, 48, 3);
    // fila, folded over to his left
    him.shape(smooth([[186, 128], [190, 84], [214, 54], [262, 46], [306, 72], [312, 108], [290, 118], [274, 126], [230, 118]]), 20, { base: 72, part: 2, round: 16, relief: (x, y) => 1.4 * Math.sin((x - y * 0.4) * 0.5) });
    him.cord(bez([274, 122], [262, 96], [256, 70], [262, 48]), 4, { base: 84, part: 2, twist: 0 }); him.cord(bez([188, 124], [214, 112], [250, 112], [274, 124]), 4.5, { base: 84, part: 2 });
    him.strand(sag(196, 214, 264, 214, 46), 5, { base: 62, part: 2 });
    await him.save('people-him', lit);
  },

  /** Smooth card stock, with fine pressed sprigs. */
  async paper() {
    const T = 220, grain = new Relief(T, T, true), random = rand(11);
    const lattice = (n) => { const v = Array.from({ length: n * n }, random); return (x, y) => { const u = (x / grain.w) * n, t = (y / grain.h) * n, i = Math.floor(u), j = Math.floor(t), f = (k) => k * k * (3 - 2 * k), a = f(u - i), b = f(t - j), g = (p, q) => v[(q % n) * n + (p % n)]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; }; };
    const coarse = lattice(18), fine = lattice(92);
    for (let y = 0; y < grain.h; y++) for (let x = 0; x < grain.w; x++) grain.put(x, y, coarse(x, y) * 0.9 + fine(x, y) * 0.8, 1);
    await grain.save('paper-grain', { parts: [0], depth: 0.3, shine: 0.04, hollow: 0, quality: 80 });
    const wall = new Relief(520, 520, true);
    for (const [x, y, a] of [[110, 230, -1.2], [390, 480, -1.9], [330, 200, -0.8], [150, 490, -2.2]]) {
      const stem = bez([x, y], [x + 46 * Math.cos(a), y + 46 * Math.sin(a)], [x + 100 * Math.cos(a + 0.25), y + 100 * Math.sin(a + 0.25)], [x + 150 * Math.cos(a + 0.5), y + 150 * Math.sin(a + 0.5)]);
      wall.cord(stem, 1.5, { twist: 0 });
      spaced(stem, 17).forEach(([px, py], i, all) => { if (!i) return; const b = Math.atan2(py - all[i - 1][1], px - all[i - 1][0]), k = 1 - 0.5 * (i / all.length); for (const s of [1, -1]) wall.leaf(px, py, b + s * 0.75, 30 * k, 5.4 * k, { h: 1.7 }); });
    }
    await wall.save('paper-wall', { depth: 0.42, shine: 0.05, hollow: 0.2, quality: 70 });
  },
  /** Ember: scrolls pressed into heavy dark card. The lines come from lib/scrollwork.ts. */
  async glow() {
    const K = 1.4, face = new Relief(Math.round(FACE.w * K), Math.round(FACE.h * K));
    const press = (art, k, at, r) => vines.forEach(({ points, curl }) => {
      const path = points.map(([x, y]) => at([x * k, y * k]));
      art.cord(path, curl ? r * 0.8 : r, { twist: 0.35, taper: curl ? 0.45 : 0.2 });
      if (curl) art.bead(...path.at(-1), r * 1.5, { squash: 0.8 });
      else spaced(path, 26 * k).forEach(([x, y], i, all) => { if (!i) return; const a = Math.atan2(y - all[i - 1][1], x - all[i - 1][0]); for (const side of [1, -1]) art.leaf(x, y, a + side * 0.9, 18 * k, 4.6 * k, { h: 4 }); });
    });
    press(face, K, (p) => p, 4.6);
    for (const x of [58, 372]) hibiscus(face, x * K, 836 * K, 34 * K, 0.4, { base: 1, part: 1, centre: 1 });
    await face.save('glow-face', { depth: 0.6, shine: 0.14, hollow: 0.55, quality: 58 });
    const wall = new Relief(420, 420, true);
    for (const [cx, cy, turn] of [[105, 105, 0], [315, 315, 0.8]]) { hibiscus(wall, cx, cy, 34, turn, { base: 1, part: 1, centre: 1 }); for (let i = 0; i < 6; i++) { const a = turn + (i * TAU) / 6; wall.cord(bez([cx + 40 * Math.cos(a), cy + 40 * Math.sin(a)], [cx + 74 * Math.cos(a), cy + 74 * Math.sin(a)], [cx + 92 * Math.cos(a + 0.3), cy + 92 * Math.sin(a + 0.3)], [cx + 98 * Math.cos(a + 0.6), cy + 98 * Math.sin(a + 0.6)]), 2.6, { twist: 0.35 }); wall.cord(spiral(cx + 84 * Math.cos(a + 0.55), cy + 84 * Math.sin(a + 0.55), 17, 1.5, a, i % 2 ? 1 : -1), 2.2, { twist: 0.35 }); wall.leaf(cx + 58 * Math.cos(a), cy + 58 * Math.sin(a), a + 0.7, 26, 6, { h: 3 }); } }
    await wall.save('glow-wall', { depth: 0.55, shine: 0.12, hollow: 0.5, quality: 58 });
    for (const [name, H, turn] of [['top', 700, 1], ['foot', 560, -1]]) {
      const art = new Relief(860, H), y = (v) => (turn > 0 ? v : H - v);
      both(860, (side) => {
        const branch = (a, b, c, d, curls) => { const path = side(bez(...[a, b, c, d].map(([px, py]) => [px, y(py)]))); art.cord(path, 4.6, { twist: 0.5, taper: 0.5 }); spaced(path, 62).slice(1, curls + 1).forEach(([px, py], i, all) => { const before = all[i - 1] ?? path[0], ang = Math.atan2(py - before[1], px - before[0]), s2 = i % 2 ? 1 : -1; art.cord(spiral(px + 24 * Math.cos(ang + s2 * 1.4), py + 24 * Math.sin(ang + s2 * 1.4), 24 - i * 1.6, 1.4, ang - s2 * 1.7, s2), 3.6, { twist: 0.5, taper: 0.4 }); art.leaf(px, py, ang - s2 * 0.9, 40 - i * 3, 9, { base: 2, part: 2 }); }); };
        branch([30, 30], [180, 20], [260, 100], [400, 56], 5); branch([30, 30], [20, 180], [90, 260], [48, 430], 6);
      });
      for (const x of [44, 816]) hibiscus(art, x, y(44), 52, 0.5, { base: 8, part: 2, centre: 1 });
      await art.save('glow-' + name);
    }
  },

  /** Keyhole: a gilt lock plate and its key, a chandelier, and a string of glass drops. */
  async lock() {
    const scroll = (art, side, x, y, r, start, dir, cord = 5) => art.cord(side(spiral(x, y, r, 1.35, start, dir)), cord, { base: 3, twist: 0.3, taper: 0.35 });
    const wall = new Relief(300, 300, true);
    for (const [cx, cy] of [[75, 75], [225, 225]]) { for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + TAU / 8; wall.leaf(cx, cy, a, 44, 9); for (const s of [1, -1]) wall.cord(spiral(cx + 54 * Math.cos(a + s * 0.42), cy + 54 * Math.sin(a + s * 0.42), 17, 1.3, a + s * 2.2, s), 2.6, { base: 1, twist: 0.3 }); } wall.bead(cx, cy, 7, { base: 4 }); }
    await wall.save('lock-wall', { depth: 0.6, shine: 0.3 });
    const plate = new Relief(380, 580), oval = (rx, ry, n = 120) => line((t) => [190 + rx * Math.cos(t * TAU), 296 + ry * Math.sin(t * TAU)], n);
    plate.cord(oval(132, 206), 6, { twist: 0.6 }); plate.cord(oval(84, 134), 6, { twist: 0.6 }); plate.strand(oval(108, 170), 4.4, { gap: 2.6 });
    both(380, (side) => {
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + ((i + 0.5) / 9) * Math.PI, x = 190 + 146 * Math.cos(a), y = 296 + 222 * Math.sin(a), out = Math.atan2(Math.sin(a), Math.cos(a) * 1.4), d = i % 2 ? 1 : -1;
        scroll(plate, side, x, y, 25, a + Math.PI, d);
        const [lx, ly] = side([[x, y]])[0]; plate.leaf(lx, ly, side === undefined ? out : (lx > 190 ? out : Math.PI - out), 34, 10, { base: 5 });
        scroll(plate, side, 190 + 108 * Math.cos(a), 296 + 170 * Math.sin(a), 17, a, -d, 3.8);
      }
      for (const [dir, cy] of [[-1, 74], [1, 518]]) { scroll(plate, side, 226, cy, 26, dir > 0 ? 0.6 : -0.6, dir); scroll(plate, side, 216, cy + dir * 28, 17, dir > 0 ? 1 : -1, dir, 4); }
    });
    for (const [y, dir] of [[78, -1], [514, 1]]) { for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) plate.leaf(190, y, (dir * Math.PI) / 2 + a, 62 - Math.abs(a) * 24, 11, { base: 8 }); plate.bead(190, y, 12, { base: 12 }); }
    const heart = line((t) => { const a = t * TAU, r = 1 + 0.05 * Math.cos(a * 8); return [190 + 56 * r * Math.cos(a), 296 + 92 * r * Math.sin(a)]; }, 90);
    plate.shape(heart, 8, { round: 10 }); plate.cord([...heart, heart[0]], 4, { base: 6, twist: 0.6 });
    await plate.save('lock-plate', { depth: 0.75, shine: 0.55, gloss: 18, quality: 70 });
    const key = new Relief(520, 180);
    for (const a of [Math.PI, Math.PI / 2 + 0.15, -Math.PI / 2 - 0.15]) { const x = 92 + 42 * Math.cos(a), y = 90 + 42 * Math.sin(a); key.cord(arc(x, y, 33, 0, TAU), 7.5, { twist: 0.25 }); key.cord(spiral(x, y, 20, 1, a, 1), 3.6, { twist: 0 }); }
    key.bead(92, 90, 15, { base: 6 }); key.cord([[118, 90], [490, 90]], 8.5, { twist: 0 });
    for (const [x, r] of [[146, 15], [166, 11], [190, 15], [330, 12], [474, 11]]) key.stamp(x, 90, 0, -6, 6, -r, r, (u, v) => (Math.hypot(u / 6, v / r) > 1 ? -1 : 8 * Math.sqrt(1 - Math.hypot(u / 6, v / r) ** 2)), 6, 1);
    for (const [x, len] of [[410, 46], [428, 34], [446, 50], [464, 42]]) key.shape([[x - 10, 92], [x + 8, 92], [x + 8, 92 + len], [x - 10, 92 + len]], 8, { round: 4 });
    key.shape([[400, 92], [472, 92], [472, 112], [400, 112]], 8, { round: 4 });
    await key.save('lock-key', { depth: 0.75, shine: 0.55, gloss: 18, quality: 72 });

    const drop = (art, x, y, size = 1) => { art.bead(x, y, 4 * size, { base: 6, part: 2 }); art.leaf(x, y + 3, Math.PI / 2, 36 * size, 8 * size, { base: 5, part: 2, h: 8 }); art.bead(x, y + 42 * size, 3 * size, { base: 5, part: 2 }); };
    const light = new Relief(860, 700);
    light.strand([[430, 0], [430, 150]], 6, { gap: 1.7 });
    for (const [y, r] of [[160, 18], [196, 26], [238, 18], [290, 30], [340, 22], [392, 34], [444, 24], [484, 16]]) light.bead(430, y, r, { base: 6, squash: 0.8 });
    light.cord([[430, 150], [430, 500]], 9, { base: 4, twist: 0 }); drop(light, 430, 502, 1.6);
    both(860, (side) => {
      const tier = (root, ends) => ends.forEach(([x, y]) => {
        const [bx, by] = side([[x, y]])[0];
        light.cord(side(bez([430, root], [430 + (x - 430) * 0.4, root + 92], [x, y + 96], [x, y])), 5.6, { base: 3, twist: 0.35, taper: 0.25 });
        light.stamp(bx, by, 0, -21, 21, -9, 9, (u, v) => { const d = (u / 21) ** 2 + (v / 9) ** 2; return d > 1 ? -1 : 8 * Math.sqrt(1 - d); }, 6, 1);
        light.cord([[bx, by - 4], [bx, by - 52]], 6, { base: 5, part: 3, twist: 0 }); light.leaf(bx, by - 50, -Math.PI / 2, 27, 6.5, { base: 7, part: 3, h: 6 });
        drop(light, bx, by + 14, 0.85);
      });
      tier(250, [[540, 214], [628, 246]]); tier(390, [[560, 392], [668, 364], [768, 318]]);
      light.cord(side(spiral(474, 330, 28, 1.3, 2.2, 1)), 4.6, { base: 3, twist: 0.35 }); light.cord(side(spiral(480, 470, 30, 1.3, 2.4, -1)), 4.6, { base: 3, twist: 0.35 });
      for (const [a, b, c, d, deep] of [[430, 150, 540, 214, 26], [540, 220, 628, 250, 34], [430, 290, 560, 392, 44], [560, 400, 668, 372, 46], [668, 372, 768, 326, 40], [430, 440, 560, 404, 74]]) { const path = side(sag(a, b, c, d, deep)); light.strand(path, 3.4, { gap: 2.2, base: 2, part: 2 }); const mid = path[40]; drop(light, mid[0], mid[1] + 5, 0.8); }
    });
    await light.save('lock-top', { depth: 0.75, shine: 0.5, gloss: 18 });
    const swag = new Relief(860, 250);
    for (let i = 0; i < 4; i++) { const path = sag(i * 215, 26, (i + 1) * 215, 26, 74); swag.strand(path, 4, { gap: 2.1, part: 2 }); swag.strand(sag(i * 215, 26, (i + 1) * 215, 26, 34), 3, { gap: 2.4, part: 2 }); for (const p of [12, 26, 40, 54, 68]) drop(swag, path[p][0], path[p][1] + 5, p === 40 ? 1.5 : 0.9); }
    for (let i = 0; i <= 4; i++) { swag.bead(i * 215, 26, 14, { base: 8 }); swag.cord(spiral(i * 215 - 22, 26, 16, 1.2, 0, 1), 4, { base: 6 }); swag.cord(spiral(i * 215 + 22, 26, 16, 1.2, Math.PI, -1), 4, { base: 6 }); drop(swag, i * 215, 40, 2.2); }
    await swag.save('lock-swag', { depth: 0.75, shine: 0.5, gloss: 18 });
    const foot = new Relief(860, 560);
    both(860, (side) => { for (const [x, y, r, d] of [[474, 486, 34, 1], [548, 512, 28, -1], [612, 494, 30, 1], [680, 514, 26, -1], [742, 500, 30, 1], [806, 470, 36, -1], [822, 390, 28, 1], [832, 326, 22, -1]]) { scroll(foot, side, x, y, r, d > 0 ? Math.PI : 0, d); const [lx, ly] = side([[x, y]])[0]; foot.leaf(lx, ly - r * 0.6, -Math.PI / 2 + (lx > 430 ? -0.4 : 0.4), 40, 10, { base: 5 }); } foot.cord(side(bez([430, 540], [600, 548], [840, 548], [846, 300])), 5, { twist: 0.5, taper: 0.4 }); });
    for (const a of [-1, -0.5, 0, 0.5, 1]) foot.leaf(430, 520, -Math.PI / 2 + a, 84 - Math.abs(a) * 26, 14, { base: 8 }); foot.bead(430, 520, 15, { base: 14 });
    await foot.save('lock-foot', { depth: 0.75, shine: 0.5, gloss: 18 });
  },

  /** Crossover: a cloth of tiny lights, an arch of leaves with a star, and palms at its feet. */
  async veil() {
    const wall = new Relief(240, 240, true), random = rand(5);
    for (let y = 6; y < 240; y += 12) for (let x = 6; x < 240; x += 12) wall.bead(x, y, 1.1 + (random() > 0.9 ? 1.6 : random() * 0.7), { squash: 0.8 });
    await wall.save('veil-wall', { quality: 60 });
    const star = (art, x, y, r, part = 2) => { for (let i = 0; i < 8; i++) art.leaf(x, y, (i * TAU) / 8 - Math.PI / 2, i % 2 ? r * 0.55 : r, r * 0.13, { base: 12, part, h: r * 0.12 }); art.bead(x, y, r * 0.17, { base: 16, part }); };
    const arch = (art, side, path) => spray(art, side(path), { size: 46, every: 27, base: 4, taper: 0.15, buds: 3 });
    const top = new Relief(860, 700);
    both(860, (side) => {
      arch(top, side, [...line((t) => [798 - 2 * Math.sin(t * 9), 700 - 330 * t], 60), ...arc(430, 370, 368, 0, -Math.PI / 2 + 0.16, 110).map(([x, y]) => [x, 370 + (y - 370) * 0.74])]);
      top.cord(side(bez([860, 40], [800, 66], [740, 30], [650, 52])), 4.4, { twist: 0.5, taper: 0.7 }); top.cord(side(bez([800, 52], [780, 90], [770, 100], [742, 104])), 3, { twist: 0.5, taper: 0.6 }); top.cord(side(bez([740, 42], [720, 70], [700, 80], [676, 78])), 2.8, { twist: 0.5, taper: 0.6 });
      for (const [x, y, len, r] of [[676, 200, 70, 20], [592, 134, 110, 24], [512, 106, 64, 17]]) { top.strand(side([[x, y], [x, y + len]]), 2, { gap: 3, base: 3, part: 3 }); const [sx, sy] = side([[x, y + len + r]])[0]; star(top, sx, sy, r); }
    });
    star(top, 430, 98, 78);
    for (const s of [-1, 1]) for (const a of [0.15, 0.5]) top.leaf(430 + s * 34, 104, s > 0 ? a : Math.PI - a, 92, 17, { base: 6 });
    await top.save('veil-top');
    // The straight sides, for screens taller than the arch.
    const sides = new Relief(860, 960);
    both(860, (side) => arch(sides, side, line((t) => [798 - 2 * Math.sin(t * 24), 960 - 960 * t], 160)));
    await sides.save('veil-side');
    const foot = new Relief(860, 560);
    both(860, (side) => arch(foot, side, bez([798, 0], [806, 300], [770, 500], [470, 512])));
    const palm = (x, y, H, lean, k) => {
      const trunk = bez([x, y], [x + lean * 0.2, y - H * 0.4], [x + lean * 0.6, y - H * 0.75], [x + lean, y - H]); foot.cord(trunk, 8.5 * k, { base: 10, twist: 0.9, taper: 0.4 }); const [tx, ty] = trunk.at(-1);
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.52, L = 104 * k, frond = bez([tx, ty], [tx + Math.cos(a) * L * 0.45, ty + Math.sin(a) * L * 0.45 - 12 * k], [tx + Math.cos(a) * L * 0.85, ty + Math.sin(a) * L * 0.8], [tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.75 + 42 * k]); foot.cord(frond, 2.4 * k, { base: 14 }); spaced(frond, 9 * k).forEach(([px, py], j, all) => { if (!j) return; const d = Math.atan2(py - all[j - 1][1], px - all[j - 1][0]); for (const s of [1, -1]) foot.leaf(px, py, d + s * 0.8, 30 * k * (1 - 0.6 * (j / all.length)), 4 * k, { base: 13 + (i % 3), part: 1 }); }); }
      for (const [dx, dy] of [[-7, 6], [6, 8], [0, 12]]) foot.bead(tx + dx * k, ty + dy * k, 7 * k, { base: 20, part: 2 });
    };
    palm(118, 530, 330, -26, 1); palm(196, 540, 190, 22, 0.72); palm(742, 530, 290, 28, 0.95); palm(664, 540, 160, -20, 0.66);
    star(foot, 430, 512, 34);
    await foot.save('veil-foot');
  },
};

mkdirSync('public/relief', { recursive: true });
const only = process.argv[2];
for (const name of only ? [only] : Object.keys(make)) {
  for (const file of readdirSync('public/relief')) if (name !== 'shared' && file.startsWith(`${name}-`)) unlinkSync(`public/relief/${file}`);
  await make[name]();
}
