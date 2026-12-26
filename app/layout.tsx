import type { Metadata } from 'next';
import { Aref_Ruqaa, Be_Vietnam_Pro, Danfo, Fraunces, Imperial_Script, Lora, Marcellus, Ojuju } from 'next/font/google';
import StyledComponentsRegistry from '@/lib/styled-components/registry';
import './globals.css';

// Ojuju and Danfo are drawn by Nigerian type designers and, like the body face, carry full tone marks (ẹ, ọ, ṣ, ụ).
const display = Ojuju({ subsets: ['latin'], variable: '--font-ojuju', display: 'swap' });
const body = Be_Vietnam_Pro({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-body-face', display: 'swap' });

// Template faces: only downloaded by invitations that use them.
const danfo = Danfo({ subsets: ['latin'], weight: '400', variable: '--font-danfo', display: 'swap', preload: false });
const imperial = Imperial_Script({ subsets: ['latin'], weight: '400', variable: '--font-imperial', display: 'swap', preload: false });
const marcellus = Marcellus({ subsets: ['latin'], weight: '400', variable: '--font-marcellus', display: 'swap', preload: false });
const lora = Lora({ subsets: ['latin'], variable: '--font-lora', display: 'swap', preload: false });
const ruqaa = Aref_Ruqaa({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-ruqaa', display: 'swap', preload: false });
const fraunces = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-fraunces', display: 'swap', preload: false });
const fonts = [display, body, danfo, imperial, marcellus, lora, ruqaa, fraunces].map((font) => font.variable).join(' ');

export const metadata: Metadata = {
  title: 'Invitely: digital invitations for Nigerian and African celebrations',
  description: 'Send an invitation wrapped in aso-oke, adire or Kente over WhatsApp, and count every reply as it lands.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fonts}>
      <body>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  );
}
