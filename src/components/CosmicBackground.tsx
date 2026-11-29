import React, { useMemo } from 'react';

interface StarDot {
  id: number;
  leftPct: number;
  topPct: number;
  color: string;
  glow: string;
  delaySec: number;
  durationSec: number;
}

const STAR_PALETTE = [
  { color: '#FFFFFF', glow: 'rgba(255, 255, 255, 0.95)' },
  { color: '#F9A8D4', glow: 'rgba(236, 72, 153, 0.9)' },
  { color: '#93C5FD', glow: 'rgba(37, 99, 235, 0.9)' },
  { color: '#E9D5FF', glow: 'rgba(147, 51, 234, 0.9)' },
];

// Deterministic 40-star twinkling starfield (2px white/pink/blue dots)
function buildStarfield(count = 40): StarDot[] {
  const dots: StarDot[] = [];
  for (let i = 0; i < count; i++) {
    const seedA = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const seedB = Math.sin(i * 93.989 + 19.19) * 24634.6345;
    const fracA = seedA - Math.floor(seedA);
    const fracB = seedB - Math.floor(seedB);
    const swatch = STAR_PALETTE[i % STAR_PALETTE.length];
    dots.push({
      id: i,
      leftPct: Number((fracA * 96 + 2).toFixed(2)),
      topPct: Number((fracB * 96 + 2).toFixed(2)),
      color: swatch.color,
      glow: swatch.glow,
      durationSec: Number((2.2 + (i % 5) * 0.55).toFixed(2)),
      delaySec: Number(((i * 0.37) % 4.0).toFixed(2)),
    });
  }
  return dots;
}

export const CosmicBackground: React.FC = () => {
  const stars = useMemo(() => buildStarfield(40), []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#040208] no-print"
    >
      {/* Orb 1: Electric Blue (#2563EB) */}
      <div
        className="animate-aurora-left absolute -left-[12%] top-[6%] h-[52vh] w-[56vw] min-w-[300px] max-w-[740px] rounded-full blur-[80px] opacity-80"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, #2563EB 0%, rgba(37, 99, 235, 0.65) 45%, transparent 75%)',
        }}
      />

      {/* Orb 2: Neon Pink (#EC4899) */}
      <div
        className="animate-aurora-right absolute -right-[10%] top-[-4%] h-[50vh] w-[52vw] min-w-[290px] max-w-[700px] rounded-full blur-[80px] opacity-80"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, #EC4899 0%, rgba(236, 72, 153, 0.62) 45%, transparent 75%)',
        }}
      />

      {/* Orb 3: Vibrant Purple (#9333EA) */}
      <div
        className="animate-aurora-center absolute left-[20%] bottom-[4%] h-[54vh] w-[58vw] min-w-[320px] max-w-[780px] rounded-full blur-[80px] opacity-80"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, #9333EA 0%, rgba(147, 51, 234, 0.62) 46%, transparent 76%)',
        }}
      />

      {/* 40 Twinkling White / Pink / Blue 2px Star Dots */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <span
            key={star.id}
            className="animate-pulse animate-star-twinkle absolute rounded-full w-[2px] h-[2px]"
            style={{
              left: `${star.leftPct}%`,
              top: `${star.topPct}%`,
              backgroundColor: star.color,
              boxShadow: `0 0 6px 1px ${star.glow}`,
              animationDuration: `${star.durationSec}s`,
              animationDelay: `${star.delaySec}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
};
