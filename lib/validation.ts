import { z } from 'zod';

export const FONT_OPTIONS = [
  'Georgia, serif',
  "'Palatino Linotype', 'Book Antiqua', serif",
  'ui-sans-serif, system-ui, sans-serif',
] as const;

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a #RRGGBB colour');

export const templateConfigSchema = z.object({
  theme: z.object({
    primaryColor: hexColor,
    backgroundColor: hexColor,
    fontFamily: z.enum(FONT_OPTIONS),
  }),
  content: z.object({
    title: z.string().trim().max(120),
    hosts: z.string().trim().max(120),
    eventDate: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
    eventTime: z.union([z.literal(''), z.string().regex(/^\d{2}:\d{2}$/)]),
    venue: z.string().trim().max(160),
    address: z.string().trim().max(240),
  }),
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
});
