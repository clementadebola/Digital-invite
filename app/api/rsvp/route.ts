import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rate-limit';
import { rsvpSchema } from '@/lib/validation';

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(`rsvp:${ip}`, 20, 10 * 60_000)) {
    return Response.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  }

  const parsed = rsvpSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Invalid RSVP' }, { status: 400 });
  const { token, response, partySize, message } = parsed.data;

  // The unguessable per-guest token is the credential; only published invites accept replies.
  const guest = await prisma.guest.findFirst({
    where: { token, invite: { status: 'PUBLISHED' } },
    select: { id: true },
  });
  if (!guest) return Response.json({ error: 'Invitation not found' }, { status: 404 });

  await prisma.rsvp.upsert({
    where: { guestId: guest.id },
    create: { guestId: guest.id, response, partySize: response === 'NO' ? 1 : partySize, message },
    update: { response, partySize: response === 'NO' ? 1 : partySize, message },
  });
  return Response.json({ ok: true });
}
