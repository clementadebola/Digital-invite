'use client';

import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Mail, MessageCircle } from 'lucide-react';
import SendPanel from '@/components/export/SendPanel';
import Brand from '@/components/landing/Brand';
import { shortDate } from '@/lib/format';
import type { TemplateConfig } from '@/lib/types';
import styles from './share.module.css';

type Guest = {
  id: string; name: string; email: string; phone: string | null; unsubscribed: boolean;
  rsvp?: { response: 'YES' | 'NO' | 'MAYBE'; partySize: number } | null;
  lastSend?: { channel: string; status: string } | null;
  link: string | null; whatsappUrl: string | null;
};
type Invite = { slug: string | null; status: string; templateId: string; config: TemplateConfig | null };
type View = 'ALL' | 'YES' | 'MAYBE' | 'NO' | 'WAITING';
const replyLabel = { YES: 'Coming', MAYBE: 'Maybe', NO: 'Can’t make it' } as const;
const sendLabel: Record<string, string> = { PENDING: 'Email on its way', SENT: 'Email sent', FAILED: 'Email failed', OPENED: 'Email opened' };

/** CSV/paste format: one guest per line — "Name, email, +phone(optional)". */
function parseGuests(text: string) {
  return text.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name, email, phone] = line.split(',').map((part) => part.trim());
    return { name, email, phone: phone || undefined };
  });
}

export default function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [invite, setInvite] = useState<Invite | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [paste, setPaste] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [origin, setOrigin] = useState('');
  const [view, setView] = useState<View>('ALL');
  const [query, setQuery] = useState('');
  const [failed, setFailed] = useState(false);
  const [attach, setAttach] = useState('');

  const refresh = useCallback(async () => {
    const responses = await Promise.all([fetch(`/api/invites/${id}`), fetch(`/api/invites/${id}/guests`)]).catch(() => null);
    setFailed(!responses?.every((res) => res.ok));
    if (!responses) return;
    const [inviteRes, guestRes] = responses;
    if (inviteRes.ok) setInvite(await inviteRes.json());
    if (guestRes.ok) {
      const data = await guestRes.json();
      setGuests(data.guests);
      setOrigin(data.baseUrl);
    }
  }, [id]);

  // Fetch-on-mount: state is only set after the network responds, not synchronously.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refresh(); }, [refresh]);

  const publicUrl = invite?.slug ? `${origin}/i/${invite.slug}` : null;

  async function act(label: string, run: () => Promise<Response>, ok: (data: Record<string, number | string>) => string) {
    setBusy(true); setNotice(null);
    const res = await run().catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setNotice(res?.ok ? ok(data) : `${label} did not work: ${data?.error ?? 'check your connection and try again'}.`);
    setBusy(false);
    await refresh();
  }

  const publish = () => act('Publish', () => fetch(`/api/invites/${id}/publish`, { method: 'POST' }), () => 'Your invitation is live.');
  const addGuests = () => {
    // The server needs a name and an email for every guest; name the line that is missing one.
    const short = parseGuests(paste).findIndex((guest) => !guest.name || !/^\S+@\S+\.\S+$/.test(guest.email ?? ''));
    if (short >= 0) { setNotice(`Line ${short + 1} needs a name and an email, separated by a comma.`); return; }
    return act('Add guests', () => fetch(`/api/invites/${id}/guests`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ guests: parseGuests(paste), source: 'CSV' }),
  }), (d) => { setPaste(''); return `Added ${d.added}. ${d.skipped ? `${d.skipped} were already on the list.` : ''}`; });
  };
  const sendEmails = () => act('Send', () => fetch(`/api/invites/${id}/send`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(attach ? { attach } : {}) }),
    (d) => `Emails sent: ${d.sent}, failed: ${d.failed}.`);

  const content = invite?.config?.content;
  const coming = guests.reduce((sum, guest) => sum + (guest.rsvp?.response === 'YES' ? guest.rsvp.partySize : 0), 0);
  const count = (which: View) => (which === 'ALL' ? guests.length : guests.filter((guest) => (which === 'WAITING' ? !guest.rsvp : guest.rsvp?.response === which)).length);
  const shown = guests.filter((guest) => (view === 'ALL' || (view === 'WAITING' ? !guest.rsvp : guest.rsvp?.response === view))
    && `${guest.name} ${guest.email} ${guest.phone ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()));
  const views: { id: View; label: string }[] = [{ id: 'ALL', label: 'Everyone' }, { id: 'YES', label: 'Coming' }, { id: 'MAYBE', label: 'Maybe' }, { id: 'NO', label: 'Can’t make it' }, { id: 'WAITING', label: 'No reply yet' }];
  const reachable = guests.filter((guest) => !guest.unsubscribed).length;

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}><Brand /><Link href="/dashboard"><ArrowLeft size={17} /> My events</Link></header>
      <main className={styles.main}>
        <div className={styles.heading}>
          <div><h1>{content?.hosts || 'Your guests'}</h1>{content ? <p>{shortDate(content.eventDate)}{content.venue ? ` · ${content.venue}` : ''}</p> : null}</div>
          <Link href={`/editor?invite=${id}`}>Edit invitation</Link>
        </div>
        {failed ? <div className={styles.notice} role="alert">This event did not load. <button type="button" onClick={refresh}>Try again</button></div> : null}
        {notice ? <div className={styles.notice} role="status">{notice}</div> : null}

        <section className={styles.link} data-live={Boolean(publicUrl)}>
          {publicUrl ? <>
            <div><h2>Your invitation is live</h2><p>Use this link for groups and status updates. To collect replies, send each guest their own link from the list.</p></div>
            <input readOnly value={publicUrl} aria-label="Invitation link" onFocus={(e) => e.currentTarget.select()} />
            <div className={styles.linkActions}>
              <a href={publicUrl} target="_blank" rel="noreferrer"><ExternalLink size={17} /> Open it</a>
              <button type="button" onClick={publish} disabled={busy}>Publish again</button>
            </div>
          </> : <>
            <div><h2>Not live yet</h2><p>Publish to get your link. You can keep editing afterwards.</p></div>
            <button type="button" className={styles.publish} onClick={publish} disabled={busy || !invite}>Publish invitation</button>
          </>}
        </section>

        {invite?.config ? <section className={styles.downloads}>
          <h2>Send it</h2>
          <SendPanel templateId={invite.templateId} config={invite.config} link={publicUrl} />
        </section> : null}

        <section className={styles.guests}>
          <div className={styles.total}><b>{coming}</b><span>people coming<br />{count('WAITING')} yet to reply</span></div>
          {guests.length ? <>
            <div className={styles.tools}>
              <div className={styles.views} role="group" aria-label="Filter guests by reply">{views.map((item) => <button type="button" key={item.id} aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label} <span>{count(item.id)}</span></button>)}</div>
              <input type="search" aria-label="Search guests" placeholder="Search guests" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <table>
              <thead><tr><th scope="col">Guest</th><th scope="col">Reply</th><th scope="col">Party</th><th scope="col">Last email</th><th scope="col"><span className={styles.hidden}>Send</span></th></tr></thead>
              <tbody>{shown.map((guest) => <tr key={guest.id}>
                <td><b>{guest.name}</b><small>{guest.phone || guest.email}</small></td>
                <td><i data-answer={guest.rsvp?.response ?? 'WAITING'}>{guest.rsvp ? replyLabel[guest.rsvp.response] : 'No reply yet'}</i></td>
                <td data-label="Party">{guest.rsvp?.response === 'YES' ? guest.rsvp.partySize : ''}</td>
                <td data-label="Last email">{guest.unsubscribed ? 'Unsubscribed' : guest.lastSend ? sendLabel[guest.lastSend.status] ?? guest.lastSend.status : 'Not sent'}</td>
                <td>{guest.whatsappUrl ? <a className={styles.whatsapp} href={guest.whatsappUrl} target="_blank" rel="noreferrer" aria-label={`Send ${guest.name} their link on WhatsApp`}><MessageCircle size={17} /> WhatsApp</a> : <small>Publish first</small>}</td>
              </tr>)}</tbody>
            </table>
            {shown.length ? null : <p className={styles.none}>No guests match. <button type="button" onClick={() => { setView('ALL'); setQuery(''); }}>Show everyone</button></p>}
          </> : <p className={styles.none}>No guests yet. Add them below and each one gets a personal link.</p>}
        </section>

        <div className={styles.pair}>
          <section>
            <h2>Add guests</h2>
            <label htmlFor="paste">One per line: name, email, phone. Start the phone with its country code so WhatsApp opens the right chat.</label>
            <textarea id="paste" rows={5} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'Ada Obi, ada@example.com, +2348012345678'} />
            <button type="button" className={styles.solid} onClick={addGuests} disabled={busy || !paste.trim()}>Add to the list</button>
          </section>
          <section>
            <h2>Send by email</h2>
            <p>Every guest who has not unsubscribed gets their personal link.</p>
            <label htmlFor="attach">Attach to the email</label>
            <select id="attach" value={attach} onChange={(e) => setAttach(e.target.value)}><option value="">Nothing, only the link</option><option value="png">Picture of the card</option><option value="mp4">Video</option><option value="pdf">Print card (PDF)</option></select>
            <button type="button" className={styles.solid} onClick={sendEmails} disabled={busy || !publicUrl || reachable === 0}><Mail size={17} /> Email {reachable} {reachable === 1 ? 'guest' : 'guests'}</button>
          </section>
        </div>
      </main>
    </div>
  );
}
