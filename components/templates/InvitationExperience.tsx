import type { CSSProperties, ReactNode } from 'react';
import { ArrowDown, CalendarPlus, MapPin } from 'lucide-react';
import Cloth from '@/components/patterns/Cloth';
import Reveal from '@/components/ui/Reveal/Reveal';
import { calendarLink } from '@/lib/calendar';
import { legible, readableOn } from '@/lib/color';
import { clock, longDate } from '@/lib/format';
import { isRelief, isScene } from '@/lib/relief';
import { clothColors, getTemplate } from '@/lib/templates';
import type { TemplateConfig } from '@/lib/types';
import Envelope from './Envelope';
import { Countdown, GiftDetails, OrderOfDay } from './sections';
import AsoEbiWorn from './AsoEbiWorn';
import { fringe } from './fringe';
import Monogram from './Monogram';
import PaperExperience from './PaperExperience';
import ReliefExperience from './ReliefExperience';
import SceneExperience from './SceneExperience';
import styles from './InvitationExperience.module.css';

export type InvitationProps = {
  templateId: string;
  config: TemplateConfig;
  guestName?: string;
  /** Show the card straight away (used by the editor). */
  startOpen?: boolean;
  /** The guest's reply form, when they came through a personal link. */
  children?: ReactNode;
};

export default function InvitationExperience({ templateId, config, guestName, startOpen, children }: InvitationProps) {
  const template = getTemplate(templateId);
  if (template.layout === 'paper') return <PaperExperience key={`${templateId}-${config.animation.preset}`} config={config} guestName={guestName} startOpen={startOpen}>{children}</PaperExperience>;
  if (isScene(template.layout)) return <SceneExperience key={`${templateId}-${config.animation.preset}`} layout={template.layout} config={config} guestName={guestName} startOpen={startOpen}>{children}</SceneExperience>;
  if (isRelief(template.layout)) return <ReliefExperience key={`${templateId}-${config.animation.preset}`} layout={template.layout} config={config} guestName={guestName} startOpen={startOpen}>{children}</ReliefExperience>;
  const { content, theme } = config;
  const colors = clothColors(template.layout, theme);
  const timeline = content.timeline?.filter((item) => item.label) ?? [];
  const asoEbi = content.asoEbi && (content.asoEbi.colors.length > 0 || content.asoEbi.note) ? content.asoEbi : null;
  const gift = content.gift?.accountNumber ? content.gift : null;
  const place = [content.venue, content.address].filter(Boolean).join(', ');

  return <main className={styles.invitation} style={{ '--ground': colors[0], '--thread': colors[1], '--on-ground': readableOn(colors[0]), '--heading': legible(colors[0], '#ffffff'), '--names-on-ground': legible(colors[1], colors[0]), '--face': theme.fontFamily } as CSSProperties}>
    <div className={styles.opening}>
      <Envelope
        key={`${templateId}-${config.animation.preset}`}
        templateId={templateId} config={config} guestName={guestName} startOpen={startOpen} heading="h1"
        action={<a className={styles.more} href="#details">See the details <ArrowDown size={17} /></a>}
      />
    </div>
    <div className={styles.page} id="details">
      <section className={styles.lead}>
        <div className={styles.veil} aria-hidden="true"><Cloth kind={template.layout} colors={colors} scale={1.2} /></div>
        <Reveal><Monogram templateId={templateId} config={config} size="min(58cqw, 250px)" /></Reveal>
        {guestName ? <Reveal className={styles.dear} delay={80}>Dear {guestName},</Reveal> : null}
        <Reveal className={styles.message} delay={160}>{content.message || `You are invited to celebrate with ${content.hosts}.`}</Reveal>
        <Reveal className={styles.count} delay={240}><Countdown date={content.eventDate} time={content.eventTime} /></Reveal>
      </section>
      <div className={styles.selvedge}><Cloth kind={template.layout} colors={colors} scale={0.6} /></div>
      <section>
        <Reveal><h2>When and where</h2>
        <p className={styles.fact}><strong>{longDate(content.eventDate)}</strong>{content.eventTime ? <span>{clock(content.eventTime)}</span> : null}</p>
        <p className={styles.fact}><strong>{content.venue || 'Venue to be announced'}</strong><span>{content.address}</span></p>
        <div className={styles.links}>
          {place ? <a href={`https://maps.google.com/?q=${encodeURIComponent(place)}`} target="_blank" rel="noreferrer"><MapPin size={17} /> Get directions</a> : null}
          {content.eventDate ? <a href={calendarLink(content)} target="_blank" rel="noreferrer"><CalendarPlus size={17} /> Add to calendar</a> : null}
        </div></Reveal>
      </section>
      {timeline.length ? <section><h2>Order of the day</h2><OrderOfDay items={timeline} /></section> : null}
      {/* Hosts paste any https address, so next/image's domain allow-list cannot cover it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {content.photoUrl ? <img className={styles.photo} style={{ clipPath: fringe }} src={content.photoUrl} alt={content.hosts} loading="lazy" /> : null}
      {asoEbi ? <section><Reveal><h2>Aso ebi</h2><AsoEbiWorn asoEbi={asoEbi} /></Reveal></section> : null}
      {gift ? <section><h2>Gifts</h2><p className={styles.note}>Your presence is enough. If you would like to bless us, here is where.</p><GiftDetails gift={gift} /></section> : null}
      {children || content.rsvpContacts ? <section className={styles.reply} id="rsvp">
        {children}
        {content.rsvpContacts ? <div className={styles.contacts}>{children ? null : <h2>RSVP</h2>}<p>Call or message {content.rsvpContacts}</p></div> : null}
      </section> : null}
      <footer className={styles.footer}><Cloth kind={template.layout} colors={colors} scale={0.8} /><p>{content.hosts}</p></footer>
    </div>
  </main>;
}
