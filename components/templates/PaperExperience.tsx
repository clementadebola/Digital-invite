'use client';

import type { CSSProperties } from 'react';
import { ArrowDown, CalendarPlus, MapPin, RotateCcw } from 'lucide-react';
import { ReliefGround } from '@/components/patterns/Relief';
import Reveal from '@/components/ui/Reveal/Reveal';
import { calendarLink } from '@/lib/calendar';
import { contrast, mix, readableOn } from '@/lib/color';
import { clock, dateParts, longDate } from '@/lib/format';
import { popOn, sealFor } from '@/lib/relief';
import { clothColors } from '@/lib/templates';
import AsoEbiWorn from './AsoEbiWorn';
import type { InvitationProps } from './InvitationExperience';
import { splitNames, widestName } from './InviteCard';
import ReliefShut from './ReliefShut';
import { Countdown, GiftDetails } from './sections';
import { useOpening } from './useOpening';
import styles from './PaperExperience.module.css';

/** From the tap to the last line of the cover. Matches the delays in PaperExperience.module.css. */
const OPENING_MS = 4200;

/** The month of the event as a calendar page, with the day ringed. */
function Month({ date }: { date: string }) {
  const parts = dateParts(date);
  if (!parts) return null;
  const [year, month, day] = date.split('-').map(Number);
  const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const days = new Date(year, month, 0).getDate();
  return <div className={styles.month} role="img" aria-label={longDate(date)}>
    <p><b>{parts.month}</b><span>{parts.year}</span></p>
    <div>
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, index) => <i key={index}>{letter}</i>)}
      {Array.from({ length: days }, (_, index) => <span key={index} data-day={index + 1 === day || undefined} style={index === 0 ? { gridColumnStart: blanks + 1 } : undefined}>{index + 1}</span>)}
    </div>
  </div>;
}

/** Plain paper, one strong colour and big type. The envelope is one colour outside; the invitation inside takes the colour of the wax. */
export default function PaperExperience({ config, guestName, startOpen = false, children }: Omit<InvitationProps, 'templateId'>) {
  const { content, theme } = config;
  const colors = clothColors('paper', theme);
  const [paper] = colors;
  const { wax } = sealFor('paper', colors, theme.seal);
  const closes = config.animation.preset === 'envelope';
  const [phase, setPhase] = useOpening(closes && !startOpen, OPENING_MS);

  const names = splitNames(content.hosts || 'Your names');
  const couple = /\s(&|and)\s/i.test(content.hosts);
  const timeline = content.timeline?.filter((item) => item.label) ?? [];
  const asoEbi = content.asoEbi && (content.asoEbi.colors.length > 0 || content.asoEbi.note) ? content.asoEbi : null;
  const gift = content.gift?.accountNumber ? content.gift : null;
  const place = [content.venue, content.address].filter(Boolean).join(', ');
  const date = dateParts(content.eventDate);
  const sheet = mix(paper, '#ffffff', 0.9);

  return <main className={styles.invitation} style={{
    '--paper': paper, '--wax': wax, '--on-paper': readableOn(paper), '--on-wax': readableOn(wax), '--names-on-wax': popOn(paper, wax), '--names-on-paper': popOn(wax, paper),
    '--sheet': sheet, '--names-on-sheet': contrast(wax, sheet) >= 3 ? wax : popOn(paper, sheet), '--ground': wax, '--face': theme.fontFamily,
  } as CSSProperties}>
    <section className={styles.stage} data-phase={phase}>
      <ReliefGround color={wax} paper />
      <div className={styles.cover}>
        <p className={styles.top}><span>{content.greeting}</span>{date ? <span>{date.day} {date.month} {date.year}</span> : null}</p>
        <div className={styles.names}>
          <p>{content.title}</p>
          <h1 style={{ '--widest': widestName(names, couple) } as CSSProperties}>{names.map((name, index) => <span key={index}>{index > 0 && couple ? <i>&amp; </i> : null}{name}{index < names.length - 1 ? ' ' : ''}</span>)}</h1>
        </div>
        <div className={styles.base}>
          <p><strong>{content.venue}</strong><span>{content.address}</span></p>
          <div className={styles.action}>
            {closes && phase === 'open' ? <button type="button" onClick={() => setPhase('closed')} aria-label="Close the invitation and open it again"><RotateCcw size={18} /></button> : null}
            <a href="#details" aria-label="See the details"><ArrowDown size={20} /></a>
          </div>
        </div>
      </div>
      {closes ? <ReliefShut layout="paper" config={config} phase={phase} /> : null}
      {phase === 'closed' ? <button type="button" className={styles.hit} onClick={() => setPhase('opening')} aria-label={`Open the invitation${guestName ? ` for ${guestName}` : ''}`} /> : null}
      {closes ? <p className={styles.prompt} aria-hidden="true">{guestName ? <b>For {guestName}</b> : null}<span>Tap to open</span></p> : null}
    </section>

    <section className={styles.letter} id="details">
      {guestName ? <Reveal className={styles.dear}>Dear {guestName},</Reveal> : null}
      <Reveal className={styles.message} delay={90}>{content.message || `You are invited to celebrate with ${content.hosts}.`}</Reveal>
    </section>

    {content.eventDate ? <section className={styles.when}>
      <ReliefGround color={paper} paper />
      <Reveal><Month date={content.eventDate} /></Reveal>
      <div className={styles.count}><Countdown date={content.eventDate} time={content.eventTime} /></div>
      <a className={styles.pill} href={calendarLink(content)} target="_blank" rel="noreferrer"><CalendarPlus size={18} /> Add to calendar</a>
    </section> : null}

    <section className={styles.where}>
      <Reveal><h2>{content.venue || 'Venue to be announced'}</h2>
        <p>{content.address}{content.eventTime ? <><br />{clock(content.eventTime)}</> : null}</p>
        {place ? <a className={styles.pill} href={`https://maps.google.com/?q=${encodeURIComponent(place)}`} target="_blank" rel="noreferrer"><MapPin size={18} /> Get directions</a> : null}</Reveal>
    </section>

    {timeline.length ? <section className={styles.plan}><h2>The plan</h2><ol>{timeline.map((item, index) => <li key={index}><Reveal delay={index * 80}><time>{item.time}</time><span>{item.label}</span></Reveal></li>)}</ol></section> : null}
    {/* Hosts paste any https address, so next/image's domain allow-list cannot cover it. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {content.photoUrl ? <img className={styles.photo} src={content.photoUrl} alt={content.hosts} loading="lazy" /> : null}
    {asoEbi ? <section><Reveal><h2>Aso ebi</h2><AsoEbiWorn asoEbi={asoEbi} /></Reveal></section> : null}
    {gift ? <section><h2>Gifts</h2><p className={styles.note}>Your presence is enough. If you would like to give something, here is where.</p><GiftDetails gift={gift} /></section> : null}

    <section className={styles.reply} id="rsvp" style={{ '--ground': wax, '--on-ground': readableOn(wax) } as CSSProperties}>
      <ReliefGround color={wax} paper />
      {children}
      {content.rsvpContacts ? <div>{children ? null : <h2>RSVP</h2>}<p>Call or message {content.rsvpContacts}</p></div> : null}
      <p className={styles.sign}>{content.hosts}</p>
    </section>
  </main>;
}
