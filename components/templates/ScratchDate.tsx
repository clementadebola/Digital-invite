'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { dateParts, longDate } from '@/lib/format';
import { mix } from '@/lib/color';
import styles from './ScratchDate.module.css';

const SIZE = 192;

/** A disc of foil over one part of the date. Rubbing away enough of it clears the rest. */
function Foil({ color, cleared, onClear }: { color: string; cleared: boolean; onClear: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const moves = useRef(0);

  useEffect(() => {
    const paint = ref.current?.getContext('2d', { willReadFrequently: true });
    if (!paint || cleared) return;
    paint.globalCompositeOperation = 'source-over';
    const sheen = paint.createLinearGradient(0, 0, SIZE, SIZE);
    [mix(color, '#ffffff', 0.45), color, mix(color, '#ffffff', 0.6), color, mix(color, '#000000', 0.18)].forEach((stop, index) => sheen.addColorStop(index / 4, stop));
    paint.fillStyle = sheen;
    paint.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 900; i += 1) {
      paint.fillStyle = i % 2 ? 'rgb(255 255 255 / 22%)' : 'rgb(0 0 0 / 9%)';
      paint.fillRect((i * 73.7) % SIZE, (i * 131.3 + i * i * 0.37) % SIZE, 2, 2);
    }
  }, [color, cleared]);

  const rub = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = ref.current;
    const paint = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !paint || cleared) return;
    const box = canvas.getBoundingClientRect();
    const point: [number, number] = [((event.clientX - box.left) / box.width) * SIZE, ((event.clientY - box.top) / box.height) * SIZE];
    paint.globalCompositeOperation = 'destination-out';
    paint.lineCap = 'round';
    paint.lineWidth = 46;
    paint.beginPath();
    paint.moveTo(...(last.current ?? point));
    paint.lineTo(point[0] + 0.1, point[1]);
    paint.stroke();
    last.current = point;
    moves.current += 1;
    if (moves.current % 6) return;
    const { data } = paint.getImageData(0, 0, SIZE, SIZE);
    let gone = 0;
    for (let i = 3; i < data.length; i += 64) if (data[i] < 60) gone += 1;
    if (gone / (data.length / 64) > 0.45) onClear();
  };

  return <canvas
    ref={ref} width={SIZE} height={SIZE} className={styles.foil} data-cleared={cleared} aria-hidden="true"
    onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); last.current = null; rub(event); }}
    onPointerMove={(event) => { if (event.pointerType === 'mouse' && !event.buttons) return; rub(event); }}
    onPointerUp={() => { last.current = null; }}
  />;
}

/** The date, hidden under three gold discs. A button does the same job for anyone who cannot rub the screen. */
export default function ScratchDate({ date, foil, frame }: { date: string; foil: string; frame: ReactNode }) {
  const [cleared, setCleared] = useState([false, false, false]);
  const clear = useCallback((index: number) => setCleared((now) => now.map((done, i) => done || i === index)), []);
  const parts = dateParts(date);
  if (!parts) return null;
  const done = cleared.every(Boolean);
  return <div className={styles.scratch} data-done={done}>
    <div className={styles.discs}>
      {[parts.day, parts.month, parts.year].map((text, index) => <div key={index} className={styles.disc}>
        <span style={{ '--chars': text.length } as CSSProperties}>{text}</span>
        <Foil color={foil} cleared={cleared[index]} onClear={() => clear(index)} />
        {frame}
      </div>)}
    </div>
    <p className={styles.after} aria-live="polite">{done ? longDate(date) : <button type="button" onClick={() => setCleared([true, true, true])}>Show me the date</button>}</p>
  </div>;
}
