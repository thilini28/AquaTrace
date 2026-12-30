import { IMAGE_ASSETS } from '../data/seedData';
import { ResilientImage } from './ResilientImage';

export function HeroPhotoCollage() {
  return (
    <div className="relative w-full max-w-[420px] p-1">
      {/* Subtle thin aqua corner framing accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 80 80"
        className="pointer-events-none absolute -left-2 -top-2 h-14 w-14 text-cyan-300/60"
        fill="none"
      >
        <path
          d="M 6 66 V 16 C 6 10, 10 6, 16 6 H 66"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="70" cy="6" r="2.4" fill="#2dd4bf" />
      </svg>

      {/* Primary Hero Photo: Crystal-clear drinking water close-up */}
      <div className="group relative overflow-hidden rounded-2xl border-2 border-white/85 bg-[#04182c] shadow-[0_22px_46px_-16px_rgba(2,12,24,0.85)]">
        <ResilientImage
          src={IMAGE_ASSETS.carouselCloseUpFill}
          alt="Hands filling a clear blue container with safe drinking water from a community bowser tap"
          fallbackLabel="Clean Drinking Water"
          className="aq-img-zoom aspect-[16/9] w-full object-cover object-center"
        />
      </div>

      {/* Bottom Staggered Pair: Rural Bowser Stop + Coastal Water Tower */}
      <div className="mt-3 grid grid-cols-12 gap-3">
        <div className="group relative col-span-7 overflow-hidden rounded-xl border-2 border-white/80 bg-[#04182c] shadow-[0_18px_36px_-14px_rgba(2,12,24,0.85)]">
          <ResilientImage
            src={IMAGE_ASSETS.slDocEveningStop}
            alt="Residents collecting clean drinking water from a community water tanker along a village road"
            fallbackLabel="Community Water Tanker"
            className="aq-img-zoom aspect-[16/10] w-full object-cover object-center"
          />
        </div>
        <div className="group relative col-span-5 overflow-hidden rounded-xl border-2 border-white/80 bg-[#04182c] shadow-[0_18px_36px_-14px_rgba(2,12,24,0.85)]">
          <ResilientImage
            src={IMAGE_ASSETS.waterTower}
            alt="Elevated community water tower near the coast in Puttalam District"
            fallbackLabel="Coastal Water Tower"
            className="aq-img-zoom h-full min-h-[104px] w-full object-cover object-[50%_38%]"
          />
        </div>
      </div>

      {/* Quiet bottom-right teal line accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 right-2 flex items-center gap-1.5 opacity-80"
      >
        <span className="h-[1.5px] w-10 rounded-full bg-gradient-to-l from-teal-300 to-transparent" />
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
      </div>
    </div>
  );
}
