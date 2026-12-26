'use client';

import { useState } from 'react';
import Link from 'next/link';
import Ball, { dropTarget } from '@/components/editor/Ball';
import Flood, { type Spot } from '@/components/editor/Flood';
import Reveal from '@/components/ui/Reveal/Reveal';
import { papers } from '@/lib/relief';
import { getTemplate } from '@/lib/templates';
import styles from './TryColours.module.css';

const { config: ivory } = getTemplate('ivory');

/** A sealed envelope to pour colours on. */
export default function TryColours() {
  const [picked, setPicked] = useState<{ name: string; paper: string; wax: string; spot?: Spot }>(papers[0]);
  const config = { ...ivory, theme: { ...ivory.theme, backgroundColor: picked.paper, primaryColor: picked.wax, accentColor: picked.wax, seal: { emblem: 'heart' as const } } };
  return <section className={styles.play}>
    <Reveal className={styles.words}>
      <h2>Or keep it plain and pick one good colour.</h2>
      <p>Not every party needs a pattern. Drop a colour on the envelope, seal it, send it.</p>
      <div className={styles.balls}>{papers.map((item) => <Ball key={item.name} label={item.name} color={item.paper} pressed={picked.name === item.name} onPick={(spot) => setPicked({ ...item, spot })} hideLabel />)}</div>
      <Link href="/editor?template=ivory">Make a plain one</Link>
    </Reveal>
    <div className={styles.phone} {...dropTarget}><Flood layout="paper" config={config} spot={picked.spot} /></div>
  </section>;
}
