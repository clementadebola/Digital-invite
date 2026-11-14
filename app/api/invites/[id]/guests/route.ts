import { prisma } from '@/lib/prisma';
import { guestsPayloadSchema } from '@/lib/validation';
import { appUrl, inviteMessage, publicInviteUrl, whatsappLink } from '@/lib/share';
import { getOwnedInvite, json, readConfig, unauthorized } from '@/lib/invites';

export async function GET(_request: Request, ctx: RouteContext<'/api/invites/[id]/guests'>) {
  const { id } = await ctx.params;
  const invite = await getOwnedInvite(id);
  if (!invite) return unauthorized();

  const config = readConfig(invite.content);
  const guests = await prisma.guest.findMany({
    where: { inviteId: id },
    orderBy: { createdAt: 'desc' },
    include: { rsvp: true, emailLogs: { orderBy: { createdAt: 'desc' }, take: 1 } },
  });

  return json({
    guests: guests.map((guest) => {
      const link = invite.slug ? publicInviteUrl(invite.slug, guest.token) : null;
      return {
        id: guest.id,
        name: guest.name,
        email: guest.email,
        phone: guest.phone,
        unsubscribed: guest.unsubscribed,
        rsvp: guest.rsvp && { response: guest.rsvp.response, partySize: guest.rsvp.partySize },
        lastSend: guest.emailLogs[0] && { channel: guest.emailLogs[0].channel, status: guest.emailLogs[0].status },
        link,
        whatsappUrl:
          link && config ? whatsappLink(guest.phone, inviteMessage(config.content.hosts, config.content.title, link)) : null,
      };
    }),
    baseUrl: appUrl(),
  });
}

export async function POST(request: Request, ctx: RouteContext<'/api/invites/[id]/guests'>) {
  const { id } = await ctx.params;
  const invite = await getOwnedInvite(id);
  if (!invite) return unauthorized();

  const parsed = guestsPayloadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Invalid guests', issues: parsed.error.issues }, 400);

  const result = await prisma.guest.createMany({
    data: parsed.data.guests.map((guest) => ({ ...guest, inviteId: id, source: parsed.data.source })),
    skipDuplicates: true, // @@unique([inviteId, email])
  });
  return json({ added: result.count, skipped: parsed.data.guests.length - result.count }, 201);
}
