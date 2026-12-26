'use client';

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import Cloth from '@/components/patterns/Cloth';
import { clothColors, getTemplate } from '@/lib/templates';
import type { TemplateConfig } from '@/lib/types';
import InviteCard from './InviteCard';
import styles from './Envelope.module.css';

type Props = {
  templateId: string;
  config: TemplateConfig;
  /** Written on the front of the envelope. */
  guestName?: string;
  /** Skip the envelope and show the card, e.g. while the host is typing. */
  startOpen?: boolean;
  /** Shown once the card is out. */
  action?: ReactNode;
  heading?: 'h1' | 'p';
};
type Phase = 'closed' | 'opening' | 'open';

/** Length of the opening, from the tap to the action button. Matches the delays in Envelope.module.css. */
const OPENING_MS = 5300;

export default function Envelope({ templateId, config, guestName, startOpen = false, action, heading = 'p' }: Props) {
  const { layout } = getTemplate(templateId);
  const colors = clothColors(layout, config.theme);
  const hasEnvelope = config.animation.preset === 'envelope';
  const [phase, setPhase] = useState<Phase>(startOpen || !hasEnvelope ? 'open' : 'closed');
  const id = `env-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    if (phase !== 'opening') return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setPhase('open'), calm ? 0 : OPENING_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const seal = (config.content.monogram || config.content.hosts).trim().charAt(0).toUpperCase();
  const addressee = guestName?.trim() || 'Our special guest';

  return <div className={styles.stage} style={{ '--ground': colors[0], '--thread': colors[1], '--second': colors[2] } as CSSProperties}>
    <div className={styles.backdrop}><Cloth kind={layout} colors={colors} scale={0.9} /></div>
    <div className={styles.dim} data-phase={phase} />
    <div className={styles.scene} data-phase={phase} data-preset={config.animation.preset}>
      {hasEnvelope ? <div className={styles.slide} aria-hidden="true"><div className={styles.float}><div className={styles.envelope}>
        <div className={styles.front}><span className={styles.address} style={{ '--len': Math.max(addressee.length, 12) } as CSSProperties}>{addressee}</span><small>You are specially invited</small></div>
        <div className={styles.back}>
          <div className={styles.inside}><Cloth kind={layout} colors={colors} scale={0.55} /></div>
          <svg className={styles.flap} viewBox="0 0 400 200">
            <defs><clipPath id={id}><path d="M26 0H374L212 166Q200 177 188 166Z" /></clipPath></defs>
            <path className={styles.flapOuter} d="M0 0H400L216 184Q200 199 184 184Z" />
            <g className={styles.flapLining} clipPath={`url(#${id})`}><foreignObject width="400" height="200"><Cloth kind={layout} colors={colors} scale={0.9} /></foreignObject></g>
          </svg>
          <div className={styles.tucked}><InviteCard templateId={templateId} config={config} /></div>
          <svg className={styles.pocket} viewBox="0 0 400 300"><path d="M0 0 176 150Q200 170 224 150L400 0V300H0Z" /><path className={styles.crease} d="M0 300 172 146M400 300 228 146" /></svg>
          <span className={styles.seal}>{seal}</span>
        </div>
      </div></div></div> : null}
      <div className={styles.card} aria-hidden={phase === 'closed'}><InviteCard templateId={templateId} config={config} as={heading} /></div>
      {phase === 'closed' ? <button type="button" className={styles.hit} onClick={() => setPhase('opening')} aria-label={`Open the invitation for ${addressee}`} /> : null}
      <span className={styles.prompt} aria-hidden="true">Tap to open</span>
      <div className={styles.action}>
        {action}
        {hasEnvelope && phase === 'open' ? <button type="button" className={styles.replay} onClick={() => setPhase('closed')} aria-label="Close the envelope and open it again"><RotateCcw size={16} /></button> : null}
      </div>
    </div>
  </div>;
}
