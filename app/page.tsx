import Image from 'next/image';
import Link from 'next/link';
import Cloth from '@/components/patterns/Cloth';
import Brand from '@/components/landing/Brand';
import DesignStrips from '@/components/landing/DesignStrips';
import Hero from '@/components/landing/Hero';
import LiveReply from '@/components/landing/LiveReply';
import People from '@/components/landing/People';
import TryColours from '@/components/landing/TryColours';
import WaysToSend from '@/components/landing/WaysToSend';
import SmoothScroll from '@/components/ui/SmoothScroll/SmoothScroll';
import Reveal from '@/components/ui/Reveal/Reveal';
import { AsoEbiColours, GiftDetails, OrderOfDay } from '@/components/templates/sections';
import { clothColors, getTemplate, starterTemplates } from '@/lib/templates';
import styles from './page.module.css';

const alaari = getTemplate('alaari');

const steps = [
  { title: 'Pick a design', text: `${starterTemplates.length} designs, from plain sealed envelopes to aso-oke and beads. Change the colours to match your day.` },
  { title: 'Fill in your day', text: 'Names, date, venue, order of the day. The invitation changes in front of you as you type.' },
  { title: 'Send it', text: 'Add your guests and each one gets a personal link. Open their chat with the message already written, or send by email.' },
];

const questions = [
  { q: 'Do my guests need to install anything?', a: 'No. The invitation opens in the browser on any phone. There is no app and no account for guests.' },
  { q: 'Will it open on a slow connection?', a: 'Yes. The words and the envelope come first, and the artwork is kept small, a few hundred kilobytes at most. If you add a photo of your own, it loads after the invitation is already on screen.' },
  { q: 'How do guests reply?', a: 'Each guest on your list has a personal link. They tap yes, maybe or no, say how many people are coming, and can leave you a message. They can change their answer from the same link.' },
  { q: 'Can I put the ceremony and the reception on one invitation?', a: 'Yes. The order of the day holds up to eight entries, so the engagement, the church service and the reception can all sit together.' },
  { q: 'Can I write in Yoruba, Igbo, Hausa or Twi?', a: 'Yes. You write the words yourself, and the lettering carries tone marks and dotted letters such as ẹ, ọ, ṣ and ụ.' },
];

export default function LandingPage() {
  return (
    <main className={styles.page}>
      <SmoothScroll />
      <header className={styles.nav}>
        <Brand />
        <nav aria-label="Main"><a href="#designs">Designs</a><a href="#replies">Replies</a><a href="#how">How it works</a><a href="#questions">Questions</a></nav>
        <Link className={styles.navCta} href="/dashboard">My events</Link>
      </header>

      <Hero />

      <People />

      <section className={styles.designs} id="designs">
        <Reveal className={styles.wrap}>
          <h2>Dressed in cloth, or perfectly plain.</h2>
          <p className={styles.lede}>Some designs start from a fabric or craft you already know. Others are one clean colour and a wax seal, or open like a short film.</p>
        </Reveal>
        <DesignStrips />
        <p className={styles.all}><Link href="/dashboard#designs">See all {starterTemplates.length} designs</Link></p>
      </section>

      <TryColours />

      <section className={styles.section} id="replies">
        <div className={styles.wrap}>
          <Reveal className={styles.head}>
            <h2>They tap once. You know how much rice to cook.</h2>
            <p className={styles.lede}>Reply as Aunty Folake and watch the host’s list on the other side.</p>
          </Reveal>
          <LiveReply />
        </div>
      </section>

      <section className={styles.details}>
        <div className={styles.wrap}>
          <Reveal className={styles.head}>
            <h2>The things people always call to ask.</h2>
            <p className={styles.lede}>Put them on the invitation and rest your phone.</p>
          </Reveal>
          <div className={styles.trio}>
            <Reveal className={styles.order}><h3>“What time is it really starting?”</h3><OrderOfDay items={[{ time: '9:00 AM', label: 'Engagement ceremony' }, { time: '12:00 PM', label: 'Church service' }, { time: '3:00 PM', label: 'Reception' }, { time: '7:00 PM', label: 'After party' }]} /></Reveal>
            <Reveal className={styles.asoEbi} delay={90}><Image src="/people/couple-olive.jpg" alt="A bride and groom in matching olive green aso-oke" width={1200} height={1500} sizes="(max-width: 860px) 90vw, 260px" /><div><h3>“What are we wearing?”</h3><AsoEbiColours asoEbi={{ colors: ['#6f6d2c', '#3d3f1c', '#d8c79a'], note: 'Family in olive aso-oke. Friends, cream with an olive gele or fila.' }} /></div></Reveal>
            <Reveal className={styles.gift} delay={180}><h3>“Where do I send something?”</h3><GiftDetails gift={{ bank: 'Example Bank', accountNumber: '0000000000', accountName: 'Temitope & Olaoluwa' }} /></Reveal>
          </div>
        </div>
      </section>

      <section className={styles.section} id="send">
        <div className={styles.wrap}>
          <Reveal className={styles.head}>
            <h2>Send it the way your people like it.</h2>
            <p className={styles.lede}>Design it once. Take it out four ways.</p>
          </Reveal>
          <WaysToSend />
        </div>
      </section>

      <section className={styles.band}>
        <Image src="/people/lagos-brass-band.jpg" alt="A brass band in ankara and agbada playing on a Lagos stage" width={2000} height={1333} sizes="100vw" />
        <Reveal><h2>Weddings, birthdays, concerts, carnivals.</h2></Reveal>
      </section>

      <section className={styles.section} id="how">
        <div className={styles.wrap}>
          <Reveal><h2>Three steps to a full hall.</h2></Reveal>
          <ol className={styles.steps}>{steps.map((step, index) => <li key={step.title}><Reveal delay={index * 90}><b>{index + 1}</b><h3>{step.title}</h3><p>{step.text}</p></Reveal></li>)}</ol>
        </div>
      </section>

      <section className={styles.questions} id="questions">
        <div className={`${styles.wrap} ${styles.split}`}>
          <h2>Questions</h2>
          <div>{questions.map((item) => <details key={item.q} name="questions"><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
        </div>
      </section>

      <section className={styles.closing}>
        <Cloth kind="asooke" colors={clothColors('asooke', alaari.config.theme)} scale={1.1} />
        <div><h2>Somebody’s aunty is waiting for that link.</h2><Link href="/dashboard">Create your invitation</Link></div>
      </section>

      <footer className={styles.footer}>
        <Brand />
        <p>Digital invitations for Nigerian and African celebrations.</p>
        <nav aria-label="Footer"><a href="#designs">Designs</a><a href="#questions">Questions</a><Link href="/dashboard">My events</Link></nav>
      </footer>
    </main>
  );
}
