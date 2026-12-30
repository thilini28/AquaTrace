import { useId } from 'react';

interface AquaTraceLogoProps {
  className?: string;
  title?: string;
}

export function AquaTraceLogo({ className = 'h-9 w-9', title = 'AquaTrace' }: AquaTraceLogoProps) {
  const uid = useId();
  const dropGradId = `aq-drop-${uid}`;
  const glossGradId = `aq-gloss-${uid}`;
  const waveGradId = `aq-wave-${uid}`;
  const clipId = `aq-clip-${uid}`;
  const rippleGradId = `aq-ripple-${uid}`;
  const crownGradId = `aq-crown-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      fill="none"
      className={`${className} overflow-visible`}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={dropGradId} x1="14" y1="6" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="40%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#063d5f" />
        </linearGradient>
        <linearGradient id={waveGradId} x1="10" y1="21" x2="38" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="52%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <radialGradient id={glossGradId} cx="35%" cy="28%" r="58%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={rippleGradId} x1="4" y1="43.5" x2="44" y2="43.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="50%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        <linearGradient id={crownGradId} x1="14" y1="43.5" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#2dd4bf" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d="M24 6C24 6 12.5 18.2 12.5 25.2C12.5 31.1 17.6 35.2 24 35.2C30.4 35.2 35.5 31.1 35.5 25.2C35.5 18.2 24 6 24 6Z" />
        </clipPath>
      </defs>

      {/* Surface shadow / reflection ellipse that intensifies as droplet approaches */}
      <ellipse
        className="aq-drop-shadow"
        cx="24"
        cy="43.5"
        rx="8.5"
        ry="2.2"
        fill="#0284c7"
      />

      {/* Expanding circular/perspective water ripples at impact point */}
      <ellipse
        className="aq-logo-ripple-outer"
        cx="24"
        cy="43.5"
        rx="12"
        ry="3.2"
        stroke={`url(#${rippleGradId})`}
        strokeWidth="1.75"
      />
      <ellipse
        className="aq-logo-ripple-inner"
        cx="24"
        cy="43.5"
        rx="9.5"
        ry="2.5"
        stroke="#2dd4bf"
        strokeWidth="1.45"
      />
      <ellipse
        className="aq-logo-ripple-bounce"
        cx="24"
        cy="43.5"
        rx="7.5"
        ry="2"
        stroke="#38bdf8"
        strokeWidth="1.25"
      />

      {/* Brief upward water-crown flare at the moment of impact */}
      <path
        className="aq-splash-crown"
        d="M14.5 43.2C16.8 39.2 19.6 39.4 20.6 42.1C22.2 40.6 25.8 40.6 27.4 42.1C28.4 39.4 31.2 39.2 33.5 43.2"
        stroke={`url(#${crownGradId})`}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Tiny aqua-blue splash droplets scattering outward on impact */}
      <circle className="aq-splash-left" cx="18.2" cy="42.2" r="2.05" fill="#38bdf8" />
      <circle className="aq-splash-right" cx="29.8" cy="42.2" r="2.05" fill="#06b6d4" />
      <circle className="aq-splash-arc-left" cx="20.2" cy="41.4" r="1.5" fill="#7dd3fc" />
      <circle className="aq-splash-arc-right" cx="27.8" cy="41.4" r="1.5" fill="#2dd4bf" />
      <circle className="aq-splash-spray-left" cx="15.5" cy="43" r="1.15" fill="#0ea5e9" />
      <circle className="aq-splash-spray-right" cx="32.5" cy="43" r="1.15" fill="#14b8a6" />

      {/* Complete glossy water-drop logo falling, squashing, splashing, and bouncing */}
      <g className="aq-whole-drop">
        {/* Main glossy ocean-blue droplet body */}
        <path
          d="M24 6C24 6 12.5 18.2 12.5 25.2C12.5 31.1 17.6 35.2 24 35.2C30.4 35.2 35.5 31.1 35.5 25.2C35.5 18.2 24 6 24 6Z"
          fill={`url(#${dropGradId})`}
        />

        {/* Subtle flowing inner turquoise water-wave layers */}
        <g clipPath={`url(#${clipId})`}>
          <g className="aq-logo-wave">
            <path
              d="M6 24.4C11.5 21.2 16.8 21.3 22.2 24.4C27.6 27.5 33.5 27.4 42 23.6V38H6V24.4Z"
              fill={`url(#${waveGradId})`}
              opacity="0.94"
            />
            <path
              d="M7.5 24.7C12.5 21.8 17.5 22 22.5 24.8C27.5 27.6 32.8 27.5 40.5 24.1"
              stroke="#ffffff"
              strokeWidth="1.75"
              strokeLinecap="round"
              opacity="0.95"
            />
            <path
              d="M9 29.8C14 27.5 19 27.7 24 29.8C29 31.9 34 31.7 39.5 29.4"
              stroke="#ccfbf1"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.58"
            />
          </g>
        </g>

        {/* Glossy spherical highlight overlay */}
        <path
          d="M24 6C24 6 12.5 18.2 12.5 25.2C12.5 31.1 17.6 35.2 24 35.2C30.4 35.2 35.5 31.1 35.5 25.2C35.5 18.2 24 6 24 6Z"
          fill={`url(#${glossGradId})`}
        />

        {/* Crisp specular reflection arcs */}
        <path
          d="M19.8 15.8C18.1 18.2 16.9 20.6 16.6 22.5"
          stroke="#ffffff"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.78"
        />
        <circle cx="17.3" cy="25.6" r="0.95" fill="#ffffff" opacity="0.68" />
      </g>
    </svg>
  );
}
