'use client';

import { useState } from 'react';

type Response = 'YES' | 'NO' | 'MAYBE';
type Props = { token: string; guestName: string; initial?: { response: Response; partySize: number } };

export default function RsvpForm({ token, guestName, initial }: Props) {
  const [response, setResponse] = useState<Response>(initial?.response ?? 'YES');
  const [partySize, setPartySize] = useState(initial?.partySize ?? 1);
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState('saving');
    const res = await fetch('/api/rsvp', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, response, partySize, message: message || undefined }),
    });
    setState(res.ok ? 'done' : 'error');
  }

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" style={{ maxWidth: 440, margin: '0 auto', padding: '48px 16px 80px', display: 'grid', gap: 12 }}>
      <h2 id="rsvp-title">Kindly reply, {guestName}</h2>
      {state === 'done' ? (
        <p role="status">Thank you! Your reply has been sent. You can change it any time from this link.</p>
      ) : (
        <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
          <fieldset style={{ border: 0, padding: 0, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <legend>Will you attend?</legend>
            {(['YES', 'MAYBE', 'NO'] as const).map((value) => (
              <label key={value}>
                <input type="radio" name="response" checked={response === value} onChange={() => setResponse(value)} />{' '}
                {value === 'YES' ? 'Joyfully accept' : value === 'NO' ? 'Regretfully decline' : 'Not sure yet'}
              </label>
            ))}
          </fieldset>
          {response !== 'NO' ? (
            <label>
              Guests in your party
              <input type="number" min={1} max={20} value={partySize} onChange={(e) => setPartySize(Number(e.target.value) || 1)} />
            </label>
          ) : null}
          <label>
            Message (optional)
            <textarea maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <button type="submit" disabled={state === 'saving'}>
            {state === 'saving' ? 'Sending…' : 'Send reply'}
          </button>
          {state === 'error' ? <p role="alert">Something went wrong. Please try again.</p> : null}
        </form>
      )}
    </section>
  );
}
