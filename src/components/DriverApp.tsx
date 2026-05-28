import React, { useState } from 'react';
import { Truck, ArrowLeft, Navigation, Map, Camera, CheckCircle2, DollarSign, List, ShieldCheck, RefreshCw } from 'lucide-react';
import { ServiceRequest, Vehicle } from '../types';

interface DriverAppProps {
  vehicles: Vehicle[];
  requests: ServiceRequest[];
  onTriggerStatusUpdate: (requestId: string, status: ServiceRequest['status']) => void;
  onUploadPhotos: (requestId: string, photoType: 'before' | 'after' | 'disposal', url: string) => void;
}

export default function DriverApp({
  vehicles,
  requests,
  onTriggerStatusUpdate,
  onUploadPhotos
}: DriverAppProps) {
  // Navigation states: 'login' | 'jobs' | 'navigate' | 'evidence' | 'earnings'
  const [currentStep, setCurrentStep] = useState<'login' | 'jobs' | 'navigate' | 'evidence' | 'earnings'>('login');
  const [driverName, setDriverName] = useState('Rajesh Kumar');

  // Find active driver vehicle logic
  const myVehicle = vehicles.find(v => v.driverName === driverName) || vehicles[0];

  // Filter requests assigned to this driver
  const assignedJobs = requests.filter(r =>
    (r.assignedVehicleId === myVehicle.id && r.status !== 'Completed') ||
    (r.status === 'EnRoute' || r.status === 'Cleaning')
  );

  const completedJobs = requests.filter(r =>
    r.status === 'Completed' && (r.assignedDriverId === 'u6' || r.citizenName === 'Suresh Baghel')
  );

  const [activeJob, setActiveJob] = useState<ServiceRequest | null>(null);

  // Simulation upload status helpers
  const [beforeSimulated, setBeforeSimulated] = useState(false);
  const [afterSimulated, setAfterSimulated] = useState(false);
  const [disposalSimulated, setDisposalSimulated] = useState(false);

  // Driver Payout stats
  const baseTripRate = 800;
  const totalEarnings = completedJobs.length * baseTripRate + 1200; // adding base starting balance

  const handleStartNavigation = (job: ServiceRequest) => {
    setActiveJob(job);
    onTriggerStatusUpdate(job.id, 'EnRoute');
    setCurrentStep('navigate');
  };

  const handleArrivalAtSite = () => {
    if (!activeJob) return;
    onTriggerStatusUpdate(activeJob.id, 'Cleaning');
    setBeforeSimulated(false);
    setAfterSimulated(false);
    setDisposalSimulated(false);
    setCurrentStep('evidence');
  };

  const simulateBeforePhoto = () => {
    if (!activeJob) return;
    const url = 'https://images.unsplash.com/photo-1542060748-10c28b629f6f?w=450&q=80'; // sludge filled
    onUploadPhotos(activeJob.id, 'before', url);
    setBeforeSimulated(true);
  };

  const simulateAfterPhoto = () => {
    if (!activeJob) return;
    const url = 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=450&q=80'; // empty clean
    onUploadPhotos(activeJob.id, 'after', url);
    setAfterSimulated(true);
  };

  const simulateDisposalPhoto = () => {
    if (!activeJob) return;
    const url = 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=450&q=80'; // FSTP Intake QR receipt
    onUploadPhotos(activeJob.id, 'disposal', url);
    setDisposalSimulated(true);
  };

  const handleCompleteTrip = () => {
    if (!activeJob) return;
    onTriggerStatusUpdate(activeJob.id, 'Completed');
    // Set vehicle status back to Idle
    myVehicle.status = 'Idle';
    myVehicle.assignedRequestId = undefined;

    setCurrentStep('jobs');
    setActiveJob(null);
  };

  return (
    <div className="flex justify-center items-center py-6 px-4 bg-slate-930">
      {/* Heavy-duty rugged bezel frame */}
      <div className="w-full max-w-[390px] h-[780px] bg-slate-900 rounded-[50px] shadow-2xl border-[11px] border-slate-750 flex flex-col overflow-hidden relative" style={{ height: '740px' }}>
        {/* Dynamic Notch Speaker block */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-slate-750 rounded-b-xl z-30 flex items-center justify-center">
          <div className="w-14 h-1 bg-slate-950 rounded-full" />
        </div>

        {/* Operating System Header bar widget */}
        <div className="bg-slate-950 p-4 pt-7 flex justify-between items-center text-xs border-b border-slate-800 text-white select-none">
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-amber-400 uppercase text-[10px]">
            <Truck className="h-4 w-4 animate-bounce" />
            CG-FSSM Driver Edge
          </div>
          <span className="text-[9px] font-mono font-bold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
            {myVehicle.plateNumber}
          </span>
        </div>

        {/* Driver Workflow App Views container */}
        <div className="flex-1 overflow-y-auto bg-slate-950 text-white p-4 pb-12">
          {/* STEP: LOGIN ACCOUNT */}
          {currentStep === 'login' && (
            <div className="flex flex-col justify-center h-full gap-5 text-left py-4 px-2">
              <div className="text-center">
                <div className="h-16 w-16 bg-amber-500 text-slate-900 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-amber-500/25">
                  <Truck className="h-10 w-10 stroke-[2.5]" />
                </div>
                <h2 className="text-lg font-bold tracking-tight mt-3">Driver Crew Portal</h2>
                <p className="text-slate-400 text-xs">Swachh Chhattisgarh Sanitation Logistics</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[9px] text-slate-500 uppercase tracking-widest font-extrabold block mb-1">Select Driver Profile</label>
                  <select
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 p-3 rounded-lg text-xs font-bold text-white focus:outline-none"
                  >
                    <option value="Rajesh Kumar">Rajesh Kumar (Arang linked Crew)</option>
                    <option value="Satish Chand">Satish Chand (Raipur North)</option>
                    <option value="Karan Baghel">Karan Baghel (Durg South Crew)</option>
                  </select>
                </div>

                <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-[10px] text-slate-400 leading-relaxed">
                  🔐 Your assigned vehicle <span className="text-amber-400 font-bold">{myVehicle.plateNumber}</span> is pre-linked via GIS core. GPS coordinates are locked by authority.
                </div>

                <button
                  onClick={() => setCurrentStep('jobs')}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3.5 rounded-lg text-xs cursor-pointer shadow-lg shadow-amber-500/10"
                >
                  Confirm & Access Trip Board
                </button>
              </div>
            </div>
          )}

          {/* STEP: ASSIGNED JOBS BOARD */}
          {currentStep === 'jobs' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                <div>
                  <p className="text-[9px] text-slate-550 uppercase tracking-wider font-extrabold">Assigned Driver</p>
                  <h4 className="text-sm font-bold text-slate-100">{driverName}</h4>
                </div>
                <button
                  onClick={() => setCurrentStep('earnings')}
                  className="bg-slate-900 p-2 rounded-lg text-xs font-bold text-emerald-400 flex items-center gap-1 border border-slate-800"
                >
                  <DollarSign className="h-4.5 w-4.5" /> Earnings
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Active Triplog Directives</h3>

                {assignedJobs.length === 0 ? (
                  <div className="bg-slate-900/60 border border-slate-850 p-6 rounded-xl text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                    <CheckCircle2 className="h-8 w-8 text-slate-650" />
                    <span>No active trips assigned by dispatch coordinator yet.</span>
                    <p className="text-[10px] text-slate-600">Pending orders will appear here automatically on state approval.</p>
                  </div>
                ) : (
                  assignedJobs.map((job) => (
                    <div key={job.id} className="bg-slate-900 border border-slate-800/80 p-4 rounded-xl space-y-3 hover:border-amber-500/50 transition-all">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase font-mono">{job.id.toUpperCase()}</p>
                          <h4 className="text-xs font-bold text-white mt-0.5">{job.villageName} GP Village</h4>
                        </div>
                        <span className="bg-amber-950/80 text-amber-200 text-[9px] font-bold px-1.5 py-0.5 border border-amber-800 rounded">
                          {job.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 leading-normal bg-slate-950 p-2.5 rounded border border-slate-850">
                        <p>👤 Citizen Name: <span className="text-slate-100 font-semibold">{job.citizenName}</span></p>
                        <p className="mt-1">📍 Site Landmark: <span className="text-slate-100 font-semibold">{job.landmark}</span></p>
                        <p className="mt-1 flex justify-between">
                          <span>📅 Scheduled Slot:</span>
                          <span className="text-amber-300 font-bold">{job.scheduledTimeSlot}</span>
                        </p>
                        <p className="mt-0.5 flex justify-between">
                          <span>🪣 Tank Size class:</span>
                          <span className="text-slate-300 font-semibold">{job.tankDetails.tankSize} emptied</span>
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {job.status === 'Pending' && (
                          <button
                            onClick={() => handleStartNavigation(job)}
                            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2 rounded text-[11px] cursor-pointer flex items-center justify-center gap-1"
                          >
                            <Navigation className="h-3.5 w-3.5" /> Start Navigation
                          </button>
                        )}
                        {job.status === 'EnRoute' && (
                          <button
                            onClick={() => {
                              setActiveJob(job);
                              setCurrentStep('navigate');
                            }}
                            className="w-full bg-sky-500 hover:bg-sky-400 text-white font-bold py-2 rounded text-[11px] cursor-pointer flex items-center justify-center gap-1"
                          >
                            <Map className="h-3.5 w-3.5" /> Open Active Route Map
                          </button>
                        )}
                        {job.status === 'Cleaning' && (
                          <button
                            onClick={() => {
                              setActiveJob(job);
                              setCurrentStep('evidence');
                            }}
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2 rounded text-[11px] cursor-pointer flex items-center justify-center gap-1"
                          >
                            <Camera className="h-3.5 w-3.5" /> Complete Site Evidence
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* STEP: ROUTE NAVIGATION MAP */}
          {currentStep === 'navigate' && activeJob && (
            <div className="space-y-4">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentStep('jobs')}
                  className="text-slate-400 hover:text-white flex items-center gap-0.5 text-xs font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back Trips
                </button>
                <div className="border-l border-slate-800 h-4 mx-2" />
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">NAVIGATING TO CITIZEN</h3>
              </div>

              {/* Navigation graphic overlay inside app */}
              <div className="h-80 bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden relative flex flex-col justify-end p-4">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950/90 z-10" />
                {/* SVG Mini Navigation track line */}
                <svg className="absolute inset-0 w-full h-full p-6 stroke-slate-800" viewBox="0 0 100 100">
                  <path d="M 10 90 L 40 40 L 90 20" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3,3" fill="none" />
                  {/* Driver truck icon marker */}
                  <g transform="translate(40, 40)">
                    <circle r="6" fill="#3b82f6 animate-pulse" />
                    <circle r="3.5" fill="#38bdf8" />
                  </g>
                  {/* Citizen target dot pin */}
                  <g transform="translate(90, 20)">
                    <circle r="5" fill="#ef4444" />
                  </g>
                </svg>

                <div className="backdrop-blur-md bg-slate-900/90 border border-slate-705 p-3 rounded-xl z-20">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-slate-500 uppercase font-extrabold">Next Turn</p>
                      <h4 className="text-xs font-bold text-white">Turn right at Kharora Main Chowk</h4>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-amber-400">ETA 8 mins</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">Village route locked: Kharora GP Road | Distance: 1.8 Km</p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl text-xs space-y-1">
                <p className="text-[10px] uppercase font-bold text-slate-550">Active Destination</p>
                <p className="font-bold text-white">{activeJob.citizenName} ({activeJob.citizenPhone})</p>
                <p className="text-slate-400 text-[11px]">Village: {activeJob.villageName} | Accessibility: {activeJob.tankDetails.accessibility}</p>
              </div>

              <button
                onClick={handleArrivalAtSite}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold py-3.5 rounded-lg text-xs cursor-pointer shadow-lg shadow-emerald-500/10"
              >
                Arrive & Open Cleaning Evidence Checklist
              </button>
            </div>
          )}

          {/* STEP: PHOTO VERIFICATION / EVIDENCE UPLOAD */}
          {currentStep === 'evidence' && activeJob && (
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                <h3 className="text-xs font-extrabold text-amber-400 uppercase tracking-widest">Wastewater Evidence Lock</h3>
                <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                  GP-CLEAN-CHECK
                </span>
              </div>

              <div className="space-y-3">
                {/* 1. BEFORE PHOTO */}
                <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-100">1. Pre-Desludging Photo</h4>
                    <p className="text-[9px] text-slate-400">Mandatory capture showing filled septic condition.</p>
                  </div>
                  {beforeSimulated ? (
                    <span className="bg-emerald-950/80 text-emerald-300 text-[10px] font-bold px-2 py-1 rounded border border-emerald-800 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Locked
                    </span>
                  ) : (
                    <button
                      onClick={simulateBeforePhoto}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] px-3 py-1.5 rounded cursor-pointer"
                    >
                      Capture Before
                    </button>
                  )}
                </div>

                {/* 2. AFTER PHOTO */}
                <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-100">2. Emptying Post-Photo</h4>
                    <p className="text-[9px] text-slate-400">Evidence of deep extraction to prevent partial dumps.</p>
                  </div>
                  {afterSimulated ? (
                    <span className="bg-emerald-950/80 text-emerald-300 text-[10px] font-bold px-2 py-1 rounded border border-emerald-800 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Emptied
                    </span>
                  ) : (
                    <button
                      onClick={simulateAfterPhoto}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] px-3 py-1.5 rounded cursor-pointer disabled:opacity-40"
                      disabled={!beforeSimulated}
                    >
                      Capture Empty
                    </button>
                  )}
                </div>

                {/* 3. FSTP DISPOSAL CHECKIN PROOF */}
                <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-100">3. FSTP Intake QR Signature</h4>
                    <p className="text-[9px] text-slate-400">QR receipt scanned at Arang FSTP gate terminal.</p>
                  </div>
                  {disposalSimulated ? (
                    <span className="bg-emerald-950/80 text-emerald-300 text-[10px] font-bold px-2 py-1 rounded border border-emerald-800 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Checked
                    </span>
                  ) : (
                    <button
                      onClick={simulateDisposalPhoto}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] px-3 py-1.5 rounded cursor-pointer disabled:opacity-40"
                      disabled={!afterSimulated}
                    >
                      Checkin Plant
                    </button>
                  )}
                </div>
              </div>

              {/* Status Alert Box */}
              <div className="p-3 bg-indigo-950/40 border border-indigo-900/60 rounded-xl text-[10px] text-slate-450 leading-relaxed">
                ℹ GPS Coordinates, photo before, and FSTP geo-fence check must all confirm matched values before payout dispatch will execute.
              </div>

              <button
                onClick={handleCompleteTrip}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold py-3.5 rounded-lg text-xs cursor-pointer shadow-lg shadow-emerald-500/10 disabled:opacity-40"
                disabled={!beforeSimulated || !afterSimulated || !disposalSimulated}
              >
                Submit Complete Trip Logs ➔
              </button>
            </div>
          )}

          {/* STEP: DRIVER EARNINGS ACCOUNT */}
          {currentStep === 'earnings' && (
            <div className="space-y-4">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentStep('jobs')}
                  className="text-slate-400 hover:text-white flex items-center gap-0.5 text-xs font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back Trips
                </button>
                <div className="border-l border-slate-800 h-4 mx-2" />
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">CREW WALLET PAYOUTS</h3>
              </div>

              <div className="bg-gradient-to-tr from-emerald-950/70 to-slate-950 border border-emerald-800 p-5 rounded-2xl text-center flex flex-col items-center gap-2">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Your Balance Outflow</p>
                <div className="text-3xl font-black text-emerald-400">₹{totalEarnings}</div>
                <p className="text-[9px] text-slate-500 font-mono mt-0.5">Base payout rule: ₹{baseTripRate} / standard empties</p>
              </div>

              <div className="space-y-2.5 pt-2">
                <h4 className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider">Past Completed Journals</h4>
                <div className="space-y-2">
                  {completedJobs.map((req, i) => (
                    <div key={i} className="p-3 bg-slate-900 border border-slate-850 rounded-lg text-xs flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-200">{req.villageName} GP Clean</p>
                        <p className="text-[9px] text-slate-550">{req.completedTime ? new Date(req.completedTime).toLocaleDateString() : 'Dec 22'}</p>
                      </div>
                      <span className="font-bold font-mono text-emerald-400">₹{baseTripRate}</span>
                    </div>
                  ))}
                  <div className="p-3 bg-slate-900 border border-slate-850 rounded-lg text-xs flex justify-between items-center text-slate-500">
                    <div>
                      <p className="font-semibold text-slate-400">Arang base startup shift balance</p>
                      <p className="text-[9px]">Pre-verified 2026 operations</p>
                    </div>
                    <span className="font-mono">₹1,200</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Rugged Bezel Home button row */}
        <div className="mt-auto bg-slate-950 py-3.5 px-6 border-t border-slate-850 flex justify-around items-center text-[10px] text-slate-500 z-10 select-none">
          <button
            onClick={() => {
              if (currentStep !== 'login') {
                setCurrentStep('jobs');
              }
            }}
            className={`flex flex-col items-center gap-1 focus:outline-none cursor-pointer ${
              currentStep === 'jobs' || currentStep === 'navigate' || currentStep === 'evidence' ? 'text-amber-400' : 'text-slate-550'
            }`}
          >
            <List className="h-4 w-4" />
            <span>Assigned Trips</span>
          </button>
          <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
          <button
            onClick={() => {
              if (currentStep !== 'login') {
                setCurrentStep('earnings');
              }
            }}
            className={`flex flex-col items-center gap-1 focus:outline-none cursor-pointer ${
              currentStep === 'earnings' ? 'text-amber-400' : 'text-slate-550'
            }`}
          >
            <DollarSign className="h-4 w-4" />
            <span>Earnings</span>
          </button>
        </div>
      </div>
    </div>
  );
}
