'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/** Eased wheel scrolling. Touch keeps the phone's own scrolling, and reduced motion switches it off. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.11, stopInertiaOnNavigate: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
