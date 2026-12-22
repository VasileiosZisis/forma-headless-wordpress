import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { JournalCard, Photograph, ProjectCard, TextLink } from '@/components/editorial';
import { pageMetadata } from '@/lib/metadata';
import { getHome, getStories } from '@/lib/wordpress';

export async function generateMetadata() {
  await connection();
  const home = await getHome();
  return home ? {
    ...pageMetadata('Architecture & Interiors', home.description, '/', home.photo),
    title: { absolute: 'FORMA — Architecture & Interiors' },
  } : {};
}

export default async function HomePage() {
  await connection();
  const [home, allProjects, allArticles] = await Promise.all([getHome(), getStories('projects'), getStories('journal')]);
  if (!home) notFound();

  const projects = allProjects.filter(item => item.project?.featured_project).slice(0, 2);
  const articles = allArticles.slice(0, 2);

  return (
    <>
      <section className="hero-band">
        <div className="hero">
          <div className="hero-copy">
            <h1>{home.hero_headline || 'FORMA'}</h1>
            {home.hero_introduction && <p>{home.hero_introduction}</p>}
            <Link href="/projects" className="button button-accent">Explore projects <span aria-hidden="true">↗</span></Link>
          </div>
          <Photograph photo={home.photo} sizes="(max-width: 720px) 100vw, (max-width: 1440px) 50vw, 720px" priority className="hero-photo" />
        </div>
      </section>

      {(home.studio_heading || home.studio_description) && <section id="studio" className="frame studio section-space">
        <h2>{home.studio_heading || 'Studio'}</h2>
        {home.studio_description && <p>{home.studio_description}</p>}
      </section>}

      <section className="work-band section-space" aria-labelledby="selected-heading">
        <div className="frame">
          <div className="section-rule"><h2 id="selected-heading">Selected projects</h2><TextLink href="/projects">All projects</TextLink></div>
          {projects.length ? <div className="project-grid">{projects.map(item => <ProjectCard key={item.slug} item={item} />)}</div>
            : <p className="empty">There are no featured projects yet.</p>}
        </div>
      </section>

      <section className="frame section-space" aria-labelledby="journal-heading">
        <div className="section-rule"><h2 id="journal-heading">Latest journal</h2><TextLink href="/journal">Read the journal</TextLink></div>
        {articles.length ? <div className="journal-grid">{articles.map(item => <JournalCard key={item.slug} item={item} />)}</div>
          : <p className="empty">There are no published articles yet.</p>}
      </section>

      <section id="contact" className="contact-band">
        <div className="frame contact-inner">
          <h2>{home.contact_heading || 'Contact'}</h2>
          <div>
            {home.contact_description && <p>{home.contact_description}</p>}
            {home.contact_email && home.contact_label && <a className="button button-accent" href={`mailto:${home.contact_email}`}>{home.contact_label} <span aria-hidden="true">↗</span></a>}
          </div>
        </div>
      </section>
    </>
  );
}
