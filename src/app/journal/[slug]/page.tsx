import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { StoryDetail } from '@/components/editorial';
import { pageMetadata } from '@/lib/metadata';
import { getStory } from '@/lib/wordpress';

type Props = { params: Promise<{ slug: string }> };

async function loadStory(params: Props['params']) {
  await connection();
  const { slug } = await params;
  const item = await getStory('journal', slug);
  if (!item) notFound();
  return item;
}

export async function generateMetadata({ params }: Props) {
  const item = await loadStory(params);
  return pageMetadata(item.title, item.excerpt, `/journal/${item.slug}`, item.image, item.date);
}

export default async function JournalDetailPage({ params }: Props) {
  return <StoryDetail collection="journal" item={await loadStory(params)} />;
}
