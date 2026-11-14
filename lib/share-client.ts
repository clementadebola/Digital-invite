// Browser-safe helpers (lib/share.ts imports node:crypto and must stay server-only).
export function inviteMessage(hosts: string, title: string, link: string): string {
  return `You're invited${hosts ? ` by ${hosts}` : ''}${title ? ` — ${title}` : ''}. Open your invitation and RSVP here: ${link}`;
}

export function whatsappLink(phone: string | null, message: string): string {
  const text = encodeURIComponent(message);
  return phone ? `https://wa.me/${phone.replace(/\D/g, '')}?text=${text}` : `https://wa.me/?text=${text}`;
}
