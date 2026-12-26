import { prisma } from '@/lib/prisma';
import { getUserId } from '@/lib/auth';
import { getTemplate } from '@/lib/templates';
import { saveInviteSchema } from '@/lib/validation';
import { json, readConfig } from '@/lib/invites';

export async function GET() {
  const userId = await getUserId();
  if (!userId) return json({ error: 'Sign in required' }, 401);

  const invites = await prisma.invite.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true, slug: true, templateId: true, eventType: true, status: true, updatedAt: true, content: true,
      guests: { select: { rsvp: { select: { response: true, partySize: true } } } },
    },
  });
  // Send totals only; the guest rows stay on the server.
  return json({
    invites: invites.map(({ guests, content, ...invite }) => {
      const replies = guests.flatMap((guest) => (guest.rsvp ? [guest.rsvp] : []));
      return {
        ...invite,
        config: readConfig(content),
        totals: {
          invited: guests.length,
          replied: replies.length,
          coming: replies.reduce((sum, reply) => sum + (reply.response === 'YES' ? reply.partySize : 0), 0),
        },
      };
    }),
  });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return json({ error: 'Sign in required' }, 401);

  const parsed = saveInviteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Invalid invite', issues: parsed.error.issues }, 400);

  const { templateId, config } = parsed.data;
  const invite = await prisma.invite.create({
    data: {
      userId,
      templateId,
      eventType: parsed.data.eventType ?? getTemplate(templateId).eventType,
      content: { config },
    },
    select: { id: true },
  });
  return json({ id: invite.id }, 201);
}
