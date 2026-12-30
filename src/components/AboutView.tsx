import {
  ArrowRight,
  Check,
  Clock,
  Droplets,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { AppView, AquaTraceState } from '../types';
import { IMAGE_ASSETS } from '../data/seedData';
import { ResilientImage } from './ResilientImage';
import { RevealSection } from './RevealSection';
import { useLanguage } from '../i18n/LanguageContext';

interface AboutViewProps {
  state: AquaTraceState;
  onNavigate: (view: AppView) => void;
}

export function AboutView({ state, onNavigate }: AboutViewProps) {
  const { t } = useLanguage();
  const availableBowsers = state.bowsers.filter((b) => b.status === 'Available').length;
  const resolvedComplaints = state.complaints.filter((c) => c.status === 'Resolved').length;
  const deliveredEmergencies = state.emergencies.filter((e) => e.status === 'Delivered').length;

  const go = (view: AppView) => {
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="aq-bg-sky-wash min-h-full">
      {/* DARK Header Banner matching Report, Emergency & Track pages */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#04182c] via-[#073256] to-[#0a6569] py-14 text-white">
        <div
          aria-hidden="true"
          className="aq-ambient-orb pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-wider text-cyan-200">
            <span aria-hidden="true" className="h-[1.5px] w-6 rounded-full bg-cyan-300" />
            <span>{t.about.eyebrow}</span>
          </div>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t.about.title}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-sky-100/88 sm:text-base">
            {t.about.subtitle}
          </p>
        </div>
      </section>

      {/* SECTION 1: Mission Story + Real Photo */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <RevealSection className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-[#0284c7]">
                {t.about.purposeEyebrow}
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-[-0.02em] text-[#06253c]">
                {t.about.purposeTitle}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.72] text-slate-600">
                {t.about.purposeP1}
              </p>
              <p className="mt-3 text-[15px] leading-[1.72] text-slate-600">
                {t.about.purposeP2}
              </p>

              {/* Live District Scope Strip */}
              <div className="mt-8 grid grid-cols-3 gap-4 border-y border-sky-200/75 py-5">
                <div>
                  <p className="font-mono text-2xl font-bold text-[#06253c] tabular-nums">
                    {state.villages.length}
                  </p>
                  <p className="text-xs font-medium text-slate-500">{t.about.statDivisions}</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#0284c7] tabular-nums">
                    {availableBowsers}/{state.bowsers.length}
                  </p>
                  <p className="text-xs font-medium text-slate-500">{t.about.statBowsers}</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#0d9488] tabular-nums">
                    {resolvedComplaints + deliveredEmergencies}
                  </p>
                  <p className="text-xs font-medium text-slate-500">{t.about.statCompleted}</p>
                </div>
              </div>
            </RevealSection>

            <RevealSection delayMs={100} className="lg:col-span-6">
              <div className="relative pb-10 pt-3 sm:pb-12">
                {/* Delicate top-right architectural corner bracket */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 80 80"
                  className="pointer-events-none absolute -right-1 top-0 h-16 w-16 text-[#06b6d4]/60"
                  fill="none"
                >
                  <path
                    d="M 12 6 H 68 C 72 6, 74 8, 74 12 V 68"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="8" cy="6" r="2.6" fill="#0d9488" />
                </svg>

                {/* Stepped deep-navy offset backing plate */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-6 right-0 top-10 w-[82%] rounded-2xl bg-gradient-to-br from-[#06253c] via-[#0a3d56] to-[#0d9488] opacity-90 sm:bottom-8"
                />

                {/* Primary editorial photo */}
                <div className="group relative ml-auto mr-3 w-[88%] overflow-hidden rounded-2xl border-[3px] border-white bg-white shadow-[0_24px_48px_-18px_rgba(6,37,60,0.34)] sm:mr-4">
                  <ResilientImage
                    src={IMAGE_ASSETS.transparentAllocationPhoto}
                    alt="Water officer coordinating an organized drinking water bowser distribution with residents in Puttalam District"
                    fallbackLabel="Community Water Distribution"
                    className="aq-img-zoom aspect-[4/3] w-full object-cover object-[50%_26%]"
                  />
                </div>

                {/* Overlapping secondary inset photo */}
                <div className="group absolute bottom-0 left-0 z-10 w-[44%] overflow-hidden rounded-2xl border-[5px] border-white bg-white shadow-[0_20px_40px_-14px_rgba(6,37,60,0.38)] ring-1 ring-sky-200/70 transition-transform duration-300 ease-out hover:-translate-y-1 sm:w-[42%]">
                  <ResilientImage
                    src={IMAGE_ASSETS.waterDrop}
                    alt="Clean water droplet forming calm concentric ripples"
                    fallbackLabel="Clean Water"
                    className="aq-img-zoom aspect-[4/3] w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0369a1]/22 via-transparent to-transparent"
                  />
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* SECTION 2: Core Commitments (Dark Band) */}
      <section className="aq-bg-dark-band py-16 text-white">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <RevealSection className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-cyan-300">
              {t.about.commitmentsEyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white">
              {t.about.commitmentsTitle}
            </h2>
          </RevealSection>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <RevealSection delayMs={0}>
              <div className="h-full rounded-2xl border border-cyan-400/20 bg-white/5 p-6 backdrop-blur-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0284c7] to-[#06b6d4] text-white">
                  <Droplets className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-4 text-lg font-semibold text-white">
                  {t.about.c1Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-sky-100/80">
                  {t.about.c1Desc}
                </p>
              </div>
            </RevealSection>

            <RevealSection delayMs={80}>
              <div className="h-full rounded-2xl border border-teal-400/20 bg-white/5 p-6 backdrop-blur-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0891b2] to-[#0d9488] text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-4 text-lg font-semibold text-white">
                  {t.about.c2Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-sky-100/80">
                  {t.about.c2Desc}
                </p>
              </div>
            </RevealSection>

            <RevealSection delayMs={160}>
              <div className="h-full rounded-2xl border border-sky-400/20 bg-white/5 p-6 backdrop-blur-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0d9488] to-[#0284c7] text-white">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-4 text-lg font-semibold text-white">
                  {t.about.c3Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-sky-100/80">
                  {t.about.c3Desc}
                </p>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* SECTION 3: Who It Serves & District Coverage */}
      <section className="border-b border-sky-200/70 bg-white py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Residents vs Officers */}
            <RevealSection className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-sky-200/80 bg-[#f5fbff] p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-[#0284c7]">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-4 text-lg font-bold text-[#06253c]">
                  {t.about.residentsTitle}
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                  {t.about.residentsItems.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-teal-200/80 bg-[#f2fcfb] p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-[#0d9488]">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display mt-4 text-lg font-bold text-[#06253c]">
                  {t.about.officersTitle}
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                  {t.about.officersItems.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0d9488]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealSection>

            {/* District Coverage List */}
            <RevealSection delayMs={100} className="lg:col-span-5">
              <div className="h-full rounded-2xl border border-sky-200/80 bg-white p-6 shadow-[0_12px_28px_-16px_rgba(6,40,61,0.14)]">
                <p className="text-xs font-semibold tracking-wider text-[#0d9488]">
                  {t.about.coverageEyebrow}
                </p>
                <h3 className="font-display mt-1 text-xl font-bold text-[#06253c]">
                  {t.about.coverageTitle}
                </h3>
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-slate-700">
                  {state.villages.map((v) => (
                    <div key={v.id} className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#06b6d4]" aria-hidden="true" />
                      <span>{v.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* SECTION 4: Contact & Quick Action Band */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <RevealSection>
            <div className="aq-light-card flex flex-col justify-between gap-8 rounded-2xl p-7 lg:flex-row lg:items-center lg:p-9">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-wider text-[#0284c7]">
                  {t.about.contactEyebrow}
                </p>
                <h2 className="font-display mt-1.5 text-2xl font-bold text-[#06253c] sm:text-3xl">
                  {t.about.contactTitle}
                </h2>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#0284c7]" aria-hidden="true" />
                    <a href="tel:+94322265400" className="font-mono text-[13px] hover:text-[#0284c7]">
                      +94 32 226 5400
                    </a>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#0284c7]" aria-hidden="true" />
                    <a href="mailto:support@aquatrace.lk" className="hover:text-[#0284c7]">
                      support@aquatrace.lk
                    </a>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#0d9488]" aria-hidden="true" />
                    <span>{t.about.hours}</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => go('report')}
                  className="aq-btn-glow inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488] px-5 py-3 text-sm font-semibold text-white"
                >
                  {t.home.ctaReport}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go('track')}
                  className="cursor-pointer rounded-xl border border-sky-200 bg-white px-5 py-3 text-sm font-semibold text-[#06253c] transition-colors hover:bg-sky-50"
                >
                  {t.nav.track}
                </button>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
