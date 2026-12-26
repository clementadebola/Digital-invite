'use client';

import { useEffect, useRef, useState } from 'react';
import { Clapperboard, Copy, Download, Image as Picture, Link2, Mail, MessageCircle, MessageSquareText, Printer, Send, Share2 } from 'lucide-react';
import { shortDate } from '@/lib/format';
import { inviteMessage, occasion, whatsappLink } from '@/lib/share-client';
import type { TemplateConfig } from '@/lib/types';
import styles from './SendPanel.module.css';

const files = [
  { id: 'mp4', icon: Clapperboard, title: 'Video', use: 'For WhatsApp status, Instagram and chats', wait: 'Making your video. This takes a minute or two.' },
  { id: 'png', icon: Picture, title: 'Picture', use: 'The card on its own, light to send', wait: 'Making your picture.' },
  { id: 'pdf', icon: Printer, title: 'Print card', use: '5 by 7 inch PDF for the printer', wait: 'Making your print card.' },
] as const;
type FileKind = (typeof files)[number]['id'];
type Ready = { kind: FileKind; file: File; url: string; made: string; sheet: boolean };

type Props = {
  templateId: string;
  config: TemplateConfig;
  /** The live web address, once the invitation is published. */
  link?: string | null;
  /** Takes the host to the place where they can publish, when there is no link yet. */
  onGetLink?: () => void;
};

/** Pick what to send (link, video, picture, print card), then where it goes. */
export default function SendPanel({ templateId, config, link, onGetLink }: Props) {
  const [chosen, setChosen] = useState<'link' | FileKind>('link');
  const [working, setWorking] = useState<FileKind | null>(null);
  const [ready, setReady] = useState<Ready | null>(null);
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const objectUrl = useRef<string | null>(null);
  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);

  const { hosts, title, eventDate, venue } = config.content;
  const version = JSON.stringify([templateId, config]);
  const message = link
    ? inviteMessage(hosts, title, link)
    : [`You're invited: ${occasion(hosts, title)}`, eventDate ? shortDate(eventDate) : '', venue].filter(Boolean).join(', ');
  const subject = `You're invited: ${occasion(hosts, title)}`;
  const mail = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  // A file made before the last edit would show old details, so it stops counting as ready.
  const current = ready && ready.kind === chosen && ready.made === version ? ready : null;

  async function make(kind: FileKind) {
    setChosen(kind); setNote(null);
    if (ready?.kind === kind && ready.made === version) return;
    setWorking(kind);
    try {
      const res = await fetch('/api/export', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ templateId, config, format: kind }) });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? 'The file could not be made. Try again');
      const blob = await res.blob();
      const name = `${hosts.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'invitation'}.${kind}`;
      const file = new File([blob], name, { type: blob.type });
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = URL.createObjectURL(file);
      const sheet = window.matchMedia('(pointer: coarse)').matches && Boolean(navigator.canShare?.({ files: [file] }));
      setReady({ kind, file, url: objectUrl.current, made: version, sheet });
    } catch (cause) {
      setNote({ text: `${cause instanceof TypeError ? 'The connection dropped. Try again' : (cause as Error).message}.`, bad: true });
    }
    setWorking(null);
  }

  /** The phone's own share sheet. Closing it without choosing an app is not an error. */
  async function share(data: ShareData) {
    try { await navigator.share(data); } catch (cause) {
      if ((cause as Error).name !== 'AbortError') setNote({ text: 'Sharing did not open. Save it and send it from your gallery.', bad: true });
    }
  }
  function save(item: Ready, then?: string) {
    const anchor = document.createElement('a');
    anchor.href = item.url; anchor.download = item.file.name; anchor.click();
    setNote({ text: then ?? 'Saved to your downloads.' });
  }
  async function copy() {
    try { await navigator.clipboard.writeText(link!); setNote({ text: 'Link copied.' }); } catch { setNote({ text: 'Copying is blocked here. Select the link and copy it.', bad: true }); }
  }

  const making = files.find((item) => item.id === working);
  return <div className={styles.panel}>
    <div className={styles.kinds} role="group" aria-label="What to send">
      <button type="button" aria-pressed={chosen === 'link'} disabled={working !== null} onClick={() => { setChosen('link'); setNote(null); }}><Link2 size={22} /><span><b>Web link</b><small>Opens the envelope and takes replies</small></span></button>
      {files.map((item) => <button type="button" key={item.id} aria-pressed={chosen === item.id} disabled={working !== null} data-working={working === item.id} onClick={() => make(item.id)}><item.icon size={22} /><span><b>{item.title}</b><small>{item.use}</small></span></button>)}
    </div>

    {making ? <p className={styles.making} role="status">{making.wait}</p> : null}

    {chosen === 'link' && !working ? link ? <div className={styles.where}>
      <a className={styles.main} href={whatsappLink(null, message)} target="_blank" rel="noreferrer"><MessageCircle size={18} /> WhatsApp</a>
      <a href={mail}><Mail size={18} /> Email</a>
      <a href={`sms:?&body=${encodeURIComponent(message)}`}><MessageSquareText size={18} /> Text message</a>
      <a href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(subject)}`} target="_blank" rel="noreferrer"><Send size={18} /> Telegram</a>
      <button type="button" onClick={copy}><Copy size={18} /> Copy link</button>
      <button type="button" onClick={() => ('share' in navigator ? share({ title: subject, text: message }) : copy())}><Share2 size={18} /> Other apps</button>
    </div> : <div className={styles.where}><p>Your link is ready once you publish.</p>{onGetLink ? <button type="button" className={styles.main} onClick={onGetLink}>Save and get my link</button> : null}</div> : null}

    {current ? <div className={styles.ready}>
      {current.kind === 'mp4' ? <video src={current.url} controls muted playsInline aria-label="Your video invitation" /> : null}
      {/* A local preview of the file just made; there is nothing for next/image to optimise. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {current.kind === 'png' ? <img src={current.url} alt="Your invitation card" /> : null}
      <div>
        <p><b>Ready to send.</b> {current.file.name}, {(current.file.size / 1e6).toFixed(1)} MB</p>
        <div className={styles.where}>
          {current.sheet ? <button type="button" className={styles.main} onClick={() => share({ files: [current.file], text: message })}><Share2 size={18} /> WhatsApp, email, status</button> : <>
            <a className={styles.main} href={whatsappLink(null, message)} target="_blank" rel="noreferrer" onClick={() => save(current, 'Saved to your downloads. In the WhatsApp chat, press the plus sign and attach it.')}><MessageCircle size={18} /> WhatsApp</a>
            <a href={mail} onClick={() => save(current, 'Saved to your downloads. Attach it to the email before you send.')}><Mail size={18} /> Email</a>
          </>}
          <button type="button" onClick={() => save(current)}><Download size={18} /> Save</button>
        </div>
      </div>
    </div> : null}
    {chosen !== 'link' && !working && !current ? <div className={styles.where}>{ready?.kind === chosen ? <p>You changed the invitation since this was made.</p> : null}<button type="button" className={styles.main} onClick={() => make(chosen)}>{ready?.kind === chosen ? 'Make it again' : 'Try again'}</button></div> : null}
    <p role="status" className={styles.note} data-bad={note?.bad}>{note?.text ?? ''}</p>
  </div>;
}
