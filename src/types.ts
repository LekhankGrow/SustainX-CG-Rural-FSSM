export type Role =
  | 'Super Admin'
  | 'State Officer'
  | 'District Coordinator'
  | 'Block Coordinator'
  | 'FSTP Operator'
  | 'Driver'
  | 'Sanitation Worker'
  | 'Vendor'
  | 'Citizen';

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  district?: string;
  block?: string;
  gpsFacilityId?: string;
}

export interface Village {
  id: string;
  name: string;
  gramPanchayat: string;
  block: string;
  district: string;
  population: number;
  householdCount: number;
  serviceDensity: 'High' | 'Medium' | 'Low';
  lastDesludgingDate: string;
  fstpDistanceKm: number;
}

export interface SepticTankDetails {
  tankSize: 'Small' | 'Medium' | 'Large'; // Size in Litres: 1500, 3000, 5000
  tankLocation: 'Residential' | 'Commercial' | 'Public';
  lastDeslugedDate: string;
  entryRoadWidthFt: number;
  accessibility: 'Easy' | 'Medium' | 'Difficult';
  tankDepthFt: number;
  constructionYear: number;
  safetyPrecautions: string[];
}

export interface ServiceRequest {
  id: string;
  citizenName: string;
  citizenPhone: string;
  villageId: string;
  villageName: string;
  gramPanchayat: string;
  landmark: string;
  tankDetails: SepticTankDetails;
  status: 'Pending' | 'Assigned' | 'EnRoute' | 'Cleaning' | 'Completed' | 'Rejected';
  price: number;
  paymentStatus: 'Unpaid' | 'Paid - UPI' | 'Paid - Cash';
  createdTime: string;
  scheduledDate: string;
  scheduledTimeSlot: string;
  assignedVehicleId?: string;
  assignedDriverId?: string;
  beforePhoto?: string;
  afterPhoto?: string;
  disposalProofPhoto?: string;
  completedTime?: string;
  rating?: number;
  feedbackText?: string;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  capacityLitres: number;
  status: 'Idle' | 'EnRoute' | 'InOperation' | 'Disposing' | 'Maintenance';
  currentGps: { lat: number; lng: number };
  speedKmh: number;
  driverName: string;
  driverId: string;
  assignedRequestId?: string;
  routeDeviation: boolean;
  fstpId: string;
}

export interface FstpFacility {
  id: string;
  name: string;
  district: string;
  block: string;
  designCapacityKld: number; // Kilo Liters per Day
  currentCapacityUsageLitres: number;
  status: 'Operational' | 'Overcapacity' | 'Maintenance';
}

export interface FstpIntakeLog {
  id: string;
  timestamp: string;
  vehicleId: string;
  sludgeVolumeLitres: number;
  sludgeType: string;
  treatmentStage: 'Raw Intake' | 'Settle & Filter' | 'Sludge Drying Bed' | 'Resource Recovery';
  bioSolicsRecoveredKg: number;
  waterRecycledLitres: number;
  verifiedBy: string;
}

export interface AnalyticsAlert {
  id: string;
  type: 'danger' | 'warning' | 'info';
  message: string;
  timestamp: string;
  resolved: boolean;
}
