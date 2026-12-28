import { memo } from 'react';

interface SparkleStar {
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  color: string;
}

const SPARKLE_STARS: SparkleStar[] = [
  { left: '8%', top: '12%', size: 3.5, delay: '0s', duration: '3.2s', color: '#FFFFFF' },
  { left: '22%', top: '28%', size: 3, delay: '1.1s', duration: '4s', color: '#99F6E4' },
  { left: '36%', top: '9%', size: 3.2, delay: '2.2s', duration: '3.6s', color: '#C4B5FD' },
  { left: '54%', top: '21%', size: 3.6, delay: '0.6s', duration: '4.4s', color: '#FFFFFF' },
  { left: '72%', top: '14%', size: 3, delay: '1.8s', duration: '3.8s', color: '#7DD3FC' },
  { left: '88%', top: '24%', size: 3.4, delay: '2.8s', duration: '3.5s', color: '#FDE68A' },
  { left: '14%', top: '52%', size: 3.2, delay: '1.4s', duration: '4.2s', color: '#F5D0FE' },
  { left: '42%', top: '46%', size: 2.8, delay: '0.4s', duration: '3.4s', color: '#FFFFFF' },
  { left: '66%', top: '58%', size: 3.5, delay: '2.5s', duration: '4.1s', color: '#99F6E4' },
  { left: '91%', top: '62%', size: 3, delay: '0.9s', duration: '3.7s', color: '#C4B5FD' },
  { left: '27%', top: '79%', size: 3.2, delay: '2s', duration: '4.5s', color: '#7DD3FC' },
  { left: '58%', top: '84%', size: 3.4, delay: '1.2s', duration: '3.9s', color: '#FFFFFF' },
  { left: '81%', top: '89%', size: 2.8, delay: '0.3s', duration: '3.3s', color: '#F5D0FE' },
  { left: '6%', top: '88%', size: 3, delay: '1.7s', duration: '4.3s', color: '#FDE68A' },
];

export const GalaxyBackground = memo(function GalaxyBackground() {
  return (
    <div
      aria-hidden="true"
      className="galaxy-stage fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Sweeping Milky Way aurora sheen (compositor opacity only, no expensive blur filter) */}
      <div className="galaxy-milkyway" />

      {/* Soft painted nebula clouds (pure radial gradients, zero GPU blur/blend overhead) */}
      <div className="galaxy-nebula galaxy-nebula-1" />
      <div className="galaxy-nebula galaxy-nebula-2" />

      {/* Lightweight tiled starfield layers (2 GPU layers instead of 164 animated DOM nodes) */}
      <div className="galaxy-starfield-layer galaxy-starfield-base" />
      <div className="galaxy-starfield-layer galaxy-starfield-twinkle" />

      {/* A curated handful of bright foreground sparkle stars */}
      <div className="absolute inset-0">
        {SPARKLE_STARS.map((star, idx) => (
          <span
            key={`sparkle-${idx}`}
            className="galaxy-star-bright galaxy-star-sparkle absolute rounded-full"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
              boxShadow: `0 0 8px ${star.color}`,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      {/* 4 majestic large planets gliding gracefully from side to side */}
      <div className="galaxy-planet-track galaxy-planet-track-1">
        <div className="galaxy-planet galaxy-planet-saturn">
          <span className="galaxy-planet-ring galaxy-planet-ring-back" />
          <span className="galaxy-planet-sphere galaxy-sphere-saturn" />
          <span className="galaxy-planet-ring galaxy-planet-ring-front" />
        </div>
      </div>

      <div className="galaxy-planet-track galaxy-planet-track-2">
        <div className="galaxy-planet galaxy-planet-neptune">
          <span className="galaxy-planet-sphere galaxy-sphere-neptune" />
        </div>
      </div>

      <div className="galaxy-planet-track galaxy-planet-track-3">
        <div className="galaxy-planet galaxy-planet-jupiter">
          <span className="galaxy-planet-sphere galaxy-sphere-jupiter" />
        </div>
      </div>

      <div className="galaxy-planet-track galaxy-planet-track-4">
        <div className="galaxy-planet galaxy-planet-violet">
          <span className="galaxy-planet-ring galaxy-planet-ring-thin" />
          <span className="galaxy-planet-sphere galaxy-sphere-violet" />
        </div>
      </div>

      {/* 3 delicate shooting stars streaking softly across the sky */}
      <span className="galaxy-meteor galaxy-meteor-1" />
      <span className="galaxy-meteor galaxy-meteor-2" />
      <span className="galaxy-meteor galaxy-meteor-3" />
    </div>
  );
});
