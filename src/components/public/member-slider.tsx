'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { ContentRecord } from '@/types/content';
import { MemberCard } from '@/components/public/cards';

export function MemberSlider({ members }: { members: ContentRecord[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [maxShift, setMaxShift] = useState(0);
  const [visible, setVisible] = useState(4);

  useEffect(() => {
    const measure = () => {
      if (window.innerWidth <= 640) setVisible(1);
      else if (window.innerWidth <= 900) setVisible(2);
      else setVisible(4);

      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track) return;
      setMaxShift(Math.max(0, track.scrollWidth - viewport.clientWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [members.length]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.25', 'end 0.8'],
  });

  const x = useTransform(scrollYProgress, [0, 1], [0, -maxShift]);

  if (members.length === 0) return null;

  if (reduce) {
    return (
      <div className="member-grid">
        {members.map(member => (
          <MemberCard key={member.id} member={member} />
        ))}
      </div>
    );
  }

  const extraCards = Math.max(0, members.length - visible);
  const trackHeight = extraCards > 0 ? `${95 + extraCards * 35}vh` : undefined;

  return (
    <div
      ref={containerRef}
      className={extraCards > 0 ? 'member-scroll-track' : 'member-slider'}
      style={trackHeight ? { minHeight: trackHeight } : undefined}
    >
      <div className={extraCards > 0 ? 'member-slider-sticky' : undefined}>
        <div ref={viewportRef} className="member-slider-viewport" role="region" aria-label="Featured members">
          <motion.div
            ref={trackRef}
            className="member-slider-track"
            style={{ x: extraCards > 0 ? x : 0 }}
          >
            {members.map(member => (
              <div key={member.id} className="member-slider-item">
                <MemberCard member={member} />
              </div>
            ))}
          </motion.div>
        </div>
        {extraCards > 0 && (
          <div className="quote-progress-track" aria-hidden="true">
            <motion.div className="quote-progress-fill" style={{ scaleX: scrollYProgress }} />
          </div>
        )}
      </div>
    </div>
  );
}
