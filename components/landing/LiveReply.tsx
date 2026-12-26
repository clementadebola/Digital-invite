'use client';

import { useState } from 'react';
import { inviteMessage } from '@/lib/share-client';
import styles from './LiveReply.module.css';

type Answer = 'YES' | 'MAYBE' | 'NO';
const answers: { value: Answer; label: string; host: string }[] = [
  { value: 'YES', label: 'Yes, I am coming', host: 'Coming' },
  { value: 'MAYBE', label: 'Not sure yet', host: 'Maybe' },
  { value: 'NO', label: 'I cannot make it', host: 'Can’t make it' },
];
const others: { name: string; answer: Answer; party: number }[] = [
  { name: 'Uncle Biodun', answer: 'YES', party: 4 },
  { name: 'Ngozi Eze', answer: 'YES', party: 2 },
  { name: 'Mr & Mrs Danjuma', answer: 'MAYBE', party: 2 },
  { name: 'Kwame Mensah', answer: 'NO', party: 0 },
];
const hostLabel = (value: Answer) => answers.find((answer) => answer.value === value)!.host;

/** The same reply, seen from both ends: tap in the guest's chat and the host's list changes. */
export default function LiveReply() {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [party, setParty] = useState(2);
  const coming = others.reduce((sum, guest) => sum + (guest.answer === 'YES' ? guest.party : 0), 0) + (answer === 'YES' ? party : 0);
  const waiting = answer ? 0 : 1;

  return <div className={styles.pair}>
    <div className={styles.phone} role="group" aria-label="What your guest sees">
      <div className={styles.chatHead}><span>T</span><div><b>Temitope</b><small>WhatsApp</small></div></div>
      <div className={styles.chat}>
        <p className={styles.bubble}>{inviteMessage('Temitope & Olaoluwa', 'Traditional engagement of', 'invitely/i/temitope-olaoluwa')}</p>
        <div className={styles.sheet}>
          <b>Will you be there, Aunty Folake?</b>
          {answers.map((item) => <button type="button" key={item.value} aria-pressed={answer === item.value} onClick={() => setAnswer(item.value)}>{item.label}</button>)}
          <div className={styles.party} data-on={answer === 'YES'}>
            <span>How many of you?</span>
            <div><button type="button" aria-label="One fewer" disabled={answer !== 'YES' || party <= 1} onClick={() => setParty(party - 1)}>−</button><output>{party}</output><button type="button" aria-label="One more" disabled={answer !== 'YES' || party >= 9} onClick={() => setParty(party + 1)}>+</button></div>
          </div>
        </div>
      </div>
    </div>
    <div className={styles.host} role="group" aria-label="What you see">
      <div className={styles.count}><b key={coming}>{coming}</b><span>people coming<br />{waiting ? 'waiting for 1 reply' : 'everyone has replied'}</span></div>
      <ul>
        <li data-new={answer ? 'true' : undefined} key={answer ?? 'none'}><span>Aunty Folake</span><span>{answer === 'YES' ? `${party} ${party === 1 ? 'person' : 'people'}` : ''}</span><i data-answer={answer ?? 'WAIT'}>{answer ? hostLabel(answer) : 'No reply yet'}</i></li>
        {others.map((guest) => <li key={guest.name}><span>{guest.name}</span><span>{guest.answer === 'YES' ? `${guest.party} people` : ''}</span><i data-answer={guest.answer}>{hostLabel(guest.answer)}</i></li>)}
      </ul>
    </div>
  </div>;
}
