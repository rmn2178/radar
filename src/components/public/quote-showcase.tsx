'use client';
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';

export interface QuoteItem {
  id: string;
  text: string;
  attribution?: string;
  role?: string;
}

export function QuoteShowcase({ quotes, eyebrow }: { quotes: QuoteItem[]; eyebrow?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.7', 'end 0.35'],
  });

  useMotionValueEvent(scrollYProgress, 'change', latest => {
    if (quotes.length <= 1) return;
    const nextIdx = Math.min(quotes.length - 1, Math.max(0, Math.floor(latest * quotes.length)));
    if (nextIdx !== index) setIndex(nextIdx);
  });

  if (quotes.length === 0) return null;

  if (reduce || quotes.length === 1) {
    return (
      <div className="quote-showcase quote-stack">
        {quotes.map((item, i) => (
          <figure className="quote-strip" key={item.id}>
            <div className="quote-top">
              <div className="quote-meta">
                <span className="gold-rule" aria-hidden="true" />
                {i === 0 && eyebrow && <p className="eyebrow quote-eyebrow">{eyebrow}</p>}
              </div>
            </div>
            <blockquote>
              <span className="quote-mark" aria-hidden="true">“</span>
              {item.text}
            </blockquote>
            {(item.attribution || item.role) && (
              <figcaption>
                {item.attribution && <span className="quote-author">— {item.attribution}</span>}
                {item.role && <span className="quote-role">{item.role}</span>}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    );
  }

  const active = quotes[index % quotes.length];

  return (
    <div
      ref={containerRef}
      className="quote-scroll-track"
      style={{ minHeight: `${quotes.length * 46}vh` }}
    >
      <div className="quote-showcase quote-sticky">
        <div className="quote-top">
          <div className="quote-meta">
            <span className="gold-rule" aria-hidden="true" />
            {eyebrow && <p className="eyebrow quote-eyebrow">{eyebrow}</p>}
          </div>
          <span className="quote-counter" aria-live="polite">
            {String((index % quotes.length) + 1).padStart(2, '0')} / {String(quotes.length).padStart(2, '0')}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.figure
            className="quote-strip"
            key={active.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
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
          </motion.figure>
        </AnimatePresence>

        <div className="quote-progress-track" aria-hidden="true">
          <motion.div className="quote-progress-fill" style={{ scaleX: scrollYProgress }} />
        </div>
      </div>
    </div>
  );
}
