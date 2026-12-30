import {
  AppUser,
  AquaTraceState,
  BowserStatus,
  ComplaintCategory,
  ComplaintSeverity,
  ComplaintStatus,
  EmergencyRequest,
  UrgencyLevel,
  WaterComplaint,
} from '../types';

// Held strictly in JS memory — never persisted to localStorage/sessionStorage.
let memoryToken: string | null = null;

export function setApiToken(token: string | null): void {
  memoryToken = token;
}

export function getApiToken(): string | null {
  return memoryToken;
}

function buildHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extra,
  };
  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }
  return headers;
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function checkMysqlHealth(): Promise<boolean> {
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (!res.ok) return false;
    const data = await parseJsonSafe<{ ok?: boolean; database?: string }>(res);
    return Boolean(data?.ok && data?.database === 'mysql');
  } catch {
    return false;
  }
}

export async function fetchBootstrapState(): Promise<AquaTraceState | null> {
  try {
    const res = await fetch('/api/bootstrap', {
      method: 'GET',
      headers: buildHeaders(),
    });
    if (!res.ok) return null;
    const data = await parseJsonSafe<{ ok?: boolean; state?: AquaTraceState }>(res);
    return data?.ok && data.state ? data.state : null;
  } catch {
    return null;
  }
}

export async function apiLogin(
  email: string,
  password: string
): Promise<{ ok: boolean; user?: AppUser; token?: string; state?: AquaTraceState; error?: string }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJsonSafe<{
    ok?: boolean;
    user?: AppUser;
    token?: string;
    state?: AquaTraceState;
    error?: string;
  }>(res);
  if (!res.ok || !data?.ok || !data.user || !data.token) {
    return { ok: false, error: data?.error || 'Invalid email or password.' };
  }
  setApiToken(data.token);
  return { ok: true, user: data.user, token: data.token, state: data.state };
}

export async function apiRegister(input: {
  fullName: string;
  email: string;
  phone: string;
  villageName: string;
  password: string;
}): Promise<{ ok: boolean; user?: AppUser; token?: string; state?: AquaTraceState; error?: string }> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(input),
  });
  const data = await parseJsonSafe<{
    ok?: boolean;
    user?: AppUser;
    token?: string;
    state?: AquaTraceState;
    error?: string;
  }>(res);
  if (!res.ok || !data?.ok || !data.user || !data.token) {
    return { ok: false, error: data?.error || 'Could not create account.' };
  }
  setApiToken(data.token);
  return { ok: true, user: data.user, token: data.token, state: data.state };
}

export async function apiSubmitComplaint(input: {
  reporterName: string;
  reporterPhone: string;
  villageId: string;
  category: ComplaintCategory;
  locationDetails: string;
  severity: ComplaintSeverity;
  description: string;
}): Promise<{ record: WaterComplaint; state: AquaTraceState }> {
  const res = await fetch('/api/complaints', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(input),
  });
  const data = await parseJsonSafe<{
    ok?: boolean;
    record?: WaterComplaint;
    state?: AquaTraceState;
    error?: string;
  }>(res);
  if (!res.ok || !data?.ok || !data.record || !data.state) {
    throw new Error(data?.error || 'Could not save complaint to MySQL.');
  }
  return { record: data.record, state: data.state };
}

export async function apiSubmitEmergency(input: {
  requesterName: string;
  requesterPhone: string;
  villageId: string;
  urgency: UrgencyLevel;
  deliveryAddress: string;
  peopleAffected: number;
  litersNeeded: number;
  reason: string;
}): Promise<{ record: EmergencyRequest; state: AquaTraceState }> {
  const res = await fetch('/api/emergencies', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(input),
  });
  const data = await parseJsonSafe<{
    ok?: boolean;
    record?: EmergencyRequest;
    state?: AquaTraceState;
    error?: string;
  }>(res);
  if (!res.ok || !data?.ok || !data.record || !data.state) {
    throw new Error(data?.error || 'Could not save emergency request to MySQL.');
  }
  return { record: data.record, state: data.state };
}

export async function apiUpdateComplaint(
  complaintId: string,
  status: ComplaintStatus,
  remarks: string
): Promise<AquaTraceState | null> {
  const res = await fetch(`/api/complaints/${encodeURIComponent(complaintId)}`, {
    method: 'PATCH',
    headers: buildHeaders(),
    body: JSON.stringify({ status, remarks }),
  });
  const data = await parseJsonSafe<{ ok?: boolean; state?: AquaTraceState }>(res);
  return res.ok && data?.ok && data.state ? data.state : null;
}

export async function apiAllocateBowser(
  emergencyId: string,
  bowserId: string
): Promise<AquaTraceState | null> {
  const res = await fetch(`/api/emergencies/${encodeURIComponent(emergencyId)}/allocate`, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ bowserId }),
  });
  const data = await parseJsonSafe<{ ok?: boolean; state?: AquaTraceState }>(res);
  return res.ok && data?.ok && data.state ? data.state : null;
}

export async function apiEmergencyStep(
  emergencyId: string,
  action: 'dispatch' | 'deliver'
): Promise<AquaTraceState | null> {
  const res = await fetch(`/api/emergencies/${encodeURIComponent(emergencyId)}/step`, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({ action }),
  });
  const data = await parseJsonSafe<{ ok?: boolean; state?: AquaTraceState }>(res);
  return res.ok && data?.ok && data.state ? data.state : null;
}

export async function apiAddBowser(input: {
  bowserCode: string;
  capacityLiters: number;
  driverName: string;
  driverPhone: string;
}): Promise<AquaTraceState | null> {
  const res = await fetch('/api/bowsers', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(input),
  });
  const data = await parseJsonSafe<{ ok?: boolean; state?: AquaTraceState }>(res);
  return res.ok && data?.ok && data.state ? data.state : null;
}

export async function apiToggleBowserStatus(
  bowserId: string,
  status: BowserStatus
): Promise<AquaTraceState | null> {
  const res = await fetch(`/api/bowsers/${encodeURIComponent(bowserId)}/status`, {
    method: 'PATCH',
    headers: buildHeaders(),
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonSafe<{ ok?: boolean; state?: AquaTraceState }>(res);
  return res.ok && data?.ok && data.state ? data.state : null;
}
