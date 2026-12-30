import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Droplets,
  MapPin,
  Megaphone,
  Search,
  Send,
  ShieldCheck,
  Truck,
  Workflow,
} from 'lucide-react';
import { AppView, AquaTraceState } from '../types';
import { IMAGE_ASSETS } from '../data/seedData';
import { ResilientImage } from './ResilientImage';
import { PuttalamMap } from './PuttalamMap';
import { AnimatedCounter } from './AnimatedCounter';
import { RevealSection } from './RevealSection';
import { EmergencyWaterCarousel } from './EmergencyWaterCarousel';
import { HeroPhotoCollage } from './HeroPhotoCollage';
import { useLanguage } from '../i18n/LanguageContext';

interface HomeViewProps {
  state: AquaTraceState;
  onNavigate: (view: AppView) => void;
  onTrackCode: (code: string) => void;
}

const HOW_IT_WORKS_META = [
  { step: '01', icon: Send, accent: 'from-[#0284c7] to-[#38bdf8]' },
  { step: '02', icon: ClipboardList, accent: 'from-[#0891b2] to-[#22d3ee]' },
  { step: '03', icon: ShieldCheck, accent: 'from-[#0d9488] to-[#2dd4bf]' },
  { step: '04', icon: Clock, accent: 'from-[#06253c] to-[#0284c7]' },
];

export function HomeView({ state, onNavigate, onTrackCode }: HomeViewProps) {
  const { lang, t } = useLanguage();
  const [quickTrackCode, setQuickTrackCode] = useState('');
  const openComplaints = state.complaints.filter((c) => c.status !== 'Resolved').length;
  const pendingEmergencies = state.emergencies.filter((e) => e.status === 'Pending').length;
  const availableBowsers = state.bowsers.filter((b) => b.status === 'Available').length;
  const deliveredEmergencies = state.emergencies.filter((e) => e.status === 'Delivered').length;

  const go = (view: AppView) => {
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickTrack = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickTrackCode.trim().toUpperCase();
    if (trimmed) {
      onTrackCode(trimmed);
    } else {
      go('track');
    }
  };

  return (
    <div className="bg-[#eef7fc]">
      {/* SECTION 1 (DARK): Distinctive Water-Inspired Hero Section */}
      <section className="relative overflow-hidden bg-[#031222]">
        <ResilientImage
          src={IMAGE_ASSETS.heroWater}
          alt="Clean drinking water bowser arriving in Puttalam District, Sri Lanka"
          fallbackLabel="Puttalam District Water Response"
          className="absolute inset-0 h-full w-full object-cover opacity-38"
        />
        <div aria-hidden="true" className="aq-hero-gradient-bg absolute inset-0" />

        {/* Architectural Hydrographic Contour / Flowing Water Lines Backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 620"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="aq-hero-contour-1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.45" />
              <stop offset="72%" stopColor="#2dd4bf" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="aq-hero-contour-2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="48%" stopColor="#7dd3fc" stopOpacity="0.32" />
              <stop offset="88%" stopColor="#5eead4" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M -60 155 C 180 72, 410 245, 700 165 C 980 88, 1210 235, 1500 120"
            stroke="url(#aq-hero-contour-1)"
            strokeWidth="1.2"
          />
          <path
            d="M -60 225 C 210 142, 445 315, 735 232 C 1020 150, 1240 295, 1500 185"
            stroke="url(#aq-hero-contour-2)"
            strokeWidth="1"
          />
          <path
            d="M -60 300 C 245 215, 480 390, 775 305 C 1060 222, 1265 365, 1500 255"
            stroke="url(#aq-hero-contour-1)"
            strokeWidth="0.9"
          />
          <path
            d="M -60 378 C 280 290, 520 462, 815 378 C 1100 296, 1295 432, 1500 326"
            stroke="url(#aq-hero-contour-2)"
            strokeWidth="0.9"
          />
          <path
            d="M -60 458 C 305 370, 560 530, 855 448 C 1135 370, 1320 500, 1500 400"
            stroke="url(#aq-hero-contour-1)"
            strokeWidth="1.1"
          />
          <circle cx="1090" cy="272" r="248" stroke="#7dd3fc" strokeOpacity="0.1" strokeWidth="1" />
          <circle cx="1090" cy="272" r="326" stroke="#2dd4bf" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="5 10" />
        </svg>

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-14 lg:px-10 lg:pb-28 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="aq-fade-up lg:col-span-7">
              <div className="inline-flex items-center gap-3 text-xs font-medium tracking-[0.06em] text-cyan-200/90">
                <span aria-hidden="true" className="h-[1.5px] w-7 rounded-full bg-gradient-to-r from-sky-300 to-teal-300" />
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  {t.home.eyebrow}
                </span>
              </div>

              <h1
                className="font-display relative mt-5 pl-5 tracking-[-0.03em] text-white sm:pl-6"
                style={{
                  fontSize: 'clamp(2.25rem, 4.2vw, 3.85rem)',
                  lineHeight: 1.06,
                }}
              >
                {/* Left Hydrographic Water-Level Datum Rail */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1.5 left-0 top-1.5 flex w-3 flex-col items-start justify-between"
                >
                  <span className="h-full w-px bg-gradient-to-b from-[#38bdf8]/75 via-[#22d3ee]/45 to-[#2dd4bf]/20" />
                  <span className="absolute -left-[3px] top-[14%] h-[7px] w-[7px] rounded-full border border-[#38bdf8] bg-[#041628]" />
                  <span className="absolute left-0 top-[49%] h-px w-2.5 bg-[#22d3ee]/60" />
                  <span className="absolute -left-[2.5px] bottom-[18%] h-[6px] w-[6px] rounded-full bg-[#2dd4bf]" />
                </span>

                {/* Row 1: Editorial Lead + Bold Headline + Subtle Horizon Waterline */}
                <span className="flex flex-wrap items-baseline gap-x-2.5 sm:flex-nowrap sm:gap-x-3">
                  <span className="shrink-0 font-sans text-[0.62em] font-normal tracking-[0.03em] text-sky-100/82">
                    {t.home.titleFaster}
                  </span>
                  <span className="shrink-0 font-bold text-white">{t.home.titleWaterIssue}</span>
                  <span
                    aria-hidden="true"
                    className="mb-[0.18em] hidden h-px min-w-[2.5rem] flex-1 bg-gradient-to-r from-[#38bdf8]/65 via-[#22d3ee]/25 to-transparent sm:block"
                  />
                </span>

                {/* Row 2: Asymmetrical Indented Anchor + Typographic Water-Tick Ampersand */}
                <span className="mt-1 flex items-center pl-4 sm:pl-9">
                  <span className="font-bold text-white">{t.home.titleReporting}</span>
                  <span className="relative mx-2.5 inline-flex items-center justify-center px-1.5 py-0.5 sm:mx-3.5">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-0 h-px w-4 -translate-x-1/2 bg-[#22d3ee]/70"
                    />
                    <span className="font-sans text-[0.76em] font-medium italic leading-none text-[#22d3ee]">
                      &amp;
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-1/2 h-px w-4 -translate-x-1/2 bg-[#2dd4bf]/70"
                    />
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 76 14"
                    className="pointer-events-none h-3 w-12 shrink-0 opacity-85 sm:w-16"
                    fill="none"
                  >
                    <path
                      d="M 1 7 H 26 C 32 7, 34 2.5, 40 2.5 C 46 2.5, 48 11.5, 54 11.5 C 58 11.5, 60 7, 65 7"
                      stroke="#22d3ee"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <circle cx="71" cy="7" r="2" fill="#2dd4bf" />
                  </svg>
                </span>

                {/* Row 3: Stepped Return + Solid Aqua / Cyan / Teal Emphasis + Crisp Wave-Datum Rule */}
                <span
                  className={`relative mt-1.5 block pb-2.5 pl-0.5 text-[0.8em] leading-[1.15] sm:pl-2 sm:text-[0.82em] ${
                    lang === 'en' ? 'sm:whitespace-nowrap' : ''
                  }`}
                >
                  <span className="font-semibold text-[#38bdf8]">{t.home.titleFair}</span>{' '}
                  <span className="font-bold text-[#22d3ee]">{t.home.titleEmergency}</span>{' '}
                  <span className="relative inline-block font-bold text-[#2dd4bf]">
                    {t.home.titleAllocation}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 10"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute -bottom-[7px] left-0 h-[9px] w-full"
                      fill="none"
                    >
                      <path
                        d="M 1 6 H 124 C 133 6, 137 1.8, 145 1.8 C 153 1.8, 157 8.4, 165 8.4 C 169 8.4, 171 6, 174 6"
                        stroke="#2dd4bf"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <circle cx="177.5" cy="6" r="1.8" fill="#38bdf8" />
                    </svg>
                  </span>
                </span>
              </h1>

              <p className="mt-6 max-w-[54ch] text-[15.5px] leading-[1.68] text-sky-100/86 sm:text-base">
                {t.home.heroDescBefore}
                <strong className="font-semibold text-white">{t.home.heroDescStrong1}</strong>
                {t.home.heroDescAnd}
                <strong className="font-semibold text-white">{t.home.heroDescStrong2}</strong>
                {t.home.heroDescAfter}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => go('report')}
                  className="aq-btn-glow inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488] px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shadow-[0_10px_28px_-8px_rgba(6,182,212,0.58)]"
                >
                  <Megaphone className="h-4 w-4" aria-hidden="true" />
                  {t.home.ctaReport}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go('emergency')}
                  className="aq-btn-glow inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shadow-[0_10px_24px_-8px_rgba(225,29,72,0.48)]"
                >
                  <Truck className="h-4 w-4" aria-hidden="true" />
                  {t.home.ctaEmergency}
                </button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-sky-200/75">
                <span>{t.home.metaDivisions}</span>
                <span aria-hidden="true" className="text-cyan-400/60">·</span>
                <span>{t.home.metaTracking}</span>
                <span aria-hidden="true" className="text-cyan-400/60">·</span>
                <span>{t.home.metaDispatch}</span>
              </div>
            </div>

            {/* Real Documentary Photo Collage + Quick Track Shortcut */}
            <div className="aq-fade-up aq-delay-2 flex flex-col items-center justify-center lg:col-span-5">
              <HeroPhotoCollage />
              <form
                onSubmit={handleQuickTrack}
                aria-label="Quick track request status"
                className="mt-4 flex w-full max-w-[420px] items-center gap-2 rounded-xl border border-cyan-300/28 bg-[#051d33]/80 p-1.5 shadow-[0_12px_28px_-14px_rgba(3,14,28,0.75)] backdrop-blur-md transition-colors focus-within:border-cyan-300/65"
              >
                <Search className="ml-2 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <input
                  type="text"
                  value={quickTrackCode}
                  onChange={(e) => setQuickTrackCode(e.target.value)}
                  placeholder={t.home.quickTrackPlaceholder}
                  aria-label="Enter tracking ID"
                  className="font-mono min-w-0 flex-1 bg-transparent py-1.5 text-xs text-white placeholder:font-sans placeholder:text-sky-200/60 focus:outline-none sm:text-[12.5px]"
                />
                <button
                  type="submit"
                  className="aq-press inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#0d9488] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-110"
                >
                  {t.home.quickTrackBtn}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Subtle Layered Coastal Wave Edge Transitioning Into Light Canvas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-px left-0 h-12 w-full sm:h-16"
        >
          <path
            d="M0 32 C240 66, 480 4, 720 34 C960 64, 1200 10, 1440 36 L1440 72 L0 72 Z"
            fill="#06b6d4"
            fillOpacity="0.16"
          />
          <path
            d="M0 44 C280 72, 540 18, 820 46 C1080 70, 1280 28, 1440 48 L1440 72 L0 72 Z"
            fill="#eef7fc"
          />
        </svg>
      </section>

      {/* Overlapping Live Statistics Strip (Real State Data + Animated Counters) */}
      <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-6 lg:px-10" aria-label="Live service statistics">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="aq-light-card aq-card-lift flex items-center gap-3.5 rounded-2xl border-t-4 border-t-amber-500 p-5">
            <span className="aq-icon-bob flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#06253c]">
                <AnimatedCounter value={openComplaints} />
              </p>
              <p className="text-xs font-medium text-slate-600">{t.home.statOpenComplaints}</p>
            </div>
          </div>

          <div className="aq-light-card aq-card-lift flex items-center gap-3.5 rounded-2xl border-t-4 border-t-rose-500 p-5">
            <span className="aq-icon-bob flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#06253c]">
                <AnimatedCounter value={pendingEmergencies} />
              </p>
              <p className="text-xs font-medium text-slate-600">{t.home.statPendingEmergencies}</p>
            </div>
          </div>

          <div className="aq-light-card aq-card-lift flex items-center gap-3.5 rounded-2xl border-t-4 border-t-[#06b6d4] p-5">
            <span className="aq-icon-bob flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#06253c]">
                <AnimatedCounter value={availableBowsers} suffix={`/${state.bowsers.length}`} />
              </p>
              <p className="text-xs font-medium text-slate-600">{t.home.statAvailableBowsers}</p>
            </div>
          </div>

          <div className="aq-light-card aq-card-lift flex items-center gap-3.5 rounded-2xl border-t-4 border-t-[#0d9488] p-5">
            <span className="aq-icon-bob flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0d9488]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#06253c]">
                <AnimatedCounter value={deliveredEmergencies} />
              </p>
              <p className="text-xs font-medium text-slate-600">{t.home.statDelivered}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 (LIGHT): Core Platform Features — Asymmetrical Editorial Bento Layout */}
      <section className="aq-bg-sky-wash relative overflow-hidden py-20">
        {/* Subtle hydrographic background curves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
          fill="none"
        >
          <path
            d="M -40 120 C 260 40, 520 210, 860 118 C 1140 42, 1320 140, 1490 88"
            stroke="#38bdf8"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          <path
            d="M -40 410 C 310 315, 620 480, 960 392 C 1210 328, 1350 415, 1490 368"
            stroke="#0d9488"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          {/* Editorial Split Section Header */}
          <RevealSection className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-3 text-xs font-semibold tracking-wider text-[#0284c7]">
                <span aria-hidden="true" className="h-[2px] w-7 rounded-full bg-gradient-to-r from-[#0284c7] to-[#0d9488]" />
                <span>{t.home.featuresEyebrow}</span>
              </div>
              <h2 className="font-display mt-2.5 text-3xl font-bold tracking-[-0.025em] text-[#06253c] sm:text-4xl">
                {t.home.featuresTitle}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base lg:col-span-5 lg:pb-1">
              {t.home.featuresDesc}
            </p>
          </RevealSection>

          {/* Asymmetrical Layout: 1 Featured Card + 3 Supporting Cards (Matched Height) */}
          <div className="mt-12 grid gap-5 lg:grid-cols-12 lg:items-stretch">
            {/* DOMINANT FEATURED CARD: Transparent Request Allocation (Compact Deep Navy) */}
            <RevealSection delayMs={0} className="lg:col-span-5">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] bg-[#04182c] text-white shadow-[0_24px_52px_-22px_rgba(4,24,44,0.46)] ring-1 ring-sky-200/20 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_30px_62px_-20px_rgba(2,132,199,0.42)]">
                {/* Circular Water-Lens Showcase Frame */}
                <div className="relative flex flex-1 items-center justify-center bg-[radial-gradient(circle_at_50%_50%,rgba(8,145,178,0.22),transparent_68%)] px-4 pb-1 pt-6 sm:pt-7">
                  <div className="relative flex items-center justify-center">
                    {/* Outer subtle dashed concentric ring */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-cyan-300/28"
                    />
                    {/* Fine accent arc SVG */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 280"
                      className="pointer-events-none absolute -inset-4 h-[calc(100%+32px)] w-[calc(100%+32px)]"
                      fill="none"
                    >
                      <path
                        d="M 10.9 112.6 A 132 132 0 0 1 176.4 13.1"
                        stroke="#22d3ee"
                        strokeOpacity="0.72"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 269.1 167.4 A 132 132 0 0 1 103.6 266.9"
                        stroke="#2dd4bf"
                        strokeOpacity="0.62"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <circle cx="176.4" cy="13.1" r="3.2" fill="#38bdf8" />
                      <circle cx="103.6" cy="266.9" r="2.8" fill="#2dd4bf" />
                    </svg>
                    {/* Crisp inner collar ring */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1 rounded-full border border-cyan-200/25"
                    />
                    {/* Circular Photo */}
                    <div className="relative h-[256px] w-[256px] overflow-hidden rounded-full border-[3px] border-white/90 bg-[#072642] shadow-[0_20px_44px_-14px_rgba(2,12,24,0.85)] sm:h-[286px] sm:w-[286px] lg:h-[274px] lg:w-[274px] xl:h-[302px] xl:w-[302px]">
                      <ResilientImage
                        src={IMAGE_ASSETS.transparentAllocationPhoto}
                        alt="Water officer logging an organized community drinking water distribution from a blue and white bowser in coastal Sri Lanka"
                        fallbackLabel="Transparent Request Allocation"
                        className="h-full w-full object-cover object-[50%_38%] transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </div>
                </div>

                <div className="relative z-10 flex shrink-0 flex-col px-6 pb-6 pt-3 sm:px-7 sm:pb-6 sm:pt-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/35 bg-[#0a3454]/85 text-cyan-200 backdrop-blur-md transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105">
                      <Workflow className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-cyan-300/50 to-transparent" />
                  </div>
                  <h3 className="font-display mt-3.5 text-2xl font-bold leading-[1.18] tracking-[-0.02em] text-white">
                    {t.home.f3Title}
                  </h3>
                  <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-sky-100/86">
                    {t.home.f3Desc}
                  </p>
                  <button
                    type="button"
                    onClick={() => go('login')}
                    className="group/btn mt-4 inline-flex cursor-pointer items-center gap-2.5 self-start rounded-xl border border-cyan-300/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:border-cyan-200 hover:bg-[#06b6d4] hover:text-[#031627]"
                  >
                    {t.home.f3Btn}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#2dd4bf]"
                />
              </article>
            </RevealSection>

            {/* RIGHT SUPPORTING COLUMN: Compact Stack Matching Left Card Height */}
            <div className="flex flex-col gap-5 lg:col-span-7">
              {/* SUPPORTING CARD 1: Horizontal Split (Image Left · Content Right) */}
              <RevealSection delayMs={80}>
                <article className="group relative grid overflow-hidden rounded-[22px] border border-sky-200/80 bg-white shadow-[0_14px_34px_-18px_rgba(6,37,60,0.18)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#38bdf8]/80 hover:shadow-[0_22px_46px_-18px_rgba(2,132,199,0.26)] sm:grid-cols-12">
                  <div className="relative h-[160px] overflow-hidden sm:col-span-5 sm:h-auto sm:min-h-[186px]">
                    <ResilientImage
                      src={IMAGE_ASSETS.communityTap}
                      alt="Community roadside drinking water standpipe in Puttalam District"
                      fallbackLabel="Community Issue Reporting"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-tr from-[#03213a]/40 via-transparent to-transparent"
                    />
                  </div>

                  <div className="flex flex-col justify-between p-5 sm:col-span-7">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0284c7] to-[#06b6d4] text-white shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105">
                          <Megaphone className="h-[18px] w-[18px]" aria-hidden="true" />
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#0284c7]/35 to-transparent" />
                      </div>
                      <h3 className="font-display mt-3 text-[19px] font-bold leading-snug tracking-[-0.015em] text-[#06253c]">
                        {t.home.f1Title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                        {t.home.f1Desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => go('report')}
                      className="group/btn mt-3 inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-semibold text-[#0284c7] transition-colors hover:text-[#06253c]"
                    >
                      {t.home.f1Btn}
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#0284c7] to-[#06b6d4] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </article>
              </RevealSection>

              {/* BOTTOM PAIR: Contrasting Compact Image Placements Side-by-Side */}
              <div className="grid flex-1 gap-5 sm:grid-cols-2">
                {/* SUPPORTING CARD 2: Aqua-Mist Surface · Inset Framed Photo Top */}
                <RevealSection delayMs={150} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-cyan-200/80 bg-gradient-to-b from-[#effbff] to-white shadow-[0_14px_34px_-18px_rgba(8,145,178,0.18)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#06b6d4]/80 hover:shadow-[0_22px_44px_-18px_rgba(6,182,212,0.28)]">
                    <div className="p-2.5 pb-0">
                      <div className="relative h-[126px] w-full overflow-hidden rounded-[14px]">
                        <ResilientImage
                          src={IMAGE_ASSETS.waterDrop}
                          alt="Pure water droplet creating gentle concentric ripples on calm aqua water"
                          fallbackLabel="Emergency Water Requests"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#0e7490]/35 to-transparent"
                        />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-4 pt-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0891b2] to-[#06b6d4] text-white shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105">
                          <Droplets className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#06b6d4]/35 to-transparent" />
                      </div>
                      <h3 className="font-display mt-2.5 text-[16.5px] font-bold leading-snug tracking-[-0.015em] text-[#06253c]">
                        {t.home.f2Title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-[13px] leading-[1.48] text-slate-600">
                        {t.home.f2Desc}
                      </p>
                      <button
                        type="button"
                        onClick={() => go('emergency')}
                        className="group/btn mt-3 inline-flex cursor-pointer items-center gap-1.5 self-start text-[13.5px] font-semibold text-[#0891b2] transition-colors hover:text-[#06253c]"
                      >
                        {t.home.f2Btn}
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#0891b2] to-[#2dd4bf] transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  </article>
                </RevealSection>

                {/* SUPPORTING CARD 3: Inverted Layout · Content Top + Full-Bleed Photo Bottom */}
                <RevealSection delayMs={220} className="h-full">
                  <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border border-teal-200/80 bg-white shadow-[0_14px_34px_-18px_rgba(13,148,136,0.18)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#2dd4bf] hover:shadow-[0_22px_44px_-18px_rgba(13,148,136,0.28)]">
                    <div className="flex flex-1 flex-col p-4 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0d9488] to-[#0891b2] text-white shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105">
                          <Search className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#0d9488]/35 to-transparent" />
                      </div>
                      <h3 className="font-display mt-2.5 text-[16.5px] font-bold leading-snug tracking-[-0.015em] text-[#06253c]">
                        {t.home.f4Title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-[13px] leading-[1.48] text-slate-600">
                        {t.home.f4Desc}
                      </p>
                      <button
                        type="button"
                        onClick={() => go('track')}
                        className="group/btn mt-3 inline-flex cursor-pointer items-center gap-1.5 self-start text-[13.5px] font-semibold text-[#0d9488] transition-colors hover:text-[#06253c]"
                      >
                        {t.home.f4Btn}
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="relative h-[126px] w-full shrink-0 overflow-hidden">
                      <ResilientImage
                        src={IMAGE_ASSETS.trackStatusCard}
                        alt="Water bowser traveling along a rural Puttalam road with live route tracking on a smartphone map"
                        fallbackLabel="Request Status Tracking"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-white/55 to-transparent"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0f766e]/35 to-transparent"
                      />
                    </div>

                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#0d9488] to-[#0284c7] transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  </article>
                </RevealSection>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 (LIGHT WHITE/ICE): How It Works Step-by-Step */}
      <section className="border-y border-sky-200/60 bg-white py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <RevealSection className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-[#0d9488]">{t.home.howEyebrow}</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#06253c] sm:text-4xl">
              {t.home.howTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {t.home.howDesc}
            </p>
          </RevealSection>

          <div className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Desktop connecting gradient line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[12%] right-[12%] top-8 hidden h-[2px] bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488] opacity-35 lg:block"
            />
            {HOW_IT_WORKS_META.map((item, idx) => {
              const Icon = item.icon;
              const copy = t.home.steps[idx];
              return (
                <RevealSection key={item.step} delayMs={idx * 80} className="group relative text-center">
                  <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-50 to-teal-50 ring-1 ring-sky-200/80 shadow-sm transition-shadow group-hover:shadow-md">
                    <div className={`aq-icon-bob flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-sm`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#06253c] text-[10px] font-bold text-cyan-200 ring-2 ring-white">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display mt-5 text-lg font-semibold text-[#06253c]">
                    {copy.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {copy.desc}
                  </p>
                </RevealSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4 (DARK): Emergency Water Highlight Band */}
      <section className="aq-bg-dark-band relative overflow-hidden py-20 text-white">
        <div
          aria-hidden="true"
          className="aq-ambient-orb pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <RevealSection className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-rose-300">
                {t.home.emgBandEyebrow}
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {t.home.emgBandTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-sky-100/85 sm:text-base">
                {t.home.emgBandDesc}
              </p>

              <div className="mt-6 flex flex-wrap gap-6 border-y border-cyan-400/20 py-4 text-sm">
                <div>
                  <p className="font-mono text-2xl font-bold text-cyan-300">
                    {availableBowsers}/{state.bowsers.length}
                  </p>
                  <p className="text-xs text-sky-200/75">{t.home.emgBowsersReady}</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-rose-300">
                    {pendingEmergencies}
                  </p>
                  <p className="text-xs text-sky-200/75">{t.home.emgWaiting}</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-teal-300">
                    {deliveredEmergencies}
                  </p>
                  <p className="text-xs text-sky-200/75">{t.home.emgCompleted}</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => go('emergency')}
                  className="aq-btn-glow inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_22px_-8px_rgba(225,29,72,0.5)]"
                >
                  <Truck className="h-4 w-4" aria-hidden="true" />
                  {t.home.ctaEmergency}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go('track')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-300/35 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/18"
                >
                  {t.home.emgTrackBtn}
                </button>
              </div>
            </RevealSection>

            <RevealSection delayMs={120} className="lg:col-span-6">
              <EmergencyWaterCarousel />
            </RevealSection>
          </div>
        </div>
      </section>

      {/* SECTION 5 (LIGHT): Community Impact & Puttalam District Coverage Map */}
      <section className="aq-bg-light-band py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <RevealSection className="lg:col-span-7">
              <div className="relative py-2 pr-3 sm:py-3 sm:pr-4">
                {/* Offset layered deep-ocean to teal bay-arch backing silhouette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-3 right-0 top-5 rounded-bl-[1.5rem] rounded-br-[6.5rem] rounded-tl-[1.5rem] rounded-tr-[6.5rem] bg-gradient-to-br from-[#06253c]/90 via-[#0891b2]/70 to-[#0d9488]/65 opacity-25 sm:rounded-br-[9.5rem] sm:rounded-tr-[9.5rem]"
                />
                {/* Subtle left-top corner architectural tick accent */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 96 64"
                  className="pointer-events-none absolute -left-2 -top-1 h-12 w-18 text-[#0284c7]/55"
                  fill="none"
                >
                  <path
                    d="M 4 56 V 18 C 4 10, 10 4, 18 4 H 82"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="88" cy="4" r="2.6" fill="#0d9488" />
                </svg>
                {/* Delicate curved dots hugging the right bay arch */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-1/2 hidden h-[68%] w-3 -translate-y-1/2 flex-col items-center justify-between sm:flex"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]/80" />
                  <span className="h-2 w-2 rounded-full bg-[#06b6d4]/90" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0d9488]/80" />
                </div>

                {/* Main photo in unique flat-left, sweeping curved-right bay-arch shape */}
                <div className="group relative overflow-hidden rounded-bl-[1.5rem] rounded-br-[5.5rem] rounded-tl-[1.5rem] rounded-tr-[5.5rem] border-[3px] border-white bg-white shadow-[0_22px_48px_-18px_rgba(6,37,60,0.3)] transition-transform duration-300 ease-out hover:-translate-y-0.5 sm:rounded-br-[9rem] sm:rounded-tr-[9rem]">
                  <ResilientImage
                    src={IMAGE_ASSETS.puttalamDistribution}
                    alt="Sri Lankan rural community members in Puttalam District collecting clean drinking water from a blue and white water bowser"
                    fallbackLabel="Puttalam Community Water Distribution"
                    className="aq-img-zoom aspect-[16/10] w-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#06253c]/25 via-transparent to-transparent"
                  />
                </div>
              </div>
            </RevealSection>

            <RevealSection delayMs={100} className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#0284c7]">
                {t.home.impactEyebrow}
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#06253c]">
                {t.home.impactTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {t.home.impactDesc}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-[#0d9488]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{t.home.impactBullet1}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[#0284c7]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{t.home.impactBullet2}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-[#0891b2]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{t.home.impactBullet3}</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => go('track')}
                className="aq-btn-glow mt-7 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#06253c] via-[#0284c7] to-[#0d9488] px-6 py-3 text-sm font-semibold text-white"
              >
                {t.home.impactBtn}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </RevealSection>
          </div>

          <RevealSection className="mt-16">
            <div id="district-map-section" className="aq-light-card scroll-mt-24 overflow-hidden rounded-2xl">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#041d33] via-[#0284c7] to-[#0d9488]" aria-hidden="true" />
              <div className="p-5 lg:p-7">
                <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-end">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#0d9488]">
                      {t.home.mapEyebrow}
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-bold text-[#06253c]">
                      {t.home.mapTitle}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
                    <span className="text-rose-700">{t.home.legendRed}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-amber-700">{t.home.legendAmber}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-emerald-700">{t.home.legendGreen}</span>
                  </div>
                </div>
                <PuttalamMap
                  villages={state.villages}
                  complaints={state.complaints}
                  emergencies={state.emergencies}
                />
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
