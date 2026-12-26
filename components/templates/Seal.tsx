import type { CSSProperties, ReactNode } from 'react';
import { ReliefLayers } from '@/components/patterns/Relief';
import type { sealFor } from '@/lib/relief';
import type { SealEmblem } from '@/lib/types';
import styles from './ReliefShut.module.css';

/** Pressed marks, drawn on a 24 unit square. */
export const emblems: Record<Exclude<SealEmblem, 'initials'>, ReactNode> = {
  heart: <path d="M12 20.500C5.500 16 3 12.600 3 9a4.700 4.700 0 0 1 9-2 4.700 4.700 0 0 1 9 2c0 3.600-2.500 7-9 11.500Z" />,
  hibiscus: <>{[0, 72, 144, 216, 288].map((turn) => <path key={turn} transform={`rotate(${turn} 12 12)`} d="M12 11C8.500 8.500 8 3.500 12 2c4 1.500 3.500 6.500 0 9Z" />)}<circle cx="12" cy="12" r="1.500" /></>,
  crown: <path d="M3 8.500 7.500 12 12 5l4.500 7L21 8.500 19.300 17H4.700ZM4.900 18.300h14.200v1.900H4.900ZM12 2.200a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600ZM3 5.600a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400ZM21 5.600A1.200 1.200 0 1 1 21 8a1.200 1.200 0 0 1 0-2.400Z" />,
  drum: <path d="M5 3h14v2.600H5ZM5 18.400h14V21H5ZM5.600 6.400h2l2.300 5.600-2.300 5.600h-2L8 12ZM9.200 6.400h2v11.200h-2l1.200-5.600ZM12.800 6.400h2L13.600 12l1.200 5.600h-2ZM16.400 6.400h2L16 12l2.400 5.600h-2L14.100 12Z" />,
  note: <path d="M9.500 3.500 20 1.500v14.200a3.300 2.700 0 1 1-2.200-2.550V6.600L11.700 7.800v10.400a3.300 2.700 0 1 1-2.200-2.550Z" />,
  star: <path d="M12 1.500 14.600 9.400 22.500 12 14.600 14.600 12 22.500 9.400 14.600 1.500 12 9.400 9.400Z" />,
  cowrie: <path fillRule="evenodd" d="M12 2c4.600 0 7.500 4.600 7.500 10S16.600 22 12 22s-7.500-4.600-7.500-10S7.400 2 12 2Zm0 2.600c-.7 0-1 .9-1 2.100v.6H8.800v1.200H11V10H8.400v1.200H11v1.600H8.400V14H11v1.500H8.800v1.200H11v.6c0 1.200.3 2.100 1 2.100s1-.9 1-2.100v-.6h2.200v-1.200H13V14h2.600v-1.200H13v-1.600h2.600V10H13V8.500h2.200V7.300H13v-.6c0-1.200-.3-2.100-1-2.100Z" />,
};

/** The seal, pressed with the hosts' initials or an emblem. Set --size on it or a parent. */
export default function Seal({ seal, letters, couple, className = '', style }: { seal: ReturnType<typeof sealFor>; letters: string; couple: boolean; className?: string; style?: CSSProperties }) {
  return <span className={`${styles.seal} ${className}`} style={{ '--seal-ink': seal.ink, ...style } as CSSProperties} aria-hidden="true">
    <ReliefLayers parts={seal.parts} />
    <b style={{ '--letters': letters.length } as CSSProperties}>
      {seal.emblem !== 'initials' ? <svg viewBox="0 0 24 24">{emblems[seal.emblem]}</svg> : couple && letters.length === 2 ? <>{letters[0]}<small>&amp;</small>{letters[1]}</> : letters}
    </b>
  </span>;
}
