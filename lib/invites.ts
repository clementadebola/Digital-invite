import { prisma } from '@/lib/prisma';
import { getUserId } from '@/lib/auth';
import { templateConfigSchema } from '@/lib/validation';
import type { TemplateConfig } from '@/lib/types';

/** Loads an invite only if the signed-in user owns it. Returns null for "not signed in" and "not yours". */
export async function getOwnedInvite(id: string) {
  const userId = await getUserId();
  if (!userId) return null;
  return prisma.invite.findFirst({ where: { id, userId } });
}

/** Parses stored JSON back into a typed config; returns null if it is missing or malformed. */
export function readConfig(content: unknown): TemplateConfig | null {
  const parsed = templateConfigSchema.safeParse((content as { config?: unknown } | null)?.config);
  return parsed.success ? parsed.data : null;
}

export const json = (body: unknown, status = 200) => Response.json(body, { status });
export const unauthorized = () => json({ error: 'Not found' }, 404);
