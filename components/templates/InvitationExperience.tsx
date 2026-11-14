'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowUpRight, CalendarDays, Clock3, MapPin, Music2, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { getTemplate } from '@/lib/templates';
import type { TemplateConfig, TemplateLayout } from '@/lib/types';
import styles from './InvitationExperience.module.css';

type Props = { templateId: string; config: TemplateConfig };
const layoutClass: Record<TemplateLayout, string> = { romantic: styles.romantic, garden: styles.garden, editorial: styles.editorial, soft: styles.soft, modern: styles.modern, golden: styles.golden };
const moments = [{ time: '04:00 PM', title: 'Welcome & arrival', detail: 'A little time to settle in' }, { time: '04:30 PM', title: 'The celebration', detail: 'The moment we came together for' }, { time: '06:00 PM', title: 'Dinner & dancing', detail: 'Stay for the good part' }];

function Countdown({ date, time }: { date: string; time: string }) {
  const [remaining, setRemaining] = useState([0, 0, 0, 0]);
  useEffect(() => {
    const update = () => {
      const target = new Date(`${date || '2026-12-31'}T${time || '00:00'}:00`).getTime();
      const total = Math.max(0, target - Date.now());
      setRemaining([Math.floor(total / 86400000), Math.floor((total / 3600000) % 24), Math.floor((total / 60000) % 60), Math.floor((total / 1000) % 60)]);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [date, time]);
  return <div className={styles.countdown}>{remaining.map((value, index) => <div key={index}><b>{String(value).padStart(2, '0')}</b><span>{['DAYS', 'HRS', 'MIN', 'SEC'][index]}</span></div>)}</div>;
}

export default function InvitationExperience({ templateId, config }: Props) {
  const template = getTemplate(templateId);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const { content, theme, animation } = config;
  const eventDate = content.eventDate ? new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${content.eventDate}T12:00:00Z`)) : 'Date to be announced';
  const entrance = animation.preset === 'float' ? { opacity: 0, y: 16 } : animation.preset === 'fade' ? { opacity: 0 } : { opacity: 0, y: 12, scale: .985 };
  const mapHref = `https://maps.google.com/?q=${encodeURIComponent(`${content.venue} ${content.address}`)}`;

  return <main className={`${styles.invitation} ${layoutClass[template.layout]}`} style={{ '--accent': theme.primaryColor, '--paper': theme.backgroundColor, '--invite-font': theme.fontFamily } as CSSProperties}>
    <section className={styles.cover}>
      <div className={styles.coverPattern} aria-hidden="true"><span /><span /><span /></div>
      <motion.div className={styles.coverCopy} initial={reduceMotion ? false : entrance} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: animation.duration }}>
        <span className={styles.overline}>{content.title}</span><span className={styles.ornament}><Sparkles size={13} /></span><h1>{content.hosts}</h1><p className={styles.coverDate}>{eventDate}</p><p className={styles.coverVenue}>{content.venue}</p>
        <div className={`${styles.envelope} ${envelopeOpen ? styles.envelopeOpen : ''}`}>
          <div className={styles.letter}><span>{content.hosts}</span><small>YOU ARE INVITED</small></div><div className={styles.envelopeBack} /><div className={styles.envelopeFlap} /><button type="button" className={styles.seal} onClick={() => setEnvelopeOpen((open) => !open)} aria-expanded={envelopeOpen} aria-label={envelopeOpen ? 'Close invitation envelope' : 'Open invitation envelope'}><Sparkles size={15} /></button>
        </div>
        <button type="button" className={styles.replay} onClick={() => setEnvelopeOpen((open) => !open)}>{envelopeOpen ? 'Close the invitation' : 'Open your invitation'} <ArrowDown size={13} /></button>
      </motion.div>
      <a className={styles.scrollCue} href="#details">SCROLL TO EXPLORE <ArrowDown size={12} /></a>
    </section>
    <section className={styles.details} id="details">
      <div className={styles.sectionIntro}><span className={styles.overline}>{template.eventType.toUpperCase()} CELEBRATION</span><h2>A day to be together.</h2><p>{template.description}. We cannot wait to make a memory with you.</p></div>
      <div className={styles.countdownWrap}><span>COUNTING DOWN TO THE DAY</span><Countdown date={content.eventDate} time={content.eventTime} /></div>
      <div className={styles.detailGrid}><article className={styles.detailCard}><span className={styles.detailIcon}><CalendarDays size={17} /></span><small>THE DATE</small><h3>{eventDate}</h3><p><Clock3 size={13} /> {content.eventTime || 'Time to be announced'}</p></article><article className={styles.detailCard}><span className={styles.detailIcon}><MapPin size={17} /></span><small>THE PLACE</small><h3>{content.venue}</h3><p>{content.address}</p><a href={mapHref} target="_blank" rel="noreferrer">Open map <ArrowUpRight size={13} /></a></article></div>
    </section>
    <motion.section className={styles.story} initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .22 }} transition={{ duration: .55 }}><span className={styles.overline}>A FEW WORDS FOR YOU</span><h2>Good days are better<br />when we share them.</h2><p>{template.description}. Save the date, bring your favorite people, and let us take care of the little details.</p><span className={styles.signature}>{content.hosts}</span></motion.section>
    <section className={styles.schedule}><div className={styles.sectionIntro}><span className={styles.overline}>THE GATHERING</span><h2>A little of what we have planned.</h2><p>Good company, a few happy tears, and plenty of time to celebrate.</p></div><div className={styles.timeline}>{moments.map((moment, index) => <motion.article key={moment.title} className={styles.moment} initial={reduceMotion ? false : { opacity: 0, x: index % 2 ? 12 : -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .42, delay: index * .08 }}><span>{moment.time}</span><i /><div><h3>{moment.title}</h3><p>{moment.detail}</p></div></motion.article>)}</div></section>
    <section className={styles.gallery}><div className={styles.galleryHeading}><div><span className={styles.overline}>LITTLE MOMENTS</span><h2>The feeling of the day.</h2></div><span><Music2 size={14} /> Optional soundtrack block</span></div><div className={styles.galleryGrid}><div className={`${styles.photo} ${styles.photoOne}`}><span>01</span></div><div className={`${styles.photo} ${styles.photoTwo}`}><span>02</span></div><div className={`${styles.photo} ${styles.photoThree}`}><span>03</span></div></div><p className={styles.galleryNote}>Gallery section preview</p></section>
    <footer className={styles.footer}><Sparkles size={16} /><span>Made with care for {content.hosts}</span><small>{eventDate}</small></footer>
  </main>;
}