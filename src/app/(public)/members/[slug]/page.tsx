import { notFound } from 'next/navigation';
import { ArrowUpRight, Globe, GraduationCap, Mail } from 'lucide-react';
import { loadSiteData } from '@/lib/site-data';
import { safeUrl, strings, text } from '@/lib/content';
import { BackLink, ChipList, ProseBlock } from '@/components/public/detail';
import { PlaceholderArt } from '@/components/public/placeholder-art';
import { MediaImage } from '@/components/ui/media-image';
import { EventCard, ProjectCard } from '@/components/public/cards';
import { Reveal } from '@/components/ui/reveal';
export const revalidate = 3600; // ISR
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const content = await loadSiteData(); const member = content.members.find(m => m.slug === slug); if (!member) notFound(); return { title: member.title, description: text(member.data, 'biography').slice(0, 160) }; }
export default async function MemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await loadSiteData();
  const member = content.members.find(m => m.slug === slug);
  if (!member) notFound();
  const image = text(member.data, 'profile_image');
  const projects = content.projects.filter(project => text(project.data, 'mentor') === member.title || strings(project.data, 'contributors').includes(member.title));
  const events = content.events.filter(event => strings(event.data, 'participants').some(participant => participant.includes(member.title)));
  return (
    <main id="main-content">
      <section className="section"><div className="container">
        <BackLink href="/members" label="All members" />
        <div className="member-detail">
          <Reveal className="member-detail-portrait">{image ? <MediaImage src={image} alt={member.title} priority /> : <PlaceholderArt kind="member" label={member.title} />}</Reveal>
          <Reveal delay={0.1} className="member-detail-info">
            <p className="eyebrow">{text(member.data, 'category', 'Faculty')}</p>
            <h1 className="detail-title">{member.title}</h1>
            <p className="member-designation">{text(member.data, 'designation')}</p>
            <p className="member-department"><GraduationCap size={16} strokeWidth={1.75} />{text(member.data, 'department')}</p>
            <ChipList items={strings(member.data, 'research_interests')} />
            <ProseBlock title="Biography" body={text(member.data, 'biography')} />
            {(() => {
              const email = text(member.data, 'email');
              const linkedin = safeUrl(text(member.data, 'linkedin_url'));
              const scholar = safeUrl(text(member.data, 'google_scholar_url'));
              const website = safeUrl(text(member.data, 'website_url'));
              if (!email && !linkedin && !scholar && !website) return null;
              return (
                <div className="button-row">
                  {email && (
                    <a className="btn btn-secondary" href={`mailto:${email}`}>
                      <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>Email</span>
                    </a>
                  )}
                  {linkedin && (
                    <a className="btn btn-secondary" href={linkedin} target="_blank" rel="noopener noreferrer">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                      </svg>
                      <span>LinkedIn</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                  {scholar && (
                    <a className="btn btn-secondary" href={scholar} target="_blank" rel="noopener noreferrer">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-24L0 9.5l4.838 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.162 4.44L24 9.5z" />
                      </svg>
                      <span>Google Scholar</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                  {website && (
                    <a className="btn btn-secondary" href={website} target="_blank" rel="noopener noreferrer">
                      <Globe size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>Website</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                </div>
              );
            })()}
          </Reveal>
        </div>
      </div></section>
      {projects.length > 0 && <section className="section variant-light"><div className="container"><Reveal><h2 className="section-title">Associated projects</h2><div className="project-grid">{projects.map(project => <ProjectCard key={project.id} project={project} />)}</div></Reveal></div></section>}
      {events.length > 0 && <section className="section"><div className="container"><Reveal><h2 className="section-title">Activities</h2><div className="event-grid">{events.map(event => <EventCard key={event.id} event={event} />)}</div></Reveal></div></section>}
    </main>
  );
}
