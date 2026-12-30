import { FormEvent, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AppUser, AquaTraceState } from '../types';
import { formatShortDate } from '../lib/allocation';
import { StatusText } from './StatusText';
import { IMAGE_ASSETS } from '../data/seedData';
import { ResilientImage } from './ResilientImage';
import { TrackRouteVisual } from './TrackRouteVisual';
import { useLanguage } from '../i18n/LanguageContext';

interface TrackStatusViewProps {
  state: AquaTraceState;
  currentUser: AppUser | null;
  initialCode?: string;
}

export function TrackStatusView({
  state,
  currentUser,
  initialCode = '',
}: TrackStatusViewProps) {
  const { t } = useLanguage();
  const [inputCode, setInputCode] = useState(initialCode);
  const [activeCode, setActiveCode] = useState(initialCode.trim().toUpperCase());

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = inputCode.trim().toUpperCase();
    if (cleaned) setActiveCode(cleaned);
  };

  const runQuick = (code: string) => {
    setInputCode(code);
    setActiveCode(code.toUpperCase());
  };

  const lookup = useMemo(() => {
    if (!activeCode) return null;
    const cmp = state.complaints.find(
      (c) => c.trackingCode.toUpperCase() === activeCode
    );
    if (cmp) {
      return {
        type: 'complaint' as const,
        item: cmp,
        logs: state.logs
          .filter((l) => l.recordCode.toUpperCase() === activeCode)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      };
    }
    const emg = state.emergencies.find(
      (e) =>
        e.trackingCode.toUpperCase() === activeCode ||
        (e.deliveryCode && e.deliveryCode.toUpperCase() === activeCode)
    );
    if (emg) {
      return {
        type: 'emergency' as const,
        item: emg,
        logs: state.logs
          .filter((l) => l.recordCode.toUpperCase() === emg.trackingCode.toUpperCase())
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      };
    }
    return { type: 'not-found' as const };
  }, [activeCode, state]);

  const myRequests = useMemo(() => {
    if (!currentUser) return [];
    const cmps = state.complaints
      .filter((c) => currentUser.role === 'officer' || c.userId === currentUser.id || c.reporterName === currentUser.fullName)
      .map((c) => ({
        code: c.trackingCode,
        type: 'Complaint',
        village: c.villageName,
        detail: c.category,
        status: c.status,
        createdAt: c.createdAt,
      }));
    const emgs = state.emergencies
      .filter((e) => currentUser.role === 'officer' || e.userId === currentUser.id || e.requesterName === currentUser.fullName)
      .map((e) => ({
        code: e.trackingCode,
        type: 'Emergency',
        village: e.villageName,
        detail: `${e.litersNeeded.toLocaleString()} L (${e.urgency})`,
        status: e.status,
        createdAt: e.createdAt,
      }));
    return [...cmps, ...emgs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [currentUser, state]);

  return (
    <div className="aq-bg-sky-wash min-h-full">
      {/* DARK Header Banner */}
      <section className="relative overflow-hidden bg-[#041426] py-14 text-white">
        <ResilientImage
          src={IMAGE_ASSETS.trackStatusBanner}
          alt="Water bowser traveling along a rural coastal road toward a Puttalam District village"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#041426]/95 via-[#073a5e]/85 to-[#0a6368]/72"
        />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs font-semibold tracking-wider text-cyan-300">{t.track.eyebrow}</p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t.track.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-sky-100/90">
            {t.track.subtitle}
          </p>
        </div>
      </section>

      {/* LIGHT Content Area */}
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <div className="aq-light-card aq-fade-up rounded-2xl p-5 lg:p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="track-input" className="sr-only">
              Tracking ID
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0284c7]" />
              <input
                id="track-input"
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder={t.track.placeholder}
                className="aq-input-light font-mono h-12 w-full rounded-lg pl-10 pr-4 text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="aq-btn-glow cursor-pointer rounded-lg bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488] px-7 py-3 text-sm font-semibold text-white whitespace-nowrap"
            >
              {t.track.trackBtn}
            </button>
          </form>
        </div>

        {/* Static Curved Water Delivery Route Graphic */}
        <TrackRouteVisual />

        {/* Result */}
        {lookup && lookup.type === 'not-found' && (
          <div className="aq-light-card aq-alert-in mt-6 rounded-2xl border-rose-200 p-8 text-center">
            <h2 className="font-display text-xl font-semibold text-rose-700">
              {t.track.notFoundTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              No complaint or emergency request matched <span className="font-mono font-semibold text-[#06253c]">{activeCode}</span>.
            </p>
          </div>
        )}

        {lookup && lookup.type !== 'not-found' && (
          <div className="aq-light-card aq-fade-up mt-6 overflow-hidden rounded-2xl">
            {/* Dark Ocean Result Header Strip for Crisp Contrast */}
            <div className="aq-bg-teal-mist flex flex-wrap items-start justify-between gap-4 px-6 py-5 text-white lg:px-8">
              <div>
                <p className="text-xs font-medium text-cyan-200">
                  {lookup.type === 'emergency' ? 'Emergency Water Request' : 'Water Issue Complaint'}
                </p>
                <h2 className="font-mono mt-1 text-2xl font-semibold text-white tabular-nums">
                  {lookup.item.trackingCode}
                </h2>
                <p className="mt-1 text-sm text-sky-100/85">
                  {lookup.item.villageName} ·{' '}
                  {lookup.type === 'emergency'
                    ? lookup.item.deliveryAddress
                    : lookup.item.locationDetails}
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-xs">
                <StatusText
                  onDark
                  value={lookup.type === 'emergency' ? lookup.item.urgency : lookup.item.severity}
                />
                <span aria-hidden="true" className="text-white/30">·</span>
                <StatusText onDark value={lookup.item.status} className="text-sm" />
              </div>
            </div>

            <div className="p-6 lg:p-8">
              {/* Animated 4-Step Progress Track */}
              {(() => {
                const steps =
                  lookup.type === 'emergency'
                    ? (['Pending', 'Allocated', 'Dispatched', 'Delivered'] as const)
                    : (['Submitted', 'Under Review', 'In Progress', 'Resolved'] as const);
                const idx = Math.max(0, steps.indexOf(lookup.item.status as never));
                const progressPct = Math.round(((idx + 1) / steps.length) * 100);
                return (
                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
                      <span>Request Progress</span>
                      <span className="font-mono font-semibold text-[#0284c7] tabular-nums">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-sky-100">
                      <div
                        className="aq-progress-bar h-full rounded-full bg-gradient-to-r from-[#0284c7] via-[#06b6d4] to-[#0d9488]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {steps.map((step, i) => (
                        <li key={step} className="flex items-center gap-2">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-colors ${
                              i <= idx
                                ? 'bg-gradient-to-br from-[#0284c7] to-[#0d9488] text-white'
                                : 'bg-sky-100 text-slate-500'
                            }`}
                          >
                            {i + 1}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              i <= idx ? 'text-[#06253c]' : 'text-slate-400'
                            }`}
                          >
                            {step}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })()}

              <div className="mt-8 grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <h3 className="font-display text-base font-semibold text-[#06253c]">Request Summary</h3>
                  <dl className="mt-4 divide-y divide-sky-100 text-sm">
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-500">Submitted By</dt>
                      <dd className="text-right font-medium text-[#06253c]">
                        {lookup.type === 'emergency'
                          ? lookup.item.requesterName
                          : lookup.item.reporterName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-500">Submitted At</dt>
                      <dd className="font-mono text-xs text-slate-700 tabular-nums">
                        {formatShortDate(lookup.item.createdAt)}
                      </dd>
                    </div>
                    {lookup.type === 'emergency' ? (
                      <>
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-slate-500">People Affected</dt>
                          <dd className="font-mono text-[#06253c] tabular-nums">
                            {lookup.item.peopleAffected} people
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-slate-500">Water Needed</dt>
                          <dd className="font-mono text-[#06253c] tabular-nums">
                            {lookup.item.litersNeeded.toLocaleString()} L
                          </dd>
                        </div>
                        {lookup.item.deliveryCode && (
                          <div className="flex justify-between gap-4 py-2.5">
                            <dt className="text-slate-500">Delivery ID</dt>
                            <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                              {lookup.item.deliveryCode}
                            </dd>
                          </div>
                        )}
                        <div className="py-2.5">
                          <dt className="text-slate-500">Reason</dt>
                          <dd className="mt-1 text-slate-700">{lookup.item.reason}</dd>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-slate-500">Category</dt>
                          <dd className="font-medium text-[#06253c]">{lookup.item.category}</dd>
                        </div>
                        <div className="py-2.5">
                          <dt className="text-slate-500">Description</dt>
                          <dd className="mt-1 text-slate-700">{lookup.item.description}</dd>
                        </div>
                      </>
                    )}
                    <div className="py-2.5">
                      <dt className="text-slate-500">Officer Remarks</dt>
                      <dd className="mt-1 text-slate-700">
                        {(lookup.type === 'emergency'
                          ? lookup.item.officerNote
                          : lookup.item.officerRemarks) || 'No remarks yet.'}
                      </dd>
                    </div>
                  </dl>

                  {lookup.type === 'emergency' && (
                    lookup.item.bowserCode ? (
                      <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm">
                        <p className="text-xs font-semibold text-teal-800">Assigned Bowser</p>
                        <p className="font-mono mt-1 font-semibold text-[#06253c] tabular-nums">
                          {lookup.item.bowserCode} ({lookup.item.bowserCapacity?.toLocaleString()} L)
                        </p>
                        <p className="mt-0.5 text-xs text-slate-700">
                          Driver: <strong>{lookup.item.driverName}</strong> · {lookup.item.driverPhone}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                        Waiting in priority queue for the next available bowser.
                      </div>
                    )
                  )}
                </div>

                <div className="lg:col-span-6">
                  <h3 className="font-display text-base font-semibold text-[#06253c]">Status Timeline</h3>
                  {lookup.logs.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">No log entries yet.</p>
                  ) : (
                    <ol className="relative mt-4 space-y-5 border-l-2 border-sky-200 pl-5">
                      {lookup.logs.map((log, i) => (
                        <li key={log.id} className="relative">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-[25px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${
                              i === 0 ? 'bg-[#0284c7]' : 'bg-teal-400'
                            }`}
                          />
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-[#06253c]">{log.statusLabel}</span>
                            <span className="font-mono text-xs text-slate-500 tabular-nums">
                              {formatShortDate(log.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">{log.note}</p>
                          <p className="mt-0.5 text-xs text-slate-400">By: {log.updatedBy}</p>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Signed-in Resident / Officer History */}
        {currentUser && (
          <section className="mt-12">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#0284c7]">
                  {currentUser.role === 'officer' ? 'All Records Preview' : 'Resident Account'}
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[#06253c]">
                  My Submitted Requests ({currentUser.fullName})
                </h2>
              </div>
            </div>
            <div className="aq-light-card overflow-x-auto rounded-2xl">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold text-[#06253c]">
                    <th className="px-5 py-3">Tracking ID</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Area</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100">
                  {myRequests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                        You have not submitted any requests yet.
                      </td>
                    </tr>
                  ) : (
                    myRequests.map((row) => (
                      <tr key={row.code} className="transition-colors hover:bg-sky-50/60">
                        <td className="font-mono px-5 py-3 text-xs font-semibold text-[#0284c7] tabular-nums">
                          {row.code}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">{row.type}</td>
                        <td className="px-4 py-3 font-medium text-[#06253c]">{row.village}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{row.detail}</td>
                        <td className="px-4 py-3">
                          <StatusText value={row.status} />
                        </td>
                        <td className="font-mono px-4 py-3 text-xs text-slate-500 tabular-nums">
                          {formatShortDate(row.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              runQuick(row.code);
                              window.scrollTo({ top: 180, behavior: 'smooth' });
                            }}
                            className="aq-press cursor-pointer rounded-md border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-[#0284c7] hover:bg-sky-100"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
