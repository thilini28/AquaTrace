import { PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/seedData';
import { ResilientImage } from './ResilientImage';

interface CarouselSlide {
  id: string;
  src: string;
  alt: string;
}

const SLIDES: CarouselSlide[] = [
  {
    id: 'drought-tank',
    src: IMAGE_ASSETS.slDocDroughtTank,
    alt: 'White and blue water tanker filling a communal rural storage tank via hose during a dry spell in Sri Lanka',
  },
  {
    id: 'evening-stop',
    src: IMAGE_ASSETS.slDocEveningStop,
    alt: 'Sri Lankan village residents gathering with buckets and cans at a parked water tanker beneath a rain tree',
  },
  {
    id: 'volunteers',
    src: IMAGE_ASSETS.slDocVolunteers,
    alt: 'Local community helpers handing filled blue drinking water jerrycans to elderly Sri Lankan residents',
  },
  {
    id: 'standpipe-queue',
    src: IMAGE_ASSETS.slDocSchoolPoint,
    alt: 'Rural Sri Lankan women and elders waiting patiently with metal pots and blue cans at a shaded village standpipe',
  },
  {
    id: 'metal-pot',
    src: IMAGE_ASSETS.slDocMetalPot,
    alt: 'Close-up of a Sri Lankan woman filling a brushed stainless-steel water pot from a rural standpipe tap',
  },
  {
    id: 'family-carry',
    src: IMAGE_ASSETS.slDocFamilyCarry,
    alt: 'Sri Lankan neighbors walking home along a palm-lined sandy lane carrying freshly filled drinking water containers',
  },
  {
    id: 'bowser-arrival',
    src: IMAGE_ASSETS.carouselBowserArrival,
    alt: 'Emergency drinking water bowser arriving along a palm-lined rural Sri Lankan village road',
  },
  {
    id: 'household-fill',
    src: IMAGE_ASSETS.carouselHouseholdFill,
    alt: 'Water bowser delivering drinking water via blue hose into a rural Sri Lankan household storage tank',
  },
  {
    id: 'closeup-refill',
    src: IMAGE_ASSETS.carouselCloseUpFill,
    alt: 'Clear drinking water pouring from a stainless-steel bowser tap into an aqua-blue plastic water container',
  },
];

// Duplicated slide set allows seamless infinite right-to-left scrolling with zero gaps or jumps
const LOOP_SLIDES = [...SLIDES, ...SLIDES];
const AUTO_SPEED_PX_PER_SEC = 68;
const GAP_PX = 16;

export function EmergencyWaterCarousel() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstCardRef = useRef<HTMLDivElement>(null);

  const offsetRef = useRef(0);
  const stepWidthRef = useRef(0);
  const loopWidthRef = useRef(0);
  const tweenTargetRef = useRef<number | null>(null);
  const isHoveredRef = useRef(false);
  const isFocusWithinRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);

  const [isDragging, setIsDragging] = useState(false);

  const wrapOffset = (value: number): number => {
    const loopW = loopWidthRef.current;
    if (loopW <= 0) return value;
    return ((value % loopW) + loopW) % loopW;
  };

  const applyTransform = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const visualOffset = wrapOffset(offsetRef.current);
    track.style.transform = `translate3d(${-visualOffset}px, 0, 0)`;
  }, []);

  const measure = useCallback(() => {
    const firstCard = firstCardRef.current;
    if (!firstCard) return;
    const cardW = firstCard.getBoundingClientRect().width;
    const stepW = cardW + GAP_PX;
    const prevLoop = loopWidthRef.current;
    const newLoop = stepW * SLIDES.length;

    stepWidthRef.current = stepW;
    loopWidthRef.current = newLoop;

    if (prevLoop > 0 && newLoop > 0) {
      offsetRef.current = (offsetRef.current / prevLoop) * newLoop;
    }
    applyTransform();
  }, [applyTransform]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const loopW = loopWidthRef.current;
      if (loopW > 0 && !isDraggingRef.current) {
        if (tweenTargetRef.current !== null) {
          const diff = tweenTargetRef.current - offsetRef.current;
          if (Math.abs(diff) < 0.75) {
            offsetRef.current = wrapOffset(tweenTargetRef.current);
            tweenTargetRef.current = null;
          } else {
            offsetRef.current += diff * Math.min(1, dt * 8.5);
          }
          applyTransform();
        } else if (!prefersReduced && !isHoveredRef.current && !isFocusWithinRef.current) {
          offsetRef.current = wrapOffset(offsetRef.current + AUTO_SPEED_PX_PER_SEC * dt);
          applyTransform();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [applyTransform]);

  const scrollToStep = (deltaSteps: number) => {
    const stepW = stepWidthRef.current;
    if (stepW <= 0) return;
    const base = tweenTargetRef.current !== null ? tweenTargetRef.current : offsetRef.current;
    const currentStep = Math.round(base / stepW);
    tweenTargetRef.current = (currentStep + deltaSteps) * stepW;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    isDraggingRef.current = true;
    tweenTargetRef.current = null;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    offsetRef.current = wrapOffset(dragStartOffsetRef.current - dx);
    applyTransform();
  };

  const endDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="Emergency water distribution in Sri Lankan communities"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        endDrag();
      }}
      onFocusCapture={() => {
        isFocusWithinRef.current = true;
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          isFocusWithinRef.current = false;
        }
      }}
    >
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`relative overflow-hidden rounded-2xl border border-cyan-300/30 bg-[#051a2e]/85 p-3 shadow-2xl shadow-black/45 backdrop-blur-sm select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          ref={trackRef}
          className="flex gap-4 will-change-transform"
          style={{ touchAction: 'pan-y' }}
        >
          {LOOP_SLIDES.map((slide, idx) => {
            const isClone = idx >= SLIDES.length;
            return (
              <div
                key={`${slide.id}-${idx}`}
                ref={idx === 0 ? firstCardRef : undefined}
                aria-hidden={isClone}
                className="group relative flex-none w-[84%] sm:w-[76%] lg:w-[82%] overflow-hidden rounded-xl border border-sky-200/20 bg-[#041426] shadow-lg shadow-black/35"
              >
                <ResilientImage
                  src={slide.src}
                  alt={slide.alt}
                  fallbackLabel="Emergency Water Distribution"
                  className="pointer-events-none aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            );
          })}
        </div>

        {/* Subtle Edge Gradient Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-3 left-3 w-8 rounded-l-xl bg-gradient-to-r from-[#051a2e]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-3 right-3 w-10 rounded-r-xl bg-gradient-to-l from-[#051a2e]/75 to-transparent"
        />

        {/* Manual Prev / Next Controls */}
        <button
          type="button"
          onClick={() => scrollToStep(-1)}
          aria-label="Previous photo"
          className="absolute left-5 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-cyan-300/40 bg-[#041426]/75 text-white shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-cyan-200 hover:bg-[#0284c7]/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => scrollToStep(1)}
          aria-label="Next photo"
          className="absolute right-5 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-cyan-300/40 bg-[#041426]/75 text-white shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-cyan-200 hover:bg-[#0284c7]/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
