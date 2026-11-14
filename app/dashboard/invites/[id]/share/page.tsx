'use client';

import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { inviteMessage, whatsappLink } from '@/lib/share-client';

type Guest = {
  id: string; name: string; email: string; phone: string | null; unsubscribed: boolean;
  rsvp?: { response: 'YES' | 'NO' | 'MAYBE'; partySize: number } | null;
  lastSend?: { channel: string; status: string } | null;
  link: string | null; whatsappUrl: string | null;
};
type Invite = { slug: string | null; status: string; config: { content: { hosts: string; title: string } } | null };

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

  const refresh = useCallback(async () => {
    const [inviteRes, guestRes] = await Promise.all([fetch(`/api/invites/${id}`), fetch(`/api/invites/${id}/guests`)]);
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
  const message = invite?.config && publicUrl ? inviteMessage(invite.config.content.hosts, invite.config.content.title, publicUrl) : '';

  async function act(label: string, run: () => Promise<Response>, ok: (data: Record<string, number | string>) => string) {
    setBusy(true); setNotice(null);
    const res = await run();
    const data = await res.json().catch(() => ({}));
    setNotice(res.ok ? ok(data) : `${label} failed: ${data.error ?? res.statusText}`);
    setBusy(false);
    await refresh();
  }

  const publish = () => act('Publish', () => fetch(`/api/invites/${id}/publish`, { method: 'POST' }), () => 'Your invitation is live.');
  const addGuests = () => act('Add guests', () => fetch(`/api/invites/${id}/guests`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ guests: parseGuests(paste), source: 'CSV' }),
  }), (d) => { setPaste(''); return `Added ${d.added}, skipped ${d.skipped} duplicates.`; });
  const sendEmails = () => act('Send', () => fetch(`/api/invites/${id}/send`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }),
    (d) => `Emails sent: ${d.sent}, failed: ${d.failed}.`);

  const copy = async () => { if (publicUrl) { await navigator.clipboard.writeText(publicUrl); setNotice('Link copied.'); } };

  return (
    <main style={{ maxWidth: 820, margin: '0 auto', padding: '24px 16px 80px', display: 'grid', gap: 24 }}>
      <nav><Link href={`/editor?invite=${id}`}>← Back to editor</Link> · <Link href="/dashboard">Dashboard</Link></nav>
      <h1>Share your invitation</h1>
      {notice ? <p role="status">{notice}</p> : null}

      <section aria-labelledby="web" style={{ display: 'grid', gap: 8 }}>
        <h2 id="web">1. Website link</h2>
        {publicUrl ? (
          <>
            <input readOnly value={publicUrl} aria-label="Public invitation link" onFocus={(e) => e.currentTarget.select()} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={copy}>Copy link</button>
              <a href={publicUrl} target="_blank" rel="noreferrer">Open</a>
              <a href={whatsappLink(null, message)} target="_blank" rel="noreferrer">Share on WhatsApp</a>
              <button type="button" onClick={publish} disabled={busy}>Republish</button>
            </div>
            <small>Anyone with this link can view the invitation. Use the personal links below so guests can RSVP.</small>
          </>
        ) : (
          <button type="button" onClick={publish} disabled={busy || !invite}>Publish invitation</button>
        )}
      </section>

      <section aria-labelledby="guests" style={{ display: 'grid', gap: 8 }}>
        <h2 id="guests">2. Guest list</h2>
        <label htmlFor="paste">Paste guests, one per line: Name, email, +phone (phone optional, with country code)</label>
        <textarea id="paste" rows={4} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'Ada Obi, ada@example.com, +2348012345678'} />
        <button type="button" onClick={addGuests} disabled={busy || !paste.trim()}>Add guests</button>

        {guests.length > 0 && (
          <table>
            <thead><tr><th scope="col">Guest</th><th scope="col">RSVP</th><th scope="col">Last send</th><th scope="col">Send</th></tr></thead>
            <tbody>
              {guests.map((guest) => (
                <tr key={guest.id}>
                  <td>{guest.name}<br /><small>{guest.email}</small></td>
                  <td>{guest.rsvp ? `${guest.rsvp.response} (${guest.rsvp.partySize})` : '—'}</td>
                  <td>{guest.unsubscribed ? 'Unsubscribed' : guest.lastSend ? `${guest.lastSend.channel} ${guest.lastSend.status}` : '—'}</td>
                  <td>{guest.whatsappUrl ? <a href={guest.whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a> : <small>Publish first</small>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section aria-labelledby="email" style={{ display: 'grid', gap: 8 }}>
        <h2 id="email">3. Email invitations</h2>
        <p>Sends a personal link to every guest who has not unsubscribed.</p>
        <button type="button" onClick={sendEmails} disabled={busy || !publicUrl || guests.length === 0}>
          Send to {guests.filter((g) => !g.unsubscribed).length} guests
        </button>
      </section>
    </main>
  );
}
