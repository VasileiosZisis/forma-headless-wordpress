import { connection } from 'next/server';
import { Listing } from '@/components/editorial';
import { pageMetadata } from '@/lib/metadata';
import { getStories } from '@/lib/wordpress';

export const metadata = pageMetadata('Projects', 'Fictional residential architecture and interior design projects across Cyprus.', '/projects');

export default async function ProjectsPage() {
  await connection();
  return <Listing collection="projects" stories={await getStories('projects')} />;
}
