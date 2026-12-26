'use client';

import { useState } from 'react';
import Link from 'next/link';
import Envelope from '@/components/templates/Envelope';
import { getTemplate } from '@/lib/templates';
import styles from './Hero.module.css';

const template = getTemplate('alaari');

export default function Hero() {
  const [name, setName] = useState('');
  return <section className={styles.hero}>
    <div className={styles.copy}>
      <h1>The party starts when they open it.</h1>
      <p>Send a sealed envelope in one bold colour, or wrap it in aso-oke, àdìrẹ or Kente, with each guest’s name on it. Share it on WhatsApp and count every reply as it lands.</p>
      <div className={styles.actions}>
        <Link className={styles.primary} href="/dashboard">Create your invitation</Link>
        <a className={styles.secondary} href="#designs">See the designs</a>
      </div>
      <label className={styles.try}>
        <span>Try it. Whose name goes on the envelope?</span>
        <input value={name} maxLength={28} onChange={(event) => setName(event.target.value)} placeholder="Aunty Folake" autoComplete="off" />
      </label>
    </div>
    <div className={styles.stage}>
      <div className={styles.demo}><Envelope templateId={template.id} config={template.config} guestName={name || 'Aunty Folake'} action={<Link className={styles.use} href={`/sample/${template.id}`}>See the full invitation</Link>} /></div>
    </div>
  </section>;
}
