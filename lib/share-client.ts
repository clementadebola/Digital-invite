// Browser-safe helpers (lib/share.ts imports node:crypto and must stay server-only).
/** Card titles often lead into the names ("Naming ceremony of"), so join the two the way they read on the card. */
export function occasion(hosts: string, title: string): string {
  return /\b(of|for|with)$/i.test(title.trim()) ? `${title.trim()} ${hosts}`.trim() : [title.trim(), hosts].filter(Boolean).join(', ');
}

export function inviteMessage(hosts: string, title: string, link: string): string {
  return `You're invited: ${occasion(hosts, title)}. Open your invitation and RSVP here: ${link}`;
}

export function whatsappLink(phone: string | null, message: string): string {
  const text = encodeURIComponent(message);
  return phone ? `https://wa.me/${phone.replace(/\D/g, '')}?text=${text}` : `https://wa.me/?text=${text}`;
}
