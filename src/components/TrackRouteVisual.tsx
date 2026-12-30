import { Droplet, Home, MapPin, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface RouteNode {
  id: string;
  x: number;
  y: number;
  icon: LucideIcon;
  ringStroke: string;
  fillGradient: string;
  iconColor: string;
}

// Piecewise cubic Bezier path where every node sits at an exact curve endpoint
const ROUTE_PATH =
  'M 90 94 C 165 44, 250 112, 335 66 C 420 20, 500 130, 585 94 C 670 58, 750 112, 830 68';

const WAVE_PATH_TOP =
  'M 0 56 Q 90 34, 180 56 T 360 56 T 540 56 T 720 56 T 900 56 T 1080 56';

const WAVE_PATH_BOTTOM =
  'M 0 118 Q 100 138, 200 118 T 400 118 T 600 118 T 800 118 T 1000 118';

const ROUTE_NODES: RouteNode[] = [
  {
    id: 'origin',
    x: 90,
    y: 94,
    icon: Droplet,
    ringStroke: '#38bdf8',
    fillGradient: 'url(#aq-node-sky)',
    iconColor: '#ffffff',
  },
  {
    id: 'dispatch',
    x: 335,
    y: 66,
    icon: Truck,
    ringStroke: '#22d3ee',
    fillGradient: 'url(#aq-node-cyan)',
    iconColor: '#ffffff',
  },
  {
    id: 'route-pin',
    x: 585,
    y: 94,
    icon: MapPin,
    ringStroke: '#2dd4bf',
    fillGradient: 'url(#aq-node-teal)',
    iconColor: '#ffffff',
  },
  {
    id: 'community',
    x: 830,
    y: 68,
    icon: Home,
    ringStroke: '#e0f2fe',
    fillGradient: 'url(#aq-node-frost)',
    iconColor: '#0284c7',
  },
];

export function TrackRouteVisual() {
  return (
    <div
      role="img"
      aria-label="Curved water delivery route graphic with four location points and a water droplet indicator"
      className="relative mx-auto mt-6 w-full max-w-4xl overflow-hidden rounded-2xl border border-cyan-300/30 bg-gradient-to-r from-[#041628] via-[#073654] to-[#085c63] px-3 py-5 shadow-[0_14px_34px_-16px_rgba(4,22,40,0.65)] sm:px-6 sm:py-6"
    >
      {/* Subtle Ambient Aqua Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-sky-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full bg-teal-300/22 blur-3xl"
      />

      <svg
        viewBox="0 0 920 156"
        className="relative block h-auto w-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="aq-route-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="30%" stopColor="#22d3ee" />
            <stop offset="62%" stopColor="#2dd4bf" />
            <stop offset="85%" stopColor="#0d9488" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>

          <linearGradient id="aq-wave-gradient-top" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="28%" stopColor="#67e8f9" stopOpacity="0.42" />
            <stop offset="72%" stopColor="#5eead4" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="aq-wave-gradient-bottom" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
            <stop offset="35%" stopColor="#7dd3fc" stopOpacity="0.35" />
            <stop offset="75%" stopColor="#22d3ee" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="aq-node-sky" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>

          <linearGradient id="aq-node-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>

          <linearGradient id="aq-node-teal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>

          <linearGradient id="aq-node-frost" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#bae6fd" />
          </linearGradient>

          <radialGradient id="aq-droplet-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#22d3ee" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>

          <filter id="aq-soft-glow" x="-30%" y="-80%" width="160%" height="260%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <clipPath id="aq-wave-clip">
            <rect x="0" y="0" width="920" height="156" />
          </clipPath>
        </defs>

        {/* Subtle Static Background Water-Wave Lines */}
        <g clipPath="url(#aq-wave-clip)">
          <path
            d={WAVE_PATH_TOP}
            stroke="url(#aq-wave-gradient-top)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d={WAVE_PATH_BOTTOM}
            stroke="url(#aq-wave-gradient-bottom)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>

        {/* Soft Glowing Underlay Path */}
        <path
          d={ROUTE_PATH}
          stroke="url(#aq-route-gradient)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeOpacity="0.22"
          filter="url(#aq-soft-glow)"
        />

        {/* Crisp Gradient Base Route Line */}
        <path
          d={ROUTE_PATH}
          stroke="url(#aq-route-gradient)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.78"
        />

        {/* Subtle Static Dashed Accent Along Route */}
        <path
          d={ROUTE_PATH}
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="12 36"
          strokeOpacity="0.55"
        />

        {/* Decorative Tiny Accent Dots */}
        <circle cx="205" cy="48" r="2" fill="#7dd3fc" fillOpacity="0.55" />
        <circle cx="458" cy="116" r="2" fill="#5eead4" fillOpacity="0.55" />
        <circle cx="712" cy="54" r="2" fill="#e0f2fe" fillOpacity="0.5" />

        {/* Static Circular Location Points with Small Water Icons */}
        {ROUTE_NODES.map((node) => {
          const Icon = node.icon;
          return (
            <g key={node.id}>
              <circle
                cx={node.x}
                cy={node.y}
                r="25"
                stroke={node.ringStroke}
                strokeOpacity="0.3"
                strokeWidth="1.2"
                fill="none"
              />
              <circle
                cx={node.x}
                cy={node.y}
                r="22"
                fill={node.ringStroke}
                fillOpacity="0.14"
              />
              <circle
                cx={node.x}
                cy={node.y}
                r="18"
                fill={node.fillGradient}
                stroke="rgba(255,255,255,0.75)"
                strokeWidth="1.5"
              />
              <Icon
                x={node.x - 9}
                y={node.y - 9}
                width={18}
                height={18}
                color={node.iconColor}
                strokeWidth={2}
              />
            </g>
          );
        })}

        {/* Static Glowing Water Droplet Indicator Positioned on the Route */}
        <g transform="translate(460, 76)" filter="url(#aq-soft-glow)">
          <circle r="15" fill="url(#aq-droplet-halo)" />
          <circle r="5.5" fill="#22d3ee" fillOpacity="0.45" />
          <path
            d="M 0 -9.5 C 4.5 -3.5, 6.8 0.2, 6.8 3.2 A 6.8 6.8 0 0 1 -6.8 3.2 C -6.8 0.2, -4.5 -3.5, 0 -9.5 Z"
            fill="#ffffff"
            stroke="#22d3ee"
            strokeWidth="1.4"
          />
          <circle cx="-2" cy="1.8" r="1.4" fill="#a5f3fc" />
        </g>
      </svg>
    </div>
  );
}
