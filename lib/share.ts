import { randomBytes } from 'node:crypto';

export function appUrl(): string {
  return (process.env.NEXTAUTH_URL ?? 'http://localhost:3000').replace(/\/$/, '');
}

/** Lowercase, URL-safe slug from the invite title plus a random suffix to keep it unique. */
export function makeSlug(base: string): string {
  const stem = base
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `${stem || 'invite'}-${randomBytes(3).toString('hex')}`;
}

export function publicInviteUrl(slug: string, guestToken?: string): string {
  const url = `${appUrl()}/i/${slug}`;
  return guestToken ? `${url}?g=${encodeURIComponent(guestToken)}` : url;
}

/**
 * Normalise a phone number to digits-only international form for wa.me.
 * Numbers must include a country code ("+234..." or "00234..."); local formats return null.
 */
export function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  let digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('00')) digits = digits.slice(2);
  else if (!trimmed.startsWith('+')) return null;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export function whatsappLink(phone: string | null | undefined, message: string): string {
  const digits = normalizePhone(phone);
  const text = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function inviteMessage(hosts: string, title: string, link: string): string {
  return `You're invited${hosts ? ` by ${hosts}` : ''}${title ? ` — ${title}` : ''}. Open your invitation and RSVP here: ${link}`;
}
