export type AppView = 'home' | 'report' | 'emergency' | 'track' | 'about' | 'login' | 'officer';

export type UserRole = 'resident' | 'officer';

export interface AppUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  villageName: string;
  role: UserRole;
  password?: string;
}

export interface Village {
  id: string;
  name: string;
  division: string;
  latitude: number;
  longitude: number;
}

export type ComplaintCategory =
  | 'Supply Interruption'
  | 'Pipe Leak'
  | 'Low Pressure'
  | 'Water Shortage'
  | 'Odour / Colour Concern';

export type ComplaintSeverity = 'Low' | 'Medium' | 'High';

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'In Progress'
  | 'Resolved';

export type UrgencyLevel = 'Critical' | 'High' | 'Standard';

export type EmergencyStatus =
  | 'Pending'
  | 'Allocated'
  | 'Dispatched'
  | 'Delivered';

export type BowserStatus = 'Available' | 'Assigned' | 'Maintenance';

export interface StatusLog {
  id: string;
  recordCode: string;
  statusLabel: string;
  note: string;
  updatedBy: string;
  createdAt: string;
}

export interface WaterComplaint {
  id: string;
  trackingCode: string;
  userId: string | null;
  reporterName: string;
  reporterPhone: string;
  villageId: string;
  villageName: string;
  locationDetails: string;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  description: string;
  status: ComplaintStatus;
  officerRemarks: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmergencyRequest {
  id: string;
  trackingCode: string;
  userId: string | null;
  requesterName: string;
  requesterPhone: string;
  villageId: string;
  villageName: string;
  deliveryAddress: string;
  peopleAffected: number;
  litersNeeded: number;
  urgency: UrgencyLevel;
  reason: string;
  status: EmergencyStatus;
  bowserId: string | null;
  bowserCode: string | null;
  bowserCapacity: number | null;
  driverName: string | null;
  driverPhone: string | null;
  officerNote: string;
  createdAt: string;
  allocatedAt: string | null;
  dispatchedAt: string | null;
  deliveredAt: string | null;
  deliveryCode?: string | null;
}

export interface WaterBowser {
  id: string;
  bowserCode: string;
  capacityLiters: number;
  driverName: string;
  driverPhone: string;
  status: BowserStatus;
}

export interface AquaTraceState {
  villages: Village[];
  users: AppUser[];
  complaints: WaterComplaint[];
  emergencies: EmergencyRequest[];
  bowsers: WaterBowser[];
  logs: StatusLog[];
}
