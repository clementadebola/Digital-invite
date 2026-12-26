'use client';

import { useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { initials, isCouple } from '@/components/templates/Monogram';
import ReliefShut from '@/components/templates/ReliefShut';
import Seal from '@/components/templates/Seal';
import { isRelief, papers, reliefDesigns, sealFor, type ReliefLayout } from '@/lib/relief';
import { clothColors, getTemplate, starterTemplates } from '@/lib/templates';
import type { SealEmblem, SealShape, SealStyle, TemplateConfig } from '@/lib/types';
import Ball from './Ball';
import type { Spot } from './Flood';
import styles from './EnvelopeStudio.module.css';

type Props = {
  templateId: string;
  config: TemplateConfig;
  onDesign: (id: string) => void;
  onTheme: (change: Partial<TemplateConfig['theme']>, spot?: Spot) => void;
};
type Tab = 'Opener' | 'Colour' | 'Seal';

const openers = starterTemplates.filter(({ layout }) => isRelief(layout));
const waxes = [['Red', '#c8452f'], ['Wine', '#7a1f3d'], ['Pink', '#f0459f'], ['Blush', '#f0c4c0'], ['Terracotta', '#d9703f'], ['Ochre', '#d9a441'], ['Cream', '#efdcae'], ['Sage', '#c3d49a'], ['Forest', '#124c3c'], ['Ink', '#22356b'], ['Plum', '#6b2f7a'], ['Charcoal', '#26282c'], ['Pearl', '#eceaf2']];
const emblemNames: Record<SealEmblem, string> = { initials: 'Initials', heart: 'Heart', hibiscus: 'Hibiscus', star: 'Star', note: 'Music', crown: 'Crown', drum: 'Drum', cowrie: 'Cowrie' };
const shapes: Record<SealShape, string> = { wax: 'Wax', badge: 'Medal', beads: 'Beads' };

/** The sealed cards stand around a dial. Turning it one place brings the next one to the top. */
function Openers({ templateId, onDesign }: Pick<Props, 'templateId' | 'onDesign'>) {
  const chosen = openers.findIndex(({ id }) => id === getTemplate(templateId).id);
  const [turned, setTurned] = useState(0);
  const at = chosen < 0 ? turned : chosen;
  const turn = (step: number) => { const next = (at + step + openers.length) % openers.length; setTurned(next); onDesign(openers[next].id); };
  return <div className={styles.openers}>
    <div className={styles.fan}>
      {openers.map(({ id, title, layout, config }, index) => {
        const half = openers.length / 2;
        const place = ((index - at + half + openers.length) % openers.length) - half;
        return <button key={id} type="button" className={styles.card} aria-pressed={index === chosen} aria-label={title} tabIndex={Math.abs(place) > 1 ? -1 : 0} data-far={Math.abs(place) > 2 || undefined} style={{ '--place': place } as CSSProperties} onClick={() => { setTurned(index); onDesign(id); }}>
          <span><ReliefShut layout={layout as ReliefLayout} config={config} /></span>
        </button>;
      })}
      <div className={styles.dial} style={{ '--at': at } as CSSProperties} aria-hidden="true" />
    </div>
    <div className={styles.turn}>
      <button type="button" onClick={() => turn(-1)} aria-label="Previous opener"><ChevronLeft size={20} /></button>
      <p aria-live="polite"><b>{openers[at].title}</b><span>{openers[at].description}</span></p>
      <button type="button" onClick={() => turn(1)} aria-label="Next opener"><ChevronRight size={20} /></button>
    </div>
  </div>;
}

/** What guests see before they open: the opener, its colour and its seal. */
export default function EnvelopeStudio({ templateId, config, onDesign, onTheme }: Props) {
  const [tab, setTab] = useState<Tab>('Opener');
  const { layout } = getTemplate(templateId);
  const { theme } = config;
  const relief = isRelief(layout) ? layout : null;
  const tabs: Tab[] = relief ? ['Opener', 'Colour', ...(reliefDesigns[relief].unsealed ? [] : ['Seal' as const])] : ['Opener'];
  const shown = tabs.includes(tab) ? tab : 'Opener';
  const colors = clothColors(layout, theme);
  const seal = relief ? sealFor(relief, colors, theme.seal) : null;
  const letters = initials(config.content);
  const press = (change: SealStyle, spot?: Spot) => onTheme({ seal: { ...theme.seal, ...change } }, spot);
  const small = (style: SealStyle) => relief ? <Seal seal={sealFor(relief, colors, { ...theme.seal, ...style })} letters={letters} couple={isCouple(config.content)} className={styles.small} style={{ '--size': '46px' } as CSSProperties} /> : null;

  return <section className={styles.studio} aria-label="Envelope">
    <div className={styles.tabs} role="group" aria-label="Part of the envelope">{tabs.map((name) => <button key={name} type="button" aria-pressed={shown === name} onClick={() => setTab(name)}>{name}</button>)}</div>
    {shown === 'Opener' ? <Openers templateId={templateId} onDesign={onDesign} /> : null}
    {shown === 'Colour' && relief ? <>
      <p className={styles.hint}>Tap a colour, or drag it onto the phone.</p>
      <div className={styles.balls}>{papers.map(({ name, paper, wax }) => <Ball key={name} label={name} color={paper} pressed={theme.backgroundColor === paper} onPick={(spot) => onTheme(relief === 'glow' ? { backgroundColor: paper, primaryColor: wax } : relief === 'paper' ? { backgroundColor: paper, primaryColor: wax, accentColor: wax } : { backgroundColor: paper }, spot)} />)}</div>
    </> : null}
    {shown === 'Seal' && seal ? <>
      <p className={styles.hint}>Tap any of these, or drag it onto the seal.</p>
      <h3>Emblem</h3>
      <div className={styles.balls}>{(Object.keys(emblemNames) as SealEmblem[]).map((emblem) => <Ball key={emblem} label={emblemNames[emblem]} pressed={seal.emblem === emblem} onPick={(spot) => press({ emblem }, spot)}>{small({ emblem })}</Ball>)}</div>
      <h3>Colour</h3>
      <div className={styles.balls}>
        <Ball label="Match" color={sealFor(relief!, colors).wax} pressed={!theme.seal?.wax} onPick={(spot) => press({ wax: undefined }, spot)} />
        {waxes.map(([name, wax]) => <Ball key={name} label={name} color={wax} pressed={theme.seal?.wax === wax} onPick={(spot) => press({ wax }, spot)} />)}
      </div>
      <h3>Shape</h3>
      <div className={styles.balls}>{(Object.keys(shapes) as SealShape[]).map((shape) => <Ball key={shape} label={shapes[shape]} pressed={seal.shape === shape} onPick={(spot) => press({ shape }, spot)}>{small({ shape })}</Ball>)}</div>
    </> : null}
  </section>;
}
