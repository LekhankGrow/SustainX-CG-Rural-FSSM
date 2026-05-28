import React, { useState } from 'react';
import {
  Layers, Truck, ShieldAlert, BarChart2, TrendingUp,
  MapPin, Sliders, Users, FileText, Settings, Database,
  Plus, Search, Filter, BookOpen, AlertCircle, Compass, Navigation,
  DollarSign, Clock, Check, Download, AlertTriangle, ShieldCheck, Mail
} from 'lucide-react';
import {
  Role, User, Village, SepticTankDetails,
  ServiceRequest, Vehicle, FstpFacility, FstpIntakeLog, AnalyticsAlert
} from '../types';
import MapSimulator from './MapSimulator';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminPortalProps {
  currentUser: User;
  users: User[];
  villages: Village[];
  fstps: FstpFacility[];
  vehicles: Vehicle[];
  requests: ServiceRequest[];
  alerts: AnalyticsAlert[];
  intakeLogs: FstpIntakeLog[];
  onSelectRole: (role: Role) => void;
  onAssignTruck: (requestId: string, vehicleId: string) => void;
  onUpdateStatus: (requestId: string, status: ServiceRequest['status']) => void;
  onApprovePayment: (requestId: string) => void;
  onResolveAlert: (id: string) => void;
  onAddVillage: (village: Village) => void;
  onAddVehicle: (vehicle: Vehicle) => void;
}

export default function AdminPortal({
  currentUser,
  users,
  villages,
  fstps,
  vehicles,
  requests,
  alerts,
  intakeLogs,
  onSelectRole,
  onAssignTruck,
  onUpdateStatus,
  onApprovePayment,
  onResolveAlert,
  onAddVillage,
  onAddVehicle
}: AdminPortalProps) {
  // Current active sidebar item
  const [activeTab, setActiveTab] = useState<string>('Overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Interactive local states
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [tempVehicleId, setTempVehicleId] = useState('');
  const [reportDownloadState, setReportDownloadState] = useState<string | null>(null);

  // New CMS Form States
  const [newVillageName, setNewVillageName] = useState('');
  const [newVillageBlock, setNewVillageBlock] = useState('Arang');
  const [newVillageGP, setNewVillageGP] = useState('');
  const [newVillagePop, setNewVillagePop] = useState(3000);

  // Recharts analytical forecast data
  const chartsData = [
    { name: 'Jan', requests: 250, capacity: 50 },
    { name: 'Feb', requests: 300, capacity: 62 },
    { name: 'Mar', requests: 280, capacity: 58 },
    { name: 'Apr', requests: 280, capacity: 62 },
    { name: 'May', requests: 350, capacity: 72 }
  ];

  // Role permissions checking matrix, mirroring screenshot 10
  const checkPermission = (action: 'assign' | 'payment' | 'analytics' | 'gis' | 'cms') => {
    const r = currentUser.role as string;
    if (r === 'Super Admin') return true;
    if (action === 'analytics' && (r === 'State Officer' || r === 'District Coordinator')) return true;
    if (action === 'assign' && (r === 'District Coordinator' || r === 'Block Coordinator')) return true;
    if (action === 'gis' && (r === 'State Officer' || r === 'District Coordinator')) return true;
    if (action === 'payment' && (r === 'Vendor' || r === 'Super Admin')) return true;
    if (action === 'cms' && r === 'Super Admin') return true;
    return false;
  };

  // KPI summaries
  const totalCompleted = requests.filter(r => r.status === 'Completed').length + 14225; // Matching PDF page 22 (14,230 Completed)
  const totalSludgeTreated = 450; // ML matching PDF page 22
  const activeVehicles = vehicles.length + 80; // 84 vehicles total
  const pendingRequests = requests.filter(r => r.status === 'Pending').length;
  const criticalSlas = alerts.filter(a => a.type === 'danger' && !a.resolved).length;

  return (
    <div className="flex bg-slate-900 border-l border-slate-800 min-h-screen font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col pt-4 shrink-0 shadow-xl">
        <div className="px-5 pb-4 border-b border-slate-900">
          <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest">SWACHH OPERATING PANEL</p>
          <h2 className="text-sm font-black text-white mt-1 leading-tight">CG FSSM COMMAND</h2>
          <div className="mt-2.5 p-2 bg-slate-900 rounded-lg flex items-center justify-between text-xs border border-slate-800">
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase">Active Role ID</p>
              <p className="font-semibold text-slate-200">{currentUser.role}</p>
            </div>
            <Users className="h-4 w-4 text-slate-500" />
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {[
            { name: 'Overview', icon: Layers },
            { name: 'Service Requests', icon: FileText },
            { name: 'Fleet Monitoring', icon: Truck },
            { name: 'Live GPS Tracking', icon: Compass },
            { name: 'GIS Planning', icon: Navigation },
            { name: 'FSTP Monitoring', icon: Database },
            { name: 'Revenue Management', icon: DollarSign },
            { name: 'AI Analytics', icon: BarChart2 },
            { name: 'Reports', icon: TrendingUp },
            { name: 'Notifications', icon: Mail },
            { name: 'CMS Master Data', icon: Sliders },
            { name: 'User Access Roles', icon: Users },
            { name: 'Settings', icon: Settings }
          ].map((tab) => {
            const IconComp = tab.icon;
            const isSelected = activeTab === tab.name;
            return (
              <button
                key={tab.name}
                onClick={() => {
                  setActiveTab(tab.name);
                  setSelectedRequest(null);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-sky-500/10 text-sky-400 border-l-4 border-sky-500 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <IconComp className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{tab.name}</span>
                {tab.name === 'Overview' && criticalSlas > 0 && (
                  <span className="bg-rose-500 text-white font-extrabold text-[8px] h-4 px-1.5 flex items-center justify-center rounded-full ml-auto animate-pulse">
                    {criticalSlas} SLA
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Administrative dashboard core dynamic container */}
      <main className="flex-1 p-6 overflow-y-auto relative bg-slate-900">
        {/* Top Operational Breadcrumbs Bar with Role Select Tool */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-800 mb-6">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold">{currentUser.role} Control</span>
              <span>/</span>
              <span className="text-slate-400 font-bold">{activeTab} Panel</span>
            </div>
            <h1 className="text-xl font-black text-white tracking-tight mt-1">Chhattisgarh Rural FSSM Command Center</h1>
          </div>

          <div className="flex gap-2.5 items-center flex-wrap">
            <span className="text-[10px] text-slate-500 font-extrabold uppercase">Switch Preview Role:</span>
            <select
              value={currentUser.role}
              onChange={(e) => onSelectRole(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 p-1.5 rounded text-xs font-bold text-sky-400 focus:outline-none"
            >
              <option value="Super Admin">Super Admin</option>
              <option value="State Officer">State Officer</option>
              <option value="District Coordinator">District Coordinator</option>
              <option value="Block Coordinator">Block Coordinator</option>
              <option value="FSTP Operator">FSTP Operator</option>
              <option value="Driver">Driver (Field Execution)</option>
              <option value="Vendor">Vendor Payouts</option>
            </select>
          </div>
        </header>

        {/* 1. VIEW: OVERVIEW */}
        {activeTab === 'Overview' && (
          <div className="space-y-6">
            {/* KPI grid row (Visual items matching screenshot 22) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Completed Transactions</p>
                  <h3 className="text-xl font-extrabold text-white">{totalCompleted.toLocaleString()}</h3>
                  <p className="text-[9.5px] text-emerald-400 font-semibold mt-0.5">✔ 100% Swachh Audited</p>
                </div>
                <div className="p-2.5 bg-emerald-950 text-emerald-400 rounded-lg">
                  <Check className="h-5 w-5" />
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Active Vehicles</p>
                  <h3 className="text-xl font-extrabold text-white">{activeVehicles} Logged</h3>
                  <p className="text-[9.5px] text-sky-400 font-semibold mt-0.5">84 GPS verified drivers</p>
                </div>
                <div className="p-2.5 bg-sky-950 text-sky-400 rounded-lg">
                  <Truck className="h-5 w-5" />
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">FSTP Capacity Used</p>
                  <h3 className="text-xl font-extrabold text-white">72% Utilization</h3>
                  <p className="text-[9.5px] text-indigo-400 font-semibold mt-0.5">3 regional plants live</p>
                </div>
                <div className="p-2.5 bg-indigo-950 text-indigo-400 rounded-lg">
                  <Database className="h-5 w-5" />
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-xl flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">SLA Critical Alerts</p>
                  <h3 className="text-xl font-extrabold text-white">{criticalSlas} Active</h3>
                  <p className="text-[9.5px] text-rose-400 font-semibold mt-0.5">Route deviation risks</p>
                </div>
                <div className="p-2.5 bg-rose-950 text-rose-400 rounded-lg">
                  <ShieldAlert className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Simulated Live GPS Map Visualizer Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8">
                <div className="flex justify-between items-center mb-2.5">
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Live GPS Operational Grid</h3>
                  <span className="text-[10px] bg-slate-950 border border-slate-800 text-sky-400 font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping inline-block" /> Live tracking channel active
                  </span>
                </div>
                <div className="h-[430px]">
                  <MapSimulator
                    vehicles={vehicles}
                    fstps={fstps}
                    villages={villages}
                    activeLayer="gps"
                    alerts={alerts}
                    onResolveAlert={onResolveAlert}
                  />
                </div>
              </div>

              {/* Outstanding alerts logging widget container */}
              <div className="lg:col-span-4 bg-slate-950 border border-slate-850 p-5 rounded-xl flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">SLA Deviation Log</h3>
                  <div className="space-y-3.5 overflow-y-auto max-h-[300px] pr-1">
                    {alerts.map((al) => (
                      <div key={al.id} className={`p-3 rounded-lg text-xs border ${al.resolved ? 'bg-slate-900/40 border-slate-850 opacity-40' : al.type === 'danger' ? 'bg-red-950/40 border-red-900 text-red-100' : 'bg-amber-950/40 border-amber-900 text-amber-100'}`}>
                        <div className="flex justify-between items-start gap-1">
                          <span className="font-bold flex items-center gap-1.5 uppercase text-[9px]">
                            <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                            {al.type} Alert
                          </span>
                          <span className="text-[9px] text-slate-550 font-mono">{al.timestamp}</span>
                        </div>
                        <p className="mt-1.5 leading-snug text-slate-300">{al.message}</p>
                        {!al.resolved && (
                          <button
                            onClick={() => onResolveAlert(al.id)}
                            className="bg-slate-900 hover:bg-emerald-800 border border-slate-800 hover:border-emerald-600 text-slate-300 hover:text-white px-2 py-0.5 rounded text-[10px] font-bold block mt-2.5 transition-colors cursor-pointer"
                          >
                            Resolve / Override
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-900">
                  <button
                    onClick={() => setActiveTab('AI Analytics')}
                    className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-850 py-2 rounded-lg text-xs font-semibold text-slate-200 block text-center transition-colors cursor-pointer"
                  >
                    Launch AI Dispatch Core 🚀
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. VIEW: SERVICE REQUESTS REGISTER */}
        {activeTab === 'Service Requests' && (
          <div className="space-y-5">
            <div className="flex justify-between items-center bg-slate-950 border border-slate-850 p-4 rounded-xl flex-wrap gap-4">
              <div className="flex items-center gap-2.5 max-w-[320px] w-full bg-slate-900 border border-slate-800 p-2 rounded-lg">
                <Search className="h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Query citizen name, GP, or volume size..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none text-xs text-white focus:outline-none w-full"
                />
              </div>

              <div className="flex gap-2.5">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-xs p-2 rounded text-slate-300"
                >
                  <option value="All">All Operational Statuses</option>
                  <option value="Pending">Pending Dispatch</option>
                  <option value="EnRoute">EnRoute</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Completed">Completed Verified</option>
                </select>
              </div>
            </div>

            {/* Requests table logs */}
            <div className="bg-slate-950 border border-slate-850 rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 text-[10px] text-slate-500 uppercase tracking-widest font-extrabold border-b border-slate-850">
                    <tr>
                      <th className="p-4">CITIZEN & PHONE</th>
                      <th className="p-4">GRAM PANCHAYAT VILLAGE</th>
                      <th className="p-4">TANK PARAMETERS</th>
                      <th className="p-4">SCHEDULE / TIMING</th>
                      <th className="p-4">OPERATIONAL BILL</th>
                      <th className="p-4 text-center">STATUS</th>
                      <th className="p-4 text-right">ACTION COMMAND</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {requests
                      .filter(r => {
                        const matchesSearch = r.citizenName.toLowerCase().includes(searchQuery.toLowerCase()) || r.villageName.toLowerCase().includes(searchQuery.toLowerCase());
                        const matchesStatus = statusFilter === 'All' ? true : r.status === statusFilter;
                        return matchesSearch && matchesStatus;
                      })
                      .map((req) => (
                        <tr key={req.id} className="hover:bg-slate-900/40">
                          <td className="p-4 font-bold text-white">
                            {req.citizenName}
                            <span className="block text-[10px] text-slate-500 font-mono mt-0.5">{req.citizenPhone}</span>
                          </td>
                          <td className="p-4">
                            {req.villageName}
                            <span className="block text-[10px] text-sky-400 font-mono mt-0.5">{req.gramPanchayat}</span>
                          </td>
                          <td className="p-4">
                            Size: <span className="font-semibold text-slate-200">{req.tankDetails.tankSize}</span>
                            <span className="block text-[10px] text-slate-500 mt-0.5">Accessibility: {req.tankDetails.accessibility}</span>
                          </td>
                          <td className="p-4 text-slate-200">
                            {req.scheduledDate}
                            <span className="block text-[10px] text-amber-400 font-mono mt-0.5">{req.scheduledTimeSlot}</span>
                          </td>
                          <td className="p-4 font-bold text-emerald-400 font-mono">
                            ₹{req.price}
                            <span className="block text-[9px] text-slate-500 font-medium font-sans mt-0.5">Paid: {req.paymentStatus}</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              req.status === 'Pending'
                                ? 'bg-amber-950/80 text-amber-300 border-amber-900'
                                : req.status === 'Completed'
                                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-900'
                                : 'bg-sky-950/80 text-sky-300 border-sky-900 animate-pulse'
                            }`}>
                              {req.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {req.status === 'Pending' && (
                              <button
                                onClick={() => {
                                  setSelectedRequest(req);
                                  setTempVehicleId(vehicles[0]?.id || '');
                                  setShowAssignModal(true);
                                }}
                                className="bg-sky-500 hover:bg-sky-400 text-white font-bold px-2 py-1.5 rounded text-[10px] cursor-pointer"
                              >
                                Dispatch Tanker
                              </button>
                            )}
                            {req.status !== 'Pending' && req.status !== 'Completed' && (
                              <div className="flex gap-1 justify-end">
                                <button
                                  onClick={() => onUpdateStatus(req.id, 'Completed')}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded text-[10px] font-bold cursor-pointer"
                                  title="Force Complete Trip"
                                >
                                  ✔ Complete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

          {/* 3. VIEW: FLEET MONITORING */}
          {activeTab === 'Fleet Monitoring' && (
            <div className="space-y-5">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Operational Fleet Registry</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {vehicles.map((v) => (
                  <div key={v.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col justify-between hover:border-sky-500 transition-colors">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="bg-slate-900 border border-slate-800 text-[10px] font-mono font-bold text-slate-200 px-2 py-1 rounded">
                          {v.plateNumber}
                        </span>
                        <span className={`h-2.5 w-2.5 rounded-full ${v.status === 'Idle' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                      </div>
                      <div className="mt-4 space-y-1 text-slate-300 text-xs">
                        <p>Capacity limits: <span className="text-white font-semibold font-mono">{v.capacityLitres} L</span></p>
                        <p>Assigned driver: <span className="text-white font-semibold">{v.driverName}</span></p>
                        <p>Velocity stream: <span className="text-white font-semibold font-mono">{v.speedKmh} km/h</span></p>
                      </div>
                    </div>
                    {v.routeDeviation && (
                      <div className="mt-4 p-2 bg-red-950/90 border border-red-800 text-red-200 text-[10px] rounded flex items-center gap-1.5 font-semibold">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" /> Route deviation penalty flagged
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. VIEW: LIVE GPS TRACKING (LARGE FULLSCREEN MAP) */}
          {activeTab === 'Live GPS Tracking' && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Operational GPS Tracking System</h3>
              <div className="h-[550px]">
                <MapSimulator
                  vehicles={vehicles}
                  fstps={fstps}
                  villages={villages}
                  activeLayer="gps"
                  alerts={alerts}
                  onResolveAlert={onResolveAlert}
                />
              </div>
            </div>
          )}

          {/* 5. VIEW: GIS PLANNING LAYER */}
          {activeTab === 'GIS Planning' && (
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">GIS Spatial Linkage Model</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Visualize FSTP linkages utilizing real traveling distance instead of traditional political blocks boundaries.</p>
                </div>
                <div className="inline-flex bg-slate-900 border border-slate-800 p-1.5 rounded-lg text-xs font-semibold">
                  <span className="bg-sky-500/10 border border-sky-400 text-sky-300 px-3 py-1 rounded">Linked optimized GIS mapping</span>
                </div>
              </div>
              <div className="h-[480px]">
                <MapSimulator
                  vehicles={vehicles}
                  fstps={fstps}
                  villages={villages}
                  activeLayer="gis"
                />
              </div>
            </div>
          )}

          {/* 6. VIEW: FSTP OPERATIONS MONITORING */}
          {activeTab === 'FSTP Monitoring' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {fstps.map((plant) => {
                  const usagePct = Math.round((plant.currentCapacityUsageLitres / (plant.designCapacityKld * 1000)) * 100);
                  const isOverflow = usagePct >= 90;

                  return (
                    <div key={plant.id} className="bg-slate-950 border border-slate-800/80 p-5 rounded-xl space-y-4">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-extrabold text-white tracking-widest uppercase">{plant.name}</h4>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${isOverflow ? 'bg-amber-950/80 text-amber-300 border border-amber-800' : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'}`}>
                            {plant.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">District Division: {plant.district} | GP {plant.block}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400 font-medium">Daily intake capacity</span>
                          <span className="text-white font-bold font-mono">{plant.currentCapacityUsageLitres.toLocaleString()} L / {plant.designCapacityKld * 1000} L</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                          <div className={`h-full rounded-full transition-all ${isOverflow ? 'bg-amber-500' : 'bg-sky-500'}`} style={{ width: `${Math.min(usagePct, 100)}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold block pt-0.5">{usagePct}% of design parameters reached</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Sludge Intake Ledger Log List */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Swachh Treatment Log Ledger</h4>
                <div className="bg-slate-950 border border-slate-850 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900 text-[10px] text-slate-500 uppercase font-extrabold border-b border-slate-850">
                      <tr>
                        <th className="p-3">LOG ID</th>
                        <th className="p-3">VEHICLE</th>
                        <th className="p-3">INTAKE VOLUME</th>
                        <th className="p-3">TREATMENT PHASE STATUS</th>
                        <th className="p-3">BIO-SOLIDS RECOVERED</th>
                        <th className="p-3">WATER RECYCLED (L)</th>
                        <th className="p-3">SYSTEM SIGNATURE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {intakeLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-900/40">
                          <td className="p-3 font-mono font-bold text-slate-400">{log.id.toUpperCase()}</td>
                          <td className="p-3 font-semibold text-slate-200">{log.vehicleId}</td>
                          <td className="p-3 font-bold text-white font-mono">{log.sludgeVolumeLitres.toLocaleString()} L</td>
                          <td className="p-3 flex items-center gap-1.5 mt-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
                            <span className="font-semibold">{log.treatmentStage}</span>
                          </td>
                          <td className="p-3 text-emerald-400 font-bold font-mono">+{log.bioSolicsRecoveredKg} Kg</td>
                          <td className="p-3 text-indigo-400 font-bold font-mono">+{log.waterRecycledLitres.toLocaleString()} L</td>
                          <td className="p-3 text-[10px] text-slate-500">{log.verifiedBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. VIEW: REVENUE MANAGEMENT */}
          {activeTab === 'Revenue Management' && (
            <div className="space-y-5">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Standardized Billing tariff rules</h3>
              <div className="bg-slate-950 border border-slate-850 p-5 rounded-xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                    <p className="text-[10px] text-slate-500 uppercase font-extrabold">Base Clean Tariff</p>
                    <p className="text-lg font-black text-white mt-1">₹1,000</p>
                    <p className="text-[9px] text-slate-550 mt-1">GP fixed floor rules rate</p>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                    <p className="text-[10px] text-slate-500 uppercase font-extrabold">Medium Volume multiplier</p>
                    <p className="text-lg font-black text-white mt-1">₹1,500</p>
                    <p className="text-[9px] text-slate-550 mt-1">3,000L tank capacity bounds</p>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                    <p className="text-[10px] text-slate-500 uppercase font-extrabold">Narrow Road Penalty (<span className="text-amber-400">8ft</span>)</p>
                    <p className="text-lg font-black text-white mt-1">₹300</p>
                    <p className="text-[9px] text-slate-550 mt-1">For long hose logistics markup</p>
                  </div>
                </div>

                <div className="bg-sky-950/20 border border-sky-900/60 p-3 rounded-lg text-xs leading-relaxed text-sky-400">
                  ✔ Safe pricing tariffs locks is fully Swachh compliant. Overcharging is prohibited. District command restricts custom marked invoices.
                </div>
              </div>

              {/* Billing ledger table summary */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Consolidated Invoice Logs</h4>
                <div className="bg-slate-950 border border-slate-850 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900 text-[10px] text-slate-500 uppercase font-extrabold border-b border-slate-850">
                      <tr>
                        <th className="p-3">CITIZEN</th>
                        <th className="p-3">GP VILLAGE LINK</th>
                        <th className="p-3">TARIFF CHARGE</th>
                        <th className="p-3">PAYMENT TYPE</th>
                        <th className="p-3">TAX AUDIT (GST SHIFT)</th>
                        <th className="p-3 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {requests.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-900/40">
                          <td className="p-3 font-bold text-slate-200">{r.citizenName}</td>
                          <td className="p-3">{r.villageName}</td>
                          <td className="p-3 font-bold text-white font-mono">₹{r.price}</td>
                          <td className="p-3">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold font-sans ${r.paymentStatus.includes("Unpaid") ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'}`}>
                              {r.paymentStatus}
                            </span>
                          </td>
                          <td className="p-3 text-slate-500 font-mono">₹{(r.price * 0.18).toFixed(0)} CGST+SGST lock</td>
                          <td className="p-3 text-right">
                            {r.paymentStatus.toLowerCase().includes("cash") && (
                              <button
                                onClick={() => onApprovePayment(r.id)}
                                className="bg-emerald-500 hover:bg-emerald-400 text-white text-[10px] font-bold px-2 py-1 rounded cursor-pointer"
                              >
                                Certify Reciept
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 8. VIEW: AI ANALYTICS MODULE */}
          {activeTab === 'AI Analytics' && (
            <div className="space-y-6">
              {/* Seasonal Trend prediction box with Recharts area layout */}
              <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xs font-extrabold text-sky-400 uppercase tracking-widest">Predictive Desludging Forecast Model</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Machine Learning forecasts demand spikes based on historical tank sizes, soil types, and monsoon rainfall bounds.</p>
                  </div>
                  <span className="text-[10px] text-rose-400 font-bold bg-rose-950/80 px-2 py-0.5 border border-rose-900 rounded flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping inline-block" /> High monsoon spike threat
                  </span>
                </div>

                <div className="h-64 pt-3 relative" style={{ minWidth: '100px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartsData}>
                      <defs>
                        <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
                      <Area type="monotone" dataKey="requests" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorRequests)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Prediction Cards and Redistribution suggestions (Matching mockup page 23) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4 text-left">
                  <h4 className="text-xs font-extrabold text-[#f43f5e] uppercase tracking-widest flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4" /> Overflow Hazard Predictions
                  </h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-slate-900 border border-slate-850 rounded-lg text-xs">
                      <div className="flex justify-between font-bold">
                        <span className="text-white">Kharora GP Sector 4</span>
                        <span className="text-rose-400 font-mono">92% Risk</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight mt-1.5">High water table and 22 heavy residential septic tanks exceeding 4 years empty limit.</p>
                    </div>

                    <div className="p-3 bg-slate-900 border border-slate-850 rounded-lg text-xs">
                      <div className="flex justify-between font-bold">
                        <span className="text-white">Mandir Hasaud East block</span>
                        <span className="text-amber-400 font-mono">74% Risk</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight mt-1.5">Historical monsoon localized pooling correlates to backup occurrences in GP wells.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4 text-left">
                  <h4 className="text-xs font-extrabold text-teal-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Compass className="h-4 w-4" /> Optimization Recommendations
                  </h4>
                  <div className="space-y-3 scale-95 origin-top-left">
                    <div className="p-3 bg-slate-900 border border-slate-850 rounded-lg text-xs">
                      <h5 className="font-bold text-white uppercase text-[10px]">Route Optimization redistribution</h5>
                      <p className="text-[11px] text-slate-400 mt-1">Reassign Truck <span className="text-sky-400 font-mono">CG-04-NF-1085</span> to Patan FSTP. Dynamic queuing indicates 14 minutes lower intake block wait.</p>
                      <button className="bg-teal-600 hover:bg-teal-500 text-white font-bold text-[10px] px-2.5 py-1 rounded block mt-2 cursor-pointer">
                        Implement Directive
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 9. VIEW: ADVANCED REPORTING */}
          {activeTab === 'Reports' && (
            <div className="space-y-6">
              <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Automated Swachh Export Engine</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Generate and download official PDF/Excel reports formatted for Swachh Bharat Grameen Phase 2 review bodies.</p>
                </div>
                {/* Download feedback */}
                {reportDownloadState ? (
                  <span className="bg-emerald-900/60 text-emerald-300 text-xs font-bold px-3 py-2 rounded-lg border border-emerald-800 flex items-center gap-1.5 animate-pulse">
                    <ShieldCheck className="h-4 w-4" /> {reportDownloadState}
                  </span>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setReportDownloadState('GP_FSSM_May2026.pdf Ready');
                        setTimeout(() => setReportDownloadState(null), 3000);
                      }}
                      className="bg-slate-900 hover:bg-slate-850 border border-slate-800 px-3 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="h-4 w-4 text-sky-400" /> Export PDF Format
                    </button>
                    <button
                      onClick={() => {
                        setReportDownloadState('FSSM_MasterLedger.xlsx Saved');
                        setTimeout(() => setReportDownloadState(null), 3000);
                      }}
                      className="bg-slate-900 hover:bg-slate-850 border border-slate-800 px-3 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="h-4 w-4 text-emerald-400" /> Export Excel
                    </button>
                  </div>
                )}
              </div>

              {/* Sankey diagram simulation container, mirroring page 31 */}
              <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4">
                <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest uppercase">Rural Sludge Volume Flow (Sankey Diagram)</h4>
                <div className="h-56 bg-slate-900 border border-slate-850 rounded-xl p-4 flex flex-col justify-between text-xs relative select-none">
                  <div className="flex justify-between text-slate-400 font-bold uppercase text-[9px] pb-2 border-b border-slate-850">
                    <span>Source (Villages)</span>
                    <span>Logistics (Trucks)</span>
                    <span>Disposal (FSTPs)</span>
                    <span>Recovery Products</span>
                  </div>

                  {/* Flow links represented as customized curved borders/glowing paths */}
                  <div className="relative flex-1 flex justify-between items-center py-4">
                    <div className="text-center p-2.5 bg-slate-950 border border-slate-800 rounded-lg min-w-[110px] z-10">
                      <p className="font-bold text-white">7 Villages</p>
                      <span className="text-[10px] text-slate-500">100% Sludge Ingress</span>
                    </div>

                    {/* Left Flow bridges */}
                    <div className="absolute top-[50%] left-[15%] w-[18%] h-4 border-t-2 border-dashed border-sky-500 opacity-30" />

                    <div className="text-center p-2.5 bg-slate-950 border border-slate-800 rounded-lg min-w-[110px] z-10">
                      <p className="font-bold text-white">4 Transport Trucks</p>
                      <span className="text-[10px] text-sky-400">EnRoute/Disposing</span>
                    </div>

                    {/* Right Flow bridges */}
                    <div className="absolute top-[50%] left-[51%] w-[18%] h-4 border-t-2 border-dashed border-sky-500 opacity-30" />

                    <div className="text-center p-2.5 bg-slate-950 border border-slate-800 rounded-lg min-w-[110px] z-10">
                      <p className="font-bold text-white">3 FSTPs Plants</p>
                      <span className="text-[10px] text-emerald-400">72% design capacity</span>
                    </div>

                    {/* Recovery flow */}
                    <div className="absolute top-[50%] left-[78%] w-[10%] h-4 border-t-2 border-dashed border-emerald-500 opacity-30" />

                    <div className="text-center p-2.5 bg-slate-950 border border-emerald-900/40 rounded-lg min-w-[100px] z-10">
                      <p className="font-bold text-emerald-400">Recovery Out</p>
                      <span className="text-[9px] text-[#22c55e]">Bio-fertilizer compost</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 10. VIEW: CMS MANAGEMENT MASTER DATA */}
          {tabNameCheck(activeTab, 'CMS Master Data') && (
            <div className="space-y-6">
              {/* Add New Village parameters */}
              <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-extrabold text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Plus className="h-4 w-4" /> Add Swachh Registered Village GP
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Village Name"
                    value={newVillageName}
                    onChange={(e) => setNewVillageName(e.target.value)}
                    className="bg-slate-900 border border-slate-800 p-2 text-xs rounded text-white"
                  />
                  <input
                    type="text"
                    placeholder="Gram Panchayat (e.g. Kharora GP)"
                    value={newVillageGP}
                    onChange={(e) => setNewVillageGP(e.target.value)}
                    className="bg-slate-900 border border-slate-800 p-2 text-xs rounded text-white"
                  />
                  <select
                    value={newVillageBlock}
                    onChange={(e) => setNewVillageBlock(e.target.value)}
                    className="bg-slate-900 border border-slate-800 p-2 text-xs rounded text-white"
                  >
                    <option value="Dharsiwa">Dharsiwa (Raipur)</option>
                    <option value="Arang">Arang (Raipur)</option>
                    <option value="Patan">Patan (Durg)</option>
                  </select>
                  <button
                    onClick={() => {
                      if (!newVillageName || !newVillageGP) {
                        alert('Complete GP params before submitting.');
                        return;
                      }
                      onAddVillage({
                        id: `v${villages.length + 1}`,
                        name: newVillageName,
                        gramPanchayat: newVillageGP,
                        block: newVillageBlock,
                        district: newVillageBlock === 'Patan' ? 'Durg' : 'Raipur',
                        population: newVillagePop,
                        householdCount: Math.round(newVillagePop / 4.5),
                        serviceDensity: 'Low',
                        lastDesludgingDate: '2026-05-22',
                        fstpDistanceKm: 14.2
                      });
                      setNewVillageName('');
                      setNewVillageGP('');
                      alert('Village GP saved to Monorepo database successfully!');
                    }}
                    className="bg-sky-500 hover:bg-sky-450 text-white font-bold text-xs p-2 rounded cursor-pointer"
                  >
                    Save Master GP Row
                  </button>
                </div>
              </div>

              {/* Read List of Villages */}
              <div className="space-y-3 font-sans">
                <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Village Register Database</h4>
                <div className="bg-slate-950 border border-slate-850 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900 text-[10px] text-slate-500 uppercase font-extrabold border-b border-slate-850">
                      <tr>
                        <th className="p-3">VILLAGE ID</th>
                        <th className="p-3">GP VILLAGE REGISTERED</th>
                        <th className="p-3">DISTRICT/BLOCK</th>
                        <th className="p-3 font-mono">POPULATION</th>
                        <th className="p-3 font-mono">GP HOUSEHOLDS</th>
                        <th className="p-3 text-right font-mono">EST FSTP DISTANCE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {villages.map((vil) => (
                        <tr key={vil.id} className="hover:bg-slate-900/40">
                          <td className="p-3 font-mono text-slate-500 font-bold">{vil.id.toUpperCase()}</td>
                          <td className="p-3 font-bold text-white">
                            {vil.name}
                            <span className="block text-[10px] text-slate-500 font-sans mt-0.5">{vil.gramPanchayat}</span>
                          </td>
                          <td className="p-3 font-bold text-slate-300">
                            {vil.district}
                            <span className="block text-[10px] text-slate-550 mt-0.5">Block {vil.block}</span>
                          </td>
                          <td className="p-3 font-mono text-slate-200">{vil.population.toLocaleString()}</td>
                          <td className="p-3 font-mono text-slate-205">{vil.householdCount} GP check</td>
                          <td className="p-3 text-right font-mono text-amber-400">{vil.fstpDistanceKm} Km</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 11. VIEW: USER ACCESS ROLES */}
          {activeTab === 'User Access Roles' && (
            <div className="space-y-4 text-left">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Operational Permissions Matrix (Roles-Based)</h3>
              <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4">
                <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-lg text-xs leading-relaxed text-slate-300">
                  <p className="font-extrabold text-white uppercase text-[10px] text-sky-400 mb-1">Active Preview Role: {currentUser.role}</p>
                  <p>In the FSSM ecosystem, permissions propagate granularly matching administrative tiers (State, District, Block, FSTP Facility, Vendor operations). Use the selector in the top-right toolbar to test permissions restrictions live!</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                  <div className="p-3 bg-slate-900 rounded-lg text-xs">
                    <h5 className="font-bold text-white uppercase text-[9px] tracking-wider text-slate-400">Super Admin</h5>
                    <p className="text-slate-400 text-[10px] leading-tight mt-1.5">Full ecosystem permissions. Edit Pricing, change vehicle registries, approve payments.</p>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg text-xs">
                    <h5 className="font-bold text-white uppercase text-[9px] tracking-wider text-slate-400">District Coordinator</h5>
                    <p className="text-slate-400 text-[10px] leading-tight mt-1.5">Verify pending requests, dispatch local block tankers, resolve route deviations.</p>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg text-xs">
                    <h5 className="font-bold text-white uppercase text-[9px] tracking-wider text-slate-400">FSTP Operator</h5>
                    <p className="text-slate-400 text-[10px] leading-tight mt-1.5">Sign digital arrival logs, track treatment logs, verify solids compost recycled.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 12. VIEW: SETTINGS */}
          {activeTab === 'Settings' && (
            <div className="space-y-4 text-left">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest pl-1">Command Panel Config</h3>
              <div className="bg-slate-950 border border-slate-850 p-5 rounded-xl space-y-5">
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <h4 className="font-bold text-white">Geofencing Tracking Buffer</h4>
                    <p className="text-[10px] text-slate-500 mt-1">Maximum coordinate deviation before triggering automatic Admin alert.</p>
                  </div>
                  <select className="bg-slate-900 border border-slate-800 p-1.5 rounded text-slate-300">
                    <option>500 meters (Tight Urban limit)</option>
                    <option>1.2 Kilometers (Standard rural GP bounds)</option>
                    <option>2.5 Kilometers</option>
                  </select>
                </div>

                <div className="flex justify-between items-center text-xs border-t border-slate-900 pt-5">
                  <div>
                    <h4 className="font-bold text-white">SMS Notification Gateway</h4>
                    <p className="text-[10px] text-slate-500 mt-1">Auto trigger updates to citizens on tanker allocation in Swachh system.</p>
                  </div>
                  <span className="bg-emerald-900/60 text-emerald-300 text-[10px] font-bold px-2 py-0.5 border border-emerald-800 rounded">
                    Active (Unlimit)
                  </span>
                </div>
              </div>
            </div>
          )}

        {/* Modal Window: Assign Truck */}
        {showAssignModal && selectedRequest && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-slate-900 border border-slate-750 p-6 rounded-2xl w-full max-w-sm space-y-4 shadow-2xl animate-fade-in-up text-left">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-sky-400">Direct Vehicle Allocation</h3>
              <div>
                <p className="text-xs text-slate-400">Request: <span className="text-slate-200 font-semibold">{selectedRequest.citizenName} ({selectedRequest.villageName})</span></p>
                <p className="text-xs text-slate-400">Selected Tank size: <span className="text-slate-200 font-semibold font-mono">{selectedRequest.tankDetails.tankSize}</span></p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-550 uppercase tracking-wider font-extrabold block">Select available GP Tanker</label>
                <select
                  value={tempVehicleId}
                  onChange={(e) => setTempVehicleId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-white"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.plateNumber} (Capacity: {v.capacityLitres}L | Status: {v.status})</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white px-3 py-2 rounded text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onAssignTruck(selectedRequest.id, tempVehicleId);
                    setShowAssignModal(false);
                    alert('Truck dispatched, live GPS tracking coordinates initiated!');
                  }}
                  className="bg-sky-500 hover:bg-sky-400 text-white font-bold px-4 py-2 rounded text-xs flex-1 cursor-pointer"
                >
                  Confirm Allocation
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// Small helper method to check names safely
function tabNameCheck(tab: string, match: string): boolean {
  return tab === match;
}
