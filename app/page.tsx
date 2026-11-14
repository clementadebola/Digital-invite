'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Heart, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { starterTemplates } from '@/lib/templates';
import styles from './page.module.css';

export default function LandingPage() {
  const reduceMotion = useReducedMotion();
  return <main className={styles.page}>
    <header className={styles.nav}><Link className={styles.brand} href="/"><span><Sparkles size={16} /></span>invitely<span className={styles.dot}>.</span></Link><nav><Link href="#templates">Explore designs</Link><Link href="#how">How it works</Link></nav><Link className={styles.navCta} href="/dashboard">Open your workspace <ArrowUpRight size={15} /></Link><Link className={styles.mobileCta} href="/dashboard" aria-label="Open your workspace">Create <ArrowUpRight size={15} /></Link></header>
    <section className={styles.hero}>
      <div className={styles.orbit} />
      <div className={styles.heroGrid}>
        <motion.div className={styles.copy} initial={reduceMotion ? false : 'hidden'} animate="visible" transition={{ staggerChildren: .12 }}>
          <motion.span className={styles.eyebrow} variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}><Sparkles size={13} /> For every reason to gather</motion.span>
          <motion.h1 variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>Make the moment <em>impossible</em> to miss.</motion.h1>
          <motion.p variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0 } }}>Beautiful invitations for all the big days and little get-togethers. Create a page, share it in a tap, and enjoy the yeses rolling in.</motion.p>
          <motion.div className={styles.heroActions} variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}><Link href="/dashboard" className={styles.primary}>Find your design <ArrowRight size={16} /></Link><Link href="#templates" className={styles.secondary}>See the collection <span></span></Link></motion.div>
          <motion.div className={styles.socialProof} variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}><span className={styles.avatars}><i>A</i><i>M</i><i>J</i><i>+</i></span><span>Made for moments worth sharing</span><Heart size={13} fill="currentColor" /></motion.div>
        </motion.div>
        <motion.div className={styles.stage} initial={reduceMotion ? false : { opacity: 0, scale: .94, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .8, delay: .18 }}>
          <motion.div className={styles.invite} animate={reduceMotion ? undefined : { y: [0, -8, 0], rotate: [-1, 0, -1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}><span className={styles.overline}>TOGETHER WITH THEIR FAMILIES</span><span className={styles.monogram}>A <i>&</i> J</span><strong>Amelia <em>&</em> James</strong><span className={styles.rule} /><p>invite you to celebrate<br />the beginning of forever</p><div className={styles.inviteInfo}><span>JUNE 14, 2026</span><i /><span>THE GLASSHOUSE</span></div><span className={styles.reply}>KINDLY REPLY BY MAY 20</span></motion.div>
          <motion.div className={styles.rsvp} initial={reduceMotion ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .65 }}><span><Check size={16} /></span><div><b>They said yes!</b><small>Your first RSVP just arrived</small></div><Sparkles size={15} /></motion.div>
          <div className={styles.floatingDate}><b>14</b><span>JUN<br />2026</span></div>
        </motion.div>
      </div>
      <div className={styles.heroFooter}><span>Thoughtful by design. Effortless to share.</span><a href="#templates">SCROLL TO EXPLORE </a></div>
    </section>
    <section className={styles.collection} id="templates"><div className={styles.sectionHead}><div><span className={styles.kicker}>A GOOD PLACE TO BEGIN</span><h2>Made for your kind<br />of moment.</h2></div><div><p>From once-in-a-lifetime days to just-because gatherings, find a design that feels like you.</p><Link href="/dashboard">Explore all designs <ArrowRight size={15} /></Link></div></div>
      <div className={styles.cards}>{starterTemplates.slice(0, 3).map((template, index) => <motion.div key={template.id} className={styles.card} initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .45, delay: index * .09 }} whileHover={reduceMotion ? undefined : { y: -5 }}><Link href={`/editor?template=${template.id}`}><div className={styles.cardArt} style={{ background: template.gradient }}><span>{template.eventType}</span><small>{template.preview.overline}</small><b>{template.preview.title}</b><i>{template.preview.detail}</i><ArrowUpRight size={17} /></div><div className={styles.cardTitle}><b>{template.title}</b><span>{template.description}</span></div></Link></motion.div>)}</div>
      <div className={styles.seeAll}><span>Thoughtful designs for every celebration</span><Link href="/dashboard">See all templates <ArrowRight size={15} /></Link></div>
    </section>
    <section className={styles.closing} id="how"><span className={styles.kicker}>FROM IDEA TO INVITE</span><h2>Your people are one lovely link away.</h2><p>Choose a design. Make it yours. Send it wherever your people are.</p><Link href="/dashboard">Start creating <ArrowUpRight size={15} /></Link></section>
    <footer className={styles.footer}><b>invitely<span>.</span></b><span>Make room for a little more together.</span><Link href="/dashboard">Your workspace</Link></footer>
  </main>;
}