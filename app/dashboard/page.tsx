'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, LayoutGrid, Search, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { starterTemplates } from '@/lib/templates';
import styles from './dashboard.module.css';

const categories = ['All designs', 'Wedding', 'Birthday', 'Baby shower', 'Graduation', 'Corporate', 'Anniversary'];

export default function DashboardPage() {
  const [category, setCategory] = useState('All designs');
  const [query, setQuery] = useState('');
  const reduceMotion = useReducedMotion();
  const templates = useMemo(() => starterTemplates.filter((item) => {
    const categoryMatch = category === 'All designs' || item.eventType.toLowerCase() === category.toLowerCase();
    const queryMatch = `${item.title} ${item.eventType} ${item.description}`.toLowerCase().includes(query.toLowerCase());
    return categoryMatch && queryMatch;
  }), [category, query]);

  return <main className={styles.shell}>
    <aside className={styles.sidebar}><Link href="/" className={styles.brand}><span><Sparkles size={16} /></span>invitely<span className={styles.dot}>.</span></Link><div className={styles.workspace}><span className={styles.workspaceIcon}>i</span><span><b>Your workspace</b><small>Personal account</small></span><ChevronDown size={15} /></div><span className={styles.sideLabel}>CREATE</span><Link href="#library" className={styles.sideLink}><LayoutGrid size={17} /> Template library</Link><div className={styles.sideNote}><span><Check size={14} /></span><p>Your next celebration deserves a page of its own.</p><Link href="#library">Browse designs <ArrowRight size={14} /></Link></div><Link className={styles.backHome} href="/"><ArrowLeft size={15} /> Back to home</Link></aside>
    <section className={styles.content} id="library"><header className={styles.topbar}><span>Workspace <i>/</i> Template library</span><Link href="/">Visit Invitely <ArrowUpRight size={15} /></Link></header>
      <div className={styles.pageContent}><motion.div className={styles.welcome} initial={reduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}><div><span className={styles.kicker}>YOUR CREATIVE SPACE</span><h1>Start with a feeling.</h1><p>Pick a design that fits the day. You can make every detail your own.</p></div><div className={styles.welcomeMark}><span>i</span><Sparkles size={22} /></div></motion.div>
        <div className={styles.libraryBar}><div><h2>Choose a template</h2><p>{templates.length} designs to get you started</p></div><label className={styles.search}><Search size={16} /><input aria-label="Search templates" placeholder="Search designs" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>/</kbd></label></div>
        <div className={styles.filters} aria-label="Filter designs by event type">{categories.map((item) => <button type="button" key={item} aria-pressed={category === item} className={category === item ? styles.filterActive : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
        {templates.length ? <motion.div className={styles.grid} layout>{templates.map((template, index) => <motion.article key={template.id} className={styles.card} layout initial={reduceMotion ? false : { opacity: 0, y: 13 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .32, delay: index * .04 }}><Link className={styles.cardLink} href={`/editor?template=${template.id}`}><div className={styles.preview} style={{ background: template.gradient }}><span className={styles.previewType}>{template.eventType}</span><small>{template.preview.overline}</small><strong>{template.preview.title}</strong><i>{template.preview.detail}</i><span className={styles.cardArrow}><ArrowUpRight size={17} /></span><span className={styles.shine} /></div><div className={styles.cardInfo}><div><b>{template.title}</b><span>{template.description}</span></div><span className={styles.useDesign}>Use design <ArrowRight size={13} /></span></div></Link></motion.article>)}</motion.div> : <div className={styles.empty}><Search size={21} /><b>No designs found</b><span>Try another search or event type.</span><button type="button" onClick={() => { setQuery(''); setCategory('All designs'); }}>Clear filters</button></div>}
        <div className={styles.bottomHint}><span><Sparkles size={14} /> More designs are on the way</span><Link href="/">Explore the homepage <ArrowRight size={14} /></Link></div>
      </div>
    </section>
  </main>;
}