import type { CSSProperties } from 'react';
import Cloth from '@/components/patterns/Cloth';
import Relief, { ReliefGround } from '@/components/patterns/Relief';
import { insideColors, isRelief, namesOn, onCard, popOn, sealFor } from '@/lib/relief';
import { readableOn } from '@/lib/color';
import { clothColors, getTemplate } from '@/lib/templates';
import { clock, dateParts } from '@/lib/format';
import type { TemplateConfig, TemplateLayout } from '@/lib/types';
import { initials, isCouple } from './Monogram';
import Seal from './Seal';
import styles from './InviteCard.module.css';

type Props = { templateId: string; config: TemplateConfig; as?: 'h1' | 'p'; className?: string; clothScale?: number; };

/** Room for the names (in card units) and how wide each face runs, so long names shrink instead of overflowing. */
const fit: Record<TemplateLayout, { room: number; max: number }> = {
  asooke: { room: 46, max: 13 }, beads: { room: 66, max: 19 }, uli: { room: 66, max: 14 }, arewa: { room: 50, max: 11.5 }, adire: { room: 50, max: 10.5 },
  danfo: { room: 70, max: 21 }, kente: { room: 50, max: 12.5 }, remembrance: { room: 64, max: 12 }, bogolan: { room: 68, max: 14 }, lace: { room: 60, max: 16 }, agbada: { room: 56, max: 10.5 }, coral: { room: 50, max: 10.5 }, gate: { room: 56, max: 10.5 }, paper: { room: 72, max: 19 }, glow: { room: 60, max: 9.5 }, lock: { room: 66, max: 15 }, veil: { room: 46, max: 14 }, video: { room: 46, max: 13 },
};
const glyphWidth = (font: string) => (font.includes('imperial') ? 0.4 : font.includes('danfo') ? 0.56 : font.includes('ojuju') ? 0.56 : 0.58);

export function splitNames(hosts: string): string[] {
  const couple = hosts.split(/\s+(?:&|and)\s+/i);
  if (couple.length === 2) return couple;
  const words = hosts.trim().split(/\s+/);
  if (words.length < 2 || hosts.length <= 8) return [hosts];
  // Keep a short ending with the word before it: "Kunle / at 40", not "Kunle at / 40".
  const middle = words.length === 3 && words[2].length <= 3 ? 1 : Math.ceil(words.length / 2);
  return [words.slice(0, middle).join(' '), words.slice(middle).join(' ')];
}

/** Roughly how wide the widest line of names is, in ems of a bold face. Counts wide and narrow letters, so "Emeka" gets more room than "Tolu". */
export const widestName = (names: string[], couple: boolean) => Math.max(...names.map((name, index) => [...name.normalize('NFC')].reduce((sum, letter) => sum + (/[mwMW]/.test(letter) ? 1 : /[ijlftrI1\s'’.]/.test(letter) ? 0.42 : /\p{Lu}/u.test(letter) ? 0.76 : 0.6), index > 0 && couple ? 1.1 : 0)));

/** Coral strands looped across the top of the Iyun card. */
function Strands({ colors }: { colors: [string, string] }) {
  const strand = (depth: number, inset: number, size: number, count: number) => Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    const x = inset + (84 - inset * 2) * t;
    const y = 4 * depth * t * (1 - t) - 1;
    const special = i === count / 2;
    return <g key={`${depth}-${i}`}><circle cx={x} cy={y} r={special ? size * 1.7 : size} fill={special ? colors[1] : colors[0]} /><circle cx={x - size * 0.3} cy={y - size * 0.35} r={size * 0.26} fill="#fff" opacity=".7" /></g>;
  });
  return <svg className={styles.strands} viewBox="0 0 84 40" aria-hidden="true">{strand(14, 0, 1.25, 34)}{strand(22, 0, 1.45, 34)}{strand(31, 0, 1.7, 34)}</svg>;
}

/** The printed card. Every length is in --u, so the same card works full screen, in the envelope and as a thumbnail. */
export default function InviteCard({ templateId, config, as: Names = 'p', className = '', clothScale = 0.42 }: Props) {
  const { layout } = getTemplate(templateId);
  const { content, theme } = config;
  const cloth = clothColors(layout, theme);
  const colors = isRelief(layout) ? insideColors(layout, cloth) : cloth;
  const names = splitNames(content.hosts || 'Your names');
  const couple = /\s(&|and)\s/i.test(content.hosts);
  const longest = Math.max(...names.map((name, index) => name.length + (index > 0 && couple ? 1.5 : 0)), 1);
  const size = layout === 'paper' ? Math.min(fit.paper.max, fit.paper.room / widestName(names, couple)) : Math.min(layout === 'danfo' && names.length > 1 ? 14 : fit[layout].max, fit[layout].room / (longest * glyphWidth(theme.fontFamily)));
  const date = dateParts(content.eventDate);

  return <div
    className={`${styles.card} ${styles[layout === 'video' ? 'asooke' : layout]} ${className}`}
    style={{ '--ground': theme.backgroundColor, '--thread': theme.primaryColor, '--second': colors[2], '--light': colors[3], '--face': theme.fontFamily, '--names': size, ...(isRelief(layout) ? { '--ink-names': layout === 'paper' ? popOn(sealFor(layout, cloth, theme.seal).wax, cloth[0]) : namesOn(colors), color: readableOn(colors[0]) } : {}) } as CSSProperties}
  >
    {isRelief(layout) ? <div className={styles.relief}>
      <ReliefGround color={colors[0]} scale={clothScale * 1.4} paper={onCard(layout)} />
      <Relief layout={layout} piece="top" colors={cloth} className={styles.garland} /><Relief layout={layout} piece="foot" colors={cloth} className={styles.footing} />
      {layout === 'paper' ? <Seal seal={sealFor(layout, cloth, theme.seal)} letters={initials(content)} couple={isCouple(content)} className={styles.stamp} style={{ '--size': 'calc(17 * var(--u))' } as CSSProperties} /> : null}
    </div> : <div className={styles.cloth}><Cloth kind={layout} colors={colors} scale={clothScale} /></div>}
    {layout === 'beads' ? <Strands colors={[theme.backgroundColor, colors[2]]} /> : null}
    <div className={styles.panel}>
      {content.greeting ? <p className={styles.greeting}>{content.greeting}</p> : null}
      <p className={styles.title}>{content.title}</p>
      <Names className={styles.names}>
        {names.map((name, index) => <span key={index}>{index > 0 && couple ? <i>&amp; </i> : null}{name}{index < names.length - 1 ? ' ' : ''}</span>)}
      </Names>
      <div className={styles.date}>
        {date ? <><span>{date.weekday}</span><b>{date.day}</b><span>{date.month} {date.year}</span></> : <span>Date to be announced</span>}
      </div>
      <p className={styles.place}>{content.eventTime ? <span>{clock(content.eventTime)}</span> : null}<strong>{content.venue}</strong><span>{content.address}</span></p>
    </div>
  </div>;
}
