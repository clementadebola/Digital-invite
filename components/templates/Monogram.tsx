import type { CSSProperties } from 'react';
import Cloth from '@/components/patterns/Cloth';
import { clothColors, getTemplate } from '@/lib/templates';
import type { TemplateConfig } from '@/lib/types';
import styles from './Monogram.module.css';

export function initials({ monogram, hosts }: TemplateConfig['content']): string {
  if (monogram) return monogram;
  const couple = hosts.split(/\s+(?:&|and|\+)\s+/i);
  const names = couple.length > 1 ? couple : hosts.split(/\s+/).filter((word) => /^\p{L}/u.test(word) && !/^(baby|mama|at|the|is|turns)$/i.test(word));
  return names.slice(0, 2).map((name) => name.charAt(0).toUpperCase()).join('');
}

/** Two names joined by an ampersand, so their initials take one too. */
export const isCouple = ({ hosts }: TemplateConfig['content']) => /\s(&|and|\+)\s/i.test(hosts);

/** A ring cut from the invitation's cloth, with the hosts' initials inside. `drawn` (0 to 1) winds the ring on. */
export default function Monogram({ templateId, config, size, drawn = 1, children }: { templateId: string; config: TemplateConfig; size: number | string; drawn?: number; children?: React.ReactNode }) {
  const { layout } = getTemplate(templateId);
  const letters = initials(config.content);
  return <div className={styles.monogram} style={{ '--size': typeof size === 'number' ? `${size}px` : size, '--drawn': `${drawn * 360}deg`, '--letters': Math.max(letters.length, 1) } as CSSProperties} aria-hidden="true">
    <div className={styles.ring}><Cloth kind={layout} colors={layout === 'paper' || layout === 'lock' ? [config.theme.primaryColor, config.theme.primaryColor, config.theme.primaryColor, config.theme.primaryColor] : clothColors(layout, config.theme)} scale={typeof size === 'number' ? size / 480 : 0.5} /></div>
    <div className={styles.letters}>{children ?? letters}</div>
  </div>;
}
