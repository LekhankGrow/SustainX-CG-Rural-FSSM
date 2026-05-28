import React, { useState } from 'react';
import {
  INITIAL_VILLAGES,
  INITIAL_VEHICLES,
  INITIAL_REQUESTS,
  INITIAL_ALERTS,
  INITIAL_INTAKE_LOGS,
  INITIAL_FSTPS,
  MOCK_USERS
} from './mockData';
import { ServiceRequest, Village, Vehicle, AnalyticsAlert, Role, FstpIntakeLog, User } from './types';
import PublicHome from './components/PublicHome';
import CitizenApp from './components/CitizenApp';
import DriverApp from './components/DriverApp';
import AdminPortal from './components/AdminPortal';
import { Globe, Users, Truck, ShieldCheck, Database, Calendar } from 'lucide-react';

export default function App() {
  // Simulator Navigation layout: 'public' | 'citizen' | 'driver' | 'admin'
  const [currentModule, setCurrentModule] = useState<'public' | 'citizen' | 'driver' | 'admin'>('public');

  // Central Synced State Pool
  const [requests, setRequests] = useState<ServiceRequest[]>(INITIAL_REQUESTS);
  const [villages, setVillages] = useState<Village[]>(INITIAL_VILLAGES);
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [alerts, setAlerts] = useState<AnalyticsAlert[]>(INITIAL_ALERTS);
  const [intakeLogs, setIntakeLogs] = useState<FstpIntakeLog[]>(INITIAL_INTAKE_LOGS);
  const [fstps] = useState(INITIAL_FSTPS);

  // Default active user is Super Admin
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]); // Super Admin default

  // Universal state actions
  const handleAddRequest = (newReq: Partial<ServiceRequest>) => {
    const fresh: ServiceRequest = {
      id: `req-${requests.length + 1}`,
      citizenName: newReq.citizenName || 'GP Citizen',
      citizenPhone: newReq.citizenPhone || '98765-00000',
      villageId: newReq.villageId || 'v1',
      villageName: newReq.villageName || 'Unknown GP',
      gramPanchayat: newReq.gramPanchayat || 'GP Division',
      landmark: newReq.landmark || 'Main Road',
      tankDetails: newReq.tankDetails || {
        tankSize: 'Medium',
        tankLocation: 'Residential',
        lastDeslugedDate: '2024-01-01',
        entryRoadWidthFt: 10,
        accessibility: 'Easy',
        tankDepthFt: 6,
        constructionYear: 2020,
        safetyPrecautions: []
      },
      status: 'Pending',
      price: newReq.price || 2500,
      paymentStatus: newReq.paymentStatus || 'Unpaid',
      createdTime: new Date().toISOString(),
      scheduledDate: newReq.scheduledDate || '2026-05-23',
      scheduledTimeSlot: newReq.scheduledTimeSlot || '10:00 AM - 12:00 PM'
    };

    setRequests((prev) => [...prev, fresh]);

    // Create an automated systemic alert on dispatch need
    const alertFresh: AnalyticsAlert = {
      id: `al-${alerts.length + 1}`,
      type: 'info',
      message: `New desludging ticket ${fresh.id.toUpperCase()} logged for ${fresh.villageName} GP. Awaiting vehicle allocation.`,
      timestamp: 'Just now',
      resolved: false
    };
    setAlerts((prev) => [alertFresh, ...prev]);
  };

  const handleUpdateFeedback = (requestId: string, rating: number, feedback: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, rating, feedbackText: feedback, status: 'Completed' }
          : r
      )
    );
  };

  const handleAssignTruck = (requestId: string, vehicleId: string) => {
    const selectedTruck = vehicles.find((v) => v.id === vehicleId);
    if (!selectedTruck) return;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'EnRoute',
              assignedVehicleId: vehicleId,
              assignedDriverId: selectedTruck.driverId
            }
          : r
      )
    );

    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              status: 'EnRoute',
              assignedRequestId: requestId
            }
          : v
      )
    );
  };

  const handleUpdateStatus = (requestId: string, status: ServiceRequest['status']) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status } : r))
    );

    // If completed, trigger FSTP volume intake and bio-solids increment simulation in logs
    if (status === 'Completed') {
      const matchReq = requests.find((r) => r.id === requestId);
      if (matchReq) {
        // Free associated vehicle
        if (matchReq.assignedVehicleId) {
          setVehicles((prev) =>
            prev.map((v) =>
              v.id === matchReq.assignedVehicleId
                ? { ...v, status: 'Idle', assignedRequestId: undefined }
                : v
            )
          );
        }

        const sizeLitres = matchReq.tankDetails.tankSize === 'Small' ? 1500 : matchReq.tankDetails.tankSize === 'Medium' ? 3000 : 5000;

        // Calculate recovery solids (e.g., 2.5% of sludge volume is bio-organic recovery solids)
        const recoveredKg = Math.round(sizeLitres * 0.025);
        const waterLitres = Math.round(sizeLitres * 0.82);

        const newLog: FstpIntakeLog = {
          id: `log-${intakeLogs.length + 1}`,
          timestamp: new Date().toISOString(),
          vehicleId: matchReq.assignedVehicleId ? vehicles.find(v => v.id === matchReq.assignedVehicleId)?.plateNumber || 'CG-04-FSSM' : 'CG-04-FSSM',
          sludgeVolumeLitres: sizeLitres,
          sludgeType: 'Domestic Septage',
          treatmentStage: 'Resource Recovery',
          bioSolicsRecoveredKg: recoveredKg,
          waterRecycledLitres: waterLitres,
          verifiedBy: currentUser.name
        };

        setIntakeLogs((prev) => [newLog, ...prev]);
      }
    }
  };

  const handleUploadPhotos = (
    requestId: string,
    photoType: 'before' | 'after' | 'disposal',
    url: string
  ) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          if (photoType === 'before') return { ...r, beforePhoto: url, status: 'Cleaning' as const };
          if (photoType === 'after') return { ...r, afterPhoto: url };
          if (photoType === 'disposal') return { ...r, disposalProofPhoto: url };
        }
        return r;
      })
    );
  };

  const handleApprovePayment = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, paymentStatus: 'Paid - Cash' } : r
      )
    );
  };

  const handleResolveAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((al) => (al.id === id ? { ...al, resolved: true } : al))
    );
  };

  const handleAddVillage = (village: Village) => {
    setVillages((prev) => [...prev, village]);
  };

  const handleAddVehicle = (vehicle: Vehicle) => {
    setVehicles((prev) => [...prev, vehicle]);
  };

  const handleSelectRole = (role: Role) => {
    const foundUser = MOCK_USERS.find((u) => u.role === role);
    if (foundUser) {
      setCurrentUser(foundUser);
    } else {
      setCurrentUser({
        id: `u-${Date.now()}`,
        name: `Simulated ${role}`,
        role,
        email: `simulated.${role.toLowerCase().replace(/\s/g, '')}@cg.gov.in`
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col antialiased">
      {/* Platform Simulation Dock Toolbar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex flex-col md:flex-row justify-between items-center gap-3.5 z-40 shadow-lg select-none shrink-0 sticky top-0">
        <div className="flex items-center gap-2">
          <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30 font-mono tracking-wider">
            CG RURAL FSSM ECOSYSTEM
          </span>
          <span className="text-slate-500 text-xs hidden sm:inline">|</span>
          <span className="text-xs text-slate-300 font-medium hidden sm:inline">Operational Flow Simulator</span>
        </div>

        {/* Dynamic Nav Tabs */}
        <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-1 gap-1 flex-wrap">
          <button
            onClick={() => setCurrentModule('public')}
            className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
              currentModule === 'public'
                ? 'bg-sky-500 text-white font-bold shadow-md shadow-sky-950/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="h-4 w-4" />
            <span>1. Landing Page</span>
          </button>

          <button
            onClick={() => setCurrentModule('citizen')}
            className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
              currentModule === 'citizen'
                ? 'bg-sky-500 text-white font-bold shadow-md shadow-sky-950/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>2. Citizen App</span>
          </button>

          <button
            onClick={() => setCurrentModule('driver')}
            className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
              currentModule === 'driver'
                ? 'bg-sky-500 text-white font-bold shadow-md shadow-sky-950/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Truck className="h-4 w-4" />
            <span>3. Driver App</span>
          </button>

          <button
            onClick={() => setCurrentModule('admin')}
            className={`px-3 py-1.5 rounded-md text-[11px] font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
              currentModule === 'admin'
                ? 'bg-sky-500 text-white font-bold shadow-md shadow-sky-950/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>4. Admin Portal</span>
          </button>
        </div>
      </div>

      {/* Dynamic Content Router */}
      <div className="flex-1 flex flex-col">
        {currentModule === 'public' && (
          <PublicHome
            villages={villages}
            fstps={fstps}
            requests={requests}
            onNavigateToCitizenApp={() => setCurrentModule('citizen')}
            onNavigateToAdminPortal={() => setCurrentModule('admin')}
          />
        )}

        {currentModule === 'citizen' && (
          <CitizenApp
            villages={villages}
            requests={requests}
            onSubmitRequest={handleAddRequest}
            onUpdateFeedback={handleUpdateFeedback}
          />
        )}

        {currentModule === 'driver' && (
          <DriverApp
            vehicles={vehicles}
            requests={requests}
            onTriggerStatusUpdate={handleUpdateStatus}
            onUploadPhotos={handleUploadPhotos}
          />
        )}

        {currentModule === 'admin' && (
          <AdminPortal
            currentUser={currentUser}
            users={MOCK_USERS}
            villages={villages}
            fstps={fstps}
            vehicles={vehicles}
            requests={requests}
            alerts={alerts}
            intakeLogs={intakeLogs}
            onSelectRole={handleSelectRole}
            onAssignTruck={handleAssignTruck}
            onUpdateStatus={handleUpdateStatus}
            onApprovePayment={handleApprovePayment}
            onResolveAlert={handleResolveAlert}
            onAddVillage={handleAddVillage}
            onAddVehicle={handleAddVehicle}
          />
        )}
      </div>
    </div>
  );
}
