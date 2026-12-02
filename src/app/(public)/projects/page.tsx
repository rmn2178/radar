import { notFound } from 'next/navigation';
import { PageRenderer } from '@/components/cms/page-renderer';
import { loadSiteData, pageOf } from '@/lib/site-data';
import { pageMetadata } from '@/lib/metadata';
export const dynamic = 'force-dynamic';
export const revalidate = 3600; // ISR
export async function generateMetadata() { const content = await loadSiteData(); return pageMetadata(pageOf(content, 'projects'), content, 'Projects'); }
export default async function ProjectsPage() { const content = await loadSiteData(); const page = pageOf(content, 'projects'); if (!page) notFound(); return <PageRenderer page={page} content={content} />; }
