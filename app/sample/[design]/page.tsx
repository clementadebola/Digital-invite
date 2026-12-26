import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InvitationExperience from '@/components/templates/InvitationExperience';
import SmoothScroll from '@/components/ui/SmoothScroll/SmoothScroll';
import { starterTemplates } from '@/lib/templates';

type PageProps = { params: Promise<{ design: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => starterTemplates.map(({ id }) => ({ design: id }));
const find = async (params: PageProps['params']) => { const { design } = await params; return starterTemplates.find(({ id }) => id === design); };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const template = await find(params);
  return { title: `${template?.title ?? 'Sample'} sample invitation | Invitely` };
}

/** A complete invitation filled with the design's sample details, for hosts to try before they start. */
export default async function SamplePage({ params }: PageProps) {
  const template = await find(params);
  if (!template) notFound();
  return <><SmoothScroll /><InvitationExperience templateId={template.id} config={template.samplePhoto ? { ...template.config, content: { ...template.config.content, photoUrl: template.samplePhoto } } : template.config} guestName="Aunty Folake" /></>;
}
