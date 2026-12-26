'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { ReliefGround } from '@/components/patterns/Relief';
import { contrast, mix } from '@/lib/color';
import { clothColors } from '@/lib/templates';
import { Veil } from './veil';
import { frozen, type ShutProps } from './shut';
import styles from './VeilShut.module.css';

/** The curtain takes this long to part when a guest taps without drawing it aside. */
export const PARTING = 0.9;

/** The lights and the white lettering need a dark curtain, so a pale colour becomes its own night shade. */
function nightly(color: string) {
  let shade = color;
  for (let i = 0; i < 12 && contrast(shade, '#ffffff') < 6; i++) shade = mix(shade, '#0c0a1c', 0.14);
  return shade;
}

/** A sheer curtain of lights. It follows a finger, and melts into the scene behind it on a tap. */
export default function VeilShut({ config, phase, at, live = false, wait = PARTING }: ShutProps & { live?: boolean; wait?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [chosen, , second] = clothColors('veil', config.theme);
  const ground = nightly(chosen);
  const tint = mix(second, '#ffffff', 0.55);
  const moving = live && phase !== 'open' && at === undefined;
  const parting = useRef<number | null>(null);
  useEffect(() => { parting.current = phase === 'opening' && wait > 0 ? 0 : null; }, [phase, wait]);

  // A still: a thumbnail, or one frame of a video.
  useEffect(() => {
    const element = canvas.current;
    if (!element || moving) return;
    const draw = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      const veil = new Veil(height / width);
      if (at !== undefined && phase !== 'closed') for (let step = 0; step < at * 60; step++) veil.step(step / 60);
      veil.draw(element, tint, at ?? 0);
    };
    draw();
    // Also waits for a size: a video lays the page out after the first draw.
    const watch = new ResizeObserver(draw);
    watch.observe(element);
    return () => watch.disconnect();
  }, [moving, at, phase, tint]);

  useEffect(() => {
    const element = canvas.current, stage = element?.closest('section');
    if (!element || !stage || !moving) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let veil = new Veil(element.clientHeight / element.clientWidth || 2), frame = 0, last = performance.now(), owed = 0, seen = true;
    // A mouse stirs the lights as it passes; a finger has to touch.
    let hand: [number, number] | null = null;
    const place = (event: PointerEvent): [number, number] => { const box = element.getBoundingClientRect(); return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.width]; };
    const move = (event: PointerEvent) => { const next = place(event); if (hand) veil.pull(hand, next); hand = next; };
    const leave = () => { hand = null; };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      owed = Math.min(owed + (now - last) / 1000, 0.05); last = now;
      if (!seen) return;
      while (owed >= 1 / 60) { veil.step(parting.current); if (parting.current !== null) parting.current += 1 / 60; owed -= 1 / 60; }
      veil.draw(element, tint, now / 1000);
    };
    const watch = new ResizeObserver(() => { if (element.clientWidth) { veil = new Veil(element.clientHeight / element.clientWidth); veil.draw(element, tint, 0); } });
    const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; });
    watch.observe(element); sight.observe(element);
    stage.addEventListener('pointermove', move); stage.addEventListener('pointerdown', move);
    for (const end of ['pointerup', 'pointercancel', 'pointerleave'] as const) stage.addEventListener(end, leave);
    if (!calm) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame); watch.disconnect(); sight.disconnect();
      stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerdown', move);
      for (const end of ['pointerup', 'pointercancel', 'pointerleave'] as const) stage.removeEventListener(end, leave);
    };
  }, [moving, tint]);

  return <div className={styles.shut} data-phase={phase} style={{ '--wait': `${wait}s`, '--deep': mix(ground, '#05061c', 0.45), ...frozen(at) } as CSSProperties} aria-hidden="true">
    <div className={styles.back}><ReliefGround color={ground} paper /></div>
    <canvas ref={canvas} className={styles.lights} />
    <div className={styles.words}><span>You are invited</span><b style={{ fontFamily: config.theme.fontFamily }}>{config.content.hosts}</b></div>
  </div>;
}
