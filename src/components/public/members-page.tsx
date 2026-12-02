'use client';

import { useMemo, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, Users } from 'lucide-react';
import type { ContentRecord } from '@/types/content';
import { text, strings } from '@/lib/content';
import { MemberCard } from './cards';
import { EmptyState } from '@/components/ui/empty-state';
import { Reveal } from '@/components/ui/reveal';

interface CategorySection {
  category: string;
  members: ContentRecord[];
}

interface Props {
  sections: CategorySection[];
  stats: { label: string; count: number }[];
  interests: string[];
  totalCount: number;
}

// Memoized matching function to prevent recreations
function matches(member: ContentRecord, q: string): boolean {
  if (!q) return true;
  const lq = q.toLowerCase();
  return (
    member.title.toLowerCase().includes(lq) ||
    text(member.data, 'designation').toLowerCase().includes(lq) ||
    text(member.data, 'department').toLowerCase().includes(lq) ||
    strings(member.data, 'research_interests').some(i => i.toLowerCase().includes(lq))
  );
}

export function MembersPageClient({ sections, stats, interests, totalCount }: Props) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const searchRef = useRef<HTMLInputElement>(null);

  const allCategories = useMemo(() => ['All', ...sections.map(s => s.category)], [sections]);

  // Memoize filtered results with correct dependencies
  const filtered = useMemo<CategorySection[]>(() => {
    return sections
      .filter(s => activeCategory === 'All' || s.category === activeCategory)
      .map(s => ({ ...s, members: s.members.filter(m => matches(m, query)) }))
      .filter(s => s.members.length > 0);
  }, [sections, activeCategory, query]);

  // Memoize derived state to prevent unnecessary recalculations
  const { isFiltering, totalFiltered } = useMemo(() => ({
    isFiltering: !!query || activeCategory !== 'All',
    totalFiltered: filtered.reduce((acc, s) => acc + s.members.length, 0),
  }), [filtered, query, activeCategory]);

  // Memoize callbacks to prevent prop drilling issues
  const handleCategoryClick = useCallback((cat: string) => {
    setActiveCategory(cat);
  }, []);

  const handleInterestClick = useCallback((interest: string) => {
    setQuery(interest);
    searchRef.current?.focus();
  }, []);

  const handleClearFilters = useCallback(() => {
    setQuery('');
    setActiveCategory('All');
  }, []);

  return (
    <main id="main-content">

      {/* ── Hero strip with stats ── */}
      <section className="section members-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">OUR PEOPLE</p>
            <h1 className="members-hero-heading">The minds<br />behind RADAR</h1>
            <p className="members-hero-sub">
              A multidisciplinary team of faculty, researchers, and students collaborating at the intersection of engineering and healthcare innovation.
            </p>
          </Reveal>
          {stats.length > 0 && (
            <Reveal delay={0.1}>
              <div className="members-stats-row">
                <div className="members-stat members-stat-total">
                  <strong>{totalCount}</strong>
                  <span>Team members</span>
                </div>
                {stats.map(s => (
                  <div key={s.label} className="members-stat">
                    <strong>{s.count}</strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ── Sticky filter + search bar ── */}
      <section className="section members-filter-section">
        <div className="container">
          <div className="members-toolbar">
            <div className="members-category-tabs" role="tablist" aria-label="Filter by category">
              {allCategories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`members-tab${activeCategory === cat ? ' active' : ''}`}
                  onClick={() => handleCategoryClick(cat)}
                >
                  {cat}
                  {cat !== 'All' && (
                    <span className="members-tab-count">
                      {sections.find(s => s.category === cat)?.members.length ?? 0}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <label className="members-search">
              <Search size={16} strokeWidth={1.75} aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by name, role or interest…"
                aria-label="Search members"
              />
            </label>
          </div>
        </div>
      </section>

      {/* ── Research interests cloud ── */}
      {!isFiltering && interests.length > 0 && (
        <section className="section members-interests-section">
          <div className="container">
            <Reveal>
              <p className="members-interests-label">🔍 Explore research interests</p>
              <div className="members-interests-cloud">
                {interests.map(interest => (
                  <button
                    key={interest}
                    type="button"
                    className="members-interest-chip"
                    onClick={() => handleInterestClick(interest)}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ── Per-category sections ── */}
      {filtered.length === 0 ? (
        <section className="section">
          <div className="container">
            <EmptyState
              title="No matching members"
              description="Try a different category or search term."
            />
          </div>
        </section>
      ) : (
        filtered.map((section, idx) => (
          <section
            key={section.category}
            id={section.category.toLowerCase().replace(/\s+/g, '-')}
            className={`section members-category-section${idx % 2 === 1 ? ' variant-light' : ''}`}
          >
            <div className="container">
              <Reveal>
                <div className="members-category-header">
                  <div>
                    <h2 className="members-category-title">{section.category}</h2>
                    <p className="members-category-count">
                      {section.members.length} {section.members.length === 1 ? 'person' : 'people'}
                    </p>
                  </div>
                  {!isFiltering && (
                    <span className="members-category-icon">
                      <Users size={24} strokeWidth={1.5} />
                    </span>
                  )}
                </div>
              </Reveal>
              <Reveal delay={0.05}>
                <div className="member-grid">
                  {section.members.map(member => (
                    <MemberCard key={member.id} member={member} />
                  ))}
                </div>
              </Reveal>
            </div>
          </section>
        ))
      )}

      {/* ── Results summary ── */}
      {isFiltering && totalFiltered > 0 && (
        <section className="section">
          <div className="container">
            <p className="members-filter-summary">
              Found {totalFiltered} {totalFiltered === 1 ? 'person' : 'people'}
              {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
              {query ? ` matching "${query}"` : ''}{' '}
              <button
                type="button"
                className="members-clear-link"
                onClick={handleClearFilters}
              >
                Clear filters →
              </button>
            </p>
          </div>
        </section>
      )}

      {/* ── Join CTA ── */}
      <section className="section members-join-section">
        <div className="container">
          <Reveal>
            <div className="members-join-card">
              <div>
                <h2 className="members-join-heading">Interested in joining us?</h2>
                <p className="members-join-body">
                  We&apos;re always looking for passionate faculty, postgraduates, and final-year students to collaborate on healthcare engineering research that makes a real difference.
                </p>
              </div>
              <Link href="/contact" className="btn btn-primary">
                Get in touch <ArrowUpRight size={16} strokeWidth={1.75} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    </main>
  );
}
