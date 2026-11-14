import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('g');
  if (token) await prisma.guest.updateMany({ where: { token }, data: { unsubscribed: true } });
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribed</title><body style="font-family:sans-serif;max-width:420px;margin:15vh auto;padding:0 16px"><h1>You are unsubscribed</h1><p>You will not receive further invitation emails for this event.</p></body>',
    { headers: { 'content-type': 'text/html; charset=utf-8' } },
  );
}
