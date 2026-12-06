'use client';
import { useReducedMotion } from 'motion/react';

const TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

export function ResearchVisual() {
  const reduce = useReducedMotion();

  return (
    <div className="research-visual" aria-hidden="true">
      <svg viewBox="0 0 520 520" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="hero-grid" width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M26 0H0V26" stroke="#0D2749" strokeOpacity="0.08" strokeWidth="1" />
          </pattern>
          <radialGradient id="grid-fade" cx="50%" cy="48%" r="50%">
            <stop offset="45%" stopColor="#fff" stopOpacity="1" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="grid-mask">
            <rect width="520" height="520" fill="url(#grid-fade)" />
          </mask>
          <linearGradient id="arc-teal" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#087E83" />
            <stop offset="1" stopColor="#0D2749" />
          </linearGradient>
          <linearGradient id="radar-sweep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#087E83" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#087E83" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="520" height="520" fill="url(#hero-grid)" mask="url(#grid-mask)" />

        <g transform="translate(260 250)">
          {/* Instrument degree tick marks around r=196 */}
          <g>
            {TICKS.map(deg => {
              const cardinal = deg % 90 === 0;
              return (
                <line
                  key={deg}
                  x1="0"
                  y1={cardinal ? -206 : -202}
                  x2="0"
                  y2="-196"
                  stroke={cardinal ? '#C69A39' : '#0D2749'}
                  strokeOpacity={cardinal ? 0.85 : 0.25}
                  strokeWidth={cardinal ? 1.75 : 1}
                  strokeLinecap="round"
                  transform={`rotate(${deg})`}
                />
              );
            })}
          </g>

          {/* Outer guide circle */}
          <circle cx="0" cy="0" r="196" stroke="#0D2749" strokeOpacity="0.12" />

          {/* Radar sweep wedge orbiting strictly around (0, 0) inside r=196 */}
          <g>
            <path d="M0 0 L0 -196 A196 196 0 0 1 169.7 -98 Z" fill="url(#radar-sweep)" />
            {!reduce && (
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="16s" repeatCount="indefinite" />
            )}
          </g>

          {/* Outer orbital arcs on r=196 */}
          <g>
            <path d="M0 -196 A196 196 0 0 1 169 -99" stroke="url(#arc-teal)" strokeWidth="9" strokeLinecap="round" />
            <path d="M169 97 A196 196 0 0 1 0 196" stroke="#C69A39" strokeWidth="6" strokeLinecap="round" />
            <path d="M-169 97 A196 196 0 0 1 -196 -2" stroke="#087E83" strokeWidth="6" strokeLinecap="round" opacity="0.75" />
            <circle cx="0" cy="-196" r="4.5" fill="#087E83" />
            <circle cx="0" cy="196" r="3.5" fill="#C69A39" />
            {!reduce && (
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="32s" repeatCount="indefinite" />
            )}
          </g>

          {/* Middle dashed orbit + 3 orbiting nodes strictly inside r=150 */}
          <g>
            <circle cx="0" cy="0" r="150" stroke="#0D2749" strokeOpacity="0.18" strokeDasharray="3 7" />
            <circle cx="150" cy="0" r="5" fill="#0D2749" />
            <circle cx="-75" cy="129.9" r="5" fill="#087E83" />
            <circle cx="-75" cy="-129.9" r="4.5" fill="#C69A39" />
            {!reduce && (
              <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="42s" repeatCount="indefinite" />
            )}
          </g>

          {/* Inner teal orbit ring */}
          <circle cx="0" cy="0" r="104" stroke="#087E83" strokeOpacity="0.35" />

          {/* Traveling ECG pulse inside the r=104 circle */}
          <path d="M-104 0 h44 l18 -40 l26 80 l22 -56 l16 16 h78" stroke="#087E83" strokeOpacity="0.22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M-104 0 h44 l18 -40 l26 80 l22 -56 l16 16 h78"
            stroke="#087E83"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="64 260"
          >
            {!reduce && (
              <animate attributeName="stroke-dashoffset" from="260" to="-64" dur="3.8s" repeatCount="indefinite" />
            )}
          </path>

          {/* Three diagnostic probe branches ("clippings") with gliding signal packets */}
          <g stroke="#0D2749" strokeWidth="1.5" opacity="0.65">
            <path d="M70 -100 l38 -30 h44" />
            <path d="M88 -54 l52 -12 h30" />
            <path d="M80 42 l54 22 h34" />
          </g>
          <g fill="#0D2749">
            <circle cx="108" cy="-130" r="5" />
            <circle cx="140" cy="-66" r="5" />
            <circle cx="134" cy="64" r="5" />
          </g>
          <g fill="#087E83">
            <circle cx="152" cy="-130" r="4">
              {!reduce && <animate attributeName="opacity" values="0.35;1;0.35" dur="3.2s" begin="0s" repeatCount="indefinite" />}
            </circle>
            <circle cx="170" cy="-66" r="4">
              {!reduce && <animate attributeName="opacity" values="0.35;1;0.35" dur="3.2s" begin="1s" repeatCount="indefinite" />}
            </circle>
            <circle cx="168" cy="64" r="4">
              {!reduce && <animate attributeName="opacity" values="0.35;1;0.35" dur="3.2s" begin="2s" repeatCount="indefinite" />}
            </circle>
          </g>

          {/* Inner gold dashed orbit + satellite dot strictly on r=74 */}
          <g>
            <circle cx="0" cy="0" r="74" stroke="#C69A39" strokeOpacity="0.55" strokeDasharray="2 6" />
            <circle cx="74" cy="0" r="3.5" fill="#C69A39" />
            {!reduce && (
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="22s" repeatCount="indefinite" />
            )}
          </g>

          {/* Central node (unknown '?' preserved as requested) */}
          <circle cx="0" cy="0" r="54" fill="#FAFAF7" stroke="#0D2749" strokeOpacity="0.2" />
          <path d="M-20 0 c0 -16 9 -28 22 -28 c11 0 18 7 18 17 c0 13 -11 16 -11 28 M0 30 v2" stroke="#0D2749" strokeWidth="3" strokeLinecap="round" />
        </g>

        <g fontFamily="Manrope, sans-serif" fontSize="10" letterSpacing="2" fill="#778394">
          <text x="72" y="470">IMAGING</text>
          <text x="228" y="470">INTELLIGENCE</text>
          <text x="392" y="470">SENSING</text>
        </g>
      </svg>
    </div>
  );
}
