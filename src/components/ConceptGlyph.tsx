import type { GlyphId } from '../data/concepts';

interface ConceptGlyphProps {
  id: GlyphId;
}

/** Small line diagrams — no images, no extra assets. */
export function ConceptGlyph({ id }: ConceptGlyphProps) {
  return (
    <svg
      className="glyph"
      viewBox="0 0 160 96"
      role="presentation"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <GlyphArt id={id} />
    </svg>
  );
}

function Ground({ y = 78 }: { y?: number }) {
  return (
    <g>
      <line x1="16" y1={y} x2="144" y2={y} />
      <g opacity="0.4" strokeWidth="1">
        {[22, 40, 58, 76, 94, 112, 130].map((x) => (
          <line key={x} x1={x} y1={y + 8} x2={x + 6} y2={y + 2} />
        ))}
      </g>
    </g>
  );
}

function GlyphArt({ id }: { id: GlyphId }) {
  switch (id) {
    case 'gravity':
      return (
        <g>
          <Ground />
          <line x1="80" y1="14" x2="80" y2="58" strokeDasharray="3 5" opacity="0.5" />
          <circle cx="80" cy="32" r="9" fill="currentColor" stroke="none" />
          <line x1="80" y1="46" x2="80" y2="66" />
          <path d="M75.5 60.5 L80 67 L84.5 60.5" />
          <line x1="60" y1="14" x2="100" y2="14" opacity="0.35" />
        </g>
      );
    case 'inertia':
      return (
        <g>
          <Ground y={74} />
          <rect x="30" y="52" width="22" height="22" fill="currentColor" fillOpacity="0.16" />
          <line x1="58" y1="63" x2="86" y2="63" />
          <path d="M81 58.5 L87 63 L81 67.5" />
          <rect x="94" y="52" width="22" height="22" opacity="0.4" strokeDasharray="3 3" />
          <rect x="122" y="52" width="18" height="22" opacity="0.2" strokeDasharray="3 3" />
        </g>
      );
    case 'motion':
      return (
        <g>
          <line x1="22" y1="14" x2="22" y2="80" />
          <line x1="22" y1="80" x2="144" y2="80" />
          <polyline points="34,64 54,56 82,42 124,22" opacity="0.75" />
          <circle cx="34" cy="64" r="3" fill="currentColor" stroke="none" />
          <circle cx="54" cy="56" r="3" fill="currentColor" stroke="none" />
          <circle cx="82" cy="42" r="3" fill="currentColor" stroke="none" />
          <circle cx="124" cy="22" r="3.5" fill="currentColor" stroke="none" />
          <line x1="104" y1="22" x2="118" y2="22" opacity="0.35" />
          <line x1="104" y1="40" x2="118" y2="40" opacity="0.35" />
        </g>
      );
    case 'projectile':
      return (
        <g>
          <Ground y={80} />
          <path d="M24 74 Q 78 2 136 74" strokeDasharray="3 5" opacity="0.45" />
          <line x1="24" y1="74" x2="52" y2="38" opacity="0.6" />
          <circle cx="24" cy="74" r="4" fill="currentColor" stroke="none" />
          <circle cx="80" cy="31" r="3.5" fill="currentColor" stroke="none" />
          <circle cx="124" cy="54" r="3.5" fill="currentColor" stroke="none" />
          <line x1="80" y1="31" x2="80" y2="74" strokeDasharray="2 4" opacity="0.3" />
        </g>
      );
    case 'collisions':
      return (
        <g>
          <Ground y={78} />
          <circle cx="50" cy="54" r="11" fill="currentColor" fillOpacity="0.16" />
          <circle cx="110" cy="54" r="11" fill="currentColor" fillOpacity="0.16" />
          <line x1="18" y1="54" x2="34" y2="54" />
          <path d="M30 50 L36 54 L30 58" />
          <line x1="142" y1="54" x2="126" y2="54" />
          <path d="M130 50 L124 54 L130 58" />
          <g opacity="0.7">
            <line x1="80" y1="36" x2="80" y2="26" />
            <line x1="69" y1="41" x2="62" y2="34" />
            <line x1="91" y1="41" x2="98" y2="34" />
          </g>
        </g>
      );
    case 'friction':
      return (
        <g>
          <Ground y={74} />
          <rect x="56" y="48" width="36" height="26" fill="currentColor" fillOpacity="0.16" />
          <line x1="48" y1="60" x2="24" y2="60" />
          <path d="M29 55.5 L23 60 L29 64.5" />
          <path
            d="M92 74 l6 -4 l-6 -4 l6 -4"
            opacity="0.6"
            strokeWidth="1.2"
          />
          <line x1="56" y1="43" x2="92" y2="43" opacity="0.35" />
        </g>
      );
    case 'circular':
      return (
        <g>
          <circle cx="80" cy="48" r="28" strokeDasharray="3 4" opacity="0.55" />
          <circle cx="80" cy="48" r="2" fill="currentColor" stroke="none" />
          <line x1="80" y1="48" x2="80" y2="22" opacity="0.6" />
          <circle cx="80" cy="20" r="6" fill="currentColor" stroke="none" />
          <line x1="92" y1="20" x2="122" y2="20" />
          <path d="M116 15.5 L122 20 L116 24.5" />
          <path d="M110 30 a 34 34 0 0 1 12 18" opacity="0.35" strokeDasharray="2 4" />
        </g>
      );
    case 'energy':
      return (
        <g>
          <Ground y={80} />
          <rect x="40" y="60" width="14" height="20" fill="currentColor" fillOpacity="0.16" />
          <rect x="66" y="46" width="14" height="34" fill="currentColor" fillOpacity="0.16" />
          <rect x="92" y="32" width="14" height="48" fill="currentColor" fillOpacity="0.16" />
          <path d="M47 54 Q 80 8 108 24" strokeDasharray="3 5" opacity="0.5" />
          <circle cx="108" cy="18" r="5" fill="currentColor" stroke="none" />
          <line x1="34" y1="80" x2="128" y2="80" />
        </g>
      );
    default:
      return null;
  }
}
