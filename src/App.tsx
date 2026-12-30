/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import {
  AppUser,
  AppView,
  AquaTraceState,
  BowserStatus,
  ComplaintCategory,
  ComplaintSeverity,
  ComplaintStatus,
  EmergencyRequest,
  UrgencyLevel,
  WaterComplaint,
} from './types';
import {
  generateSequentialId,
  generateTrackingCode,
  loadSessionUser,
  loadState,
  saveSessionUser,
  saveState,
} from './lib/allocation';
import {
  apiAddBowser,
  apiAllocateBowser,
  apiEmergencyStep,
  apiLogin,
  apiRegister,
  apiSubmitComplaint,
  apiSubmitEmergency,
  apiToggleBowserStatus,
  apiUpdateComplaint,
  checkMysqlHealth,
  fetchBootstrapState,
  setApiToken,
} from './lib/mysqlApi';
import { Header } from './components/Header';
import { AquaTraceLogo } from './components/AquaTraceLogo';
import { HomeView } from './components/HomeView';
import { ReportComplaintView } from './components/ReportComplaintView';
import { EmergencyRequestView } from './components/EmergencyRequestView';
import { TrackStatusView } from './components/TrackStatusView';
import { AboutView } from './components/AboutView';
import { LoginView } from './components/LoginView';
import { OfficerDeskView } from './components/OfficerDeskView';
import { useLanguage } from './i18n/LanguageContext';

export default function App() {
  const { t } = useLanguage();
  const [state, setState] = useState<AquaTraceState>(() => loadState());
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => loadSessionUser());
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [trackCode, setTrackCode] = useState('');
  const [mysqlActive, setMysqlActive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const healthy = await checkMysqlHealth();
      if (!healthy || cancelled) return;
      const remoteState = await fetchBootstrapState();
      if (!remoteState || cancelled) return;
      setMysqlActive(true);
      setApiToken(null);
      setCurrentUser(null);
      saveSessionUser(null);
      setState(remoteState);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!mysqlActive) {
      saveState(state);
    }
  }, [state, mysqlActive]);

  useEffect(() => {
    if (!mysqlActive) {
      saveSessionUser(currentUser);
    }
  }, [currentUser, mysqlActive]);

  const navigate = (view: AppView) => {
    if (view === 'officer' && currentUser?.role !== 'officer') {
      setCurrentView('login');
      return;
    }
    if (view !== 'track') setTrackCode('');
    setCurrentView(view);
  };

  const handleTrackCode = (code: string) => {
    setTrackCode(code.trim().toUpperCase());
    setCurrentView('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (email: string, password: string) => {
    if (mysqlActive) {
      const res = await apiLogin(email, password);
      if (!res.ok || !res.user) {
        return { ok: false, error: res.error || 'Invalid email or password.' };
      }
      if (res.state) setState(res.state);
      setCurrentUser(res.user);
      setCurrentView(res.user.role === 'officer' ? 'officer' : 'track');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return { ok: true, user: res.user };
    }
    const matched = state.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!matched) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    const { password: _ignored, ...safeUser } = matched;
    setCurrentUser(safeUser);
    setCurrentView(matched.role === 'officer' ? 'officer' : 'track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return { ok: true, user: safeUser };
  };

  const handleRegister = async (input: {
    fullName: string;
    email: string;
    phone: string;
    villageName: string;
    password: string;
  }) => {
    if (mysqlActive) {
      const res = await apiRegister(input);
      if (!res.ok || !res.user) {
        return { ok: false, error: res.error || 'Could not create account.' };
      }
      if (res.state) setState(res.state);
      setCurrentUser(res.user);
      setCurrentView('track');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return { ok: true, user: res.user };
    }
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === input.email.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUserId = generateSequentialId(
      'USR',
      state.users.map((u) => u.id)
    );
    const newUser: AppUser = {
      id: newUserId,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      villageName: input.villageName,
      role: 'resident',
      password: input.password,
    };
    const { password: _ignored, ...safeUser } = newUser;
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));
    setCurrentUser(safeUser);
    setCurrentView('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return { ok: true, user: safeUser };
  };

  const handleLogout = () => {
    setApiToken(null);
    setCurrentUser(null);
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitComplaint = async (input: {
    reporterName: string;
    reporterPhone: string;
    villageId: string;
    category: ComplaintCategory;
    locationDetails: string;
    severity: ComplaintSeverity;
    description: string;
  }): Promise<WaterComplaint> => {
    if (mysqlActive) {
      const { record, state: nextState } = await apiSubmitComplaint(input);
      setState(nextState);
      return record;
    }
    const now = new Date().toISOString();
    const village = state.villages.find((v) => v.id === input.villageId);
    const trackingCode = generateTrackingCode(
      'CMP',
      state.complaints.map((c) => c.trackingCode)
    );
    const record: WaterComplaint = {
      id: trackingCode,
      trackingCode,
      userId: currentUser?.id ?? null,
      reporterName: input.reporterName,
      reporterPhone: input.reporterPhone,
      villageId: input.villageId,
      villageName: village?.name ?? 'Puttalam Town',
      locationDetails: input.locationDetails,
      category: input.category,
      severity: input.severity,
      description: input.description,
      status: 'Submitted',
      officerRemarks: '',
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      complaints: [record, ...prev.complaints],
      logs: [
        {
          id: `l-${Date.now()}`,
          recordCode: trackingCode,
          statusLabel: 'Submitted',
          note: `Complaint logged by ${input.reporterName}.`,
          updatedBy: currentUser?.fullName ?? 'Resident Portal',
          createdAt: now,
        },
        ...prev.logs,
      ],
    }));
    return record;
  };

  const handleSubmitEmergency = async (input: {
    requesterName: string;
    requesterPhone: string;
    villageId: string;
    urgency: UrgencyLevel;
    deliveryAddress: string;
    peopleAffected: number;
    litersNeeded: number;
    reason: string;
  }): Promise<EmergencyRequest> => {
    if (mysqlActive) {
      const { record, state: nextState } = await apiSubmitEmergency(input);
      setState(nextState);
      return record;
    }
    const now = new Date().toISOString();
    const village = state.villages.find((v) => v.id === input.villageId);
    const trackingCode = generateTrackingCode(
      'EMP',
      state.emergencies.map((e) => e.trackingCode)
    );
    const record: EmergencyRequest = {
      id: trackingCode,
      trackingCode,
      userId: currentUser?.id ?? null,
      requesterName: input.requesterName,
      requesterPhone: input.requesterPhone,
      villageId: input.villageId,
      villageName: village?.name ?? 'Puttalam Town',
      deliveryAddress: input.deliveryAddress,
      peopleAffected: input.peopleAffected,
      litersNeeded: input.litersNeeded,
      urgency: input.urgency,
      reason: input.reason,
      status: 'Pending',
      bowserId: null,
      bowserCode: null,
      bowserCapacity: null,
      driverName: null,
      driverPhone: null,
      officerNote: '',
      createdAt: now,
      allocatedAt: null,
      dispatchedAt: null,
      deliveredAt: null,
      deliveryCode: null,
    };
    setState((prev) => ({
      ...prev,
      emergencies: [record, ...prev.emergencies],
      logs: [
        {
          id: `l-${Date.now()}`,
          recordCode: trackingCode,
          statusLabel: 'Pending',
          note: `Emergency request queued (${input.urgency} · ${input.peopleAffected} people · ${input.litersNeeded.toLocaleString()} L).`,
          updatedBy: currentUser?.fullName ?? 'Resident Portal',
          createdAt: now,
        },
        ...prev.logs,
      ],
    }));
    return record;
  };

  const handleManualAllocate = (emergencyId: string, bowserId: string) => {
    if (mysqlActive) {
      void (async () => {
        const nextState = await apiAllocateBowser(emergencyId, bowserId);
        if (nextState) setState(nextState);
      })();
      return;
    }
    const now = new Date().toISOString();
    const actor = currentUser?.fullName ?? 'Water Officer';
    setState((prev) => {
      const req = prev.emergencies.find((e) => e.id === emergencyId);
      const bowser = prev.bowsers.find((b) => b.id === bowserId);
      if (!req || !bowser) return prev;
      return {
        ...prev,
        emergencies: prev.emergencies.map((e) =>
          e.id === emergencyId
            ? {
                ...e,
                status: 'Allocated',
                bowserId: bowser.id,
                bowserCode: bowser.bowserCode,
                bowserCapacity: bowser.capacityLiters,
                driverName: bowser.driverName,
                driverPhone: bowser.driverPhone,
                officerNote: `Assigned ${bowser.bowserCode} (${bowser.capacityLiters.toLocaleString()} L) — Driver: ${bowser.driverName}.`,
                allocatedAt: now,
              }
            : e
        ),
        bowsers: prev.bowsers.map((b) =>
          b.id === bowserId ? { ...b, status: 'Assigned' } : b
        ),
        logs: [
          {
            id: `l-${Date.now()}`,
            recordCode: req.trackingCode,
            statusLabel: 'Allocated',
            note: `Assigned ${bowser.bowserCode} (${bowser.capacityLiters.toLocaleString()} L) — Driver: ${bowser.driverName}.`,
            updatedBy: actor,
            createdAt: now,
          },
          ...prev.logs,
        ],
      };
    });
  };

  const handleEmergencyStep = (
    emergencyId: string,
    action: 'dispatch' | 'deliver'
  ) => {
    if (mysqlActive) {
      void (async () => {
        const nextState = await apiEmergencyStep(emergencyId, action);
        if (nextState) setState(nextState);
      })();
      return;
    }
    const now = new Date().toISOString();
    const actor = currentUser?.fullName ?? 'Water Officer';
    setState((prev) => {
      const target = prev.emergencies.find((e) => e.id === emergencyId);
      if (!target) return prev;
      if (action === 'dispatch') {
        return {
          ...prev,
          emergencies: prev.emergencies.map((e) =>
            e.id === emergencyId
              ? {
                  ...e,
                  status: 'Dispatched',
                  dispatchedAt: now,
                  officerNote: `${e.bowserCode ?? 'Bowser'} departed en route to ${e.deliveryAddress}.`,
                }
              : e
          ),
          logs: [
            {
              id: `l-${Date.now()}`,
              recordCode: target.trackingCode,
              statusLabel: 'Dispatched',
              note: `Bowser ${target.bowserCode ?? ''} dispatched to ${target.deliveryAddress}.`,
              updatedBy: actor,
              createdAt: now,
            },
            ...prev.logs,
          ],
        };
      }

      const deliveryCode =
        target.deliveryCode ||
        generateSequentialId(
          'DEL',
          prev.emergencies
            .map((e) => e.deliveryCode)
            .filter((code): code is string => Boolean(code))
        );

      return {
        ...prev,
        emergencies: prev.emergencies.map((e) =>
          e.id === emergencyId
            ? {
                ...e,
                status: 'Delivered',
                deliveredAt: now,
                deliveryCode,
                officerNote: `Delivered ${e.litersNeeded.toLocaleString()} L (${deliveryCode}). ${e.bowserCode ?? 'Bowser'} returned to Available.`,
              }
            : e
        ),
        bowsers: prev.bowsers.map((b) =>
          b.id === target.bowserId ? { ...b, status: 'Available' } : b
        ),
        logs: [
          {
            id: `l-${Date.now()}`,
            recordCode: target.trackingCode,
            statusLabel: 'Delivered',
            note: `Delivery completed (${deliveryCode} · ${target.litersNeeded.toLocaleString()} L). ${target.bowserCode ?? 'Bowser'} returned to Available.`,
            updatedBy: actor,
            createdAt: now,
          },
          ...prev.logs,
        ],
      };
    });
  };

  const handleUpdateComplaint = (
    complaintId: string,
    status: ComplaintStatus,
    remarks: string
  ) => {
    if (mysqlActive) {
      void (async () => {
        const nextState = await apiUpdateComplaint(complaintId, status, remarks);
        if (nextState) setState(nextState);
      })();
      return;
    }
    const now = new Date().toISOString();
    const actor = currentUser?.fullName ?? 'Water Officer';
    setState((prev) => {
      const target = prev.complaints.find((c) => c.id === complaintId);
      if (!target) return prev;
      return {
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? { ...c, status, officerRemarks: remarks, updatedAt: now }
            : c
        ),
        logs: [
          {
            id: `l-${Date.now()}`,
            recordCode: target.trackingCode,
            statusLabel: status,
            note: remarks || `Complaint status updated to ${status}.`,
            updatedBy: actor,
            createdAt: now,
          },
          ...prev.logs,
        ],
      };
    });
  };

  const handleAddBowser = (input: {
    bowserCode: string;
    capacityLiters: number;
    driverName: string;
    driverPhone: string;
  }) => {
    if (mysqlActive) {
      void (async () => {
        const nextState = await apiAddBowser(input);
        if (nextState) setState(nextState);
      })();
      return;
    }
    setState((prev) => {
      const nextBowserId = generateSequentialId(
        'BOW',
        prev.bowsers.map((b) => b.bowserCode)
      );
      const requestedCode = input.bowserCode.trim().toUpperCase();
      const isUnique =
        requestedCode.length > 0 &&
        !prev.bowsers.some((b) => b.bowserCode.toUpperCase() === requestedCode);
      const finalCode = isUnique ? requestedCode : nextBowserId;

      return {
        ...prev,
        bowsers: [
          ...prev.bowsers,
          {
            id: finalCode,
            bowserCode: finalCode,
            capacityLiters: input.capacityLiters,
            driverName: input.driverName,
            driverPhone: input.driverPhone,
            status: 'Available',
          },
        ],
      };
    });
  };

  const handleToggleBowserStatus = (bowserId: string, nextStatus: BowserStatus) => {
    if (mysqlActive) {
      void (async () => {
        const nextState = await apiToggleBowserStatus(bowserId, nextStatus);
        if (nextState) setState(nextState);
      })();
      return;
    }
    setState((prev) => ({
      ...prev,
      bowsers: prev.bowsers.map((b) =>
        b.id === bowserId && b.status !== 'Assigned' ? { ...b, status: nextStatus } : b
      ),
    }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#eef7fc] text-[#06253c]">
      <Header
        currentView={currentView}
        currentUser={currentUser}
        onNavigate={navigate}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        <div key={currentView} className="aq-page-enter">
          {currentView === 'home' && (
            <HomeView
              state={state}
              onNavigate={navigate}
              onTrackCode={handleTrackCode}
            />
          )}
          {currentView === 'report' && (
            <ReportComplaintView
              villages={state.villages}
              currentUser={currentUser}
              onSubmitComplaint={handleSubmitComplaint}
              onTrackCode={handleTrackCode}
              onNavigateEmergency={() => navigate('emergency')}
            />
          )}
          {currentView === 'emergency' && (
            <EmergencyRequestView
              villages={state.villages}
              bowsers={state.bowsers}
              emergencies={state.emergencies}
              currentUser={currentUser}
              onSubmitEmergency={handleSubmitEmergency}
              onTrackCode={handleTrackCode}
            />
          )}
          {currentView === 'track' && (
            <TrackStatusView
              key={trackCode || 'track-all'}
              state={state}
              currentUser={currentUser}
              initialCode={trackCode}
            />
          )}
          {currentView === 'about' && (
            <AboutView state={state} onNavigate={navigate} />
          )}
          {currentView === 'login' && (
            <LoginView
              villages={state.villages}
              onLogin={handleLogin}
              onRegister={handleRegister}
            />
          )}
          {currentView === 'officer' && currentUser?.role === 'officer' && (
            <OfficerDeskView
              state={state}
              currentUser={currentUser}
              onManualAllocate={handleManualAllocate}
              onEmergencyStep={handleEmergencyStep}
              onUpdateComplaint={handleUpdateComplaint}
              onAddBowser={handleAddBowser}
              onToggleBowserStatus={handleToggleBowserStatus}
              onSignOut={handleLogout}
            />
          )}
        </div>
      </main>

      <footer className="aq-bg-footer relative border-t border-cyan-500/20 text-sky-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent"
        />
        <div className="mx-auto max-w-7xl px-6 py-11 lg:px-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            <div className="sm:col-span-2 lg:col-span-4 lg:pr-8">
              <div className="flex items-center gap-2.5">
                <span className="aq-logo-glow inline-flex items-center justify-center shrink-0">
                  <AquaTraceLogo className="h-8 w-8 shrink-0" />
                </span>
                <span className="font-display bg-gradient-to-r from-white to-teal-300 bg-clip-text text-lg font-bold tracking-tight text-transparent">
                  AquaTrace
                </span>
              </div>
              <p className="mt-3.5 max-w-[36ch] text-[13px] leading-relaxed text-sky-200/80">
                {t.footer.tagline}
              </p>
              <p className="mt-3 text-xs font-medium text-cyan-200/70">
                {t.footer.coverage}
              </p>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-cyan-300">
                {t.footer.navigation}
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-sky-100/85">
                <li>
                  <button type="button" onClick={() => navigate('home')} className="cursor-pointer transition-colors hover:text-cyan-300">
                    {t.nav.home}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('track')} className="cursor-pointer transition-colors hover:text-cyan-300">
                    {t.nav.track}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('about')} className="cursor-pointer transition-colors hover:text-cyan-300">
                    {t.nav.about}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('login')} className="cursor-pointer transition-colors hover:text-cyan-300">
                    {currentUser?.role === 'officer' ? t.nav.officerPanel : t.nav.signIn}
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-cyan-300">
                {t.footer.mainServices}
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-sky-100/85">
                <li>
                  <button type="button" onClick={() => navigate('report')} className="cursor-pointer transition-colors hover:text-cyan-300">
                    {t.footer.reportWaterIssue}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('emergency')} className="cursor-pointer transition-colors hover:text-cyan-300">
                    {t.footer.requestEmergencyWater}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('track')} className="cursor-pointer transition-colors hover:text-cyan-300">
                    {t.footer.liveLookup}
                  </button>
                </li>
              </ul>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-cyan-300">
                {t.footer.contactInfo}
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[13px] text-sky-100/85">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300/90" aria-hidden="true" />
                  <span className="leading-snug">
                    {t.footer.addressLine1}<br />{t.footer.addressLine2}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-cyan-300/90" aria-hidden="true" />
                  <a href="tel:+94322265400" className="font-mono text-[12.5px] transition-colors hover:text-cyan-300">
                    +94 32 226 5400
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-cyan-300/90" aria-hidden="true" />
                  <a href="mailto:support@aquatrace.lk" className="transition-colors hover:text-cyan-300">
                    support@aquatrace.lk
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-teal-300/90" aria-hidden="true" />
                  <span className="text-sky-200/80">{t.footer.hours}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-9 flex flex-col justify-between gap-2 border-t border-cyan-500/15 pt-5 text-xs text-sky-200/65 sm:flex-row sm:items-center">
            <span>&copy; {new Date().getFullYear()} {t.footer.copyright}</span>
            <span className="text-cyan-200/65">{t.footer.open247}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
