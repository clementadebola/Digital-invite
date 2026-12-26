'use client';

import { useRef } from 'react';
import { CalendarPlus, X } from 'lucide-react';
import { calendarLinks } from '@/lib/calendar';
import type { TemplateConfig } from '@/lib/types';
import styles from './AddToCalendar.module.css';

/** A button that asks which calendar the guest uses. */
export default function AddToCalendar({ content, className }: { content: TemplateConfig['content']; className?: string }) {
  const panel = useRef<HTMLDialogElement>(null);
  if (!content.eventDate) return null;
  const { google, outlook, file } = calendarLinks(content);
  const close = () => panel.current?.close();
  return <>
    <button type="button" className={className} onClick={() => panel.current?.showModal()}><CalendarPlus size={18} /> Add to calendar</button>
    <dialog ref={panel} className={styles.panel} aria-label="Choose your calendar" onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div>
        <header><b>Choose your calendar</b><button type="button" onClick={close} aria-label="Close"><X size={20} /></button></header>
        <a href={file} download="invitation.ics" onClick={close}>Apple Calendar</a>
        <a href={google} target="_blank" rel="noreferrer" onClick={close}>Google Calendar</a>
        <a href={outlook} target="_blank" rel="noreferrer" onClick={close}>Outlook</a>
        <a href={file} download="invitation.ics" onClick={close}>Another calendar</a>
      </div>
    </dialog>
  </>;
}
