import React, { useId } from 'react';

interface AnimatedLogoProps {
  size?: number | string;
  className?: string;
}

export const AnimatedLogo: React.FC<AnimatedLogoProps> = ({
  size = 32,
  className = '',
}) => {
  const rawId = useId();
  const gradId = `jn-grad-${rawId.replace(/:/g, '')}`;
  const glowId = `jn-glow-${rawId.replace(/:/g, '')}`;

  const numSize = typeof size === 'number' ? `${size}px` : size;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 rounded-xl overflow-hidden shadow-xs bg-[#C81E3D] dark:bg-[#E11D48] transition-transform duration-300 group-hover:scale-105 select-none ${className}`}
      style={{ width: numSize, height: numSize, minWidth: numSize, minHeight: numSize }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full block"
      >
        <defs>
          {/* Background animated gradient with unique ID */}
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C81E3D">
              <animate
                attributeName="stop-color"
                values="#C81E3D;#E11D48;#B91C1C;#C81E3D"
                dur="4s"
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="100%" stopColor="#881337">
              <animate
                attributeName="stop-color"
                values="#881337;#9F1239;#881337"
                dur="4s"
                repeatCount="indefinite"
              />
            </stop>
          </linearGradient>

          {/* Glowing dot filter with unique ID */}
          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Background Tile with gradient */}
        <rect width="64" height="64" rx="16" fill={`url(#${gradId})`} />

        {/* Inner subtle border with breathing shimmer */}
        <rect
          x="1.5"
          y="1.5"
          width="61"
          height="61"
          rx="14.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.25"
          strokeWidth="1.5"
        >
          <animate
            attributeName="stroke-opacity"
            values="0.18;0.38;0.18"
            dur="3s"
            repeatCount="indefinite"
          />
        </rect>

        {/* JN Monogram Group: comfortably proportioned with clean breathing room */}
        <g id="jn-monogram-inner" className="transition-transform duration-300 group-hover:scale-105 origin-center">
          {/* Animated Glowing Node Dot above J */}
          <circle
            cx="26"
            cy="19"
            r="3.0"
            fill="#FAF8F5"
            filter={`url(#${glowId})`}
            className="transition-transform duration-300 group-hover:-translate-y-0.5"
          >
            <animate
              attributeName="r"
              values="2.7; 3.9; 2.7"
              dur="1.6s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines="0.4 0 0.2 1; 0.4 0 0.2 1"
            />
            <animate
              attributeName="fill"
              values="#FAF8F5; #FECDD3; #FAF8F5"
              dur="1.6s"
              repeatCount="indefinite"
            />
          </circle>

          {/* Letter J */}
          <path
            d="M26 26V38C26 42 23 44.5 19.5 44.5C16.5 44.5 15.5 42.5 15.5 40"
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Letter N */}
          <path
            d="M33.5 44.5V26L47.5 44.5V26"
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <animateTransform
            attributeName="transform"
            type="translate"
            values="0,0; 0,-1; 0,0"
            dur="2.8s"
            repeatCount="indefinite"
            calcMode="spline"
            keySplines="0.4 0 0.2 1; 0.4 0 0.2 1"
          />
        </g>
      </svg>
    </div>
  );
};
