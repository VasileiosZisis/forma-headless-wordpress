import { plainText } from './html';

const cms = new URL((process.env.WORDPRESS_URL ?? 'http://127.0.0.1:8086').replace(/\/?$/, '/'));
const defaultApi = new URL('wp-json/wp/v2/', cms);

type Rendered = { rendered: string; protected?: boolean };
type Media = { source_url: string; alt_text: string; media_details?: { width?: number; height?: number } };
type Term = { taxonomy: string; name: string };
type ProjectFields = { location?: string; completion_year?: number; project_type?: string; featured_project?: boolean };
type HomeFields = {
  hero_headline?: string; hero_introduction?: string; hero_image?: number;
  studio_heading?: string; studio_description?: string; contact_heading?: string;
  contact_description?: string; contact_label?: string; contact_email?: string;
};
type Entry<Fields = ProjectFields> = {
  id: number; slug: string; status: string; modified_gmt: string; date: string;
  title: Rendered; excerpt: Rendered; content: Rendered; acf?: Fields;
  _embedded?: { 'wp:featuredmedia'?: Media[]; 'wp:term'?: Term[][] };
};
export type Photo = { src: string; alt: string; width: number; height: number };
export type Story = {
  slug: string; title: string; excerpt: string; content: string; image?: Photo;
  date: string; modified: string; category?: string; project?: ProjectFields;
};
export type Collection = 'projects' | 'journal';

async function request<T>(path: string, search: Record<string, string> = {}, allowMissing = false) {
  const url = new URL(path, defaultApi);
  url.search = new URLSearchParams(search).toString();
  const response = await fetch(url, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
  if (allowMissing && response.status === 404) return null;
  if (!response.ok) throw new Error(`WordPress REST request failed (${response.status}) for ${path}`);
  return await response.json() as T;
}

function photo(media?: Media): Photo | undefined {
  if (!media?.source_url) return;
  const url = new URL(media.source_url, cms);
  const uploads = new URL('wp-content/uploads/', cms);
  if (url.origin !== uploads.origin || !url.pathname.startsWith(uploads.pathname) || url.search) return;
  return { src: url.href, alt: media.alt_text ?? '', width: media.media_details?.width ?? 1200, height: media.media_details?.height ?? 800 };
}

function isPublic(entry: Entry<unknown>) {
  return entry.status === 'publish' && !entry.content?.protected && !entry.excerpt?.protected;
}

function story(entry: Entry, collection: Collection): Story {
  return {
    slug: entry.slug, title: plainText(entry.title.rendered), excerpt: plainText(entry.excerpt.rendered),
    content: entry.content.rendered, image: photo(entry._embedded?.['wp:featuredmedia']?.[0]),
    date: entry.date.slice(0, 10), modified: entry.modified_gmt + 'Z',
    category: entry._embedded?.['wp:term']?.flat().find(term => term.taxonomy === 'category')?.name,
    project: collection === 'projects' ? entry.acf ?? {} : undefined,
  };
}

const query = { status: 'publish', _embed: 'wp:featuredmedia,wp:term' };

export async function getStories(collection: Collection) {
  const entries = await request<Entry[]>(collection === 'journal' ? 'posts' : 'projects', { ...query, per_page: '100', ...(collection === 'projects' ? { orderby: 'id', order: 'asc' } : {}) });
  return (entries ?? []).filter(isPublic).map(entry => story(entry, collection));
}

export async function getStory(collection: Collection, slug: string) {
  if (!/^[\p{L}\p{N}%-]+$/u.test(slug)) return null;
  const entries = await request<Entry[]>(collection === 'journal' ? 'posts' : 'projects', { ...query, slug, per_page: '1' });
  const entry = entries?.find(isPublic);
  return entry ? story(entry, collection) : null;
}

export async function getHome() {
  const pages = await request<Entry<HomeFields>[]>('pages', { status: 'publish', slug: 'home', per_page: '1' });
  const page = pages?.find(isPublic);
  if (!page) return null;
  const fields = page.acf ?? {};
  const hero = fields.hero_image ? await request<Media>(`media/${fields.hero_image}`, {}, true) : null;
  return { ...fields, description: plainText(page.excerpt.rendered), photo: photo(hero ?? undefined) };
}
