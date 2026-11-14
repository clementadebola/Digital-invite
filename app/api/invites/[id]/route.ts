import { prisma } from '@/lib/prisma';
import { saveInviteSchema } from '@/lib/validation';
import { getOwnedInvite, json, readConfig, unauthorized } from '@/lib/invites';

export async function GET(_request: Request, ctx: RouteContext<'/api/invites/[id]'>) {
  const { id } = await ctx.params;
  const invite = await getOwnedInvite(id);
  if (!invite) return unauthorized();
  return json({
    id: invite.id,
    slug: invite.slug,
    status: invite.status,
    templateId: invite.templateId,
    config: readConfig(invite.content),
  });
}

export async function PATCH(request: Request, ctx: RouteContext<'/api/invites/[id]'>) {
  const { id } = await ctx.params;
  const invite = await getOwnedInvite(id);
  if (!invite) return unauthorized();

  const parsed = saveInviteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Invalid invite', issues: parsed.error.issues }, 400);

  await prisma.invite.update({
    where: { id },
    data: { templateId: parsed.data.templateId, content: { config: parsed.data.config } },
  });
  return json({ ok: true });
}
