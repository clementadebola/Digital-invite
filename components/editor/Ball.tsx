'use client';

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import type { Spot } from './Flood';
import styles from './Ball.module.css';

/** The element a ball can be dropped on. Spread it on the phone. */
export const dropTarget = { 'data-drop': '' };

type Props = { label: string; color?: string; pressed: boolean; onPick: (spot?: Spot) => void; children?: ReactNode; hideLabel?: boolean };

/** A colour (or a small seal) to tap, or to drag onto the phone. */
export default function Ball({ label, color, pressed, onPick, children, hideLabel }: Props) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [held, setHeld] = useState<{ x: number; y: number } | null>(null);
  const phoneUnder = ({ clientX, clientY }: PointerEvent) => document.elementsFromPoint(clientX, clientY).map((node) => node.closest<HTMLElement>('[data-drop]')).find(Boolean) ?? null;
  const mark = (phone: HTMLElement | null) => document.querySelectorAll<HTMLElement>('[data-drop]').forEach((node) => { node.dataset.drop = node === phone ? 'over' : ''; });
  const end = () => { start.current = null; setHeld(null); mark(null); };
  const look = { '--ball': color } as CSSProperties;
  const face = children ?? <i className={styles.colour} />;

  return <button type="button" className={styles.ball} aria-pressed={pressed} aria-label={label} style={look}
    onPointerDown={(event) => { if (event.button !== 0) return; dragged.current = false; start.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }}
    onPointerMove={(event) => {
      if (!start.current) return;
      if (!dragged.current && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) < 6) return;
      dragged.current = true;
      setHeld({ x: event.clientX, y: event.clientY });
      mark(phoneUnder(event));
    }}
    onPointerUp={(event) => {
      const phone = dragged.current ? phoneUnder(event) : null;
      if (phone) { const box = phone.getBoundingClientRect(); onPick({ x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height }); }
      end();
    }}
    onPointerCancel={end}
    onClick={() => { if (dragged.current) { dragged.current = false; return; } onPick(); }}>
    <span className={styles.face}>{face}</span>
    {hideLabel ? null : <span className={styles.label}>{label}</span>}
    {held ? <span className={styles.held} style={{ left: held.x, top: held.y }} aria-hidden="true">{face}</span> : null}
  </button>;
}
