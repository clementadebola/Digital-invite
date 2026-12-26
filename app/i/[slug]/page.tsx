import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { readConfig } from '@/lib/invites';
import InvitationExperience from '@/components/templates/InvitationExperience';
import SmoothScroll from '@/components/ui/SmoothScroll/SmoothScroll';
import RsvpForm from './RsvpForm';

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ g?: string }> };

async function loadPublished(slug: string) {
  const invite = await prisma.invite.findFirst({ where: { slug, status: 'PUBLISHED' } });
  const config = invite && readConfig(invite.content);
  return invite && config ? { invite, config } : null;
}

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
  const found = await loadPublished((await params).slug);
  if (!found) return { title: 'Invitation' };
  const { hosts, title, venue } = found.config.content;
  return {
    title: `${hosts} — ${title}`,
    description: venue ? `You are invited. ${venue}` : 'You are invited.',
    openGraph: { title: `${hosts} — ${title}`, description: 'You are invited. Open to RSVP.', type: 'website' },
  };
}

export default async function PublicInvitePage({ params, searchParams }: PageProps) {
  const found = await loadPublished((await params).slug);
  if (!found) notFound();

  const token = (await searchParams).g;
  const guest = token
    ? await prisma.guest.findFirst({
        where: { token, inviteId: found.invite.id },
        select: { name: true, token: true, rsvp: { select: { response: true, partySize: true } } },
      })
    : null;

  return (
    <><SmoothScroll /><InvitationExperience templateId={found.invite.templateId} config={found.config} guestName={guest?.name}>
      {guest ? <RsvpForm token={guest.token} guestName={guest.name} initial={guest.rsvp ?? undefined} /> : null}
    </InvitationExperience></>
  );
}
