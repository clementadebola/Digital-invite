import { getUserId } from '@/lib/auth';
import { json } from '@/lib/invites';
import { rateLimit } from '@/lib/rate-limit';
import { RenderBusyError, renderInvitation } from '@/lib/render';
import { exportSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const maxDuration = 300;

const types = { mp4: 'video/mp4', png: 'image/png', pdf: 'application/pdf' };

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return json({ error: 'Sign in required' }, 401);

  const parsed = exportSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Check your event details, then try again' }, 400);
  if (!rateLimit(`export:${userId}`, 20, 60 * 60 * 1000)) return json({ error: 'You have reached 20 downloads this hour' }, 429);

  const { templateId, config, format } = parsed.data;
  try {
    const file = await renderInvitation(templateId, config, format);
    return new Response(file, { headers: { 'content-type': types[format], 'content-disposition': `attachment; filename="invitation.${format}"` } });
  } catch (error) {
    if (error instanceof RenderBusyError) return json({ error: error.message }, 429);
    console.error('Export failed', error);
    return json({ error: 'The file could not be made. Try again' }, 500);
  }
}
