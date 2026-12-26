'use client';

import type { CSSProperties } from 'react';
import { ArrowDown, CalendarPlus, MapPin, RotateCcw } from 'lucide-react';
import Relief, { ReliefGround, ReliefWall } from '@/components/patterns/Relief';
import Reveal from '@/components/ui/Reveal/Reveal';
import { calendarLink } from '@/lib/calendar';
import { mix, readableOn } from '@/lib/color';
import { clock, longDate } from '@/lib/format';
import { insideColors, namesOn, reliefDesigns, reliefFile, type ReliefLayout } from '@/lib/relief';
import { clothColors } from '@/lib/templates';
import type { InvitationProps } from './InvitationExperience';
import { splitNames } from './InviteCard';
import { initials } from './Monogram';
import ReliefShut from './ReliefShut';
import ScratchDate from './ScratchDate';
import { Countdown, GiftDetails, OrderOfDay } from './sections';
import AsoEbiWorn from './AsoEbiWorn';
import { useOpening } from './useOpening';
import styles from './ReliefExperience.module.css';

/** From the tap to the last line of the cover. Matches the delays in ReliefExperience.module.css and ReliefShut.module.css. */
const OPENING_MS = 5200;

export default function ReliefExperience({ layout, config, guestName, startOpen = false, children }: Omit<InvitationProps, 'templateId'> & { layout: ReliefLayout }) {
  const { content, theme } = config;
  const { opening } = reliefDesigns[layout];
  const colors = clothColors(layout, theme);
  const inside = insideColors(layout, colors);
  const closes = config.animation.preset === 'envelope';
  const [phase, setPhase] = useOpening(closes && !startOpen, OPENING_MS);

  const names = splitNames(content.hosts || 'Your names');
  const couple = /\s(&|and)\s/i.test(content.hosts);
  const letters = initials(content);
  const timeline = content.timeline?.filter((item) => item.label) ?? [];
  const asoEbi = content.asoEbi && (content.asoEbi.colors.length > 0 || content.asoEbi.note) ? content.asoEbi : null;
  const gift = content.gift?.accountNumber ? content.gift : null;
  const place = [content.venue, content.address].filter(Boolean).join(', ');
  const paper = '#fffdfa';
  const ring = <Relief layout={layout} piece="ring" colors={colors} className={styles.ring} />;

  return <main className={styles.invitation} data-design={layout} style={{
    '--ground': colors[0], '--thread': colors[1], '--second': colors[2], '--on-ground': readableOn(colors[0]), '--names-on-ground': namesOn(colors), '--heading': namesOn([paper, colors[1], colors[0], colors[3]]),
    '--face': theme.fontFamily, '--deep': mix(colors[0], '#000000', 0.3), '--silk': mix(colors[0], '#ffffff', 0.35),
    '--sash': `url("${reliefFile('sash-a')}")`, '--knot': `url("${reliefFile('knot-a')}")`,
  } as CSSProperties}>
    <div className={styles.surround}><ReliefGround color={colors[0]} /></div>
    <div className={styles.column}>
      <section className={styles.stage} data-phase={phase} data-opening={opening}>
        <div className={styles.cover} style={{ '--on-ground': readableOn(inside[0]), '--names-on-ground': namesOn(inside) } as CSSProperties}>
          <ReliefGround color={inside[0]} />
          <div className={styles.garland}><Relief layout={layout} piece="top" colors={colors} className={styles.top} /><Relief layout={layout} piece="foot" colors={colors} className={styles.foot} /></div>
          <div className={styles.words}>
            {content.greeting ? <p>{content.greeting}</p> : null}
            <p>{content.title}</p>
            <h1 style={{ '--longest': Math.max(...names.map((name) => name.length), 6) } as CSSProperties}>{names.map((name, index) => <span key={index}>{index > 0 && couple ? <i>&amp; </i> : null}{name}{index < names.length - 1 ? ' ' : ''}</span>)}</h1>
            <p className={styles.venue}><strong>{content.venue}</strong><span>{content.address}</span></p>
          </div>
          {layout === 'lace' && phase !== 'open' ? <div className={styles.sash} aria-hidden="true"><i /><i /><b /></div> : null}
        </div>
        {closes ? <ReliefShut layout={layout} config={config} phase={phase} /> : null}
        {phase === 'closed' ? <button type="button" className={styles.hit} onClick={() => setPhase('opening')} aria-label={`Open the invitation${guestName ? ` for ${guestName}` : ''}`} /> : null}
        {closes ? <span className={styles.prompt} aria-hidden="true">{guestName ? <em>{guestName}</em> : null}Tap to open</span> : null}
        <div className={styles.action}>
          <a href="#details">See the details <ArrowDown size={17} /></a>
          {closes && phase === 'open' ? <button type="button" onClick={() => setPhase('closed')} aria-label="Close the invitation and open it again"><RotateCcw size={16} /></button> : null}
        </div>
      </section>

      <section className={styles.letter} id="details">
        <Reveal className={styles.crest}>{ring}<span>{letters}</span></Reveal>
        {guestName ? <Reveal className={styles.dear} delay={80}>Dear {guestName},</Reveal> : null}
        <Reveal className={styles.message} delay={160}>{content.message || `You are invited to celebrate with ${content.hosts}.`}</Reveal>
      </section>
      <div className={styles.selvedge}><ReliefWall layout={layout} colors={colors} scale={0.5} /></div>

      {content.eventDate ? <section className={styles.date}>
        <Reveal><h2>Rub the gold for the date</h2><ScratchDate key={content.eventDate} date={content.eventDate} foil={colors[layout === 'agbada' || layout === 'gate' ? 1 : 2]} frame={ring} /></Reveal>
      </section> : null}

      <section>
        <Reveal><h2>When and where</h2>
          <p className={styles.fact}><strong>{longDate(content.eventDate)}</strong>{content.eventTime ? <span>{clock(content.eventTime)}</span> : null}</p>
          <p className={styles.fact}><strong>{content.venue || 'Venue to be announced'}</strong><span>{content.address}</span></p>
          <div className={styles.links}>
            {place ? <a href={`https://maps.google.com/?q=${encodeURIComponent(place)}`} target="_blank" rel="noreferrer"><MapPin size={17} /> Get directions</a> : null}
            {content.eventDate ? <a href={calendarLink(content)} target="_blank" rel="noreferrer"><CalendarPlus size={17} /> Add to calendar</a> : null}
          </div></Reveal>
      </section>

      {content.eventDate ? <section className={styles.count}>
        <ReliefGround color={colors[0]} />
        <Reveal><h2>Counting down</h2><Countdown date={content.eventDate} time={content.eventTime} frame={ring} /></Reveal>
      </section> : null}

      {timeline.length ? <section><h2>Order of the day</h2><div className={styles.left}><OrderOfDay items={timeline} /></div></section> : null}
      {/* Hosts paste any https address, so next/image's domain allow-list cannot cover it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {content.photoUrl ? <div className={styles.photo}><img src={content.photoUrl} alt={content.hosts} loading="lazy" /></div> : null}
      {asoEbi ? <section><Reveal><h2>Aso ebi</h2><AsoEbiWorn asoEbi={asoEbi} /></Reveal></section> : null}
      {gift ? <section><h2>Gifts</h2><p className={styles.note}>Your presence is enough. If you would like to bless us, here is where.</p><GiftDetails gift={gift} /></section> : null}
      <section className={styles.reply} id="rsvp">
        <ReliefGround color={colors[0]} />
        {children ? <div className={styles.left}>{children}</div> : null}
        {content.rsvpContacts ? <div>{children ? null : <h2>RSVP</h2>}<p>Call or message {content.rsvpContacts}</p></div> : null}
        <p className={styles.sign}>{content.hosts}</p>
        <Relief layout={layout} piece="foot" colors={colors} className={styles.ending} />
      </section>
    </div>
  </main>;
}
