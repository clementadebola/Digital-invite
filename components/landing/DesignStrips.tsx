'use client';

import { useState } from 'react';
import Link from 'next/link';
import Cloth from '@/components/patterns/Cloth';
import InviteCard from '@/components/templates/InviteCard';
import { clothColors, getTemplate } from '@/lib/templates';
import styles from './DesignStrips.module.css';

const shown = ['ivory', 'ember', 'alaari', 'fuchsia', 'crossover', 'oge', 'keyhole', 'danfo', 'ivie', 'palm', 'adunni', 'adire'].map(getTemplate);

/** A dozen from the collection, sewn together like strips of aso-oke. Pointing at a strip opens it. */
export default function DesignStrips() {
  const [active, setActive] = useState(0);
  return <ul className={styles.strips}>
    {shown.map((template, index) => <li key={template.id} className={styles.strip} data-active={index === active} onMouseEnter={() => setActive(index)}>
      <div className={styles.cloth}><Cloth kind={template.layout} colors={clothColors(template.layout, template.config.theme)} scale={0.95} /></div>
      <Link className={styles.open} href={`/editor?template=${template.id}`} onFocus={() => setActive(index)}>
        <div className={styles.card} aria-hidden="true"><InviteCard templateId={template.id} config={template.config} /></div>
        <span className={styles.label}><b>{template.title}</b><span>{template.eventType}</span></span>
      </Link>
    </li>)}
  </ul>;
}
