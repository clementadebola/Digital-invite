'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, ChevronDown, Eye, LayoutTemplate, Monitor, Plus, Save, Smartphone, X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import InvitationExperience from '@/components/templates/InvitationExperience';
import { getTemplate } from '@/lib/templates';
import { useEditorStore } from '@/store/useEditorStore';
import EnvelopeStudio from '@/components/editor/EnvelopeStudio';
import Flood, { type Spot } from '@/components/editor/Flood';
import { dropTarget } from '@/components/editor/Ball';
import { isRelief } from '@/lib/relief';
import SendPanel from '@/components/export/SendPanel';
import Brand from '@/components/landing/Brand';
import type { TemplateConfig } from '@/lib/types';
import styles from './editor.module.css';

export default function EditorPage() {
  // useSearchParams needs a Suspense boundary for static rendering.
  return <Suspense><EditorScreen /></Suspense>;
}

function EditorScreen() {
  const { config, templateId, setTemplate, loadInvite, updateContent, updateTheme, setAnimationPreset, swapDesign, patchTheme } = useEditorStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const existingInvite = searchParams.get('invite');
  const templateParam = searchParams.get('template');
  const [mode, setMode] = useState<'mobile' | 'desktop'>('mobile');
  const [saved, setSaved] = useState(false);
  const [inviteId, setInviteId] = useState<string | null>(existingInvite);
  const [error, setError] = useState<string | null>(null);
  const [face, setFace] = useState<'envelope' | 'invitation'>('envelope');
  const [spot, setSpot] = useState<Spot>();
  const reduceMotion = useReducedMotion();
  const template = getTemplate(templateId);
  const sealed = isRelief(template.layout) && config.animation.preset === 'envelope' ? template.layout : null;
  const showEnvelope = sealed !== null && face === 'envelope';
  /** A change to the outside of the invitation, so turn the preview to it. */
  const editOutside = (change: () => void, landed?: Spot) => { setSpot(landed); setFace('envelope'); change(); setSaved(false); };

  useEffect(() => {
    if (existingInvite) {
      fetch(`/api/invites/${existingInvite}`)
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Could not load this invitation'))))
        .then((data) => { if (data.config) { loadInvite(data.templateId, data.config); setSaved(true); } })
        .catch((cause: Error) => setError(cause.message));
    } else if (templateParam) setTemplate(templateParam);
  }, [existingInvite, templateParam, setTemplate, loadInvite]);

  const editContent = <K extends keyof TemplateConfig['content']>(key: K, value: TemplateConfig['content'][K]) => { updateContent(key, value); setFace('invitation'); setSaved(false); };
  const timeline = config.content.timeline ?? [];
  const asoEbi = config.content.asoEbi ?? { colors: [], note: '' };
  const gift = config.content.gift ?? { bank: '', accountName: '', accountNumber: '' };
  const editGift = (key: keyof typeof gift, value: string) => editContent('gift', { ...gift, [key]: value });
  const editMoment = (index: number, change: Partial<(typeof timeline)[number]>) => editContent('timeline', timeline.map((item, i) => (i === index ? { ...item, ...change } : item)));

  /** Saves to the server (creating the invite on first save). Returns the invite id, or null on failure. */
  const saveDraft = async (): Promise<string | null> => {
    setError(null);
    const res = await fetch(inviteId ? `/api/invites/${inviteId}` : '/api/invites', {
      method: inviteId ? 'PATCH' : 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ templateId, config }),
    });
    if (!res.ok) { setError(res.status === 401 ? 'Please sign in again to save.' : 'Could not save. Check your details and try again.'); return null; }
    const id = inviteId ?? (await res.json()).id;
    if (!inviteId) { setInviteId(id); window.history.replaceState(null, '', `/editor?invite=${id}`); }
    setSaved(true);
    return id;
  };
  const continueToShare = async () => { const id = await saveDraft(); if (id) router.push(`/dashboard/invites/${id}/share`); };

  return <main className={styles.editor}>
    <header className={styles.topbar}><div className={styles.topLeft}><Link href="/dashboard" className={styles.back}><ArrowLeft size={16} /><span>My events</span></Link><i /><Brand /></div><div className={styles.topRight}><span className={styles.saveState}><i className={saved ? styles.isSaved : ''} />{saved ? 'Saved' : 'Not saved yet'}</span><button className={styles.saveButton} onClick={saveDraft}><Save size={14} /><span>Save draft</span></button><button className={styles.continue} onClick={continueToShare}>Save and share</button>{error && <span role="alert" className={styles.saveState}>{error}</span>}</div></header>
    <div className={styles.body}><motion.aside className={styles.panel} initial={reduceMotion ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .35 }}>
      <h1 className={styles.panelTitle}>Your invitation</h1>
      <div className={styles.templatePicker}><span><LayoutTemplate size={16} /></span><div><small>Design</small><b>{template.title}</b></div><Link href="/dashboard#designs" aria-label="Choose another design"><ChevronDown size={14} /></Link></div>
      <EnvelopeStudio templateId={templateId} config={config} onDesign={(id) => editOutside(() => { swapDesign(id); setAnimationPreset('envelope'); })} onTheme={(change, landed) => editOutside(() => patchTheme(change), landed)} />
      <section className={styles.formSection}><div className={styles.sectionTitle}><h2>Event details</h2><span>On the card</span></div>
        <label className={styles.field}><span>Greeting</span><input list="greetings" maxLength={60} value={config.content.greeting ?? ''} onChange={(event) => editContent('greeting', event.target.value)} placeholder="Ẹ káàbọ̀" /></label>
        <datalist id="greetings"><option value="Ẹ káàbọ̀">Yoruba</option><option value="Nnọọ">Igbo</option><option value="Barka da zuwa">Hausa</option><option value="Akwaaba">Twi</option><option value="Karibu">Swahili</option><option value="Together with their families" /></datalist>
        <label className={styles.field}><span>Invitation heading</span><input value={config.content.title} onChange={(event) => editContent('title', event.target.value)} placeholder="Traditional engagement of" /></label>
        <label className={styles.field}><span>Names</span><input value={config.content.hosts} onChange={(event) => editContent('hosts', event.target.value)} placeholder="Temitope & Olaoluwa" /></label>
        <div className={styles.fieldRow}><label className={styles.field}><span>Date</span><input type="date" value={config.content.eventDate} onChange={(event) => editContent('eventDate', event.target.value)} /></label><label className={styles.field}><span>Time</span><input type="time" value={config.content.eventTime} onChange={(event) => editContent('eventTime', event.target.value)} /></label></div>
        <label className={styles.field}><span>Venue</span><input value={config.content.venue} onChange={(event) => editContent('venue', event.target.value)} placeholder="Venue name" /></label>
        <label className={styles.field}><span>Address</span><input value={config.content.address} onChange={(event) => editContent('address', event.target.value)} placeholder="Ikeja, Lagos" /></label>
      </section>
      <section className={styles.formSection}><div className={styles.sectionTitle}><h2>Details below the card</h2><span>Leave any of these empty to hide it</span></div>
        <label className={styles.field}><span>Message to guests</span><textarea rows={3} maxLength={200} value={config.content.message ?? ''} onChange={(event) => editContent('message', event.target.value)} /></label>
        <fieldset className={styles.group}><legend>Order of the day</legend>
          {timeline.map((item, index) => <div className={styles.moment} key={index}><input aria-label={`Time ${index + 1}`} maxLength={20} value={item.time} onChange={(event) => editMoment(index, { time: event.target.value })} placeholder="2:00 PM" /><input aria-label={`What happens ${index + 1}`} maxLength={60} value={item.label} onChange={(event) => editMoment(index, { label: event.target.value })} placeholder="Reception" /><button type="button" aria-label={`Remove ${item.label || 'entry'}`} onClick={() => editContent('timeline', timeline.filter((_, i) => i !== index))}><X size={16} /></button></div>)}
          {timeline.length < 8 ? <button type="button" className={styles.add} onClick={() => editContent('timeline', [...timeline, { time: '', label: '' }])}><Plus size={16} /> Add a time</button> : null}
        </fieldset>
        <fieldset className={styles.group}><legend>Aso ebi colours</legend>
          <div className={styles.swatchRow}>{asoEbi.colors.map((color, index) => <span key={index}><input type="color" aria-label={`Aso ebi colour ${index + 1}`} value={color} onChange={(event) => editContent('asoEbi', { ...asoEbi, colors: asoEbi.colors.map((c, i) => (i === index ? event.target.value : c)) })} /><button type="button" aria-label={`Remove colour ${index + 1}`} onClick={() => editContent('asoEbi', { ...asoEbi, colors: asoEbi.colors.filter((_, i) => i !== index) })}><X size={14} /></button></span>)}
            {asoEbi.colors.length < 4 ? <button type="button" className={styles.add} onClick={() => editContent('asoEbi', { ...asoEbi, colors: [...asoEbi.colors, config.theme.backgroundColor] })}><Plus size={16} /> Add a colour</button> : null}</div>
          <input aria-label="Aso ebi note" maxLength={240} value={asoEbi.note} onChange={(event) => editContent('asoEbi', { ...asoEbi, note: event.target.value })} placeholder="Price, who to pay, how to sew it" />
        </fieldset>
        <fieldset className={styles.group}><legend>Gift account</legend>
          <input aria-label="Bank" maxLength={60} value={gift.bank} onChange={(event) => editGift('bank', event.target.value)} placeholder="Bank" /><input aria-label="Account number" maxLength={34} inputMode="numeric" value={gift.accountNumber} onChange={(event) => editGift('accountNumber', event.target.value)} placeholder="Account number" /><input aria-label="Account name" maxLength={100} value={gift.accountName} onChange={(event) => editGift('accountName', event.target.value)} placeholder="Account name" />
          <p>Anyone who has the invitation link can see this account.</p>
        </fieldset>
        <label className={styles.field}><span>RSVP phone contacts</span><input maxLength={160} value={config.content.rsvpContacts ?? ''} onChange={(event) => editContent('rsvpContacts', event.target.value)} placeholder="Bola 0800 000 0000, Tunde 0800 000 0000" /></label>
        <label className={styles.field}><span>Photo web address</span><input type="url" value={config.content.photoUrl ?? ''} onChange={(event) => editContent('photoUrl', event.target.value)} placeholder="https://" /></label>
      </section>
      <section className={styles.formSection}><div className={styles.sectionTitle}><h2>{template.layout === 'paper' ? 'Exact colours' : 'Cloth colours'}</h2></div><div className={styles.colorRow}><label className={styles.colorField}><input aria-label="Thread colour" type="color" value={config.theme.primaryColor} onChange={(event) => { updateTheme('primaryColor', event.target.value); setSaved(false); }} /><span><b>{template.layout === 'paper' ? 'Wax' : 'Thread'}</b><small>{config.theme.primaryColor}</small></span></label><label className={styles.colorField}><input aria-label="Cloth colour" type="color" value={config.theme.backgroundColor} onChange={(event) => { updateTheme('backgroundColor', event.target.value); setSaved(false); }} /><span><b>{template.layout === 'paper' ? 'Paper' : 'Cloth'}</b><small>{config.theme.backgroundColor}</small></span></label></div></section>
      <section className={styles.formSection}><div className={styles.sectionTitle}><h2>Lettering and opening</h2></div>
        <label className={styles.field}><span>Lettering</span><select value={config.theme.fontFamily} onChange={(event) => { updateTheme('fontFamily', event.target.value); setSaved(false); }}><option value="var(--font-ojuju), system-ui, sans-serif">Ojuju, bold and Nigerian</option><option value="var(--font-fraunces), Georgia, serif">Fraunces, soft and modern</option><option value="var(--font-danfo), Impact, sans-serif">Danfo, painted bus lettering</option><option value="var(--font-imperial), cursive">Imperial, handwritten</option><option value="var(--font-marcellus), Georgia, serif">Marcellus, carved</option><option value="var(--font-lora), Georgia, serif">Lora, bookish</option><option value="var(--font-ruqaa), Georgia, serif">Ruqaa, reed pen</option><option value="Georgia, serif">Georgia</option><option value="'Palatino Linotype', 'Book Antiqua', serif">Palatino</option><option value="ui-sans-serif, system-ui, sans-serif">Plain sans</option></select></label>
        <label className={styles.field}><span>Opening animation</span><select value={config.animation.preset} onChange={(event) => { setAnimationPreset(event.target.value as 'envelope' | 'fade' | 'float'); setSaved(false); }}><option value="envelope">Envelope</option><option value="fade">Card fades in</option><option value="float">Card rises in</option></select></label>
      </section>
      <section className={styles.formSection}><div className={styles.sectionTitle}><h2>Send or save</h2></div><SendPanel templateId={templateId} config={config} onGetLink={continueToShare} /></section>
    </motion.aside><section className={styles.previewArea} aria-label="Live invitation preview"><div className={styles.previewBar}>{sealed ? <div className={styles.deviceSwitch}>{(['envelope', 'invitation'] as const).map((side) => <button key={side} type="button" className={face === side ? styles.activeDevice : ''} aria-pressed={face === side} onClick={() => setFace(side)}>{side === 'envelope' ? 'Envelope' : 'Invitation'}</button>)}</div> : <div><Eye size={15} /><span>Preview</span></div>}<div className={styles.deviceSwitch}><button type="button" className={mode === 'mobile' ? styles.activeDevice : ''} aria-pressed={mode === 'mobile'} onClick={() => setMode('mobile')}><Smartphone size={14} /><span>Mobile</span></button><button type="button" className={mode === 'desktop' ? styles.activeDevice : ''} aria-pressed={mode === 'desktop'} onClick={() => setMode('desktop')}><Monitor size={14} /><span>Desktop</span></button></div></div><div className={styles.canvas}><motion.div layout className={`${styles.device} ${mode === 'desktop' ? styles.desktop : ''}`} {...dropTarget}>{showEnvelope ? <Flood layout={sealed} config={config} spot={spot} /> : <InvitationExperience templateId={templateId} config={config} startOpen />}</motion.div></div><div className={styles.mobileSave}><button type="button" onClick={saveDraft}><Save size={14} />{saved ? 'Saved' : 'Save draft'}{saved && <Check size={13} />}</button></div></section></div>
  </main>;
}