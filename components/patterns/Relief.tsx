import type { CSSProperties } from 'react';
import { onCard, reliefDesigns, reliefFile, reliefParts, type ReliefLayout, type ReliefPiece } from '@/lib/relief';
import type { ClothColors } from './Cloth';
import styles from './Relief.module.css';

const art = (file: string) => `url("${reliefFile(file)}")`;

/** Sculpted layers, each a file and the colour to paint it. Size them with className. */
export function ReliefLayers({ parts, className = '', style }: { parts: { file: string; color: string }[]; className?: string; style?: CSSProperties }) {
  return <span className={`${styles.piece} ${className}`} style={style} aria-hidden="true">
    {parts.map(({ file, color }) => <i key={file} style={{ '--art': art(file), backgroundColor: color } as CSSProperties} />)}
  </span>;
}

/** One piece of a design, painted in the invitation's colours. */
export default function Relief({ layout, piece, colors, className = '', style }: { layout: ReliefLayout; piece: ReliefPiece; colors: ClothColors; className?: string; style?: CSSProperties }) {
  return <ReliefLayers parts={reliefParts(layout, piece, colors)} className={className} style={style} />;
}

/** Plain woven cloth, or smooth paper, in one colour. Fills its box. */
export function ReliefGround({ color, scale = 1, paper = false }: { color: string; scale?: number; paper?: boolean }) {
  return <span className={styles.ground} aria-hidden="true" style={{ '--art': art(paper ? 'paper-grain' : 'weave'), '--fit': `${(paper ? 220 : 160) * scale}px`, backgroundColor: color } as CSSProperties} />;
}

/** The design's all-over cloth. Fills its box. */
export function ReliefWall({ layout, colors, scale = 1, className = '' }: { layout: ReliefLayout; colors: ClothColors; scale?: number; className?: string }) {
  const [w, h] = reliefDesigns[layout].tile;
  const fit = `${Math.round(w * scale * 0.8)}px ${Math.round(h * scale * 0.8)}px`;
  return <span className={`${styles.wall} ${className}`} aria-hidden="true">
    <ReliefGround color={colors[0]} scale={Math.max(scale, 0.5)} paper={onCard(layout)} />
    <Relief layout={layout} piece="wall" colors={colors} style={{ position: 'absolute', inset: 0, '--fit': fit, '--repeat': 'repeat' } as CSSProperties} />
  </span>;
}
