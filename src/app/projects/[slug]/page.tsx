import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { StoryDetail } from '@/components/editorial';
import { pageMetadata } from '@/lib/metadata';
import { getStory } from '@/lib/wordpress';

type Props = { params: Promise<{ slug: string }> };

async function loadStory(params: Props['params']) {
  await connection();
  const { slug } = await params;
  const item = await getStory('projects', slug);
  if (!item) notFound();
  return item;
}

export async function generateMetadata({ params }: Props) {
  const item = await loadStory(params);
  return pageMetadata(item.title, item.excerpt, `/projects/${item.slug}`, item.image);
}

export default async function ProjectsDetailPage({ params }: Props) {
  return <StoryDetail collection="projects" item={await loadStory(params)} />;
}
