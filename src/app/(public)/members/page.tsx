import { notFound } from 'next/navigation';
import { loadSiteData, pageOf } from '@/lib/site-data';
import { pageMetadata } from '@/lib/metadata';
import { text, strings } from '@/lib/content';
import { MembersPageClient } from '@/components/public/members-page';
import type { ContentRecord } from '@/types/content';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // ISR

export async function generateMetadata() {
  const content = await loadSiteData();
  return pageMetadata(pageOf(content, 'members'), content, 'Members');
}

const CATEGORY_ORDER = ['Faculty', 'Student Members', 'Research Associates', 'External Collaborators'];

function groupByCategory(members: ContentRecord[]): { category: string; members: ContentRecord[] }[] {
  const map = new Map<string, ContentRecord[]>();
  for (const m of members) {
    const cat = text(m.data, 'category') || 'Other';
    if (!map.has(cat)) map.set(cat, []);
    map.get(cat)!.push(m);
  }
  // Sort within each category: featured first, then display_order
  for (const [, list] of map) {
    list.sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.display_order - b.display_order);
  }
  // Return in canonical order, then any extra categories alphabetically
  const ordered: { category: string; members: ContentRecord[] }[] = [];
  for (const cat of CATEGORY_ORDER) {
    if (map.has(cat)) ordered.push({ category: cat, members: map.get(cat)! });
  }
  for (const [cat, list] of map) {
    if (!CATEGORY_ORDER.includes(cat)) ordered.push({ category: cat, members: list });
  }
  return ordered;
}

export default async function MembersPage() {
  const content = await loadSiteData();
  const page = pageOf(content, 'members');
  if (!page) notFound();

  const published = content.members
    .filter(m => m.status === 'published')
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.display_order - b.display_order);

  const sections = groupByCategory(published);

  // Build counts for the hero stats strip
  const stats = CATEGORY_ORDER.map(cat => ({
    label: cat,
    count: published.filter(m => text(m.data, 'category') === cat).length,
  })).filter(s => s.count > 0);

  // Collect all unique research interests for the interests cloud
  const interests = Array.from(
    new Set(published.flatMap(m => strings(m.data, 'research_interests')))
  ).slice(0, 20);

  return (
    <MembersPageClient
      sections={sections}
      stats={stats}
      interests={interests}
      totalCount={published.length}
    />
  );
}
