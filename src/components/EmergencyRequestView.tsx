import { FormEvent, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, MapPin, Phone, User, Users } from 'lucide-react';
import { IMAGE_ASSETS, LITERS_OPTIONS } from '../data/seedData';
import { sortEmergenciesWithRank, validatePhone } from '../lib/allocation';
import {
  AppUser,
  EmergencyRequest,
  UrgencyLevel,
  Village,
  WaterBowser,
} from '../types';
import { ResilientImage } from './ResilientImage';
import { StatusText } from './StatusText';
import { useLanguage } from '../i18n/LanguageContext';

interface EmergencyRequestViewProps {
  villages: Village[];
  bowsers: WaterBowser[];
  emergencies: EmergencyRequest[];
  currentUser: AppUser | null;
  onSubmitEmergency: (input: {
    requesterName: string;
    requesterPhone: string;
    villageId: string;
    urgency: UrgencyLevel;
    deliveryAddress: string;
    peopleAffected: number;
    litersNeeded: number;
    reason: string;
  }) => Promise<EmergencyRequest> | EmergencyRequest;
  onTrackCode: (code: string) => void;
}

const URGENCY_CARDS: { value: UrgencyLevel; title: string; subtitle: string; ring: string; active: string; dot: string }[] = [
  {
    value: 'Critical',
    title: 'Critical',
    subtitle: 'Zero water / School / Medical',
    ring: 'hover:border-rose-300',
    active: 'border-rose-500 bg-rose-50/80 ring-2 ring-rose-500/20',
    dot: 'bg-rose-600',
  },
  {
    value: 'High',
    title: 'High',
    subtitle: 'Severe shortage (>24 hrs)',
    ring: 'hover:border-amber-300',
    active: 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/20',
    dot: 'bg-amber-500',
  },
  {
    value: 'Standard',
    title: 'Standard',
    subtitle: 'Backup tank running low',
    ring: 'hover:border-sky-300',
    active: 'border-[#0284c7] bg-sky-50/80 ring-2 ring-sky-500/20',
    dot: 'bg-[#0284c7]',
  },
];

export function EmergencyRequestView({
  villages,
  bowsers,
  emergencies,
  currentUser,
  onSubmitEmergency,
  onTrackCode,
}: EmergencyRequestViewProps) {
  const { t } = useLanguage();
  const [requesterName, setRequesterName] = useState(currentUser?.fullName ?? '');
  const [requesterPhone, setRequesterPhone] = useState(currentUser?.phone ?? '');
  const [villageId, setVillageId] = useState(
    () =>
      villages.find((v) => v.name === currentUser?.villageName)?.id ??
      villages[0]?.id ??
      'v1'
  );
  const [urgency, setUrgency] = useState<UrgencyLevel>('High');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [peopleAffected, setPeopleAffected] = useState('40');
  const [litersNeeded, setLitersNeeded] = useState('4000');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{ record: EmergencyRequest; rank: number } | null>(
    null
  );

  const availableBowsers = bowsers.filter((b) => b.status === 'Available').length;
  const pendingCount = emergencies.filter((e) => e.status === 'Pending').length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (requesterName.trim().length < 2) {
      setError('Please enter the requester name.');
      return;
    }
    if (!validatePhone(requesterPhone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (deliveryAddress.trim().length < 3) {
      setError('Please enter a delivery location or landmark.');
      return;
    }
    const ppl = parseInt(peopleAffected, 10);
    if (Number.isNaN(ppl) || ppl < 1 || ppl > 5000) {
      setError('Please enter estimated people affected (1 to 5000).');
      return;
    }
    if (reason.trim().length < 8) {
      setError('Please explain the reason for the emergency request.');
      return;
    }

    setError('');
    setSubmitting(true);
    void (async () => {
      try {
        const record = await onSubmitEmergency({
          requesterName: requesterName.trim(),
          requesterPhone: requesterPhone.trim(),
          villageId,
          urgency,
          deliveryAddress: deliveryAddress.trim(),
          peopleAffected: ppl,
          litersNeeded: parseInt(litersNeeded, 10),
          reason: reason.trim(),
        });

        const ranked = sortEmergenciesWithRank([...emergencies, record]);
        const matched = ranked.find((r) => r.id === record.id);
        setSubmitted({ record, rank: matched?.queueRank ?? 1 });
        setDeliveryAddress('');
        setReason('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not submit emergency request.');
      } finally {
        setSubmitting(false);
      }
    })();
  };

  return (
    <div className="aq-bg-sky-wash min-h-full">
      {/* DARK Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#4a1020] via-[#072b4d] to-[#085c63] py-14 text-white">
        <div
          aria-hidden="true"
          className="aq-ambient-orb pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-cyan-300/22 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs font-semibold tracking-wider text-rose-200">{t.emergency.eyebrow}</p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t.emergency.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-sky-100/90">
            {t.emergency.subtitle}
          </p>
        </div>
      </section>

      {/* LIGHT Content Area + Selected DARK Availability Card */}
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="aq-fade-up lg:col-span-8">
            {submitted ? (
              <div className="aq-light-card aq-fade-up rounded-2xl p-8 text-center lg:p-10">
                <div className="aq-pop-in mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-8 ring-emerald-50/60">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="font-display mt-5 text-2xl font-semibold text-[#06253c]">
                  {t.emergency.successTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {t.emergency.successDesc}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-4">
                  <div className="rounded-xl border border-sky-200 bg-sky-50 px-6 py-4">
                    <div className="text-xs text-slate-500">{t.emergency.trackingId}</div>
                    <div className="font-mono mt-0.5 text-2xl font-semibold text-[#06253c] tabular-nums">
                      {submitted.record.trackingCode}
                    </div>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-6 py-4">
                    <div className="text-xs font-medium text-rose-700">{t.emergency.queuePosition}</div>
                    <div className="font-mono mt-0.5 text-2xl font-semibold text-rose-700 tabular-nums">
                      #{submitted.rank}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onTrackCode(submitted.record.trackingCode)}
                    className="aq-btn-glow inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    {t.emergency.trackStatus}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="cursor-pointer rounded-lg border border-sky-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-sky-50"
                  >
                    {t.emergency.submitAnother}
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
                  <h2 className="font-display text-xl font-semibold text-[#06253c]">
                    {t.emergency.formTitle}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {t.emergency.formSubtitle}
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

                <fieldset>
                  <legend className="block text-sm font-medium text-[#06253c]">
                    {t.emergency.urgencyLabel} <span className="text-rose-600">*</span>
                  </legend>
                  <div className="mt-2 grid gap-3 sm:grid-cols-3">
                    {URGENCY_CARDS.map((card) => {
                      const selected = urgency === card.value;
                      return (
                        <button
                          key={card.value}
                          type="button"
                          onClick={() => setUrgency(card.value)}
                          aria-pressed={selected}
                          className={`aq-press cursor-pointer rounded-xl border p-3.5 text-left ${
                            selected
                              ? card.active
                              : `border-sky-200/80 bg-white ${card.ring}`
                          }`}
                        >
                          <span className="flex items-center gap-2 text-sm font-semibold text-[#06253c]">
                            <span className={`h-2.5 w-2.5 rounded-full ${card.dot}`} aria-hidden="true" />
                            {card.title}
                          </span>
                          <span className="mt-1 block text-xs text-slate-600">{card.subtitle}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="emg-name" className="block text-sm font-medium text-[#06253c]">
                      {t.emergency.nameLabel} <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        id="emg-name"
                        type="text"
                        value={requesterName}
                        onChange={(e) => setRequesterName(e.target.value)}
                        placeholder="e.g. G. N. Samarasinghe"
                        className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="emg-phone" className="block text-sm font-medium text-[#06253c]">
                      {t.emergency.phoneLabel} <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        id="emg-phone"
                        type="tel"
                        value={requesterPhone}
                        onChange={(e) => setRequesterPhone(e.target.value)}
                        placeholder="e.g. 077 509 7412"
                        className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="emg-village" className="block text-sm font-medium text-[#06253c]">
                      {t.emergency.villageLabel} <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="emg-village"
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
                    <label htmlFor="emg-liters" className="block text-sm font-medium text-[#06253c]">
                      {t.emergency.litersLabel} <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="emg-liters"
                      value={litersNeeded}
                      onChange={(e) => setLitersNeeded(e.target.value)}
                      className="aq-input-light mt-1.5 h-11 w-full rounded-lg px-3.5 text-sm"
                    >
                      {LITERS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="emg-addr" className="block text-sm font-medium text-[#06253c]">
                      {t.emergency.addressLabel} <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        id="emg-addr"
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="e.g. Eluwankulama Community Hall / School Tank"
                        className="aq-input-light h-11 w-full rounded-lg pl-10 pr-3.5 text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="emg-people" className="block text-sm font-medium text-[#06253c]">
                      {t.emergency.peopleLabel} <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        id="emg-people"
                        type="number"
                        min={1}
                        max={5000}
                        value={peopleAffected}
                        onChange={(e) => setPeopleAffected(e.target.value)}
                        className="aq-input-light font-mono h-11 w-full rounded-lg pl-10 pr-3 text-sm tabular-nums"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="emg-reason" className="block text-sm font-medium text-[#06253c]">
                    {t.emergency.reasonLabel} <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="emg-reason"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Main pipe broken for 2 days; no drinking water available for elderly residents and children."
                    className="aq-input-light mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>

                <div className="border-t border-sky-100 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="aq-btn-glow inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-rose-600 to-red-600 px-6 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-80"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        {t.emergency.submittingBtn}
                      </>
                    ) : (
                      <>
                        {t.emergency.submitBtn}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="aq-fade-up aq-delay-1 space-y-5 lg:col-span-4">
            {/* Selected DARK Live Fleet Availability Card */}
            <div className="aq-dark-card rounded-2xl p-6 text-white">
              <p className="text-xs font-semibold tracking-wider text-cyan-300">{t.emergency.fleetEyebrow}</p>
              <h3 className="font-display mt-1 text-lg font-semibold text-white">
                {t.emergency.fleetTitle}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-sky-100/80">
                {t.emergency.fleetDesc}
              </p>
              <div className="mt-4 rounded-xl border border-cyan-400/25 bg-white/10 px-4 py-3 text-xs text-sky-100">
                <strong className="text-cyan-300">{availableBowsers} of {bowsers.length}</strong> bowsers available · <strong className="text-amber-300">{pendingCount}</strong> request(s) waiting.
              </div>
              <ul className="mt-4 divide-y divide-cyan-400/15 text-xs">
                {bowsers.map((b) => (
                  <li key={b.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-mono font-semibold text-white">{b.bowserCode}</p>
                      <p className="text-sky-200/70">{b.capacityLiters.toLocaleString()} L</p>
                    </div>
                    <StatusText onDark value={b.status} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative p-1.5 pt-2">
              {/* Subtle offset curved aqua-teal accent silhouette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 bottom-0 top-4 translate-x-1.5 translate-y-1 rounded-bl-[1.25rem] rounded-br-[4.5rem] rounded-tl-[4.5rem] rounded-tr-[1.25rem] bg-gradient-to-br from-[#0284c7]/30 via-[#06b6d4]/25 to-[#0d9488]/35"
              />
              {/* Delicate curved corner hairline accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 120 120"
                className="pointer-events-none absolute -left-0.5 top-0 h-20 w-20 text-[#06b6d4]/55"
                fill="none"
              >
                <path
                  d="M 8 102 C 8 42, 42 8, 102 8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <circle cx="105" cy="8" r="2.6" fill="#0d9488" />
              </svg>
              <div className="group relative overflow-hidden rounded-bl-[1.25rem] rounded-br-[4.5rem] rounded-tl-[4.5rem] rounded-tr-[1.25rem] border-2 border-white/95 bg-white shadow-[0_18px_38px_-16px_rgba(6,37,60,0.34)] transition-transform duration-300 ease-out hover:-translate-y-0.5">
                <ResilientImage
                  src={IMAGE_ASSETS.emergencyBowserDoc}
                  alt="Water bowser filling a community storage tank along a rural road in Puttalam District"
                  fallbackLabel="Emergency Water Bowser"
                  className="aq-img-zoom aspect-[16/10] w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06253c]/25 via-transparent to-transparent"
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
