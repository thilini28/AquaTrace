import { FormEvent, useState } from 'react';
import { AlertCircle, ArrowRight, Check, CheckCircle2, Copy, Loader2, MapPin, Phone, User } from 'lucide-react';
import { COMPLAINT_CATEGORIES, IMAGE_ASSETS } from '../data/seedData';
import { ResilientImage } from './ResilientImage';
import { validatePhone } from '../lib/allocation';
import {
  AppUser,
  ComplaintCategory,
  ComplaintSeverity,
  Village,
  WaterComplaint,
} from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface ReportComplaintViewProps {
  villages: Village[];
  currentUser: AppUser | null;
  onSubmitComplaint: (input: {
    reporterName: string;
    reporterPhone: string;
    villageId: string;
    category: ComplaintCategory;
    locationDetails: string;
    severity: ComplaintSeverity;
    description: string;
  }) => Promise<WaterComplaint> | WaterComplaint;
  onTrackCode: (code: string) => void;
  onNavigateEmergency: () => void;
}

export function ReportComplaintView({
  villages,
  currentUser,
  onSubmitComplaint,
  onTrackCode,
  onNavigateEmergency,
}: ReportComplaintViewProps) {
  const { t } = useLanguage();
  const [reporterName, setReporterName] = useState(currentUser?.fullName ?? '');
  const [reporterPhone, setReporterPhone] = useState(currentUser?.phone ?? '');
  const [villageId, setVillageId] = useState(
    () =>
      villages.find((v) => v.name === currentUser?.villageName)?.id ??
      villages[0]?.id ??
      'v1'
  );
  const [category, setCategory] = useState<ComplaintCategory>(COMPLAINT_CATEGORIES[0]);
  const [locationDetails, setLocationDetails] = useState('');
  const [severity, setSeverity] = useState<ComplaintSeverity>('Medium');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<WaterComplaint | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (reporterName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!validatePhone(reporterPhone)) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (locationDetails.trim().length < 3) {
      setError('Please enter a street or nearby landmark.');
      return;
    }
    if (description.trim().length < 8) {
      setError('Please briefly describe the water issue.');
      return;
    }

    setError('');
    setSubmitting(true);
    void (async () => {
      try {
        const record = await onSubmitComplaint({
          reporterName: reporterName.trim(),
          reporterPhone: reporterPhone.trim(),
          villageId,
          category,
          locationDetails: locationDetails.trim(),
          severity,
          description: description.trim(),
        });
        setSubmitted(record);
        setLocationDetails('');
        setDescription('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not submit complaint.');
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Optional clipboard support
    }
  };

  return (
    <div className="aq-bg-sky-wash min-h-full">
      {/* DARK Header Banner */}
      <section className="relative overflow-hidden bg-[#041426] py-14 text-white">
        <ResilientImage
          src={IMAGE_ASSETS.waterRipples}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#041426]/95 via-[#07365a]/86 to-[#0a6368]/72"
        />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs font-semibold tracking-wider text-cyan-300">{t.report.eyebrow}</p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t.report.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-sky-100/90">
            {t.report.subtitle}
          </p>
        </div>
      </section>

      {/* LIGHT Content Area with Selected DARK Highlight Card */}
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="aq-fade-up lg:col-span-8">
            {submitted ? (
              <div className="aq-light-card aq-fade-up rounded-2xl p-8 text-center lg:p-10">
                <div className="aq-pop-in mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-8 ring-emerald-50/60">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="font-display mt-5 text-2xl font-semibold text-[#06253c]">
                  {t.report.successTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {t.report.successDesc}
                </p>

                <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-5 py-3.5">
                  <span className="font-mono text-2xl font-semibold text-[#06253c] tabular-nums">
                    {submitted.trackingCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(submitted.trackingCode)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#06253c] hover:bg-sky-100"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? t.report.copied : t.report.copy}
                  </button>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onTrackCode(submitted.trackingCode)}
                    className="aq-btn-glow inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    {t.report.trackComplaint}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="cursor-pointer rounded-lg border border-sky-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-sky-50"
                  >
                    {t.report.submitAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="aq-light-card space-y-5 rounded-2xl p-6 lg:p-8"
                noValidate
              >
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#06253c]">{t.report.formTitle}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {t.report.formSubtitle}
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="aq-alert-in flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cmp-name" className="block text-sm font-medium text-[#06253c]">
                      {t.report.nameLabel} <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        id="cmp-name"
                        type="text"
                        value={reporterName}
                        onChange={(e) => setReporterName(e.target.value)}
                        placeholder="e.g. K. A. Nimali Perera"
                        className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cmp-phone" className="block text-sm font-medium text-[#06253c]">
                      {t.report.phoneLabel} <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        id="cmp-phone"
                        type="tel"
                        value={reporterPhone}
                        onChange={(e) => setReporterPhone(e.target.value)}
                        placeholder="e.g. 077 123 4567"
                        className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cmp-village" className="block text-sm font-medium text-[#06253c]">
                      {t.report.villageLabel} <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="cmp-village"
                      value={villageId}
                      onChange={(e) => setVillageId(e.target.value)}
                      className="aq-input-light mt-1.5 h-11 w-full rounded-lg px-3.5 text-sm"
                    >
                      {villages.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.division})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cmp-category" className="block text-sm font-medium text-[#06253c]">
                      {t.report.categoryLabel} <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="cmp-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                      className="aq-input-light mt-1.5 h-11 w-full rounded-lg px-3.5 text-sm"
                    >
                      {COMPLAINT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c === 'Odour / Colour Concern' ? `${c} (note only)` : c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="cmp-loc" className="block text-sm font-medium text-[#06253c]">
                      {t.report.locationLabel} <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        id="cmp-loc"
                        type="text"
                        value={locationDetails}
                        onChange={(e) => setLocationDetails(e.target.value)}
                        placeholder="e.g. Near Kandakuliya Junction, Lane 3"
                        className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cmp-sev" className="block text-sm font-medium text-[#06253c]">
                      {t.report.severityLabel} <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="cmp-sev"
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
                      className="aq-input-light mt-1.5 h-11 w-full rounded-lg px-3.5 text-sm"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="cmp-desc" className="block text-sm font-medium text-[#06253c]">
                    {t.report.descLabel} <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="cmp-desc"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Briefly explain when the issue started and how many houses are affected..."
                    className="aq-input-light mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>

                <div className="border-t border-sky-100 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="aq-btn-glow inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488] px-6 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-80"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        {t.report.submittingBtn}
                      </>
                    ) : (
                      <>
                        {t.report.submitBtn}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="aq-fade-up aq-delay-1 space-y-5 lg:col-span-4">
            <div className="aq-light-card rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-[#06253c]">
                What Happens Next?
              </h3>
              <ol className="mt-4 space-y-4 text-sm">
                {[
                  ['01', 'Submitted', 'Your complaint receives a unique Tracking ID immediately.'],
                  ['02', 'Under Review', 'A water officer checks location and severity details.'],
                  ['03', 'In Progress', 'Field inspection or repair action is underway.'],
                  ['04', 'Resolved', 'Issue closed with officer remarks visible on your tracker.'],
                ].map(([num, label, desc]) => (
                  <li key={num} className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0284c7] tabular-nums">{num}</span>
                    <div>
                      <p className="font-semibold text-[#06253c]">{label}</p>
                      <p className="text-xs leading-relaxed text-slate-600">{desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Selected DARK Highlight Card for Visual Contrast */}
            <div className="aq-dark-card rounded-2xl p-6 text-white">
              <h3 className="font-display text-base font-semibold text-rose-300">
                Completely Out of Drinking Water?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-sky-100/85">
                If households, a school, or elderly residents urgently need a drinking water bowser, submit an emergency request so it enters the priority queue.
              </p>
              <button
                type="button"
                onClick={onNavigateEmergency}
                className="aq-btn-glow mt-4 w-full cursor-pointer rounded-lg bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Request Emergency Bowser
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
