import { connection } from 'next/server';
import { Listing } from '@/components/editorial';
import { pageMetadata } from '@/lib/metadata';
import { getStories } from '@/lib/wordpress';

export const metadata = pageMetadata('Journal', 'FORMA’s notes on architecture, interiors, landscape and materials.', '/journal');

export default async function JournalPage() {
  await connection();
  return <Listing collection="journal" stories={await getStories('journal')} />;
}
