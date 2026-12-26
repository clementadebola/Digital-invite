'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Pencil, Plus, Users } from 'lucide-react';
import { signOut } from 'next-auth/react';
import Cloth from '@/components/patterns/Cloth';
import Brand from '@/components/landing/Brand';
import InviteCard from '@/components/templates/InviteCard';
import { daysUntil, shortDate } from '@/lib/format';
import { clothColors, getTemplate, starterTemplates } from '@/lib/templates';
import type { TemplateConfig } from '@/lib/types';
import styles from './dashboard.module.css';

type EventRow = {
  id: string; templateId: string; status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'; config: TemplateConfig | null;
  totals: { invited: number; replied: number; coming: number };
};

const all = 'All';
const categories = [all, ...new Set(starterTemplates.map((template) => template.eventType))];

function countdown(date: string): string {
  const days = daysUntil(date);
  if (days === null) return 'Date not set';
  if (days === 0) return 'Today';
  if (days < 0) return 'Finished';
  return days === 1 ? 'Tomorrow' : `${days} days to go`;
}

function Event({ event }: { event: EventRow }) {
  const template = getTemplate(event.templateId);
  const config = event.config ?? template.config;
  const { invited, replied, coming } = event.totals;
  return <li className={styles.event}>
    <div className={styles.selvedge}><Cloth kind={template.layout} colors={clothColors(template.layout, config.theme)} scale={0.6} /></div>
    <div className={styles.name}>
      <h3>{config.content.hosts || 'Untitled event'}</h3>
      <p>{template.eventType} · {shortDate(config.content.eventDate)}{config.content.venue ? ` · ${config.content.venue}` : ''}</p>
      <span data-status={event.status}>{event.status === 'PUBLISHED' ? countdown(config.content.eventDate) : event.status === 'DRAFT' ? 'Draft, not sent yet' : 'Archived'}</span>
    </div>
    <div className={styles.coming}><b>{coming}</b><span>coming</span></div>
    <div className={styles.replies}>
      <progress max={invited || 1} value={replied} aria-label="Replies received" />
      <span>{invited ? `${replied} of ${invited} replied` : 'No guests added'}</span>
    </div>
    <div className={styles.rowActions}>
      <Link className={styles.guests} href={`/dashboard/invites/${event.id}/share`}><Users size={17} /> Guests</Link>
      <Link className={styles.edit} href={`/editor?invite=${event.id}`}><Pencil size={17} /> Edit</Link>
    </div>
  </li>;
}

export default function DashboardPage() {
  const [events, setEvents] = useState<EventRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [category, setCategory] = useState(all);
  const designs = starterTemplates.filter((template) => category === all || template.eventType === category);

  const load = useCallback(() => fetch('/api/invites')
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.statusText))))
    .then((data: { invites: EventRow[] }) => { setEvents(data.invites); setFailed(false); })
    .catch(() => setFailed(true)), []);
  useEffect(() => { load(); }, [load]);

  return <div className={styles.shell}>
    <header className={styles.topbar}>
      <Brand />
      <nav aria-label="Dashboard"><a href="#events">My events</a><a href="#designs">Designs</a></nav>
      <button type="button" onClick={() => signOut({ callbackUrl: '/' })}>Sign out</button>
    </header>
    <main className={styles.main}>
      <section id="events">
        <div className={styles.heading}><h1>My events</h1><a className={styles.create} href="#designs"><Plus size={19} /> New invitation</a></div>
        {failed ? <div className={styles.notice} role="alert"><p><b>Your events did not load.</b> Check your connection, then try again. You can still start a new invitation below.</p><button type="button" onClick={load}>Try again</button></div>
          : events === null ? <ul className={styles.events} aria-busy="true" aria-label="Loading your events">{[0, 1].map((row) => <li key={row} className={styles.ghost} />)}</ul>
          : events.length === 0 ? <div className={styles.notice}><p><b>Nothing planned yet.</b> Pick a design below and your first event will show up here, with a live count of who is coming.</p></div>
          : <ul className={styles.events}>{events.map((event) => <Event key={event.id} event={event} />)}</ul>}
      </section>
      <section id="designs" className={styles.designs}>
        <h2>Start from a design</h2>
        <div className={styles.filters} role="group" aria-label="Filter designs by occasion">{categories.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <ul className={styles.grid}>{designs.map((template) => <li key={template.id}>
          <Link href={`/editor?template=${template.id}`}>
            <div className={styles.table}><Cloth kind={template.layout} colors={clothColors(template.layout, template.config.theme)} scale={0.8} /><div className={styles.card} aria-hidden="true"><InviteCard templateId={template.id} config={template.config} /></div></div>
            <b>{template.title}</b><span>{template.eventType}. {template.description}.</span>
          </Link>
        </li>)}</ul>
      </section>
    </main>
  </div>;
}
