import { prisma } from '@/lib/prisma';
import { makeSlug, publicInviteUrl } from '@/lib/share';
import { getOwnedInvite, json, readConfig, unauthorized } from '@/lib/invites';

export async function POST(_request: Request, ctx: RouteContext<'/api/invites/[id]/publish'>) {
  const { id } = await ctx.params;
  const invite = await getOwnedInvite(id);
  if (!invite) return unauthorized();

  const config = readConfig(invite.content);
  if (!config) return json({ error: 'Save your invitation before publishing' }, 400);

  const slug = invite.slug ?? makeSlug(config.content.hosts || config.content.title);
  await prisma.invite.update({
    where: { id },
    data: { slug, status: 'PUBLISHED', publishedAt: invite.publishedAt ?? new Date() },
  });
  return json({ slug, url: publicInviteUrl(slug) });
}
