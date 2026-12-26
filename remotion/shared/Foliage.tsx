import { DrawPath } from './primitives';

/** Tiny deterministic PRNG so renders are identical frame to frame. */
function rng(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

type Pt = { x: number; y: number; a: number };

/** Leaf outline pointing along angle `a` (radians), length `l`. */
const leaf = ({ x, y, a }: Pt, l: number) => {
  const w = l * 0.36;
  const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
  const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
  const mx = x + Math.cos(a) * l * 0.5, my = y + Math.sin(a) * l * 0.5;
  return `M${x.toFixed(1)} ${y.toFixed(1)} Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
};

/** Points (with tangent angle) sampled along an arc of an ellipse. */
function arcPoints(cx: number, cy: number, rx: number, ry: number, from: number, to: number, n: number): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / n;
    return { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t), a: t + (to > from ? Math.PI / 2 : -Math.PI / 2) };
  });
}

const stemPath = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

/** A hand-drawn-feeling wreath of two vines meeting at the bottom, with leaves that sprout along them. */
export function Wreath({ size, stroke, delay = 0 }: { size: number; stroke: string; delay?: number }) {
  const r = size * 0.42, c = size / 2;
  const vines = [arcPoints(c, c, r, r, Math.PI / 2 + 0.15, Math.PI * 2.5 - 0.5, 46), arcPoints(c, c, r * 0.97, r * 1.0, Math.PI / 2 - 0.15, -Math.PI * 1.5 + 0.55, 46)];
  const rand = rng(7);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      {vines.map((pts, vi) => (
        <g key={vi}>
          <DrawPath d={stemPath(pts)} stroke={stroke} width={3} delay={delay + vi * 6} duration={70} />
          {pts.map((p, i) => {
            const side = i % 2 ? 1 : -1;
            const a = p.a + side * (0.7 + rand() * 0.5);
            return <DrawPath key={i} d={leaf({ ...p, a }, size * (0.04 + rand() * 0.035))} stroke={stroke} width={2.2} delay={delay + 10 + i * 1.3} duration={26} />;
          })}
        </g>
      ))}
    </svg>
  );
}

/** A drooping branch of twigs for page corners. Mirrored via CSS transform by the caller. */
export function Branch({ width, height, stroke, delay = 0, seed = 3 }: { width: number; height: number; stroke: string; delay?: number; seed?: number }) {
  const rand = rng(seed);
  const trunk: Pt[] = Array.from({ length: 22 }, (_, i) => {
    const t = i / 21;
    return { x: width * (1 - t * 0.9) + Math.sin(t * 6) * 14, y: height * t, a: Math.PI * 0.55 + Math.sin(t * 6) * 0.25 };
  });
  const twigs = trunk.flatMap((p, i) => (i % 2 === 0 || i > 14) ? [] : [{ p, dir: -1 }, { p, dir: 1 }]);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <DrawPath d={stemPath(trunk)} stroke={stroke} width={2.5} delay={delay} duration={80} />
      {twigs.map(({ p, dir }, i) => {
        const len = 70 + rand() * 90;
        const a = p.a + dir * (0.9 + rand() * 0.5);
        const end = { x: p.x + Math.cos(a) * len, y: p.y + Math.sin(a) * len, a };
        const leaves = [0.35, 0.6, 0.85].map((k) => ({ x: p.x + (end.x - p.x) * k, y: p.y + (end.y - p.y) * k, a: a + (rand() - 0.5) * 1.2 }));
        return (
          <g key={i}>
            <DrawPath d={`M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${end.x.toFixed(1)} ${end.y.toFixed(1)}`} stroke={stroke} width={1.8} delay={delay + 12 + i * 3} duration={26} />
            {leaves.map((lp, j) => <DrawPath key={j} d={leaf(lp, 26 + rand() * 12)} stroke={stroke} width={1.6} delay={delay + 24 + i * 3 + j * 4} duration={22} />)}
          </g>
        );
      })}
    </svg>
  );
}
