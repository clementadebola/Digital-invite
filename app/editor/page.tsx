'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, ChevronDown, Eye, LayoutTemplate, Monitor, Save, Smartphone, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import InvitationExperience from '@/components/templates/InvitationExperience';
import { getTemplate } from '@/lib/templates';
import { useEditorStore } from '@/store/useEditorStore';
import styles from './editor.module.css';

export default function EditorPage() {
  // useSearchParams needs a Suspense boundary for static rendering.
  return <Suspense><EditorScreen /></Suspense>;
}

function EditorScreen() {
  const { config, templateId, setTemplate, loadInvite, updateContent, updateTheme, setAnimationPreset } = useEditorStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const existingInvite = searchParams.get('invite');
  const templateParam = searchParams.get('template');
  const [mode, setMode] = useState<'mobile' | 'desktop'>('mobile');
  const [saved, setSaved] = useState(false);
  const [inviteId, setInviteId] = useState<string | null>(existingInvite);
  const [error, setError] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const template = getTemplate(templateId);

  useEffect(() => {
    if (existingInvite) {
      fetch(`/api/invites/${existingInvite}`)
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Could not load this invitation'))))
        .then((data) => { if (data.config) { loadInvite(data.templateId, data.config); setSaved(true); } })
        .catch((cause: Error) => setError(cause.message));
    } else if (templateParam) setTemplate(templateParam);
  }, [existingInvite, templateParam, setTemplate, loadInvite]);

  const editContent = (key: keyof typeof config.content, value: string) => { updateContent(key, value); setSaved(false); };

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
    <header className={styles.topbar}><div className={styles.topLeft}><Link href="/dashboard" className={styles.back}><ArrowLeft size={16} /><span>Templates</span></Link><i /><Link href="/" className={styles.brand}>invitely<span>.</span></Link><small>/ New invitation</small></div><div className={styles.topRight}><span className={styles.saveState}><i className={saved ? styles.isSaved : ''} />{saved ? 'Changes saved' : 'Draft'}</span><button className={styles.saveButton} onClick={saveDraft}><Save size={14} /><span>Save draft</span></button><button className={styles.continue} onClick={continueToShare}>Share <ChevronDown size={13} /></button>{error && <span role="alert" className={styles.saveState}>{error}</span>}</div></header>
    <div className={styles.body}><motion.aside className={styles.panel} initial={reduceMotion ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .35 }}>
      <div className={styles.panelTitle}><span>01</span><div><small>MAKE IT YOURS</small><h1>Edit your invitation</h1></div></div>
      <div className={styles.templatePicker}><span><LayoutTemplate size={16} /></span><div><small>STARTING DESIGN</small><b>{template.title}</b></div><Link href="/dashboard" aria-label="Choose another template"><ChevronDown size={14} /></Link></div>
      <section className={styles.formSection}><div className={styles.sectionTitle}><h2>Event details</h2><span>Visible to guests</span></div>
        <label className={styles.field}><span>Invitation heading</span><input value={config.content.title} onChange={(event) => editContent('title', event.target.value)} placeholder="You are invited" /></label>
        <label className={styles.field}><span>Hosts or guest of honor</span><input value={config.content.hosts} onChange={(event) => editContent('hosts', event.target.value)} placeholder="Names" /></label>
        <div className={styles.fieldRow}><label className={styles.field}><span>Date</span><input type="date" value={config.content.eventDate} onChange={(event) => editContent('eventDate', event.target.value)} /></label><label className={styles.field}><span>Time</span><input type="time" value={config.content.eventTime} onChange={(event) => editContent('eventTime', event.target.value)} /></label></div>
        <label className={styles.field}><span>Venue</span><input value={config.content.venue} onChange={(event) => editContent('venue', event.target.value)} placeholder="Venue name" /></label>
        <label className={styles.field}><span>Address</span><input value={config.content.address} onChange={(event) => editContent('address', event.target.value)} placeholder="Street, city" /></label>
      </section>
      <section className={styles.formSection}><div className={styles.sectionTitle}><h2>Color palette</h2><span>Make it yours</span></div><div className={styles.colorRow}><label className={styles.colorField}><input aria-label="Accent color" type="color" value={config.theme.primaryColor} onChange={(event) => { updateTheme('primaryColor', event.target.value); setSaved(false); }} /><span><b>Accent</b><small>{config.theme.primaryColor}</small></span></label><label className={styles.colorField}><input aria-label="Background color" type="color" value={config.theme.backgroundColor} onChange={(event) => { updateTheme('backgroundColor', event.target.value); setSaved(false); }} /><span><b>Background</b><small>{config.theme.backgroundColor}</small></span></label></div></section>
      <section className={styles.formSection}><div className={styles.sectionTitle}><h2>Style and motion</h2><span>Preview options</span></div>
        <label className={styles.field}><span>Typography</span><select value={config.theme.fontFamily} onChange={(event) => { updateTheme('fontFamily', event.target.value); setSaved(false); }}><option value="Georgia, serif">Classic editorial</option><option value="'Palatino Linotype', 'Book Antiqua', serif">Soft and romantic</option><option value="ui-sans-serif, system-ui, sans-serif">Modern sans serif</option></select></label>
        <label className={styles.field}><span>Opening animation</span><select value={config.animation.preset} onChange={(event) => { setAnimationPreset(event.target.value as 'envelope' | 'fade' | 'float'); setSaved(false); }}><option value="envelope">Envelope reveal</option><option value="fade">Soft fade</option><option value="float">Gentle float</option></select></label>
      </section>      <div className={styles.tip}><Sparkles size={14} /> Changes appear in your preview as you type.</div>
    </motion.aside><section className={styles.previewArea} aria-label="Live invitation preview"><div className={styles.previewBar}><div><Eye size={15} /><span>Live preview</span><small><i /> LIVE</small></div><div className={styles.deviceSwitch}><button type="button" className={mode === 'mobile' ? styles.activeDevice : ''} aria-pressed={mode === 'mobile'} onClick={() => setMode('mobile')}><Smartphone size={14} /><span>Mobile</span></button><button type="button" className={mode === 'desktop' ? styles.activeDevice : ''} aria-pressed={mode === 'desktop'} onClick={() => setMode('desktop')}><Monitor size={14} /><span>Desktop</span></button></div></div><div className={styles.canvas}><motion.div layout className={`${styles.device} ${mode === 'desktop' ? styles.desktop : ''}`}><InvitationExperience templateId={templateId} config={config} /></motion.div><div className={styles.caption}><span>Previewing <b>{template.title}</b></span><span>Changes update instantly</span></div></div><div className={styles.mobileSave}><button type="button" onClick={saveDraft}><Save size={14} />{saved ? 'Saved' : 'Save draft'}{saved && <Check size={13} />}</button></div></section></div>
  </main>;
}