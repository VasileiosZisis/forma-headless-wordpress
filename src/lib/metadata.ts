import type { Metadata } from 'next';
import type { Photo } from './wordpress';

export const siteUrl = new URL(process.env.SITE_URL ?? 'http://localhost:3000');

export function pageMetadata(title: string, description: string, path: string, photo?: Photo, date?: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | FORMA`, description, url: path, siteName: 'FORMA',
      type: date ? 'article' : 'website',
      ...(date ? { publishedTime: date } : {}),
      images: photo ? [{ url: photo.src, width: photo.width, height: photo.height, alt: photo.alt }] : undefined,
    },
  };
}
