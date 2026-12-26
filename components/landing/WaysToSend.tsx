'use client';

import { useRef, useState } from 'react';
import { Clapperboard, Image as Picture, Link2, Play, Printer } from 'lucide-react';
import styles from './WaysToSend.module.css';

const ways = [
  { icon: Link2, title: 'A link', text: 'The full invitation, with directions, aso ebi and the reply button. Each guest gets their own, by WhatsApp, email, text or Telegram.' },
  { icon: Clapperboard, title: 'A video', text: 'Shaped for WhatsApp status and Instagram. The cloth opens, your names come in, your photo closes it. Post it or drop it in any chat.' },
  { icon: Picture, title: 'A picture', text: 'Only the card, for the family group and for anybody saving data. It can ride along with your email too.' },
  { icon: Printer, title: 'A printed card', text: 'A 5 by 7 inch PDF for the printer, for the elders who want one in their hand.' },
];

export default function WaysToSend() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return <div className={styles.ways}>
    <div className={styles.phone}>
      <video ref={video} src="/samples/alaari.mp4" poster="/samples/alaari.jpg" width={540} height={960} preload="none" playsInline muted controls={playing} onPlay={() => setPlaying(true)} onEnded={() => setPlaying(false)} aria-label="Sample video invitation" />
      {playing ? null : <button type="button" onClick={() => video.current?.play()}><Play size={20} fill="currentColor" /> Play the sample</button>}
    </div>
    <ul>{ways.map((way) => <li key={way.title}><way.icon size={26} /><div><h3>{way.title}</h3><p>{way.text}</p></div></li>)}</ul>
  </div>;
}
