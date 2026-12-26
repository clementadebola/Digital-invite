/** The pressed pattern on the Ember envelope. scripts/relief-art.mjs sculpts these lines and GlowShut runs light along them, so the two always match. */
export type Point = [number, number];
export type Vine = { points: Point[]; /** How far from the seal it starts, 0 to 1. */ from: number; curl?: boolean };

export const FACE = { w: 430, h: 932 };
export const SEAL: Point = [215, 486];
/** The flap's lower edge, from the left side to the right. */
export const FLAP: Point[] = [[0, 252], [215, 492], [430, 252]];

const run = (n: number, at: (t: number) => Point) => Array.from({ length: n + 1 }, (_, i) => at(i / n));
const curl = (x: number, y: number, r: number, start: number, dir: 1 | -1): Point[] => run(26, (t) => {
  const angle = start + dir * t * 5.4, radius = r * (1 - 0.82 * t);
  // Starts on the vine: the centre sits one radius away from (x, y).
  return [x - r * Math.cos(start) + radius * Math.cos(angle), y - r * Math.sin(start) + radius * Math.sin(angle)];
});

/** A wavy stem with curls growing off both sides. */
function stem(at: (t: number) => Point, waves: number, sway: number, curls: number, size: number): Vine[] {
  const bent = (t: number): Point => {
    const [x, y] = at(t), [ax, ay] = at(Math.max(0, t - 0.01)), [bx, by] = at(Math.min(1, t + 0.01));
    const long = Math.hypot(bx - ax, by - ay) || 1, off = Math.sin(t * Math.PI * waves) * sway;
    return [x - ((by - ay) / long) * off, y + ((bx - ax) / long) * off];
  };
  const vines: Vine[] = [{ points: run(90, bent), from: 0 }];
  for (let i = 0; i < curls; i++) {
    const t = (i + 0.55) / curls, [x, y] = bent(t), [nx, ny] = bent(Math.min(1, t + 0.02)), side = i % 2 ? 1 : -1;
    vines.push({ points: curl(x, y, size * (0.72 + 0.4 * t), Math.atan2(ny - y, nx - x) - side * Math.PI * 0.5, side as 1 | -1), from: t, curl: true });
  }
  return vines;
}
const line = (a: Point, b: Point) => (t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const bend = (a: Point, b: Point, c: Point, d: Point) => (t: number): Point => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]) as Point;

const right: Vine[] = [
  ...stem(line([236, 436], [412, 238]), 5, 7, 6, 19),
  ...stem(bend([236, 520], [300, 520], [330, 420], [440, 372]), 4, 6, 5, 17),
  ...stem(bend([228, 532], [262, 610], [330, 640], [440, 742]), 5, 8, 7, 22),
  ...stem(bend([219, 536], [222, 650], [268, 780], [330, 940]), 6, 8, 8, 21),
];
export const vines: Vine[] = [...right, ...right.map((vine) => ({ ...vine, points: vine.points.map(([x, y]): Point => [FACE.w - x, y]) }))];
