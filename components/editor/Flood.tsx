'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import ReliefShut from '@/components/templates/ReliefShut';
import type { ReliefLayout } from '@/lib/relief';
import type { TemplateConfig } from '@/lib/types';
import styles from './Flood.module.css';

/** Where a colour landed, as fractions of the envelope's width and height. */
export type Spot = { x: number; y: number };
type Layer = { id: number; paper: string; look: string; layout: ReliefLayout; config: TemplateConfig; spot: Spot; seal: boolean };
const sealAt: Spot = { x: 0.5, y: 0.52 };

function Sheet({ layer, config, first, onCovered }: { layer: Layer; config: TemplateConfig; first: boolean; onCovered: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const covered = useRef(onCovered);
  useLayoutEffect(() => { covered.current = onCovered; });
  const { spot, seal } = layer;
  useLayoutEffect(() => {
    const node = box.current;
    if (first || !node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { const now = window.setTimeout(() => covered.current(), 0); return () => window.clearTimeout(now); }
    const { clientWidth: w, clientHeight: h } = node;
    const [x, y] = [spot.x * w, spot.y * h];
    const reach = seal ? Math.min(w * 0.4, h * 0.26) * 0.62 + Math.hypot(x - w * sealAt.x, y - h * sealAt.y) : Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    const at = `at ${x}px ${y}px`;
    // It starts the size of the ball that was dropped, then spreads at a nearly even pace.
    const spread = node.animate([{ clipPath: `circle(${reach * 0.06}px ${at})` }, { clipPath: `circle(${reach}px ${at})` }], { duration: seal ? 570 : 1050, easing: 'cubic-bezier(.33, .33, .66, .8)' });
    spread.onfinish = () => covered.current();
    return () => spread.cancel();
    // Only the first paint of a layer spreads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={box} className={styles.sheet}><ReliefShut layout={layer.layout} config={config} /></div>;
}

/** The sealed invitation. When its colours, seal or design change, the new one spreads over the old from the spot where the colour landed. */
export default function Flood({ layout, config, spot }: { layout: ReliefLayout; config: TemplateConfig; spot?: Spot }) {
  const { theme } = config;
  const paper = [layout, theme.backgroundColor, theme.primaryColor, theme.accentColor].join();
  const look = paper + JSON.stringify(theme.seal ?? {});
  const make = (id: number, seal: boolean): Layer => ({ id, paper, look, layout, config, seal, spot: spot ?? (seal ? sealAt : { x: 0.36, y: 0.24 }) });
  const [layers, setLayers] = useState<Layer[]>(() => [make(0, false)]);
  const top = layers[layers.length - 1];
  if (top.look !== look) setLayers([...layers.slice(-3), make(top.id + 1, top.paper === paper)]);
  return <div className={styles.flood}>
    {layers.map((layer, index) => <Sheet key={layer.id} layer={layer} config={index === layers.length - 1 ? config : layer.config} first={layer.id === 0} onCovered={() => setLayers((all) => all.filter(({ id }) => id >= layer.id))} />)}
  </div>;
}
