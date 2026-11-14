import { Resend } from 'resend';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rate-limit';
import { appUrl, publicInviteUrl } from '@/lib/share';
import { sendSchema } from '@/lib/validation';
import { getOwnedInvite, json, readConfig, unauthorized } from '@/lib/invites';
import InviteEmail from '@/emails/InviteEmail';

export async function POST(request: Request, ctx: RouteContext<'/api/invites/[id]/send'>) {
  const { id } = await ctx.params;
  const invite = await getOwnedInvite(id);
  if (!invite) return unauthorized();

  if (invite.status !== 'PUBLISHED' || !invite.slug) return json({ error: 'Publish the invitation first' }, 400);
  const config = readConfig(invite.content);
  if (!config) return json({ error: 'Invitation content is invalid' }, 400);
  if (!process.env.RESEND_API_KEY) return json({ error: 'Email sending is not configured (RESEND_API_KEY)' }, 503);
  if (!rateLimit(`send:${invite.userId}`, 5, 60 * 60_000)) return json({ error: 'Send limit reached. Try again later.' }, 429);

  const parsed = sendSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return json({ error: 'Invalid request' }, 400);
  const { guestIds, subject, note } = parsed.data;

  const guests = await prisma.guest.findMany({
    where: { inviteId: id, unsubscribed: false, ...(guestIds ? { id: { in: guestIds } } : {}) },
  });

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.AUTH_RESEND_FROM ?? 'Invitely <onboarding@resend.dev>';
  const { hosts, title, eventDate, venue } = config.content;
  const dateLabel = eventDate
    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(`${eventDate}T12:00:00Z`))
    : 'Date to be announced';

  let sent = 0;
  let failed = 0;
  for (const guest of guests) {
    const log = await prisma.emailLog.create({ data: { guestId: guest.id, type: 'INVITE', channel: 'EMAIL' } });
    try {
      const { data, error } = await resend.emails.send({
        from,
        to: guest.email,
        subject: subject || `${hosts || 'You'} invited you: ${title}`,
        react: InviteEmail({
          guestName: guest.name,
          hosts,
          title,
          dateLabel,
          venue,
          note,
          link: publicInviteUrl(invite.slug, guest.token),
          unsubscribeUrl: `${appUrl()}/api/unsubscribe?g=${encodeURIComponent(guest.token)}`,
        }),
      });
      if (error) throw new Error(error.message);
      await prisma.emailLog.update({ where: { id: log.id }, data: { status: 'SENT', sentAt: new Date(), providerId: data?.id } });
      sent += 1;
    } catch (cause) {
      await prisma.emailLog.update({
        where: { id: log.id },
        data: { status: 'FAILED', error: cause instanceof Error ? cause.message.slice(0, 300) : 'Unknown error' },
      });
      failed += 1;
    }
  }
  return json({ sent, failed });
}
