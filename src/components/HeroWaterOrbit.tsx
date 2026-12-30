import {
  CloudRain,
  FlaskConical,
  Home,
  ShowerHead,
  Truck,
  Waves,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/seedData';
import { ResilientImage } from './ResilientImage';

interface OrbitNode {
  id: string;
  label: string;
  icon: LucideIcon;
  angleDeg: number;
  iconColorClass: string;
}

interface OrbitRing {
  id: 'middle' | 'outer';
  radiusPx: number;
  duration: string;
  direction: 'cw' | 'ccw';
  ringClass: string;
  sizeClass: string;
  iconSizeClass: string;
  nodes: OrbitNode[];
}

const ORBIT_RINGS: OrbitRing[] = [
  {
    id: 'middle',
    radiusPx: 132,
    duration: '36s',
    direction: 'cw',
    ringClass: 'border border-cyan-200/18',
    sizeClass: 'h-[40px] w-[40px]',
    iconSizeClass: 'h-[17px] w-[17px]',
    nodes: [
      {
        id: 'community',
        label: 'Households and community',
        icon: Home,
        angleDeg: 60,
        iconColorClass: 'text-sky-100',
      },
      {
        id: 'waves',
        label: 'Clean water supply flow',
        icon: Waves,
        angleDeg: 180,
        iconColorClass: 'text-cyan-200',
      },
      {
        id: 'source',
        label: 'Natural water source',
        icon: CloudRain,
        angleDeg: 300,
        iconColorClass: 'text-teal-200',
      },
    ],
  },
  {
    id: 'outer',
    radiusPx: 194,
    duration: '48s',
    direction: 'ccw',
    ringClass: 'border border-white/14',
    sizeClass: 'h-[46px] w-[46px]',
    iconSizeClass: 'h-[19px] w-[19px]',
    nodes: [
      {
        id: 'bowser',
        label: 'Emergency water bowser',
        icon: Truck,
        angleDeg: 0,
        iconColorClass: 'text-white',
      },
      {
        id: 'quality',
        label: 'Water quality testing',
        icon: FlaskConical,
        angleDeg: 120,
        iconColorClass: 'text-teal-200',
      },
      {
        id: 'tap',
        label: 'Community water tap',
        icon: ShowerHead,
        angleDeg: 240,
        iconColorClass: 'text-cyan-200',
      },
    ],
  },
];

export function HeroWaterOrbit() {
  return (
    <div
      className="relative mx-auto flex h-[308px] w-[308px] items-center justify-center sm:h-[388px] sm:w-[388px] lg:h-[372px] lg:w-[372px] xl:h-[436px] xl:w-[436px]"
      role="img"
      aria-label="Refined concentric water-service icons rotating gently around a real water droplet photo"
    >
      {/* Scaled 480x480 stage keeps concentric clearances exact at every screen size */}
      <div className="relative flex h-[480px] w-[480px] shrink-0 scale-[0.642] items-center justify-center sm:scale-[0.808] lg:scale-[0.775] xl:scale-[0.908]">
        {/* Soft quiet ocean depth backdrop behind the dial */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(8,145,178,0.16)_0%,rgba(6,37,60,0.06)_54%,transparent_72%)]"
        />

        {/* Delicate Inner Dashed Ring with two minimal orbiting beads */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[164px] w-[164px] rounded-full border border-dashed border-white/22"
        >
          <div
            className="aq-orbit-spin-ccw relative h-full w-full"
            style={{ animationDuration: '28s' }}
          >
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#38bdf8] shadow-sm shadow-sky-400/50" />
            <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#2dd4bf]" />
          </div>
        </div>

        {/* Subtle outer sweeping highlight arc */}
        <div
          aria-hidden="true"
          className="aq-orbit-spin-cw pointer-events-none absolute h-[388px] w-[388px] rounded-full border border-transparent border-t-cyan-300/45 border-r-teal-300/20"
          style={{ animationDuration: '52s' }}
        />

        {/* Cohesive Frosted-Glass Rotating Rings (6 balanced icons, zero visual clutter) */}
        {ORBIT_RINGS.map((ring) => {
          const diameterPx = ring.radiusPx * 2;
          const ringSpinClass = ring.direction === 'cw' ? 'aq-orbit-spin-cw' : 'aq-orbit-spin-ccw';
          const nodeCounterClass = ring.direction === 'cw' ? 'aq-orbit-spin-ccw' : 'aq-orbit-spin-cw';

          return (
            <div
              key={ring.id}
              aria-hidden="true"
              className={`pointer-events-none absolute rounded-full ${ring.ringClass}`}
              style={{
                width: `${diameterPx}px`,
                height: `${diameterPx}px`,
              }}
            >
              <div
                className={`relative h-full w-full ${ringSpinClass}`}
                style={{ animationDuration: ring.duration }}
              >
                {ring.nodes.map((node) => {
                  const Icon = node.icon;
                  return (
                    <div
                      key={node.id}
                      className="pointer-events-auto absolute left-1/2 top-1/2 z-10"
                      style={{
                        transform: `translate(-50%, -50%) rotate(${node.angleDeg}deg) translateY(-${ring.radiusPx}px) rotate(${-node.angleDeg}deg)`,
                      }}
                    >
                      {/* Counter-rotates at exact ring speed so icons remain upright */}
                      <div
                        className={nodeCounterClass}
                        style={{ animationDuration: ring.duration }}
                      >
                        <div
                          title={node.label}
                          className={`flex items-center justify-center rounded-full border border-cyan-200/32 bg-[#072642]/82 shadow-[0_10px_24px_-8px_rgba(2,12,24,0.8)] backdrop-blur-md transition-all duration-200 hover:scale-110 hover:border-cyan-200/75 hover:bg-[#0b3e62] ${ring.sizeClass}`}
                        >
                          <Icon
                            className={`${ring.iconSizeClass} ${node.iconColorClass}`}
                            strokeWidth={1.7}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Refined Central Real Water-Droplet Photographic Focal Point */}
        <div className="relative z-20 flex h-[126px] w-[126px] items-center justify-center rounded-full border border-cyan-200/35 bg-[#06223a]/75 p-2 shadow-[0_22px_48px_-12px_rgba(2,12,24,0.85)] backdrop-blur-md">
          <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white/90 bg-[#07314e]">
            <ResilientImage
              src={IMAGE_ASSETS.waterDrop}
              alt="Real clear water droplet creating gentle concentric ripples"
              fallbackLabel="AquaTrace Water"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
