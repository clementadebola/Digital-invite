import { z } from 'zod';

export const FONT_OPTIONS = [
  'Georgia, serif',
  "'Palatino Linotype', 'Book Antiqua', serif",
  'ui-sans-serif, system-ui, sans-serif',
  'var(--font-ojuju), system-ui, sans-serif',
  'var(--font-danfo), Impact, sans-serif',
  'var(--font-imperial), cursive',
  'var(--font-marcellus), Georgia, serif',
  'var(--font-lora), Georgia, serif',
  'var(--font-ruqaa), Georgia, serif',
  'var(--font-fraunces), Georgia, serif',
] as const;

export const SCRIPT_FONTS = ['Great Vibes', 'Allura', 'Parisienne', 'Pinyon Script', 'Sacramento'] as const;
export const SERIF_FONTS = ['Cinzel', 'Cormorant SC', 'Playfair Display', 'Montserrat', 'Jost'] as const;

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a #RRGGBB colour');

export const templateConfigSchema = z.object({
  theme: z.object({
    primaryColor: hexColor,
    backgroundColor: hexColor,
    fontFamily: z.enum(FONT_OPTIONS),
    accentColor: hexColor.optional(),
    scriptFont: z.enum(SCRIPT_FONTS).optional(),
    serifFont: z.enum(SERIF_FONTS).optional(),
    seal: z.object({
      shape: z.enum(['wax', 'badge', 'beads']).optional(),
      wax: hexColor.optional(),
      emblem: z.enum(['initials', 'heart', 'hibiscus', 'crown', 'drum', 'cowrie', 'note', 'star']).optional(),
    }).optional(),
  }),
  content: z.object({
    title: z.string().trim().max(120),
    hosts: z.string().trim().max(120),
    eventDate: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
    eventTime: z.union([z.literal(''), z.string().regex(/^\d{2}:\d{2}$/)]),
    venue: z.string().trim().max(160),
    address: z.string().trim().max(240),
    message: z.string().trim().max(200).optional(),
    monogram: z.string().trim().max(4).optional(),
    timeline: z.array(z.object({ time: z.string().trim().max(20), label: z.string().trim().max(60) })).max(8).optional(),
    photoUrl: z.union([z.literal(''), z.string().url().max(2000).refine((u) => /^https?:\/\//.test(u), 'Use an http(s) image URL')]).optional(),
    greeting: z.string().trim().max(60).optional(),
    asoEbi: z.object({ colors: z.array(hexColor).max(4), note: z.string().trim().max(240) }).optional(),
    gift: z.object({ bank: z.string().trim().max(60), accountName: z.string().trim().max(100), accountNumber: z.string().trim().max(34) }).optional(),
    rsvpContacts: z.string().trim().max(160).optional(),
  }),
  video: z.object({
    style: z.enum(['emerald', 'blush', 'midnight', 'minimal']),
    transition: z.enum(['fade', 'slide', 'wipe']),
    scenes: z.array(z.object({ id: z.enum(['cover', 'details', 'photo']), enabled: z.boolean(), seconds: z.number().min(2).max(15) })).min(1).max(3),
  }).optional(),
  animation: z.object({
    duration: z.number().min(0.1).max(5),
    preset: z.enum(['envelope', 'fade', 'float']),
  }),
});

export const saveInviteSchema = z.object({
  templateId: z.string().min(1).max(64),
  eventType: z.string().min(1).max(32).optional(),
  config: templateConfigSchema,
});

export const exportSchema = z.object({
  templateId: z.string().min(1).max(64),
  config: templateConfigSchema,
  format: z.enum(['mp4', 'png', 'pdf']),
});

export const guestInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z.string().trim().max(32).optional(),
});

export const guestsPayloadSchema = z.object({
  guests: z.array(guestInputSchema).min(1).max(500),
  source: z.enum(['MANUAL', 'CSV']).default('MANUAL'),
});

export const rsvpSchema = z.object({
  token: z.string().min(1).max(64),
  response: z.enum(['YES', 'NO', 'MAYBE']),
  partySize: z.number().int().min(1).max(20).default(1),
  message: z.string().trim().max(500).optional(),
});

export const sendSchema = z.object({
  guestIds: z.array(z.string()).max(500).optional(),
  subject: z.string().trim().max(150).optional(),
  note: z.string().trim().max(1000).optional(),
  attach: z.enum(['mp4', 'png', 'pdf']).optional(),
});
