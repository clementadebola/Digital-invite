import type { CSSProperties } from 'react';
import { ReliefGround, ReliefLayers } from '@/components/patterns/Relief';
import { mix } from '@/lib/color';
import { sealFor } from '@/lib/relief';
import { FACE, FLAP, SEAL, vines } from '@/lib/scrollwork';
import { clothColors } from '@/lib/templates';
import { initials, isCouple } from '../Monogram';
import Seal from '../Seal';
import { frozen, type ShutProps } from './shut';
import styles from './GlowShut.module.css';

const paths = vines.map(({ points, from, curl }) => ({ d: `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`, from, curl }));
/** Sparks shaken off as the light passes. Fixed places, so every guest and every video frame agrees. */
const sparks = vines.filter(({ curl }) => curl).flatMap(({ points, from }, index) => [6, 15].map((at, n) => {
  const [x, y] = points[at], turn = (index * 2 + n) * 2.4;
  return { x: x + Math.cos(turn) * 7, y: y + Math.sin(turn) * 7, dx: Math.cos(turn) * 9, dy: Math.sin(turn) * 9 - 5, r: 0.7 + ((index + n) % 3) * 0.4, from };
}));

/** Pressed card. On a tap, light runs out from the seal along the scrolls and the envelope melts away. */
export default function GlowShut({ config, phase, at }: ShutProps) {
  const colors = clothColors('glow', config.theme);
  const [ground, thread] = colors;
  const flap = FLAP.map(([x, y]) => `${(x / FACE.w) * 100}% ${(y / FACE.h) * 100}%`).join(', ');
  return <div className={styles.shut} data-phase={phase} style={{ '--glow': mix(thread, '#ffffff', 0.35), ...frozen(at) } as CSSProperties} aria-hidden="true">
    <ReliefGround color={ground} paper />
    <div className={styles.board}>
      <div className={styles.flap}><div style={{ clipPath: `polygon(0 0, ${flap}, 100% 0)` }}><ReliefGround color={mix(ground, '#ffffff', 0.05)} paper /></div></div>
      <ReliefLayers parts={[{ file: 'glow-face-a', color: ground }]} className={styles.face} />
      {phase === 'opening' ? <svg className={styles.light} viewBox={`0 0 ${FACE.w} ${FACE.h}`}>
        {(['halo', 'glow', 'core'] as const).map((layer) => <g key={layer} className={styles[layer]}>
          {paths.map(({ d, from, curl }, index) => <path key={index} d={d} pathLength={100} data-curl={curl} style={{ '--from': from } as CSSProperties} />)}
        </g>)}
        <g className={styles.sparks}>{sparks.map(({ x, y, dx, dy, r, from }, index) => <circle key={index} cx={x} cy={y} r={r} style={{ '--from': from, '--dx': `${dx}px`, '--dy': `${dy}px` } as CSSProperties} />)}</g>
      </svg> : null}
      <div className={styles.seal} style={{ left: `${(SEAL[0] / FACE.w) * 100}%`, top: `${(SEAL[1] / FACE.h) * 100}%` }}>
        <Seal seal={sealFor('glow', colors, config.theme.seal)} letters={initials(config.content)} couple={isCouple(config.content)} />
        <i />
      </div>
    </div>
  </div>;
}
