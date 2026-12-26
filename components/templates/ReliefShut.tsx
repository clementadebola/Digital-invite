import type { CSSProperties } from 'react';
import { ReliefGround, ReliefLayers, ReliefWall } from '@/components/patterns/Relief';
import { reliefDesigns, sealFor, type ReliefLayout } from '@/lib/relief';
import { clothColors } from '@/lib/templates';
import type { TemplateConfig } from '@/lib/types';
import { initials, isCouple } from './Monogram';
import Seal from './Seal';
import GlowShut from './openings/GlowShut';
import LockShut from './openings/LockShut';
import VeilShut from './openings/VeilShut';
import styles from './ReliefShut.module.css';

type Props = {
  layout: ReliefLayout; config: TemplateConfig; phase?: 'closed' | 'opening' | 'open';
  /** Freezes the opening at a moment, for video. */
  at?: number;
  /** The curtain of lights sways and follows a finger. */
  live?: boolean;
  /** Seconds the curtain needs to part first. */
  wait?: number;
};

/** The invitation before it is opened. */
export default function ReliefShut({ layout, config, phase = 'closed', at, live, wait }: Props) {
  const { opening } = reliefDesigns[layout];
  if (opening === 'glow') return <GlowShut config={config} phase={phase} at={at} />;
  if (opening === 'lock') return <LockShut config={config} phase={phase} at={at} />;
  if (opening === 'veil') return <VeilShut config={config} phase={phase} at={at} live={live} wait={wait} />;
  const colors = clothColors(layout, config.theme);
  const wall = <div><ReliefWall layout={layout} colors={colors} scale={0.94} /></div>;
  const seal = <Seal seal={sealFor(layout, colors, config.theme.seal)} letters={initials(config.content)} couple={isCouple(config.content)} />;
  return <div className={styles.shut} data-phase={phase} data-opening={opening} data-design={layout} style={at === undefined ? undefined : { '--at': `${at}s`, '--play': 'paused' } as CSSProperties} aria-hidden="true">
    {opening === 'flap' ? <><div className={styles.pocket}>{wall}</div><div className={styles.flap}><div className={styles.flapFace}>{wall}</div>{seal}</div></>
      : opening === 'gate' ? <>
        {(['left', 'right'] as const).map((side) => <div key={side} className={styles.gate} data-side={side}><div>
          <ReliefGround color={colors[0]} scale={0.7} />
          <ReliefLayers parts={[{ file: 'gate-panel-a', color: colors[1] }, { file: 'gate-panel-b', color: colors[2] }]} className={styles.panel} />
        </div></div>)}
        <div className={styles.tie}><ReliefLayers parts={[{ file: 'gate-bow-a', color: colors[3] }, { file: 'gate-bow-b', color: colors[1] }]} className={styles.bow} />{seal}</div>
      </> : (['left', 'right'] as const).map((side) => <div key={side} className={styles.half} data-side={side}>{wall}{side === 'right' ? seal : null}</div>)}
  </div>;
}
