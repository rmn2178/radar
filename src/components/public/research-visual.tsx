'use client';
import { useState } from 'react';

const PILLARS = [
  { id: 'imaging', label: 'IMAGING', summary: 'Medical imaging, radiomics & quantitative feature extraction' },
  { id: 'intelligence', label: 'INTELLIGENCE', summary: 'AI-driven diagnostic models & clinical decision support' },
  { id: 'sensing', label: 'SENSING', summary: 'RF, microwave & biomedical sensing technologies' },
] as const;

type PillarId = (typeof PILLARS)[number]['id'];

export function ResearchVisual() {
  const [active, setActive] = useState<PillarId>('imaging');
  const current = PILLARS.find(p => p.id === active) ?? PILLARS[0];

  return (
    <div className="research-visual">
      <svg viewBox="0 0 520 460" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <pattern id="hero-grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" stroke="#0D2749" strokeOpacity="0.07" strokeWidth="1" /></pattern>
          <linearGradient id="arc-teal" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#087E83" /><stop offset="1" stopColor="#0D2749" /></linearGradient>
        </defs>
        <rect width="520" height="460" fill="url(#hero-grid)" />
        <circle cx="260" cy="230" r="186" stroke="#0D2749" strokeOpacity="0.12" />
        <circle cx="260" cy="230" r="142" stroke="#0D2749" strokeOpacity="0.16" strokeDasharray="3 7" />
        <circle cx="260" cy="230" r="98" stroke="#087E83" strokeOpacity="0.35" />
        <path
          d="M260 44a186 186 0 0 1 160 92"
          stroke="url(#arc-teal)"
          strokeWidth={active === 'imaging' ? 12 : 8}
          strokeOpacity={active === 'imaging' ? 1 : 0.45}
          strokeLinecap="round"
        />
        <path
          d="M420 322a186 186 0 0 1-160 94"
          stroke="#C69A39"
          strokeWidth={active === 'intelligence' ? 10 : 6}
          strokeOpacity={active === 'intelligence' ? 1 : 0.45}
          strokeLinecap="round"
        />
        <path
          d="M100 322a186 186 0 0 1-26-94"
          stroke="#087E83"
          strokeWidth={active === 'sensing' ? 10 : 6}
          strokeOpacity={active === 'sensing' ? 1 : 0.45}
          strokeLinecap="round"
        />
        <path d="M162 230h40l18-40 24 80 22-56 16 16h78" stroke="#087E83" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <g stroke="#0D2749" strokeWidth="1.5" opacity="0.65">
          <path d="M326 138l36-28M362 110h42M344 180l50-12M394 168h28M336 270l52 20M388 290h32" />
        </g>
        <g fill="#0D2749"><circle cx="362" cy="110" r="5" /><circle cx="394" cy="168" r="5" /><circle cx="388" cy="290" r="5" /></g>
        <g fill="#087E83"><circle cx="404" cy="110" r="4" /><circle cx="422" cy="168" r="4" /><circle cx="420" cy="290" r="4" /></g>
        <circle cx="260" cy="230" r="54" fill="#FAFAF7" stroke="#0D2749" strokeOpacity="0.2" />
        <path d="M238 230c0-18 10-30 24-30 12 0 20 8 20 18 0 14-12 18-12 30M260 262v2" stroke="#0D2749" strokeWidth="3" strokeLinecap="round" />
        <circle cx="260" cy="230" r="70" stroke="#C69A39" strokeOpacity="0.5" strokeDasharray="2 6" />
      </svg>
      <div className="research-visual-bar">
        <div className="research-visual-tabs" role="tablist" aria-label="Research pillars">
          {PILLARS.map(pillar => (
            <button
              key={pillar.id}
              type="button"
              role="tab"
              aria-selected={active === pillar.id}
              className={`research-visual-tab${active === pillar.id ? ' is-active' : ''}`}
              onClick={() => setActive(pillar.id)}
              onMouseEnter={() => setActive(pillar.id)}
            >
              {pillar.label}
            </button>
          ))}
        </div>
        <p className="research-visual-caption" aria-live="polite">{current.summary}</p>
      </div>
    </div>
  );
}
