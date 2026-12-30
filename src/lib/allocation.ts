import {
  AppUser,
  AquaTraceState,
  EmergencyRequest,
  UrgencyLevel,
  WaterBowser,
} from '../types';
import { createSeedState } from '../data/seedData';

const STORAGE_KEY = 'aquatrace_mvp_portal_v4';
const SESSION_KEY = 'aquatrace_mvp_session_v2';

const URGENCY_WEIGHT: Record<UrgencyLevel, number> = {
  Critical: 3,
  High: 2,
  Standard: 1,
};

/**
 * Exact Simplified Allocation Rule from the user's AquaTrace specification:
 * 1. Urgency level first: Critical -> High -> Standard
 * 2. Submission time: Earliest request first (FIFO)
 * 3. People affected: Higher count breaks ties
 * 4. Next available bowser: Prefer smallest available bowser >= litersNeeded,
 *    otherwise fallback to largest available bowser.
 */
export function sortEmergenciesWithRank(
  emergencies: EmergencyRequest[]
): (EmergencyRequest & { queueRank: number | null })[] {
  const statusOrder: Record<EmergencyRequest['status'], number> = {
    Pending: 0,
    Allocated: 1,
    Dispatched: 2,
    Delivered: 3,
  };

  const pendingSorted = emergencies
    .filter((e) => e.status === 'Pending')
    .sort((a, b) => {
      const urgDiff = URGENCY_WEIGHT[b.urgency] - URGENCY_WEIGHT[a.urgency];
      if (urgDiff !== 0) return urgDiff;
      const timeDiff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (timeDiff !== 0) return timeDiff;
      return b.peopleAffected - a.peopleAffected;
    });

  const rankMap = new Map<string, number>();
  pendingSorted.forEach((req, idx) => rankMap.set(req.id, idx + 1));

  return [...emergencies]
    .sort((a, b) => {
      const sDiff = statusOrder[a.status] - statusOrder[b.status];
      if (sDiff !== 0) return sDiff;
      if (a.status === 'Pending') {
        return (rankMap.get(a.id) ?? 999) - (rankMap.get(b.id) ?? 999);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .map((req) => ({
      ...req,
      queueRank: rankMap.get(req.id) ?? null,
    }));
}

export function pickBestAvailableBowser(
  request: EmergencyRequest,
  bowsers: WaterBowser[]
): WaterBowser | null {
  const available = bowsers
    .filter((b) => b.status === 'Available')
    .sort((a, b) => a.capacityLiters - b.capacityLiters);

  if (available.length === 0) return null;

  // Pick smallest available bowser that meets litersNeeded; otherwise largest available
  const fit = available.find((b) => b.capacityLiters >= request.litersNeeded);
  return fit ?? available[available.length - 1];
}

export type IdPrefix = 'CMP' | 'EMP' | 'BOW' | 'WQ' | 'DEL' | 'USR';

function extractTrailingNumber(code: string): number | null {
  const m = code.match(/(\d+)$/);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}

export function generateSequentialId(
  prefix: IdPrefix,
  existingIds: string[]
): string {
  const nums = existingIds
    .map((code) => extractTrailingNumber(code))
    .filter((n): n is number => n !== null);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `${prefix}-${next}`;
}

export function generateTrackingCode(
  prefix: IdPrefix,
  existingCodes: string[]
): string {
  return generateSequentialId(prefix, existingCodes);
}

function toCleanCode(prefix: IdPrefix, raw: string, fallbackIndex: number): string {
  const exact = raw.match(new RegExp(`^${prefix}-([1-9]\\d*)$`));
  if (exact) return raw;
  const num = extractTrailingNumber(raw);
  return `${prefix}-${num ?? fallbackIndex}`;
}

function replaceTextTokens(text: string, map: Map<string, string>): string {
  let out = text;
  map.forEach((nextCode, oldCode) => {
    if (oldCode && oldCode !== nextCode && out.includes(oldCode)) {
      out = out.split(oldCode).join(nextCode);
    }
  });
  return out;
}

function migrateStateIds(parsed: AquaTraceState): { state: AquaTraceState; changed: boolean } {
  let changed = false;
  const codeMap = new Map<string, string>();
  const userIdMap = new Map<string, string>();
  const bowserIdMap = new Map<string, string>();
  const bowserCodeMap = new Map<string, string>();

  const usedUsers = new Set<string>();
  const users = parsed.users.map((u, idx) => {
    let nextId = u.id === 'u-officer' ? 'USR-1' : u.id === 'u-resident' ? 'USR-2' : toCleanCode('USR', u.id, idx + 1);
    while (usedUsers.has(nextId)) {
      nextId = generateSequentialId('USR', Array.from(usedUsers));
    }
    usedUsers.add(nextId);
    if (nextId !== u.id) {
      changed = true;
      userIdMap.set(u.id, nextId);
      codeMap.set(u.id, nextId);
      return { ...u, id: nextId };
    }
    userIdMap.set(u.id, u.id);
    return u;
  });

  const usedBowsers = new Set<string>();
  const bowsers = parsed.bowsers.map((b, idx) => {
    let nextCode = toCleanCode('BOW', b.bowserCode, idx + 1);
    while (usedBowsers.has(nextCode)) {
      nextCode = generateSequentialId('BOW', Array.from(usedBowsers));
    }
    usedBowsers.add(nextCode);
    const nextId = nextCode;
    if (nextCode !== b.bowserCode || nextId !== b.id) {
      changed = true;
    }
    bowserIdMap.set(b.id, nextId);
    bowserCodeMap.set(b.bowserCode, nextCode);
    codeMap.set(b.bowserCode, nextCode);
    return { ...b, id: nextId, bowserCode: nextCode };
  });

  const usedComplaints = new Set<string>();
  const complaints = parsed.complaints.map((c, idx) => {
    let nextCode = toCleanCode('CMP', c.trackingCode, idx + 1);
    while (usedComplaints.has(nextCode)) {
      nextCode = generateSequentialId('CMP', Array.from(usedComplaints));
    }
    usedComplaints.add(nextCode);
    const nextId = nextCode;
    const nextUserId = c.userId ? userIdMap.get(c.userId) ?? c.userId : null;
    if (nextCode !== c.trackingCode || nextId !== c.id || nextUserId !== c.userId) {
      changed = true;
    }
    codeMap.set(c.trackingCode, nextCode);
    return { ...c, id: nextId, trackingCode: nextCode, userId: nextUserId };
  });

  const usedEmergencies = new Set<string>();
  const usedDeliveries = new Set<string>();
  const emergencies = parsed.emergencies.map((e, idx) => {
    let nextCode = toCleanCode('EMP', e.trackingCode, idx + 1);
    while (usedEmergencies.has(nextCode)) {
      nextCode = generateSequentialId('EMP', Array.from(usedEmergencies));
    }
    usedEmergencies.add(nextCode);
    const nextId = nextCode;
    const rawUserId = e.userId ? userIdMap.get(e.userId) ?? e.userId : null;
    const owner = rawUserId ? users.find((u) => u.id === rawUserId) : undefined;
    const isMismatchedSeedEmergency =
      rawUserId === 'USR-2' &&
      (nextCode === 'EMP-1' || nextCode === 'EMP-5') &&
      owner !== undefined &&
      e.requesterName.trim().toLowerCase() !== owner.fullName.trim().toLowerCase();
    const nextUserId = isMismatchedSeedEmergency ? null : rawUserId;
    const nextBowserId = e.bowserId ? bowserIdMap.get(e.bowserId) ?? e.bowserId : null;
    const nextBowserCode = e.bowserCode ? bowserCodeMap.get(e.bowserCode) ?? toCleanCode('BOW', e.bowserCode, idx + 1) : null;

    let nextDeliveryCode: string | null = e.deliveryCode ?? null;
    if (e.status === 'Delivered') {
      if (nextDeliveryCode) {
        nextDeliveryCode = toCleanCode('DEL', nextDeliveryCode, usedDeliveries.size + 1);
      } else {
        nextDeliveryCode = generateSequentialId('DEL', Array.from(usedDeliveries));
      }
      while (usedDeliveries.has(nextDeliveryCode)) {
        nextDeliveryCode = generateSequentialId('DEL', Array.from(usedDeliveries));
      }
      usedDeliveries.add(nextDeliveryCode);
    }

    const nextNote = replaceTextTokens(e.officerNote, codeMap);
    if (
      nextCode !== e.trackingCode ||
      nextId !== e.id ||
      nextUserId !== e.userId ||
      nextBowserId !== e.bowserId ||
      nextBowserCode !== e.bowserCode ||
      nextDeliveryCode !== (e.deliveryCode ?? null) ||
      nextNote !== e.officerNote
    ) {
      changed = true;
    }
    codeMap.set(e.trackingCode, nextCode);
    return {
      ...e,
      id: nextId,
      trackingCode: nextCode,
      userId: nextUserId,
      bowserId: nextBowserId,
      bowserCode: nextBowserCode,
      deliveryCode: nextDeliveryCode,
      officerNote: nextNote,
    };
  });

  const logs = parsed.logs.map((l) => {
    const nextRecordCode = codeMap.get(l.recordCode) ?? l.recordCode;
    const nextNote = replaceTextTokens(l.note, codeMap);
    if (nextRecordCode !== l.recordCode || nextNote !== l.note) {
      changed = true;
      return { ...l, recordCode: nextRecordCode, note: nextNote };
    }
    return l;
  });

  return {
    state: {
      ...parsed,
      users,
      bowsers,
      complaints,
      emergencies,
      logs,
    },
    changed,
  };
}

export function loadState(): AquaTraceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<AquaTraceState>;
    if (
      !Array.isArray(parsed.complaints) ||
      !Array.isArray(parsed.emergencies) ||
      !Array.isArray(parsed.bowsers) ||
      !Array.isArray(parsed.villages) ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.logs)
    ) {
      return createSeedState();
    }
    const { state: migrated, changed } = migrateStateIds(parsed as AquaTraceState);
    if (changed) {
      saveState(migrated);
    }
    return migrated;
  } catch {
    return createSeedState();
  }
}

export function saveState(state: AquaTraceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function loadSessionUser(): AppUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw) as Partial<AppUser> | null;
    if (
      !user ||
      typeof user !== 'object' ||
      typeof user.id !== 'string' ||
      typeof user.email !== 'string' ||
      (user.role !== 'resident' && user.role !== 'officer')
    ) {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
    const validUser = user as AppUser;
    if (validUser.id === 'u-officer') {
      const migrated = { ...validUser, id: 'USR-1' };
      saveSessionUser(migrated);
      return migrated;
    }
    if (validUser.id === 'u-resident') {
      const migrated = { ...validUser, id: 'USR-2' };
      saveSessionUser(migrated);
      return migrated;
    }
    if (/^u-\d+$/.test(validUser.id)) {
      const num = extractTrailingNumber(validUser.id) ?? 3;
      const migrated = { ...validUser, id: `USR-${num}` };
      saveSessionUser(migrated);
      return migrated;
    }
    return validUser;
  } catch {
    return null;
  }
}

export function saveSessionUser(user: AppUser | null): void {
  try {
    if (!user) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      const { password: _ignored, ...safeUser } = user;
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    }
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-LK', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(isoDate: string): string {
  const diffMins = Math.max(0, Math.round((Date.now() - new Date(isoDate).getTime()) / 60000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hr ago`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}

export function validatePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 12;
}
