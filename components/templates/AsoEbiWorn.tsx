'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ReliefLayers } from '@/components/patterns/Relief';
import { mix } from '@/lib/color';
import type { AsoEbi } from '@/lib/types';
import styles from './AsoEbiWorn.module.css';

function Couple({ outfit, trim }: { outfit: string; trim: string }) {
  const dress = (who: 'her' | 'him', skin: string) => <ReliefLayers className={styles[who]} parts={[outfit, trim, skin].map((color, index) => ({ file: `people-${who}-${'abc'[index]}`, color }))} />;
  return <>{dress('her', '#6b3f2a')}{dress('him', '#54301f')}</>;
}

/** The aso ebi on a couple, in the host's own colours. Tapping a colour pours it over their outfits. */
export default function AsoEbiWorn({ asoEbi: { colors, note } }: { asoEbi: AsoEbi }) {
  const [lead, setLead] = useState(0);
  const [before, setBefore] = useState<number | null>(null);
  const fresh = useRef<HTMLDivElement>(null);
  const outfit = colors[Math.min(lead, colors.length - 1)];
  const dress = (index: number) => {
    const main = colors[Math.min(index, colors.length - 1)];
    return { outfit: main, trim: colors.length > 1 ? colors[(Math.min(index, colors.length - 1) + 1) % colors.length] : mix(main, '#ffffff', 0.62) };
  };

  useLayoutEffect(() => {
    if (before === null || !fresh.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { const now = window.setTimeout(() => setBefore(null), 0); return () => window.clearTimeout(now); }
    const pour = fresh.current.animate([{ clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(125% at 50% 100%)' }], { duration: 850, easing: 'cubic-bezier(.22, .7, .3, 1)' });
    pour.onfinish = () => setBefore(null);
    return () => pour.cancel();
  }, [before, lead]);

  return <div className={styles.worn}>
    {outfit ? <>
      <div className={styles.stage} role="img" aria-label="A couple in aso ebi: she wears iro, buba and gele, he wears agbada and fila" style={{ '--wash': mix(outfit, '#fffdfa', 0.84) } as CSSProperties}>
        {before !== null ? <div className={styles.pair}><Couple {...dress(before)} /></div> : null}
        <div className={styles.pair} ref={fresh}><Couple {...dress(lead)} /></div>
      </div>
      {colors.length > 1 ? <div className={styles.colours} role="group" aria-label="Choose the main colour">{colors.map((color, index) => <button key={index} type="button" aria-pressed={index === lead} aria-label={`Colour ${index + 1}`} style={{ '--ball': color } as CSSProperties} onClick={() => { if (index === lead) return; setBefore(lead); setLead(index); }} />)}</div> : null}
      {colors.length > 1 ? <p className={styles.hint}>Tap a colour to see it worn</p> : null}
    </> : null}
    {note ? <p>{note}</p> : null}
  </div>;
}
