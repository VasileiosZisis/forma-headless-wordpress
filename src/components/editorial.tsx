import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { editorialHtml } from '@/lib/wordpress/html';
import type { Collection, Photo, Story } from '@/lib/wordpress';

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>;
}

export function Photograph({ photo, sizes, priority = false, className = '' }: {
  photo?: Photo; sizes: string; priority?: boolean; className?: string;
}) {
  return (
    <div className={`photograph ${className}`} aria-hidden={photo ? undefined : true}>
      {photo && <Image src={photo.src} alt={photo.alt} fill sizes={sizes} preload={priority} />}
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="text-link">{children} <span aria-hidden="true">↗</span></Link>;
}

export function ProjectCard({ item }: { item: Story }) {
  const details = [item.project?.project_type, item.project?.location, item.project?.completion_year].filter(Boolean).join(' · ');
  return (
    <article className="project-card">
      <Link href={`/projects/${item.slug}`} className="card-link">
        <Photograph photo={item.image} sizes="(max-width: 720px) 90vw, (max-width: 1440px) 45vw, 650px" />
        <div className="card-heading"><h3>{item.title}</h3><span aria-hidden="true">↗</span></div>
      </Link>
      {details && <p className="small-meta">{details}</p>}
    </article>
  );
}

export function JournalCard({ item }: { item: Story }) {
  return (
    <article className="journal-card">
      <Link href={`/journal/${item.slug}`} className="card-link journal-link">
        <Photograph photo={item.image} sizes="(max-width: 480px) 33vw, 250px" />
        <div className="journal-copy">
          {item.category && <p className="small-meta caps">{item.category}</p>}
          <h3>{item.title}</h3>
          <p className="journal-excerpt">{item.excerpt}</p>
          <p className="small-meta date-label"><DateLabel date={item.date} /></p>
        </div>
      </Link>
    </article>
  );
}

export function Listing({ collection, stories }: { collection: Collection; stories: Story[] }) {
  const project = collection === 'projects';
  const HeadingCard = project ? ProjectCard : JournalCard;
  const title = project ? 'Projects' : 'Journal';
  return (
    <div className="frame listing">
      <header className="listing-intro">
        <h1>{title}</h1>
        <p>{project ? 'Architectural and interior concepts across Cyprus.' : 'Notes on architecture, interiors and the ways we inhabit them.'}</p>
      </header>
      {stories.length ? (
        <section className={project ? 'project-grid' : 'journal-grid'} aria-labelledby="listing-heading">
          <h2 className="sr-only" id="listing-heading">{project ? 'All projects' : 'All articles'}</h2>
          {stories.map(item => <HeadingCard key={item.slug} item={item} />)}
        </section>
      ) : <p className="empty">There are no published {project ? 'projects' : 'articles'} yet.</p>}
    </div>
  );
}

export function StoryDetail({ item, collection }: { item: Story; collection: Collection }) {
  const fields = item.project;
  const metadata = [
    ['Type', fields?.project_type], ['Location', fields?.location], ['Concept year', fields?.completion_year],
  ] as const;

  return (
    <article className="frame detail">
      <TextLink href={`/${collection}`}>{fields ? 'All projects' : 'All articles'}</TextLink>
      <header className="detail-intro">
        {!fields && <p className="small-meta caps">{item.category && `${item.category} · `}<DateLabel date={item.date} /></p>}
        <h1>{item.title}</h1>
        {item.excerpt && <p className="detail-excerpt">{item.excerpt}</p>}
        {fields && <dl className="project-facts">
          {metadata.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>}
      </header>
      {item.image && <Photograph photo={item.image} sizes="(max-width: 1440px) 92vw, 1312px" priority className="detail-photo" />}
      <div className="editorial-body" dangerouslySetInnerHTML={{ __html: editorialHtml(item.content) }} />
    </article>
  );
}
