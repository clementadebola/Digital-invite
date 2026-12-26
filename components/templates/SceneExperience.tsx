'use client';

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { ArrowDown, MapPin, RotateCcw } from 'lucide-react';
import Relief, { ReliefGround, ReliefLayers, ReliefWall } from '@/components/patterns/Relief';
import Reveal from '@/components/ui/Reveal/Reveal';
import { luminance, mix, readableOn } from '@/lib/color';
import { clock, dateParts } from '@/lib/format';
import { insideColors, namesOn, type SceneLayout } from '@/lib/relief';
import { clothColors } from '@/lib/templates';
import AddToCalendar from './AddToCalendar';
import AsoEbiWorn from './AsoEbiWorn';
import type { InvitationProps } from './InvitationExperience';
import { splitNames, widestName } from './InviteCard';
import { PARTING } from './openings/VeilShut';
import ReliefShut from './ReliefShut';
import { Countdown, GiftDetails } from './sections';
import { useOpening } from './useOpening';
import styles from './SceneExperience.module.css';

/** From the tap until the cover can be seen, and until its last line is in, in seconds. */
const timing: Record<SceneLayout, { scene: number; words: number; end: number }> = {
  glow: { scene: 4.55, words: 5.1, end: 6.7 },
  lock: { scene: 6.1, words: 6.7, end: 8.3 },
  veil: { scene: 0.55, words: 2.25, end: 3.9 },
};
const prompts: Record<SceneLayout, string> = { glow: 'Tap to open', lock: '', veil: 'Swipe the lights, then tap to open' };

/** Specks of light drifting down in front of the garden. */
const specks = Array.from({ length: 22 }, (_, i) => ({ left: `${(i * 37 + 9) % 100}%`, '--size': `${1.2 + (i % 4) * 0.5}cqw`, '--fall': `${9 + (i % 5) * 2.2}s`, '--late': `${-((i * 1.7) % 14)}s`, '--drift': `${(i % 2 ? 1 : -1) * (4 + (i % 3) * 3)}cqw` }) as CSSProperties);

/** Invitations that open like a short film: pressed card that lights up, a lock and key, or a curtain of lights. */
export default function SceneExperience({ layout, config, guestName, startOpen = false, children }: Omit<InvitationProps, 'templateId'> & { layout: SceneLayout }) {
  const { content, theme } = config;
  const colors = clothColors(layout, theme);
  const inside = insideColors(layout, colors);
  const page = inside[0];
  const closes = config.animation.preset === 'envelope';
  const [parted, setParted] = useState(false);
  const wait = layout === 'veil' && !parted ? PARTING : 0;
  const { scene, words, end } = timing[layout];
  const [phase, setPhase] = useOpening(closes && !startOpen, (end + wait) * 1000);

  // A swipe across the curtain draws it aside, and must not count as the tap that opens it.
  const from = useRef<number | null>(null);
  const swiped = useRef(false);
  const down = (event: PointerEvent) => { from.current = event.clientX; swiped.current = false; };
  const move = (event: PointerEvent) => { if (from.current !== null && Math.abs(event.clientX - from.current) > 24) swiped.current = true; };
  const tap = () => {
    from.current = null;
    if (phase === 'opening') setPhase('open');
    else if (layout === 'veil' && swiped.current) setParted(true);
    else setPhase('opening');
    swiped.current = false;
  };

  const names = splitNames(content.hosts || 'Your names');
  const couple = /\s(&|and)\s/i.test(content.hosts);
  const timeline = content.timeline?.filter((item) => item.label) ?? [];
  const asoEbi = content.asoEbi && (content.asoEbi.colors.length > 0 || content.asoEbi.note) ? content.asoEbi : null;
  const gift = content.gift?.accountNumber ? content.gift : null;
  const place = [content.venue, content.address].filter(Boolean).join(', ');
  const date = dateParts(content.eventDate);
  const photoCover = layout === 'glow' && Boolean(content.photoUrl);
  const band = layout === 'glow' ? mix(page, '#ffffff', 0.09) : layout === 'veil' ? colors[0] : mix(page, '#ffffff', 0.55);
  const last = layout === 'veil' ? colors[0] : page;
  const divider: ReactNode = layout === 'lock' ? <ReliefLayers className={styles.swag} parts={[{ file: 'lock-swag-a', color: colors[1] }, { file: 'lock-swag-b', color: colors[3] }]} /> : null;
  // On a photo the words stand on the dark end of the fade, whatever the card's colour.
  const coverGround = photoCover ? '#1a1018' : page;

  return <main className={styles.invitation} data-design={layout} style={{
    '--page': page, '--band': band, '--on-band': readableOn(band), '--names-on-band': namesOn([band, colors[1], layout === 'veil' ? colors[1] : colors[2], colors[3]]),
    '--ground': page, '--on-ground': readableOn(page), '--accent': namesOn(inside), '--thread': colors[1], '--face': theme.fontFamily, '--cover': coverGround, '--on-cover': readableOn(coverGround), '--names-on-cover': photoCover ? '#ffffff' : namesOn(inside),
    '--arch': luminance(page) > 0.25 ? 'rgb(255 255 255 / 75%)' : 'rgb(255 255 255 / 14%)', '--deep': mix(page, '#000000', 0.25), '--scene': `${scene + wait}s`, '--words': `${words + wait}s`,
  } as CSSProperties}>
    <section className={styles.stage} data-phase={phase}>
      <div className={styles.cover} data-photo={photoCover || undefined}>
        <ReliefGround color={page} paper />
        {layout === 'glow' ? photoCover
          // Hosts paste any https address, so next/image's domain allow-list cannot cover it.
          // eslint-disable-next-line @next/next/no-img-element
          ? <img className={styles.backdrop} src={content.photoUrl} alt="" />
          : <><ReliefWall layout="glow" colors={colors} scale={0.8} className={styles.faint} /><Relief layout="glow" piece="top" colors={colors} className={styles.top} /><Relief layout="glow" piece="foot" colors={colors} className={styles.foot} /></> : null}
        {layout === 'lock' ? <><i className={styles.arch} /><Relief layout="lock" piece="top" colors={colors} className={styles.lamp} /></> : null}
        {layout === 'veil' ? <><div className={styles.sides}><ReliefLayers parts={[{ file: 'veil-side-a', color: mix(colors[0], colors[2], 0.32) }, { file: 'veil-side-c', color: colors[3] }]} /></div><Relief layout="veil" piece="top" colors={colors} className={styles.top} /><Relief layout="veil" piece="foot" colors={colors} className={styles.foot} />
          <div className={styles.specks} aria-hidden="true">{specks.map((style, index) => <i key={index} style={style} />)}</div></> : null}
        <div className={styles.words}>
          <p className={styles.small}>{content.greeting}</p>
          <p className={styles.script}>{content.title}</p>
          <h1 style={{ '--widest': widestName(names, couple) } as CSSProperties}>{names.map((name, index) => <span key={index}>{index > 0 && couple ? <i>&amp; </i> : null}{name}{index < names.length - 1 ? ' ' : ''}</span>)}</h1>
          {date ? <p className={styles.date}>{date.day} {date.month} {date.year}</p> : null}
          <p className={styles.small}>{[content.venue, content.address].filter(Boolean).map((line) => <span key={line}>{line}</span>)}</p>
          <p className={styles.action}>
            <a href="#details">See the details <ArrowDown size={17} /></a>
            {closes && phase === 'open' ? <button type="button" onClick={() => { setParted(false); setPhase('closed'); }} aria-label="Close the invitation and open it again"><RotateCcw size={16} /></button> : null}
          </p>
        </div>
      </div>
      {closes ? <ReliefShut layout={layout} config={config} phase={phase} live wait={wait} /> : null}
      {phase !== 'open' ? <button type="button" className={styles.hit} onPointerDown={down} onPointerMove={move} onPointerCancel={() => { from.current = null; }} onClick={tap} aria-label={phase === 'opening' ? 'Skip the opening' : `Open the invitation${guestName ? ` for ${guestName}` : ''}`} /> : null}
      {closes ? <p className={styles.prompt} aria-hidden="true">{guestName ? <b>For {guestName}</b> : null}{prompts[layout] ? <span>{prompts[layout]}</span> : null}</p> : null}
    </section>

    <section className={styles.letter} id="details">
      {guestName ? <Reveal className={styles.dear}>Dear {guestName},</Reveal> : null}
      <Reveal className={styles.message} delay={90}>{content.message || `You are invited to celebrate with ${content.hosts}.`}</Reveal>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {content.photoUrl && !photoCover ? <Reveal delay={160}><img className={styles.photo} src={content.photoUrl} alt={content.hosts} loading="lazy" /></Reveal> : null}
    </section>

    {content.eventDate ? <section className={styles.when}>
      <ReliefGround color={band} paper />
      {layout === 'veil' ? <ReliefWall layout="veil" colors={colors} scale={0.6} className={styles.faint} /> : null}
      <Reveal><h2>{date?.weekday}<br />{date?.day} {date?.month} {date?.year}</h2></Reveal>
      <Countdown date={content.eventDate} time={content.eventTime} />
      <AddToCalendar content={content} className={styles.pill} />
    </section> : null}
    {divider}

    <section className={styles.plan}>
      <Reveal><h2>{timeline.length ? 'The schedule' : 'Where to find us'}</h2></Reveal>
      {timeline.length ? <ol>{timeline.map((item, index) => <li key={index}><Reveal delay={index * 90}><time>{item.time}</time><span>{item.label}</span></Reveal></li>)}</ol> : null}
      <Reveal className={styles.where}><b>{content.venue || 'Venue to be announced'}</b><span>{content.address}</span>{content.eventTime && !timeline.length ? <span>{clock(content.eventTime)}</span> : null}
        {place ? <a className={styles.pill} href={`https://maps.google.com/?q=${encodeURIComponent(place)}`} target="_blank" rel="noreferrer"><MapPin size={18} /> View on map</a> : null}</Reveal>
    </section>
    {asoEbi ? <section><Reveal><h2>Aso ebi</h2><AsoEbiWorn asoEbi={asoEbi} /></Reveal></section> : null}
    {gift ? <section><Reveal><h2>Gifts</h2><p className={styles.note}>Your presence is enough. If you would like to give something, here is where.</p><GiftDetails gift={gift} /></Reveal></section> : null}

    {divider}
    <section className={styles.reply} id="rsvp" style={{ '--ground': last, '--on-ground': readableOn(last), '--accent': namesOn([last, colors[1], layout === 'veil' ? colors[1] : colors[2], colors[3]]) } as CSSProperties}>
      <ReliefGround color={last} paper />
      {children ? <div className={styles.form}>{children}</div> : null}
      {content.rsvpContacts ? <div>{children ? null : <h2>RSVP</h2>}<p>Call or message {content.rsvpContacts}</p></div> : null}
      <p className={styles.sign}>{content.hosts}</p>
    </section>
  </main>;
}
