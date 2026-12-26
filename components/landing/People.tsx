import Image from 'next/image';
import { fringe } from '@/components/templates/fringe';
import Reveal from '@/components/ui/Reveal/Reveal';
import styles from './People.module.css';

const people = [
  { src: '/people/couple-magenta.jpg', alt: 'A smiling couple in matching magenta aso-oke at an outdoor party', width: 1200, height: 1807 },
  { src: '/people/bride-coral-gele.jpg', alt: 'A woman laughing in a tall coral gele and coral beads', width: 1200, height: 1600 },
  { src: '/people/couple-green.jpg', alt: 'A man in a red cap holding his bride, both in green and gold', width: 2000, height: 1386 },
];

/** Three photographs hung like lengths of cloth, fringe down. */
export default function People() {
  return <section className={styles.people}>
    <Reveal className={styles.words}><h2>Everybody dressed up. Let the invitation dress up too.</h2></Reveal>
    <div className={styles.line}>
      {people.map((photo, index) => <Reveal key={photo.src} delay={index * 110} className={styles.photo}>
        <Image {...photo} alt={photo.alt} sizes="(max-width: 860px) 74vw, 31vw" style={{ clipPath: fringe }} />
      </Reveal>)}
    </div>
  </section>;
}
