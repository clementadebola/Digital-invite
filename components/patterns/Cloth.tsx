import { useId, type ReactNode } from 'react';
import { isRelief, type ReliefLayout } from '@/lib/relief';
import type { TemplateLayout } from '@/lib/types';
import { ReliefWall } from './Relief';

/** ground, thread, second thread, light thread */
export type ClothColors = [string, string, string, string];
type Tile = { w: number; h: number; draw: (c: ClothColors) => ReactNode };

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Aso-oke: narrow hand-woven strips sewn edge to edge, each with its own weft blocks. */
const asooke: Tile = {
  w: 144, h: 192,
  draw: ([g, a, b, l]) => <>
    <rect width="144" height="192" fill={g} />
    {range(3).map((s) => {
      const x = s * 48;
      const y = [18, 98, 52][s];
      return <g key={s}>
        <rect x={x + 5} width="3" height="192" fill={a} /><rect x={x + 11} width="1.5" height="192" fill={l} opacity=".8" />
        <rect x={x + 20} width="8" height="192" fill={b} opacity=".85" />
        <rect x={x + 35.5} width="1.5" height="192" fill={l} opacity=".8" /><rect x={x + 40} width="3" height="192" fill={a} />
        <g transform={`translate(${x} ${y})`}>
          <rect width="48" height="58" fill={g} /><rect width="48" height="4" fill={a} /><rect y="8" width="48" height="2" fill={l} /><rect y="48" width="48" height="2" fill={l} /><rect y="54" width="48" height="4" fill={a} />
          <path d="M24 13 39 29 24 45 9 29Z" fill={a} /><path d="M24 21 31.500 29 24 37 16.500 29Z" fill={g} /><rect x="21.500" y="26.500" width="5" height="5" fill={l} />
          <path d="M0 21 7 29 0 37ZM48 21 41 29 48 37Z" fill={b} />
        </g>
        <rect x={x} width=".9" height="192" fill="#000" opacity=".4" />
      </g>;
    })}
  </>,
};

/** Kente: warp-striped blocks alternating with stepped weft blocks. */
const kente: Tile = {
  w: 96, h: 128,
  draw: ([g, a, b, l]) => {
    const warp = (x: number, y: number) => <g key={`w${x}${y}`} transform={`translate(${x} ${y})`}><rect width="48" height="64" fill={a} />{range(4).map((i) => <rect key={i} x={5 + i * 11} width="5" height="64" fill={i % 2 ? b : g} />)}</g>;
    const weft = (x: number, y: number) => <g key={`f${x}${y}`} transform={`translate(${x} ${y})`}>
      <rect width="48" height="64" fill={g} /><rect width="48" height="6" fill={b} /><rect y="58" width="48" height="6" fill={b} /><rect y="8" width="48" height="2.500" fill={l} /><rect y="53.500" width="48" height="2.500" fill={l} />
      {range(5).map((i) => { const half = [6, 13, 20, 13, 6][i]; return <rect key={i} x={24 - half} y={14.500 + i * 7} width={half * 2} height="7" fill={i === 2 ? l : a} />; })}
    </g>;
    return <>{warp(0, 0)}{weft(48, 0)}{weft(0, 64)}{warp(48, 64)}</>;
  },
};

/** Adire: tied-resist rings left pale on indigo. */
const adire: Tile = {
  w: 120, h: 120,
  draw: ([g, a, , l]) => <>
    <rect width="120" height="120" fill={g} />
    {[[60, 60], [0, 0], [120, 0], [0, 120], [120, 120]].map(([x, y], n) => <g key={n} fill="none" stroke={n ? a : l}>
      <circle cx={x} cy={y} r="4" fill={n ? a : l} stroke="none" /><circle cx={x} cy={y} r="11" strokeWidth="3.500" strokeDasharray="3.200 2.100" /><circle cx={x} cy={y} r="20" strokeWidth="3" strokeDasharray="4 3" opacity=".9" /><circle cx={x} cy={y} r="29" strokeWidth="2.600" strokeDasharray="2.600 4" opacity=".75" />
    </g>)}
    {[[60, 0], [0, 60], [120, 60], [60, 120]].map(([x, y], n) => <path key={n} d={`M${x - 7} ${y}H${x + 7}M${x} ${y - 7}V${y + 7}`} stroke={l} strokeWidth="2" strokeDasharray="2 1.500" />)}
  </>,
};

/** Uli: sparse brush drawing - coils, tapering lines and seed dots with a lot of empty ground. */
const uli: Tile = {
  w: 180, h: 180,
  draw: ([g, a, b]) => <>
    <rect width="180" height="180" fill={g} />
    <g fill="none" stroke={a} strokeWidth="3.400" strokeLinecap="round">
      <path d="M46 44c0-5 8-5 8 1 0 9-15 9-15-2 0-14 23-14 23 3 0 20-32 21-34-2" /><path d="M100 26c22 4 44 20 52 48" /><path d="M106 40c14 5 28 16 34 32" />
      <path d="M22 118c18-16 40-16 54 0-14 16-36 16-54 0Z" /><path d="M132 118c0-5 7-5 7 1 0 8-13 8-13-2 0-13 21-13 21 3 0 19-30 20-32-3" /><path d="M70 160c18-10 40-10 58 2" />
    </g>
    <g fill={b}>{[[88, 66], [98, 74], [108, 80], [30, 84], [30, 95], [160, 150], [150, 158], [49, 118], [100, 118], [100, 130]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.900" />)}</g>
  </>,
};

/** Danfo: Lagos bus yellow, black body stripes and sign-painter wedges. */
const danfo: Tile = {
  w: 120, h: 150,
  draw: ([g, a, b, l]) => <>
    <rect width="120" height="150" fill={g} /><rect y="22" width="120" height="13" fill={a} /><rect y="41" width="120" height="13" fill={a} />
    <path d="M0 82h40l-20 34ZM40 116l20-34 20 34ZM80 82h40l-20 34Z" fill={b} /><path d="M12 87h16l-8 14ZM52 111l8-14 8 14ZM92 87h16l-8 14Z" fill={l} />
    <rect y="126" width="120" height="3" fill={a} />
  </>,
};

/** Arewa: interlaced eight-point stars, after northern Nigerian babban riga embroidery. */
const arewa: Tile = {
  w: 100, h: 100,
  draw: ([g, a, b]) => <>
    <rect width="100" height="100" fill={g} />
    <g fill="none" stroke={a} strokeWidth="2.600"><rect x="26" y="26" width="48" height="48" /><rect x="26" y="26" width="48" height="48" transform="rotate(45 50 50)" /><circle cx="50" cy="50" r="13" /><path d="M50 0v16M50 84v16M0 50h16M84 50h16" /></g>
    <g fill="none" stroke={b} strokeWidth="1.500"><rect x="20.500" y="20.500" width="59" height="59" transform="rotate(45 50 50)" /><circle cx="50" cy="50" r="7" /><circle cx="0" cy="0" r="11" /><circle cx="100" cy="0" r="11" /><circle cx="0" cy="100" r="11" /><circle cx="100" cy="100" r="11" /></g>
  </>,
};

/** Beads: a net of coral strung into diamonds, like an okuku. */
const beads: Tile = {
  w: 80, h: 80,
  draw: ([g, a, b, l]) => {
    const points = range(8).flatMap((i) => { const t = i * 10; return [[t, 40 - Math.abs(40 - t)], [t, 40 + Math.abs(40 - t)]]; });
    return <><rect width="80" height="80" fill={g} />{points.flatMap(([x, y], i) => [[x, y], [x, y - 80], [x, y + 80], [x + 80, y], [x - 80, y]].map(([px, py], n) => <g key={`${i}-${n}`}><circle cx={px} cy={py} r="4.700" fill={i % 7 ? a : b} /><circle cx={px - 1.400} cy={py - 1.500} r="1.200" fill={l} opacity=".75" /></g>))}</>;
  },
};

/** Bogolan: mud-cloth marks in bands. */
const bogolan: Tile = {
  w: 120, h: 132,
  draw: ([g, a, b]) => <>
    <rect width="120" height="132" fill={g} />
    <g fill="none" stroke={a} strokeWidth="4.200" strokeLinecap="square"><path d="M0 26 15 8 30 26 45 8 60 26 75 8 90 26 105 8 120 26" /><path d="M0 40H120M0 84H120" strokeWidth="2.400" />{range(4).map((i) => <path key={i} d={`M${8 + i * 30} 55l14 14M${22 + i * 30} 55l-14 14`} />)}</g>
    <g fill={b}>{range(8).map((i) => <circle key={i} cx={7.500 + i * 15} cy="98" r="3" />)}</g><g fill={a}>{range(4).map((i) => <path key={i} d={`M${15 + i * 30} 108l9 9-9 9-9-9Z`} />)}</g>
  </>,
};

/** Palm: raffia fronds, quiet enough for a remembrance. */
const remembrance: Tile = {
  w: 140, h: 160,
  draw: ([g, a, b]) => {
    const frond = (x: number, y: number, flip: number, color: string) => <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${flip} 1)`} stroke={color} fill={color}>
      <path d="M0 70C2 44 8 22 22 0" fill="none" strokeWidth="1.500" />{range(7).map((i) => { const t = i / 7; const px = (22 * (1 - t) ** 1.6).toFixed(2); const py = 70 * t; return <g key={i} strokeWidth=".4"><path d={`M${px} ${py}q18 -2 26 14q-18 2 -26 -14Z`} /><path d={`M${px} ${py}q-16 0 -22 17q16 -1 22 -17Z`} /></g>; })}
    </g>;
    return <><rect width="140" height="160" fill={g} />{frond(34, 4, 1, a)}{frond(106, 84, -1, b)}</>;
  },
};

const tiles: Record<Exclude<TemplateLayout, ReliefLayout>, Tile> = { asooke, kente, adire, uli, danfo, arewa, beads, bogolan, remembrance, video: asooke };

type Props = { kind: TemplateLayout; colors: ClothColors; scale?: number; className?: string };

/** A length of fabric that fills its box. The flat cloths are one SVG pattern each, so they cost a guest no image download. */
export default function Cloth({ kind, colors, scale = 1, className }: Props) {
  const id = `cloth-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (isRelief(kind)) return <ReliefWall layout={kind} colors={colors} scale={scale} className={className} />;
  const tile = tiles[kind];
  return <svg className={className} width="100%" height="100%" aria-hidden="true" focusable="false">
    <defs><pattern id={id} width={tile.w} height={tile.h} patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>{tile.draw(colors)}</pattern></defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>;
}
