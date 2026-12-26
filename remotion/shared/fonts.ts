import { useEffect, useState } from 'react';
import { cancelRender, continueRender, delayRender } from 'remotion';

/** Injects a Google Fonts stylesheet and holds the render until the fonts are usable. */
export function useGoogleFonts(families: string[]) {
  const key = families.join('|');
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    const href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f.replace(/ /g, '+')}`).join('&')}&display=swap`;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    const finish = () => Promise.all(families.map((f) => document.fonts.load(`40px "${f}"`))).then(() => continueRender(handle), () => continueRender(handle));
    link.onload = () => { void finish(); };
    link.onerror = () => cancelRender(new Error('Could not load Google Fonts'));
    document.head.appendChild(link);
    return () => { link.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, handle]);
}
