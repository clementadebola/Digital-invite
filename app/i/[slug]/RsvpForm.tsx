'use client';

import { useState } from 'react';
import styles from './RsvpForm.module.css';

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
    }).catch(() => null);
    setState(res?.ok ? 'done' : 'error');
  }

  if (state === 'done') {
    return (
      <div className={styles.done} role="status">
        <h2>{response === 'YES' ? `See you there, ${guestName}` : response === 'NO' ? 'We will miss you' : 'We will keep a seat in mind'}</h2>
        <p>Your reply has reached the hosts. You can change it any time from this same link.</p>
        <button type="button" className={styles.change} onClick={() => setState('idle')}>Change my reply</button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <h2>Will you be there, {guestName}?</h2>
      <fieldset className={styles.choices}>
        <legend>Pick one</legend>
        {(['YES', 'MAYBE', 'NO'] as const).map((value) => (
          <label key={value}>
            <input type="radio" name="response" checked={response === value} onChange={() => setResponse(value)} />
            {value === 'YES' ? 'Yes, I am coming' : value === 'NO' ? 'I cannot make it' : 'Not sure yet'}
          </label>
        ))}
      </fieldset>
      {response !== 'NO' ? (
        <div className={styles.party}>
          <span id="party-label">How many of you?</span>
          <div role="group" aria-labelledby="party-label">
            <button type="button" aria-label="One fewer" disabled={partySize <= 1} onClick={() => setPartySize(partySize - 1)}>−</button>
            <output aria-live="polite">{partySize}</output>
            <button type="button" aria-label="One more" disabled={partySize >= 20} onClick={() => setPartySize(partySize + 1)}>+</button>
          </div>
        </div>
      ) : null}
      <label className={styles.message}>
        A word for the hosts (optional)
        <textarea maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      {state === 'error' ? <p role="alert" className={styles.error}>Your reply did not go through. Check your connection and send it again.</p> : null}
      <button type="submit" className={styles.send} disabled={state === 'saving'}>{state === 'saving' ? 'Sending…' : 'Send my reply'}</button>
    </form>
  );
}
