import { FormEvent, useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import {
  AppUser,
  AquaTraceState,
  BowserStatus,
  ComplaintCategory,
  ComplaintStatus,
  EmergencyStatus,
  WaterComplaint,
} from '../types';
import { COMPLAINT_CATEGORIES } from '../data/seedData';
import {
  formatShortDate,
  generateSequentialId,
  pickBestAvailableBowser,
  sortEmergenciesWithRank,
} from '../lib/allocation';
import { StatusText } from './StatusText';

interface OfficerDeskViewProps {
  state: AquaTraceState;
  currentUser: AppUser;
  onManualAllocate: (emergencyId: string, bowserId: string) => void;
  onEmergencyStep: (emergencyId: string, action: 'dispatch' | 'deliver') => void;
  onUpdateComplaint: (complaintId: string, status: ComplaintStatus, remarks: string) => void;
  onAddBowser: (input: {
    bowserCode: string;
    capacityLiters: number;
    driverName: string;
    driverPhone: string;
  }) => void;
  onToggleBowserStatus: (bowserId: string, nextStatus: BowserStatus) => void;
  onSignOut: () => void;
}

type DashTab = 'overview' | 'complaints' | 'allocation' | 'bowsers' | 'users' | 'reports';

export function OfficerDeskView({
  state,
  currentUser,
  onManualAllocate,
  onEmergencyStep,
  onUpdateComplaint,
  onAddBowser,
  onToggleBowserStatus,
  onSignOut,
}: OfficerDeskViewProps) {
  const [activeTab, setActiveTab] = useState<DashTab>('overview');
  const [notice, setNotice] = useState<{ text: string; tone: 'info' | 'warn' } | null>(null);

  // Complaint filters
  const [cmpSearch, setCmpSearch] = useState('');
  const [cmpStatusFilter, setCmpStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [cmpCategoryFilter, setCmpCategoryFilter] = useState<'All' | ComplaintCategory>('All');

  // Emergency filters & manual bowser picks
  const [emgStatusFilter, setEmgStatusFilter] = useState<'All' | EmergencyStatus>('All');
  const [manualPick, setManualPick] = useState<Record<string, string>>({});

  // Users filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'All' | 'resident' | 'officer'>('All');

  // Review Complaint Modal state
  const [reviewCmp, setReviewCmp] = useState<WaterComplaint | null>(null);
  const [modalStatus, setModalStatus] = useState<ComplaintStatus>('Submitted');
  const [modalRemarks, setModalRemarks] = useState('');

  // Add Bowser Modal state
  const [showAddBowser, setShowAddBowser] = useState(false);
  const [newBowserCode, setNewBowserCode] = useState('');
  const [newBowserCap, setNewBowserCap] = useState('6000');
  const [newDriverName, setNewDriverName] = useState('');
  const [newDriverPhone, setNewDriverPhone] = useState('');

  const flash = (text: string, tone: 'info' | 'warn' = 'info') => {
    setNotice({ text, tone });
    window.setTimeout(() => setNotice(null), 4000);
  };

  const rankedEmergencies = useMemo(
    () => sortEmergenciesWithRank(state.emergencies),
    [state.emergencies]
  );

  const availableBowsers = useMemo(
    () => state.bowsers.filter((b) => b.status === 'Available'),
    [state.bowsers]
  );

  const openComplaints = state.complaints.filter((c) => c.status !== 'Resolved');
  const pendingEmergencies = rankedEmergencies.filter((e) => e.status === 'Pending');
  const litersDelivered = state.emergencies
    .filter((e) => e.status === 'Delivered')
    .reduce((sum, e) => sum + e.litersNeeded, 0);

  const nextPriority = pendingEmergencies[0] ?? null;

  const filteredComplaints = useMemo(() => {
    const q = cmpSearch.trim().toLowerCase();
    return [...state.complaints]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((c) => {
        if (cmpStatusFilter !== 'All' && c.status !== cmpStatusFilter) return false;
        if (cmpCategoryFilter !== 'All' && c.category !== cmpCategoryFilter) return false;
        if (!q) return true;
        return (
          c.trackingCode.toLowerCase().includes(q) ||
          c.villageName.toLowerCase().includes(q) ||
          c.reporterName.toLowerCase().includes(q) ||
          c.locationDetails.toLowerCase().includes(q)
        );
      });
  }, [state.complaints, cmpSearch, cmpStatusFilter, cmpCategoryFilter]);

  const filteredEmergencies = useMemo(
    () =>
      rankedEmergencies.filter((e) =>
        emgStatusFilter === 'All' ? true : e.status === emgStatusFilter
      ),
    [rankedEmergencies, emgStatusFilter]
  );

  const villageStats = useMemo(() => {
    return state.villages
      .map((v) => ({
        ...v,
        openComplaints: state.complaints.filter(
          (c) => c.villageId === v.id && c.status !== 'Resolved'
        ).length,
        totalComplaints: state.complaints.filter((c) => c.villageId === v.id).length,
        activeEmergencies: state.emergencies.filter(
          (e) => e.villageId === v.id && e.status !== 'Delivered'
        ).length,
        totalEmergencies: state.emergencies.filter((e) => e.villageId === v.id).length,
      }))
      .sort(
        (a, b) =>
          b.activeEmergencies + b.openComplaints - (a.activeEmergencies + a.openComplaints)
      );
  }, [state]);

  const residentCount = useMemo(
    () => state.users.filter((u) => u.role === 'resident').length,
    [state.users]
  );
  const officerCount = useMemo(
    () => state.users.filter((u) => u.role === 'officer').length,
    [state.users]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return state.users
      .filter((u) => {
        if (userRoleFilter !== 'All' && u.role !== userRoleFilter) return false;
        if (!q) return true;
        return (
          u.id.toLowerCase().includes(q) ||
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone.toLowerCase().includes(q) ||
          u.villageName.toLowerCase().includes(q)
        );
      })
      .map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        villageName: u.villageName,
        role: u.role,
        complaintCount: state.complaints.filter(
          (c) => c.userId === u.id || (!c.userId && c.reporterName === u.fullName)
        ).length,
        emergencyCount: state.emergencies.filter(
          (e) => e.userId === u.id || (!e.userId && e.requesterName === u.fullName)
        ).length,
      }));
  }, [state.users, state.complaints, state.emergencies, userSearch, userRoleFilter]);

  const unregisteredUsers = useMemo(() => {
    const registeredNames = new Set(
      state.users.map((u) => u.fullName.trim().toLowerCase())
    );
    const map = new Map<
      string,
      {
        key: string;
        fullName: string;
        phone: string;
        villageName: string;
        complaintCount: number;
        emergencyCount: number;
        codes: string[];
        lastSubmittedAt: string;
      }
    >();

    const addEntry = (entry: {
      fullName: string;
      phone: string;
      villageName: string;
      code: string;
      createdAt: string;
      kind: 'complaint' | 'emergency';
    }) => {
      const normName = entry.fullName.trim().toLowerCase();
      if (!normName || registeredNames.has(normName)) return;
      const normPhone = entry.phone.replace(/\s+/g, '');
      const key = `${normPhone}|${normName}`;
      const existing = map.get(key);
      if (existing) {
        if (entry.kind === 'complaint') existing.complaintCount += 1;
        else existing.emergencyCount += 1;
        existing.codes.push(entry.code);
        if (new Date(entry.createdAt).getTime() > new Date(existing.lastSubmittedAt).getTime()) {
          existing.lastSubmittedAt = entry.createdAt;
        }
      } else {
        map.set(key, {
          key,
          fullName: entry.fullName.trim(),
          phone: entry.phone.trim(),
          villageName: entry.villageName,
          complaintCount: entry.kind === 'complaint' ? 1 : 0,
          emergencyCount: entry.kind === 'emergency' ? 1 : 0,
          codes: [entry.code],
          lastSubmittedAt: entry.createdAt,
        });
      }
    };

    state.complaints.forEach((c) => {
      if (c.userId) return;
      addEntry({
        fullName: c.reporterName,
        phone: c.reporterPhone,
        villageName: c.villageName,
        code: c.trackingCode,
        createdAt: c.createdAt,
        kind: 'complaint',
      });
    });

    state.emergencies.forEach((e) => {
      if (e.userId) return;
      addEntry({
        fullName: e.requesterName,
        phone: e.requesterPhone,
        villageName: e.villageName,
        code: e.trackingCode,
        createdAt: e.createdAt,
        kind: 'emergency',
      });
    });

    return [...map.values()].sort(
      (a, b) => new Date(b.lastSubmittedAt).getTime() - new Date(a.lastSubmittedAt).getTime()
    );
  }, [state.users, state.complaints, state.emergencies]);

  const filteredUnregisteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return unregisteredUsers.filter((g) => {
      if (!q) return true;
      return (
        g.fullName.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q) ||
        g.villageName.toLowerCase().includes(q) ||
        g.codes.some((code) => code.toLowerCase().includes(q))
      );
    });
  }, [unregisteredUsers, userSearch]);

  const openComplaintModal = (cmp: WaterComplaint) => {
    setReviewCmp(cmp);
    setModalStatus(cmp.status);
    setModalRemarks(cmp.officerRemarks);
  };

  const handleSaveComplaintModal = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewCmp) return;
    onUpdateComplaint(reviewCmp.id, modalStatus, modalRemarks.trim());
    flash(`Complaint ${reviewCmp.trackingCode} updated to ${modalStatus}.`);
    setReviewCmp(null);
  };

  const handleAddBowserSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newBowserCode.trim() || !newDriverName.trim() || !newDriverPhone.trim()) return;
    onAddBowser({
      bowserCode: newBowserCode.trim().toUpperCase(),
      capacityLiters: Number(newBowserCap) || 6000,
      driverName: newDriverName.trim(),
      driverPhone: newDriverPhone.trim(),
    });
    flash(`Added bowser ${newBowserCode.trim().toUpperCase()} to pool.`);
    setNewBowserCode('');
    setNewBowserCap('6000');
    setNewDriverName('');
    setNewDriverPhone('');
    setShowAddBowser(false);
  };

  const maxLoad = Math.max(
    1,
    ...villageStats.slice(0, 5).map((v) => v.openComplaints + v.activeEmergencies)
  );

  return (
    <div className="aq-bg-sky-wash min-h-full">
      {/* DARK Officer Header Banner */}
      <section className="no-print aq-bg-teal-mist relative overflow-hidden py-9 text-white">
        <div
          aria-hidden="true"
          className="aq-ambient-orb pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-300/22 blur-3xl"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 lg:flex-row lg:items-center lg:px-10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-cyan-300">
              Water Officer Operations
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
              AquaTrace Control Panel
            </h1>
            <p className="mt-1 text-xs text-sky-100/85">
              Signed in as {currentUser.fullName} — Puttalam District Water Operations
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSignOut}
              className="cursor-pointer rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              Sign Out
            </button>
          </div>
        </div>
      </section>

      {/* LIGHT Workspace Content Area with Selected DARK Spotlight Cards */}
      <main className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
        {/* Crisp Light KPI Cards with Coloured Top Accent Stripes */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="aq-light-card aq-card-lift rounded-2xl border-t-4 border-t-amber-500 p-5">
            <p className="font-mono text-2xl font-semibold text-amber-700 tabular-nums">
              {openComplaints.length}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Open Complaints</p>
          </div>
          <div className="aq-light-card aq-card-lift rounded-2xl border-t-4 border-t-rose-500 p-5">
            <p className="font-mono text-2xl font-semibold text-rose-700 tabular-nums">
              {pendingEmergencies.length}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Pending Emergencies</p>
          </div>
          <div className="aq-light-card aq-card-lift rounded-2xl border-t-4 border-t-[#06b6d4] p-5">
            <p className="font-mono text-2xl font-semibold text-[#0284c7] tabular-nums">
              {availableBowsers.length}/{state.bowsers.length}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Available Bowsers</p>
          </div>
          <div className="aq-light-card aq-card-lift rounded-2xl border-t-4 border-t-[#0d9488] p-5">
            <p className="font-mono text-2xl font-semibold text-[#0d9488] tabular-nums">
              {litersDelivered.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Liters Delivered</p>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`no-print mt-5 rounded-xl border px-4 py-3 text-sm ${
              notice.tone === 'warn'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-sky-200 bg-sky-50 text-[#06253c]'
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="no-print mt-6 overflow-x-auto pb-1">
          <div className="inline-flex items-center gap-1 rounded-xl border border-sky-200/80 bg-white p-1 shadow-xs">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'complaints', label: `Complaints (${openComplaints.length})` },
                { id: 'allocation', label: `Emergency Allocation (${pendingEmergencies.length})` },
                { id: 'bowsers', label: `Bowsers (${state.bowsers.length})` },
                { id: 'users', label: `Users (${state.users.length})` },
                { id: 'reports', label: 'Summary Report' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === t.id
                    ? 'bg-gradient-to-r from-[#06253c] via-[#0284c7] to-[#0d9488] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-[#06253c]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              {/* DARK Spotlight Card for #1 Priority Emergency */}
              <div className="aq-dark-card rounded-2xl p-6 text-white">
                {nextPriority ? (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-rose-300">#1</span>
                        <span className="font-semibold text-rose-300">Next Priority Emergency</span>
                        <span aria-hidden="true" className="text-white/30">·</span>
                        <StatusText onDark value={nextPriority.urgency} />
                      </div>
                      <h2 className="font-display mt-2 text-xl font-semibold text-white">
                        <span className="font-mono text-lg text-cyan-300">{nextPriority.trackingCode}</span> —{' '}
                        {nextPriority.villageName}
                      </h2>
                      <p className="mt-1 text-xs text-sky-100/85">
                        {nextPriority.deliveryAddress} ·{' '}
                        <strong className="text-white">{nextPriority.peopleAffected}</strong> people ·{' '}
                        <strong className="text-white">{nextPriority.litersNeeded.toLocaleString()} L</strong> needed
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-sky-100/75">
                        {nextPriority.reason}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActiveTab('allocation')}
                        className="cursor-pointer rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap"
                      >
                        Open Queue
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h2 className="font-display text-lg font-semibold text-emerald-300">
                      Emergency Queue is Clear
                    </h2>
                    <p className="mt-1 text-sm text-sky-100/80">
                      No pending emergency water requests waiting for bowser allocation.
                    </p>
                  </div>
                )}
              </div>

              <div className="aq-light-card overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between border-b border-sky-100 px-5 py-4">
                  <h2 className="font-display text-base font-semibold text-[#06253c]">
                    Recent Complaints Requiring Attention
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('complaints')}
                    className="cursor-pointer text-xs font-semibold text-[#0284c7] hover:text-[#06253c]"
                  >
                    View all
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold text-[#06253c]">
                        <th className="px-5 py-2.5">ID</th>
                        <th className="px-4 py-2.5">Village</th>
                        <th className="px-4 py-2.5">Category</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-5 py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100">
                      {openComplaints.slice(0, 4).map((c) => (
                        <tr key={c.id} className="hover:bg-sky-50/50">
                          <td className="font-mono px-5 py-3 text-xs font-semibold text-[#0284c7] tabular-nums">
                            {c.trackingCode}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#06253c]">{c.villageName}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{c.category}</td>
                          <td className="px-4 py-3">
                            <StatusText value={c.status} />
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => openComplaintModal(c)}
                              className="cursor-pointer rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-[#0284c7] hover:bg-sky-100"
                            >
                              Update
                            </button>
                          </td>
                        </tr>
                      ))}
                      {openComplaints.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-5 py-6 text-center text-xs text-slate-500">
                            No open complaints right now.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="aq-light-card rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#06253c]">
                    Bowser Pool Status
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bowsers')}
                    className="cursor-pointer text-xs font-semibold text-[#0284c7] hover:text-[#06253c]"
                  >
                    Manage
                  </button>
                </div>
                <div className="mt-4 divide-y divide-sky-100">
                  {state.bowsers.map((b) => (
                    <div key={b.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#06253c] tabular-nums">
                          {b.bowserCode}{' '}
                          <span className="font-sans font-normal text-slate-500">
                            ({b.capacityLiters.toLocaleString()} L)
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">{b.driverName}</p>
                      </div>
                      <StatusText value={b.status} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="aq-light-card rounded-2xl p-6">
                <h2 className="font-display text-base font-semibold text-[#06253c]">
                  Active Issues by Village
                </h2>
                <div className="mt-4 space-y-3.5">
                  {villageStats.slice(0, 5).map((v) => {
                    const load = v.openComplaints + v.activeEmergencies;
                    const pct = Math.round((load / maxLoad) * 100);
                    return (
                      <div key={v.id}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-medium text-[#06253c]">{v.name}</span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {v.activeEmergencies} emg · {v.openComplaints} cmp
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-sky-100">
                          <div
                            className={`h-full rounded-full ${
                              v.activeEmergencies > 0
                                ? 'bg-gradient-to-r from-rose-500 to-red-500'
                                : 'bg-gradient-to-r from-[#0284c7] to-[#0d9488]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMPLAINTS */}
        {activeTab === 'complaints' && (
          <div className="mt-6 space-y-4">
            <div className="aq-light-card grid gap-3 rounded-2xl p-4 md:grid-cols-12">
              <input
                type="text"
                value={cmpSearch}
                onChange={(e) => setCmpSearch(e.target.value)}
                placeholder="Search ID, village, reporter or street..."
                className="aq-input-light h-10 rounded-lg px-3 text-sm md:col-span-5"
              />
              <select
                value={cmpStatusFilter}
                onChange={(e) => setCmpStatusFilter(e.target.value as 'All' | ComplaintStatus)}
                className="aq-input-light h-10 rounded-lg px-3 text-sm md:col-span-3"
              >
                <option value="All">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              <select
                value={cmpCategoryFilter}
                onChange={(e) => setCmpCategoryFilter(e.target.value as 'All' | ComplaintCategory)}
                className="aq-input-light h-10 rounded-lg px-3 text-sm md:col-span-4"
              >
                <option value="All">All Categories</option>
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="aq-light-card overflow-x-auto rounded-2xl">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold text-[#06253c]">
                    <th className="px-5 py-3">Tracking ID</th>
                    <th className="px-4 py-3">Reporter</th>
                    <th className="px-4 py-3">Village &amp; Location</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Severity</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100">
                  {filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-10 text-center text-slate-500">
                        No matching complaints found.
                      </td>
                    </tr>
                  ) : (
                    filteredComplaints.map((c) => (
                      <tr key={c.id} className="hover:bg-sky-50/50">
                        <td className="font-mono px-5 py-3.5 text-xs font-semibold text-[#0284c7] tabular-nums">
                          {c.trackingCode}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-[#06253c]">{c.reporterName}</div>
                          <div className="text-xs text-slate-500">{c.reporterPhone}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-[#06253c]">{c.villageName}</div>
                          <div className="max-w-[200px] truncate text-xs text-slate-500">
                            {c.locationDetails}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-700">{c.category}</td>
                        <td className="px-4 py-3.5">
                          <StatusText value={c.severity} />
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusText value={c.status} />
                        </td>
                        <td className="font-mono px-4 py-3.5 text-xs text-slate-500 tabular-nums">
                          {formatShortDate(c.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => openComplaintModal(c)}
                            className="cursor-pointer rounded-md bg-gradient-to-r from-[#0284c7] to-[#0d9488] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: EMERGENCY ALLOCATION */}
        {activeTab === 'allocation' && (
          <div className="mt-6 space-y-4">
            {/* Dark Ocean Control Strip */}
            <div className="aq-dark-card flex flex-col justify-between gap-4 rounded-2xl p-5 text-white lg:flex-row lg:items-center">
              <div className="text-xs leading-relaxed text-sky-100/90">
                <p className="font-semibold text-cyan-300">Active Priority Queue Order</p>
                <p className="mt-1">
                  <strong className="text-white">1.</strong> Urgency (<span className="font-semibold text-rose-300">Critical</span> &gt; High &gt; Standard) →{' '}
                  <strong className="text-white">2.</strong> Oldest Submitted First (FIFO) →{' '}
                  <strong className="text-white">3.</strong> More People Affected →{' '}
                  <strong className="text-white">4.</strong> Next Available Bowser
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={emgStatusFilter}
                  onChange={(e) => setEmgStatusFilter(e.target.value as 'All' | EmergencyStatus)}
                  className="h-9 rounded-lg border border-cyan-400/30 bg-[#051a2e] px-3 text-xs text-white"
                >
                  <option value="All">All Requests</option>
                  <option value="Pending">Pending Queue</option>
                  <option value="Allocated">Allocated</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
            </div>

            <div className="aq-light-card overflow-x-auto rounded-2xl">
              <table className="w-full min-w-[980px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold text-[#06253c]">
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Tracking ID</th>
                    <th className="px-4 py-3">Requester</th>
                    <th className="px-4 py-3">Village &amp; Drop Point</th>
                    <th className="px-4 py-3">Need</th>
                    <th className="px-4 py-3">Urgency</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Bowser / Driver</th>
                    <th className="px-4 py-3 text-right">Allocation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100">
                  {filteredEmergencies.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-10 text-center text-slate-500">
                        No emergency requests match this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredEmergencies.map((e) => {
                      const pickedId =
                        manualPick[e.id] ||
                        pickBestAvailableBowser(e, state.bowsers)?.id ||
                        availableBowsers[0]?.id ||
                        '';

                      return (
                        <tr key={e.id} className="hover:bg-sky-50/50">
                          <td className="font-mono px-4 py-3.5 text-xs font-semibold tabular-nums">
                            {e.queueRank ? (
                              <span className={e.queueRank === 1 ? 'text-rose-700' : 'text-slate-600'}>
                                #{e.queueRank}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-mono text-xs font-semibold text-[#0284c7] tabular-nums">
                              {e.trackingCode}
                            </div>
                            <div className="text-xs text-slate-500">
                              {formatShortDate(e.createdAt)}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-medium text-[#06253c] whitespace-nowrap">
                              {e.requesterName}
                            </div>
                            <div className="font-mono text-xs text-slate-500 tabular-nums">
                              {e.requesterPhone}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-medium text-[#06253c]">{e.villageName}</div>
                            <div className="max-w-[190px] truncate text-xs text-slate-500">
                              {e.deliveryAddress}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs">
                            <div className="font-mono font-medium text-[#06253c] tabular-nums">
                              {e.litersNeeded.toLocaleString()} L
                            </div>
                            <div className="text-slate-500">{e.peopleAffected} people</div>
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusText value={e.urgency} />
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusText value={e.status} />
                          </td>
                          <td className="px-4 py-3.5 text-xs">
                            {e.bowserCode ? (
                              <>
                                <div className="font-mono font-semibold text-[#06253c]">
                                  {e.bowserCode}
                                </div>
                                <div className="text-slate-500">{e.driverName}</div>
                              </>
                            ) : (
                              <span className="text-slate-400">Unassigned</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            {e.status === 'Pending' && (
                              availableBowsers.length > 0 ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <select
                                    value={pickedId}
                                    onChange={(ev) =>
                                      setManualPick((prev) => ({ ...prev, [e.id]: ev.target.value }))
                                    }
                                    className="aq-input-light h-8 rounded-md px-2 text-xs"
                                    aria-label={`Select bowser for ${e.trackingCode}`}
                                  >
                                    {availableBowsers.map((b) => (
                                      <option key={b.id} value={b.id}>
                                        {b.bowserCode} ({b.capacityLiters.toLocaleString()} L)
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!pickedId) return;
                                      onManualAllocate(e.id, pickedId);
                                      const b = state.bowsers.find((x) => x.id === pickedId);
                                      flash(`Assigned ${b?.bowserCode ?? 'bowser'} to ${e.trackingCode}.`);
                                    }}
                                    className="cursor-pointer rounded-md bg-gradient-to-r from-[#0284c7] to-[#0d9488] px-2.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:opacity-90"
                                  >
                                    Assign
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">No bowser available</span>
                              )
                            )}
                            {e.status === 'Allocated' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onEmergencyStep(e.id, 'dispatch');
                                  flash(`${e.trackingCode} marked as Dispatched.`);
                                }}
                                className="cursor-pointer rounded-md bg-[#06253c] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b3a5c] whitespace-nowrap"
                              >
                                Dispatch
                              </button>
                            )}
                            {e.status === 'Dispatched' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onEmergencyStep(e.id, 'deliver');
                                  flash(`${e.trackingCode} delivered. Bowser returned to Available.`);
                                }}
                                className="cursor-pointer rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                              >
                                Mark Delivered
                              </button>
                            )}
                            {e.status === 'Delivered' && (
                              <span className="inline-flex flex-col items-end">
                                <span className="text-xs font-semibold text-emerald-700">Complete</span>
                                {e.deliveryCode && (
                                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                    {e.deliveryCode}
                                  </span>
                                )}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: BOWSERS */}
        {activeTab === 'bowsers' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#06253c]">
                  Emergency Water Bowsers
                </h2>
                <p className="text-xs text-slate-500">
                  Simplified pool — driver name and phone are stored directly on each bowser record.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextBowser = generateSequentialId(
                    'BOW',
                    state.bowsers.map((b) => b.bowserCode)
                  );
                  setNewBowserCode(nextBowser);
                  setShowAddBowser(true);
                }}
                className="aq-btn-glow inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#0d9488] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Bowser
              </button>
            </div>

            <div className="aq-light-card overflow-x-auto rounded-2xl">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold text-[#06253c]">
                    <th className="px-5 py-3">Bowser Code</th>
                    <th className="px-4 py-3">Capacity</th>
                    <th className="px-4 py-3">Driver Name</th>
                    <th className="px-4 py-3">Driver Phone</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Quick Toggle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100">
                  {state.bowsers.map((b) => (
                    <tr key={b.id} className="hover:bg-sky-50/50">
                      <td className="font-mono px-5 py-3.5 text-xs font-semibold text-[#0284c7] tabular-nums">
                        {b.bowserCode}
                      </td>
                      <td className="font-mono px-4 py-3.5 text-xs text-[#06253c] tabular-nums">
                        {b.capacityLiters.toLocaleString()} L
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#06253c]">{b.driverName}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{b.driverPhone}</td>
                      <td className="px-4 py-3.5">
                        <StatusText value={b.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {b.status === 'Available' ? (
                          <button
                            type="button"
                            onClick={() => {
                              onToggleBowserStatus(b.id, 'Maintenance');
                              flash(`${b.bowserCode} set to Maintenance.`);
                            }}
                            className="cursor-pointer rounded-md border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
                          >
                            Set Maintenance
                          </button>
                        ) : b.status === 'Maintenance' ? (
                          <button
                            type="button"
                            onClick={() => {
                              onToggleBowserStatus(b.id, 'Available');
                              flash(`${b.bowserCode} marked Available.`);
                            }}
                            className="cursor-pointer rounded-md bg-emerald-700 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            Mark Available
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">On delivery</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: SUMMARY REPORT */}
        {activeTab === 'reports' && (
          <div className="mt-6 space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#06253c]">Summary Report</h2>
              <p className="text-xs text-slate-500">
                Snapshot of complaints, emergency requests, and water delivered across Puttalam District.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="aq-light-card rounded-2xl p-6">
                <h3 className="font-display text-base font-semibold text-[#06253c]">
                  Complaints by Status
                </h3>
                <div className="mt-4 space-y-3.5">
                  {(['Submitted', 'Under Review', 'In Progress', 'Resolved'] as const).map((st) => {
                    const total = Math.max(1, state.complaints.length);
                    const count = state.complaints.filter((c) => c.status === st).length;
                    const pct = Math.round((count / total) * 100);
                    const barColor =
                      st === 'Resolved'
                        ? 'bg-emerald-600'
                        : st === 'In Progress'
                          ? 'bg-[#06b6d4]'
                          : st === 'Under Review'
                            ? 'bg-[#0284c7]'
                            : 'bg-amber-500';
                    return (
                      <div key={st}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-medium text-[#06253c]">{st}</span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-sky-100">
                          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="aq-light-card rounded-2xl p-6">
                <h3 className="font-display text-base font-semibold text-[#06253c]">
                  Complaints by Category
                </h3>
                <div className="mt-4 space-y-3.5">
                  {COMPLAINT_CATEGORIES.map((cat) => {
                    const total = Math.max(1, state.complaints.length);
                    const count = state.complaints.filter((c) => c.category === cat).length;
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={cat}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-medium text-[#06253c]">{cat}</span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-sky-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0284c7] to-[#0d9488]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="aq-light-card overflow-hidden rounded-2xl">
              <div className="border-b border-sky-100 px-5 py-4">
                <h3 className="font-display text-base font-semibold text-[#06253c]">
                  Village-Level Breakdown (Puttalam District)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold text-[#06253c]">
                      <th className="px-5 py-3">Village</th>
                      <th className="px-4 py-3">DS Division</th>
                      <th className="px-4 py-3 text-center">Open Complaints</th>
                      <th className="px-4 py-3 text-center">Total Complaints</th>
                      <th className="px-4 py-3 text-center">Active Emergencies</th>
                      <th className="px-5 py-3 text-center">Total Emergencies</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100">
                    {villageStats.map((v) => (
                      <tr key={v.id} className="hover:bg-sky-50/50">
                        <td className="px-5 py-3 font-medium text-[#06253c]">{v.name}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">{v.division}</td>
                        <td className="font-mono px-4 py-3 text-center tabular-nums">
                          {v.openComplaints}
                        </td>
                        <td className="font-mono px-4 py-3 text-center tabular-nums">
                          {v.totalComplaints}
                        </td>
                        <td
                          className={`font-mono px-4 py-3 text-center tabular-nums ${
                            v.activeEmergencies > 0 ? 'font-semibold text-rose-700' : ''
                          }`}
                        >
                          {v.activeEmergencies}
                        </td>
                        <td className="font-mono px-5 py-3 text-center tabular-nums">
                          {v.totalEmergencies}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: REGISTERED USERS */}
        {activeTab === 'users' && (
          <div className="mt-6 space-y-5">
            <div className="aq-light-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by ID, name, email, phone, or village..."
                  className="aq-input-light h-10 w-full flex-1 rounded-lg px-3.5 text-sm"
                  aria-label="Search registered users"
                />
                <select
                  value={userRoleFilter}
                  onChange={(e) =>
                    setUserRoleFilter(e.target.value as 'All' | 'resident' | 'officer')
                  }
                  className="aq-input-light h-10 rounded-lg px-3 text-sm sm:w-44"
                  aria-label="Filter users by role"
                >
                  <option value="All">All Roles ({state.users.length})</option>
                  <option value="resident">Residents ({residentCount})</option>
                  <option value="officer">Officers ({officerCount})</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span>
                  Residents:{' '}
                  <strong className="font-mono font-semibold text-[#0d9488] tabular-nums">
                    {residentCount}
                  </strong>
                </span>
                <span>
                  Officers:{' '}
                  <strong className="font-mono font-semibold text-[#0284c7] tabular-nums">
                    {officerCount}
                  </strong>
                </span>
                <span>
                  Unregistered:{' '}
                  <strong className="font-mono font-semibold text-amber-700 tabular-nums">
                    {unregisteredUsers.length}
                  </strong>
                </span>
              </div>
            </div>

            <div className="aq-light-card overflow-hidden rounded-2xl">
              <div className="border-b border-sky-100 px-5 py-4">
                <h3 className="font-display text-base font-semibold text-[#06253c]">
                  Registered Accounts
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Residents and water officers registered on this device.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold text-[#06253c]">
                      <th className="px-5 py-3">User ID</th>
                      <th className="px-4 py-3">Full Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Village</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3 text-center">Complaints</th>
                      <th className="px-5 py-3 text-center">Emergencies</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-10 text-center text-sm text-slate-500"
                        >
                          No registered accounts match your search.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-sky-50/50">
                          <td className="font-mono px-5 py-3 text-xs font-semibold text-[#0284c7] tabular-nums">
                            {u.id}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#06253c]">
                            {u.fullName}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">{u.email}</td>
                          <td className="font-mono px-4 py-3 text-xs text-slate-600 tabular-nums">
                            {u.phone}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700">
                            {u.villageName}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-xs font-semibold capitalize ${
                                u.role === 'officer'
                                  ? 'text-[#0284c7]'
                                  : 'text-[#0d9488]'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="font-mono px-4 py-3 text-center tabular-nums text-slate-700">
                            {u.complaintCount}
                          </td>
                          <td className="font-mono px-5 py-3 text-center tabular-nums text-slate-700">
                            {u.emergencyCount}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {userRoleFilter !== 'officer' && (
              <div className="aq-light-card overflow-hidden rounded-2xl">
                <div className="border-b border-sky-100 px-5 py-4">
                  <h3 className="font-display text-base font-semibold text-[#06253c]">
                    Unregistered Accounts ({filteredUnregisteredUsers.length})
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Residents who submitted water issues or emergency requests as guests without creating an account.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold text-[#06253c]">
                        <th className="px-5 py-3">Full Name</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Village</th>
                        <th className="px-4 py-3">Account Type</th>
                        <th className="px-4 py-3 text-center">Complaints</th>
                        <th className="px-4 py-3 text-center">Emergencies</th>
                        <th className="px-4 py-3">Tracking IDs</th>
                        <th className="px-5 py-3 text-right">Last Activity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100">
                      {filteredUnregisteredUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="px-5 py-10 text-center text-sm text-slate-500"
                          >
                            No unregistered reporters match your search.
                          </td>
                        </tr>
                      ) : (
                        filteredUnregisteredUsers.map((g) => (
                          <tr key={g.key} className="hover:bg-sky-50/50">
                            <td className="px-5 py-3 font-medium text-[#06253c]">
                              {g.fullName}
                            </td>
                            <td className="font-mono px-4 py-3 text-xs text-slate-600 tabular-nums">
                              {g.phone}
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-700">
                              {g.villageName}
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-xs font-semibold text-amber-700">
                                Guest
                              </span>
                            </td>
                            <td className="font-mono px-4 py-3 text-center tabular-nums text-slate-700">
                              {g.complaintCount}
                            </td>
                            <td className="font-mono px-4 py-3 text-center tabular-nums text-slate-700">
                              {g.emergencyCount}
                            </td>
                            <td className="font-mono px-4 py-3 text-xs font-medium text-[#0284c7] tabular-nums">
                              {g.codes.join(', ')}
                            </td>
                            <td className="font-mono px-5 py-3 text-right text-xs text-slate-500 tabular-nums">
                              {formatShortDate(g.lastSubmittedAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Review Complaint Modal (Dark Header Bar + Crisp Light Form Body) */}
      {reviewCmp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041221]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-2xl">
            <div className="aq-bg-teal-mist flex items-center justify-between px-5 py-4 text-white">
              <h3 id="review-modal-title" className="font-display text-lg font-semibold">
                Update Complaint{' '}
                <span className="font-mono text-base text-cyan-300">{reviewCmp.trackingCode}</span>
              </h3>
              <button
                type="button"
                onClick={() => setReviewCmp(null)}
                className="cursor-pointer rounded-lg p-1 text-sky-100/80 hover:bg-white/15 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveComplaintModal} className="space-y-4 p-5">
              <div className="rounded-xl border border-sky-100 bg-sky-50 p-3 text-xs text-slate-700">
                <p className="font-semibold text-[#06253c]">
                  {reviewCmp.villageName} — {reviewCmp.locationDetails}
                </p>
                <p className="mt-0.5 text-slate-500">
                  {reviewCmp.category} · Severity: <strong>{reviewCmp.severity}</strong>
                </p>
                <p className="mt-2">{reviewCmp.description}</p>
              </div>
              <div>
                <label htmlFor="modal-cmp-status" className="block text-sm font-medium text-[#06253c]">
                  New Status
                </label>
                <select
                  id="modal-cmp-status"
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value as ComplaintStatus)}
                  className="aq-input-light mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
                >
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <div>
                <label htmlFor="modal-cmp-remarks" className="block text-sm font-medium text-[#06253c]">
                  Officer Remarks
                </label>
                <textarea
                  id="modal-cmp-remarks"
                  rows={3}
                  value={modalRemarks}
                  onChange={(e) => setModalRemarks(e.target.value)}
                  placeholder="Add inspection note or resolution details..."
                  className="aq-input-light mt-1.5 w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-sky-100 pt-4">
                <button
                  type="button"
                  onClick={() => setReviewCmp(null)}
                  className="cursor-pointer rounded-lg border border-sky-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-sky-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="aq-btn-glow cursor-pointer rounded-lg bg-gradient-to-r from-[#0284c7] to-[#0d9488] px-4 py-2 text-xs font-semibold text-white"
                >
                  Save Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Bowser Modal (Dark Header Bar + Crisp Light Form Body) */}
      {showAddBowser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041221]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-bowser-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-2xl">
            <div className="aq-bg-teal-mist flex items-center justify-between px-5 py-4 text-white">
              <h3 id="add-bowser-title" className="font-display text-lg font-semibold">
                Add Emergency Water Bowser
              </h3>
              <button
                type="button"
                onClick={() => setShowAddBowser(false)}
                className="cursor-pointer rounded-lg p-1 text-sky-100/80 hover:bg-white/15 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddBowserSubmit} className="space-y-4 p-5">
              <div>
                <label htmlFor="new-bws-code" className="block text-sm font-medium text-[#06253c]">
                  Bowser Code
                </label>
                <input
                  id="new-bws-code"
                  type="text"
                  value={newBowserCode}
                  onChange={(e) => setNewBowserCode(e.target.value)}
                  placeholder="e.g. BOW-5"
                  className="aq-input-light font-mono mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="new-bws-cap" className="block text-sm font-medium text-[#06253c]">
                  Capacity (Liters)
                </label>
                <input
                  id="new-bws-cap"
                  type="number"
                  min={1000}
                  max={30000}
                  step={500}
                  value={newBowserCap}
                  onChange={(e) => setNewBowserCap(e.target.value)}
                  className="aq-input-light font-mono mt-1.5 h-10 w-full rounded-lg px-3 text-sm tabular-nums"
                  required
                />
              </div>
              <div>
                <label htmlFor="new-drv-name" className="block text-sm font-medium text-[#06253c]">
                  Assigned Driver Name
                </label>
                <input
                  id="new-drv-name"
                  type="text"
                  value={newDriverName}
                  onChange={(e) => setNewDriverName(e.target.value)}
                  placeholder="e.g. S. Karunaratne"
                  className="aq-input-light mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="new-drv-phone" className="block text-sm font-medium text-[#06253c]">
                  Driver Phone
                </label>
                <input
                  id="new-drv-phone"
                  type="tel"
                  value={newDriverPhone}
                  onChange={(e) => setNewDriverPhone(e.target.value)}
                  placeholder="e.g. 077 555 2190"
                  className="aq-input-light mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-sky-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddBowser(false)}
                  className="cursor-pointer rounded-lg border border-sky-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-sky-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="aq-btn-glow cursor-pointer rounded-lg bg-gradient-to-r from-[#0284c7] to-[#0d9488] px-4 py-2 text-xs font-semibold text-white"
                >
                  Add Bowser
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
