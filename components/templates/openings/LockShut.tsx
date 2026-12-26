import type { CSSProperties } from 'react';
import { ReliefGround, ReliefLayers } from '@/components/patterns/Relief';
import { luminance, mix, readableOn } from '@/lib/color';
import { clothColors } from '@/lib/templates';
import { frozen, type ShutProps } from './shut';
import styles from './LockShut.module.css';

const hole = 'M50 6a34 34 0 0 0-19 62L18 150h64L69 68A34 34 0 0 0 50 6Z';

/** A gilt lock with its key lying below. On a tap the key swings up, goes in and turns, and light comes through. */
export default function LockShut({ config, phase, at }: ShutProps) {
  const [ground, thread] = clothColors('lock', config.theme);
  return <div className={styles.shut} data-phase={phase} style={{ color: readableOn(ground), '--haze': luminance(ground) > 0.25 ? '45%' : '12%', ...frozen(at) } as CSSProperties} aria-hidden="true">
    <ReliefGround color={ground} paper />
    <div className={styles.lock}>
      <ReliefLayers parts={[{ file: 'lock-plate-a', color: thread }]} className={styles.plate} />
      <svg className={styles.hole} viewBox="0 0 100 156"><path d={hole} fill={mix(ground, thread, 0.22)} /><path className={styles.dark} d={hole} fill="#24130d" /><path className={styles.lit} d={hole} fill="#ffe9ae" /><path d={hole} fill="none" stroke={mix(thread, '#3a1d05', 0.4)} strokeWidth="3" /></svg>
      <i className={styles.shine} />
      <div className={styles.key}><div className={styles.clip}><ReliefLayers parts={[{ file: 'lock-key-a', color: thread }]} className={styles.shaft} /></div></div>
    </div>
    <div className={styles.words}><b>{config.content.hosts}</b><span>Tap to unlock</span></div>
  </div>;
}
