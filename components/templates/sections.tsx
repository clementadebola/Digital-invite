'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import Reveal from '@/components/ui/Reveal/Reveal';
import type { AsoEbi, GiftAccount, TimelineItem } from '@/lib/types';
import styles from './sections.module.css';

export function OrderOfDay({ items }: { items: TimelineItem[] }) {
  return <ol className={styles.order}>{items.map((item, index) => <li key={index}><Reveal delay={index * 110}><time>{item.time}</time><span>{item.label}</span></Reveal></li>)}</ol>;
}

export function AsoEbiColours({ asoEbi }: { asoEbi: AsoEbi }) {
  return <div className={styles.asoEbi}>
    <div className={styles.swatches}>{asoEbi.colors.map((color, index) => <span key={index} style={{ backgroundColor: color }} role="img" aria-label={`Fabric colour ${color}`} />)}</div>
    {asoEbi.note ? <p>{asoEbi.note}</p> : null}
  </div>;
}

export function GiftDetails({ gift }: { gift: GiftAccount }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(gift.accountNumber); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return <div className={styles.gift}>
    <div><span>{gift.bank}</span><b>{gift.accountNumber}</b><span>{gift.accountName}</span></div>
    <button type="button" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy number'}</button>
  </div>;
}

/** `frame` is drawn behind each number. */
export function Countdown({ date, time, frame }: { date: string; time: string; frame?: ReactNode }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, []);
  if (!date) return null;
  const left = now === null ? null : new Date(`${date}T${time || '00:00'}:00`).getTime() - now;
  if (left !== null && left <= 0) return <p className={styles.today}>The day is here.</p>;
  const values = left === null ? ['–', '–', '–', '–'] : [left / 86400000, (left / 3600000) % 24, (left / 60000) % 60, (left / 1000) % 60].map((value) => String(Math.floor(value)));
  return <dl className={styles.countdown} aria-label="Time until the event">{values.map((value, index) => <div key={index}>{frame}<dd>{value}</dd><dt>{['days', 'hours', 'minutes', 'seconds'][index]}</dt></div>)}</dl>;
}
