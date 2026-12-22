import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { siteUrl } from '@/lib/metadata';
import { getStories } from '@/lib/wordpress';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [projects, journal] = await Promise.all([getStories('projects'), getStories('journal')]);
  return [
    ...['/', '/projects', '/journal'].map(path => ({ url: new URL(path, siteUrl).href })),
    ...projects.map(item => ({ url: new URL(`/projects/${item.slug}`, siteUrl).href, lastModified: item.modified })),
    ...journal.map(item => ({ url: new URL(`/journal/${item.slug}`, siteUrl).href, lastModified: item.modified })),
  ];
}
