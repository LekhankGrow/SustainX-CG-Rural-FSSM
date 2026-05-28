import { Village, ServiceRequest, Vehicle, FstpFacility, FstpIntakeLog, AnalyticsAlert, User } from './types';

// Let's model a realistic CG geographical hierarchy: Raipur & Durg districts
export const MOCK_DISTRICTS = ['Raipur', 'Durg'];
export const MOCK_BLOCKS: Record<string, string[]> = {
  Raipur: ['Arang', 'Dharsiwa', 'Tilda'],
  Durg: ['Patan', 'Dhamdha']
};

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alok Singh', role: 'Super Admin', email: 'alok.singh@chhattisgarh.gov.in' },
  { id: 'u2', name: 'Manish Verma', role: 'State Officer', email: 'manish.verma@cg.gov.in', district: 'Raipur' },
  { id: 'u3', name: 'Kavita Patel', role: 'District Coordinator', email: 'kavita.p@cg.gov.in', district: 'Raipur' },
  { id: 'u4', name: 'Ramesh Sahu', role: 'Block Coordinator', email: 'ramesh.sahu@cg.gov.in', district: 'Raipur', block: 'Arang' },
  { id: 'u5', name: 'Sanjay Dewangan', role: 'FSTP Operator', email: 'sanjay.d@fstp-cg.org', gpsFacilityId: 'fstp-1' },
  { id: 'u6', name: 'Rajesh Kumar', role: 'Driver', email: 'rajesh.k@ruraltaxi-cg.in' },
  { id: 'u7', name: 'Pradeep Jha', role: 'Vendor', email: 'pradeep.vendor@sanimax.in' },
  { id: 'u8', name: 'Suresh Baghel', role: 'Citizen', email: 'suresh.baghel@gmail.com' }
];

export const INITIAL_VILLAGES: Village[] = [
  { id: 'v1', name: 'Kharora', gramPanchayat: 'Kharora GP', block: 'Dharsiwa', district: 'Raipur', population: 6500, householdCount: 1250, serviceDensity: 'High', lastDesludgingDate: '2026-05-18', fstpDistanceKm: 12.5 },
  { id: 'v2', name: 'Chandkhuri', gramPanchayat: 'Chandkhuri GP', block: 'Arang', district: 'Raipur', population: 4800, householdCount: 920, serviceDensity: 'Medium', lastDesludgingDate: '2026-04-12', fstpDistanceKm: 8.2 },
  { id: 'v3', name: 'Mandir Hasaud', gramPanchayat: 'Hasaud GP', block: 'Arang', district: 'Raipur', population: 7800, householdCount: 1540, serviceDensity: 'High', lastDesludgingDate: '2026-05-20', fstpDistanceKm: 14.0 },
  { id: 'v4', name: 'Bailikot', gramPanchayat: 'Bailikot GP', block: 'Tilda', district: 'Raipur', population: 2200, householdCount: 450, serviceDensity: 'Low', lastDesludgingDate: '2026-01-10', fstpDistanceKm: 22.1 },
  { id: 'v5', name: 'Nawagarh', gramPanchayat: 'Nawagarh GP', block: 'Patan', district: 'Durg', population: 3500, householdCount: 710, serviceDensity: 'Medium', lastDesludgingDate: '2026-03-30', fstpDistanceKm: 9.8 },
  { id: 'v6', name: 'Selud', gramPanchayat: 'Selud GP', block: 'Patan', district: 'Durg', population: 5100, householdCount: 1050, serviceDensity: 'High', lastDesludgingDate: '2026-05-15', fstpDistanceKm: 6.3 },
  { id: 'v7', name: 'Utai', gramPanchayat: 'Utai Dedicated', block: 'Dhamdha', district: 'Durg', population: 8900, householdCount: 1800, serviceDensity: 'High', lastDesludgingDate: '2026-05-21', fstpDistanceKm: 15.6 }
];

export const INITIAL_FSTPS: FstpFacility[] = [
  { id: 'fstp-1', name: 'Arang Rural FSTP', district: 'Raipur', block: 'Arang', designCapacityKld: 25, currentCapacityUsageLitres: 18500, status: 'Operational' },
  { id: 'fstp-2', name: 'Dharsiwa Regional FSTP', district: 'Raipur', block: 'Dharsiwa', designCapacityKld: 30, currentCapacityUsageLitres: 12000, status: 'Operational' },
  { id: 'fstp-3', name: 'Patan Swachh Plant', district: 'Durg', block: 'Patan', designCapacityKld: 15, currentCapacityUsageLitres: 14200, status: 'Overcapacity' }
];

export const INITIAL_VEHICLES: Vehicle[] = [
  // lat and lng centering around Raipur operational grid
  { id: 't-1', plateNumber: 'CG-04-ME-4820', capacityLitres: 3000, status: 'Idle', currentGps: { lat: 21.2514, lng: 81.6296 }, speedKmh: 0, driverName: 'Rajesh Kumar', driverId: 'u6', assignedRequestId: undefined, routeDeviation: false, fstpId: 'fstp-1' },
  { id: 't-2', plateNumber: 'CG-04-NF-1085', capacityLitres: 5000, status: 'EnRoute', currentGps: { lat: 21.2825, lng: 81.7580 }, speedKmh: 42, driverName: 'Satish Chand', driverId: 'd2', assignedRequestId: 'req-3', routeDeviation: false, fstpId: 'fstp-1' },
  { id: 't-3', plateNumber: 'CG-07-JK-3091', capacityLitres: 1500, status: 'InOperation', currentGps: { lat: 21.1904, lng: 81.3806 }, speedKmh: 5, driverName: 'Karan Baghel', driverId: 'd3', assignedRequestId: 'req-4', routeDeviation: true, fstpId: 'fstp-3' },
  { id: 't-4', plateNumber: 'CG-04-PG-6602', capacityLitres: 3000, status: 'Disposing', currentGps: { lat: 21.3250, lng: 81.8200 }, speedKmh: 0, driverName: 'Mohammed Ali', driverId: 'd4', assignedRequestId: undefined, routeDeviation: false, fstpId: 'fstp-2' }
];

export const INITIAL_REQUESTS: ServiceRequest[] = [
  {
    id: 'req-1',
    citizenName: 'Suresh Baghel',
    citizenPhone: '98765-43210',
    villageId: 'v1',
    villageName: 'Kharora',
    gramPanchayat: 'Kharora GP',
    landmark: 'Near Gram Panchayat Bhavan',
    tankDetails: {
      tankSize: 'Medium',
      tankLocation: 'Residential',
      lastDeslugedDate: '2023-08-11',
      entryRoadWidthFt: 12,
      accessibility: 'Easy',
      tankDepthFt: 6,
      constructionYear: 2018,
      safetyPrecautions: ['Protective gloves used', 'Access area barricaded']
    },
    status: 'Pending',
    price: 2500,
    paymentStatus: 'Unpaid',
    createdTime: '2026-05-22T08:30:00Z',
    scheduledDate: '2026-05-23',
    scheduledTimeSlot: '10:00 AM - 12:00 PM'
  },
  {
    id: 'req-2',
    citizenName: 'Dinesh Dewangan',
    citizenPhone: '94241-55611',
    villageId: 'v2',
    villageName: 'Chandkhuri',
    gramPanchayat: 'Chandkhuri GP',
    landmark: 'Opposite Government Primary School',
    tankDetails: {
      tankSize: 'Large',
      tankLocation: 'Commercial',
      lastDeslugedDate: '2022-05-20',
      entryRoadWidthFt: 15,
      accessibility: 'Medium',
      tankDepthFt: 8,
      constructionYear: 2015,
      safetyPrecautions: ['Gas vent checked', 'Double-person supervision']
    },
    status: 'Pending',
    price: 5000,
    paymentStatus: 'Unpaid',
    createdTime: '2026-05-22T09:12:00Z',
    scheduledDate: '2026-05-23',
    scheduledTimeSlot: '02:00 PM - 04:00 PM'
  },
  {
    id: 'req-3',
    citizenName: 'Anjali Verma',
    citizenPhone: '99268-45012',
    villageId: 'v3',
    villageName: 'Mandir Hasaud',
    gramPanchayat: 'Hasaud GP',
    landmark: 'Behind Hanuman Mandir',
    tankDetails: {
      tankSize: 'Medium',
      tankLocation: 'Residential',
      lastDeslugedDate: '2024-01-05',
      entryRoadWidthFt: 8,
      accessibility: 'Difficult',
      tankDepthFt: 7,
      constructionYear: 2021,
      safetyPrecautions: ['Heavy hose safety anchors']
    },
    status: 'EnRoute',
    price: 2500,
    paymentStatus: 'Paid - UPI',
    createdTime: '2026-05-22T06:15:00Z',
    scheduledDate: '2026-05-22',
    scheduledTimeSlot: '09:00 AM - 11:00 AM',
    assignedVehicleId: 't-2',
    assignedDriverId: 'd2'
  },
  {
    id: 'req-4',
    citizenName: 'Sukhram Baghel',
    citizenPhone: '88179-30752',
    villageId: 'v5',
    villageName: 'Nawagarh',
    gramPanchayat: 'Nawagarh GP',
    landmark: 'Beside Swachh Bharat Community Toilet',
    tankDetails: {
      tankSize: 'Small',
      tankLocation: 'Public',
      lastDeslugedDate: '2025-11-12',
      entryRoadWidthFt: 6,
      accessibility: 'Difficult',
      tankDepthFt: 5,
      constructionYear: 2023,
      safetyPrecautions: ['Confined space safety protocol']
    },
    status: 'Cleaning',
    price: 1500,
    paymentStatus: 'Paid - Cash',
    createdTime: '2026-05-22T05:00:00Z',
    scheduledDate: '2026-05-22',
    scheduledTimeSlot: '08:00 AM - 10:00 AM',
    assignedVehicleId: 't-3',
    assignedDriverId: 'd3'
  },
  {
    id: 'req-5',
    citizenName: 'Ramu Nishad',
    citizenPhone: '77712-40212',
    villageId: 'v6',
    villageName: 'Selud',
    gramPanchayat: 'Selud GP',
    landmark: 'Patan Main Chowk',
    tankDetails: {
      tankSize: 'Medium',
      tankLocation: 'Residential',
      lastDeslugedDate: '2022-10-18',
      entryRoadWidthFt: 10,
      accessibility: 'Easy',
      tankDepthFt: 6,
      constructionYear: 2011,
      safetyPrecautions: ['Access barricaded']
    },
    status: 'Completed',
    price: 2500,
    paymentStatus: 'Paid - UPI',
    createdTime: '2026-05-21T02:30:00Z',
    scheduledDate: '2026-05-21',
    scheduledTimeSlot: '02:00 PM - 04:00 PM',
    assignedVehicleId: 't-1',
    assignedDriverId: 'u6',
    beforePhoto: 'https://images.unsplash.com/photo-1542060748-10c28b629f6f?w=400&q=80',
    afterPhoto: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=400&q=80',
    disposalProofPhoto: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80',
    completedTime: '2026-05-21T16:15:00Z',
    rating: 5,
    feedbackText: 'Very quick service, digital receipt generated immediately. Fully Swachh compliant.'
  }
];

export const INITIAL_INTAKE_LOGS: FstpIntakeLog[] = [
  { id: 'log-1', timestamp: '2026-05-22T06:12:00Z', vehicleId: 'CG-04-PG-6602', sludgeVolumeLitres: 3000, sludgeType: 'Domestic Septage', treatmentStage: 'Resource Recovery', bioSolicsRecoveredKg: 78, waterRecycledLitres: 2400, verifiedBy: 'Sanket Lal' },
  { id: 'log-2', timestamp: '2026-05-21T16:30:00Z', vehicleId: 'CG-04-ME-4820', sludgeVolumeLitres: 2500, sludgeType: 'Domestic Septage', treatmentStage: 'Sludge Drying Bed', bioSolicsRecoveredKg: 65, waterRecycledLitres: 2000, verifiedBy: 'Sanjay Dewangan' },
  { id: 'log-3', timestamp: '2026-05-21T11:45:00Z', vehicleId: 'CG-04-NF-1085', sludgeVolumeLitres: 5000, sludgeType: 'Commercial Septage', treatmentStage: 'Settle & Filter', bioSolicsRecoveredKg: 125, waterRecycledLitres: 4000, verifiedBy: 'Sanjay Dewangan' }
];

export const INITIAL_ALERTS: AnalyticsAlert[] = [
  { id: 'alert-1', type: 'danger', message: 'Vehicle CG-07-JK-3091 deviated from assigned FSTP link to Patan. Risk of illicit dumping.', timestamp: '12 mins ago', resolved: false },
  { id: 'alert-2', type: 'warning', message: 'Patan Swachh Plant is operating at 94.6% capacity usage limit. Link optimization recommended.', timestamp: '35 mins ago', resolved: false },
  { id: 'alert-3', type: 'info', message: 'AI Forecast predicts 44% spike in desludging demand for Patan block in the upcoming rainy season.', timestamp: '2 hours ago', resolved: false }
];
