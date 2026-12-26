import { useEffect, useState, type CSSProperties } from 'react';
import { cancelRender, continueRender, delayRender } from 'remotion';

/** The site gets these from next/font; a render has to load the same faces itself. */
const faces: Record<string, { family: string; weights: string }> = {
  '--font-body-face': { family: 'Be Vietnam Pro', weights: '400;600;700' },
  '--font-ojuju': { family: 'Ojuju', weights: '400;600;700' },
  '--font-danfo': { family: 'Danfo', weights: '400' },
  '--font-imperial': { family: 'Imperial Script', weights: '400' },
  '--font-marcellus': { family: 'Marcellus', weights: '400' },
  '--font-lora': { family: 'Lora', weights: '400;500;600' },
  '--font-ruqaa': { family: 'Aref Ruqaa', weights: '400;700' },
  '--font-fraunces': { family: 'Fraunces', weights: '400;600' },
};
const always = ['--font-body-face', '--font-ojuju'];

export const fontVariables = {
  ...Object.fromEntries(Object.entries(faces).map(([name, face]) => [name, `"${face.family}"`])),
  '--font-body': '"Be Vietnam Pro", sans-serif',
} as CSSProperties;

/** Loads the faces this invitation uses, for the letters it contains, and holds the render until they are ready. */
export function useClothFonts(fontFamily: string, text: string) {
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    const used = Object.keys(faces).filter((name) => always.includes(name) || fontFamily.includes(`var(${name})`)).map((name) => faces[name]);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${used.map((face) => `family=${face.family.replace(/ /g, '+')}:wght@${face.weights}`).join('&')}&display=block`;
    link.onload = () => {
      Promise.all(used.flatMap((face) => face.weights.split(';').map((weight) => document.fonts.load(`${weight} 40px "${face.family}"`, text))))
        .then(() => continueRender(handle), cancelRender);
    };
    link.onerror = () => cancelRender(new Error('Could not load the invitation fonts'));
    document.head.appendChild(link);
    return () => link.remove();
  }, [handle, fontFamily, text]);
}
