'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface QuoteItem {
  id: string;
  text: string;
  attribution?: string;
  role?: string;
}

export function QuoteShowcase({ quotes, eyebrow }: { quotes: QuoteItem[]; eyebrow?: string }) {
  const [index, setIndex] = useState(0);
  if (quotes.length === 0) return null;
  const active = quotes[index % quotes.length];
  const hasMultiple = quotes.length > 1;
  const prev = () => setIndex(i => (i - 1 + quotes.length) % quotes.length);
  const next = () => setIndex(i => (i + 1) % quotes.length);

  return (
    <div className="quote-showcase">
      <div className="quote-top">
        <div className="quote-meta">
          <span className="gold-rule" aria-hidden="true" />
          {eyebrow && <p className="eyebrow quote-eyebrow">{eyebrow}</p>}
        </div>
        {hasMultiple && (
          <div className="quote-controls" aria-label="Quote navigation">
            <span className="quote-counter" aria-live="polite">
              {String((index % quotes.length) + 1).padStart(2, '0')} / {String(quotes.length).padStart(2, '0')}
            </span>
            <button type="button" className="quote-nav-btn" onClick={prev} aria-label="Previous quote">
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button type="button" className="quote-nav-btn" onClick={next} aria-label="Next quote">
              <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <figure className="quote-strip" key={active.id}>
        <blockquote>
          <span className="quote-mark" aria-hidden="true">“</span>
          {active.text}
        </blockquote>
        {(active.attribution || active.role) && (
          <figcaption>
            {active.attribution && <span className="quote-author">— {active.attribution}</span>}
            {active.role && <span className="quote-role">{active.role}</span>}
          </figcaption>
        )}
      </figure>

      {hasMultiple && (
        <div className="quote-dots" role="tablist" aria-label="Select quote">
          {quotes.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === index % quotes.length}
              aria-label={`Quote ${i + 1}`}
              className={`quote-dot${i === index % quotes.length ? ' is-active' : ''}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
