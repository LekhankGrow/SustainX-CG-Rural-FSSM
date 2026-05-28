import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, AlertTriangle, Radio, Shield, Check, Info } from 'lucide-react';
import { Vehicle, FstpFacility, Village, AnalyticsAlert } from '../types';

interface MapSimulatorProps {
  vehicles: Vehicle[];
  fstps: FstpFacility[];
  villages: Village[];
  onSelectVehicle?: (v: Vehicle) => void;
  selectedVehicleId?: string;
  activeLayer: 'gps' | 'gis' | 'heatmap';
  alerts?: AnalyticsAlert[];
  onResolveAlert?: (id: string) => void;
}

export default function MapSimulator({
  vehicles,
  fstps,
  villages,
  onSelectVehicle,
  selectedVehicleId,
  activeLayer,
  alerts,
  onResolveAlert
}: MapSimulatorProps) {
  const [selectedNode, setSelectedNode] = useState<{ type: 'village' | 'fstp' | 'vehicle'; id: string; name: string; details: any } | null>(null);
  const [simulationTick, setSimulationTick] = useState(0);

  // Geographic coordinates mapped to SVG ViewBox [0, 1000] x [0, 600]
  // Centered around coordinate box Lat [21.10, 21.40], Lng [81.30, 81.90]
  const mapCoords = (lat: number, lng: number) => {
    const minLat = 21.10;
    const maxLat = 21.40;
    const minLng = 81.30;
    const maxLng = 81.90;

    // Convert coordinates to percents, then map to standard canvas coordinate system
    const x = ((lng - minLng) / (maxLng - minLng)) * 1000;
    // SVGs render 0 at the top, so we subtract percent latitude from 1
    const y = (1 - ((lat - minLat) / (maxLat - minLat))) * 600;
    return { x, y };
  };

  // Node static coordinates for mock-rendering overlay
  const nodePositions: Record<string, { lat: number; lng: number }> = {
    // FSTPs
    'fstp-1': { lat: 21.2010, lng: 81.8500 }, // Arang FSTP
    'fstp-2': { lat: 21.3250, lng: 81.6500 }, // Dharsiwa FSTP
    'fstp-3': { lat: 21.1500, lng: 81.4800 }, // Patan FSTP

    // Villages
    'v1': { lat: 21.3410, lng: 81.7450 }, // Kharora
    'v2': { lat: 21.2150, lng: 81.7920 }, // Chandkhuri
    'v3': { lat: 21.2350, lng: 81.7100 }, // Mandir Hasaud
    'v4': { lat: 21.3850, lng: 81.6980 }, // Bailikot
    'v5': { lat: 21.1820, lng: 81.4250 }, // Nawagarh
    'v6': { lat: 21.1210, lng: 81.5210 }, // Selud
    'v7': { lat: 21.1450, lng: 81.3520 }  // Utai
  };

  // Pulse animation loop
  useEffect(() => {
    const timer = setInterval(() => {
      setSimulationTick((prev) => (prev + 1) % 100);
    }, 120);
    return () => clearInterval(timer);
  }, []);

  // Compute live moving positions of vehicles for visualization
  const getVehicleCoordinates = (vehicle: Vehicle) => {
    // If vehicle is in static status, return standard coordinate
    if (vehicle.status === 'Idle' || !vehicle.assignedRequestId) {
      // Find default center for its registered FSTP if not tracking
      const defaultFstp = nodePositions[vehicle.fstpId] || { lat: 21.25, lng: 81.60 };
      return mapCoords(defaultFstp.lat + 0.015, defaultFstp.lng - 0.02);
    }

    // If active trip, we calculate simulated movement based on time ticker
    const fstpPos = nodePositions[vehicle.fstpId] || { lat: 21.20, lng: 81.80 };
    // Set typical residential village link based on mock state
    let targetVillageId = 'v1';
    if (vehicle.id === 't-2') targetVillageId = 'v3';
    if (vehicle.id === 't-3') targetVillageId = 'v5';
    if (vehicle.id === 't-4') targetVillageId = 'v2';

    const vilPos = nodePositions[targetVillageId] || { lat: 21.30, lng: 81.70 };

    const cFstp = mapCoords(fstpPos.lat, fstpPos.lng);
    const cVil = mapCoords(vilPos.lat, vilPos.lng);

    // Depending on state, either moving to village (EnRoute) or returning to FSTP (Disposing)
    let ratio = Math.abs(50 - (simulationTick % 100)) / 50; // oscillates 1 -> 0 -> 1

    if (vehicle.status === 'EnRoute') {
      // oscillate along route
      const x = cFstp.x + (cVil.x - cFstp.x) * ratio;
      const y = cFstp.y + (cVil.y - cFstp.y) * ratio;
      return { x, y };
    } else if (vehicle.status === 'Disposing') {
      // oscillate close to FSTP
      const offsetRatio = (simulationTick % 20) / 20;
      const x = cFstp.x + (cVil.x - cFstp.x) * (0.05 * offsetRatio);
      const y = cFstp.y + (cVil.y - cFstp.y) * (0.05 * offsetRatio);
      return { x, y };
    } else {
      // static site cleaning
      return cVil;
    }
  };

  const activeAlerts = alerts?.filter(a => !a.resolved) || [];

  return (
    <div className="relative bg-slate-950 rounded-xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col h-full min-h-[500px]">
      {/* Top dashboard map widgets */}
      <div className="absolute top-4 left-4 z-10 flex gap-2 flex-wrap max-w-[80%]">
        <div className="backdrop-blur-md bg-slate-900/80 border border-slate-700/60 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-medium text-white shadow-lg">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          CC-FSSM Core GIS Platform: Live
        </div>

        {activeLayer === 'heatmap' && (
          <div className="backdrop-blur-md bg-amber-950/80 border border-amber-800/80 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold text-amber-200 shadow-md">
            <Radio className="h-4 w-4 text-amber-400 animate-pulse" />
            Theme overlay: Heat density (sludge accumulation)
          </div>
        )}

        {activeLayer === 'gis' && (
          <div className="backdrop-blur-md bg-blue-950/80 border border-blue-800/80 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold text-blue-200 shadow-md">
            <Shield className="h-4 w-4 text-blue-400" />
            AI spatial linkages active
          </div>
        )}
      </div>

      {/* Floating Warnings on Route Deviations */}
      {activeAlerts.length > 0 && activeLayer === 'gps' && (
        <div className="absolute top-16 left-4 z-10 flex flex-col gap-2 max-w-[320px] pointer-events-auto">
          {activeAlerts.slice(0, 2).map((alert) => (
            <div key={alert.id} className="backdrop-blur-md bg-red-950/90 border border-red-800 text-red-200 text-xs px-3 py-2.5 rounded-lg shadow-xl flex gap-1.5 justify-between items-start animate-fade-in-down">
              <div className="flex gap-1.5">
                <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Deviation Sentinel Active</p>
                  <p className="text-red-300 text-[11px] leading-tight mt-1">{alert.message}</p>
                </div>
              </div>
              {onResolveAlert && (
                <button
                  onClick={() => onResolveAlert(alert.id)}
                  className="bg-red-900/60 hover:bg-emerald-800 text-red-100 hover:text-emerald-100 p-1 rounded transition-colors"
                  title="Acknowledge Alert"
                >
                  <Check className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Main SVG Vector Layer */}
      <div className="flex-1 w-full bg-slate-900 overflow-hidden relative" style={{ minHeight: '380px' }}>
        {/* Distant Grid Line background representing topological coordinates */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />

        <svg viewBox="0 0 1000 600" className="w-full h-full select-none">
          {/* Defs block for gradients and markers */}
          <defs>
            {/* Pulsing indicator marker */}
            <radialGradient id="glow-red" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glow-gold" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glow-green" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
            {/* Heat gradient circles */}
            <radialGradient id="heat-high" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.65" />
              <stop offset="30%" stopColor="#f43f5e" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="heat-med" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.55" />
              <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* District boundary layout lines */}
          <g stroke="#334155" strokeWidth="1" strokeDasharray="6,6" fill="none" opacity="0.6">
            <path d="M 500 0 L 500 600" title="Raipur - Durg Border" />
            <path d="M 0 350 Q 300 200 1000 400" title="Block Boundary South" />
          </g>

          {/* District Titles text labels */}
          <text x="250" y="50" fill="#94a3b8" fontSize="13" fontWeight="bold" letterSpacing="2" opacity="0.4">DURG DISTRICT DIVISION</text>
          <text x="700" y="50" fill="#94a3b8" fontSize="13" fontWeight="bold" letterSpacing="2" opacity="0.4">RAIPUR CAPITAL DIVISION</text>

          {/* Traditional link boundaries or GIS Linkage pathways */}
          {activeLayer === 'gis' && (
            <g opacity="0.8">
              {/* Dynamic FSTP linkages with gorgeous glow wires */}
              {villages.map((vil) => {
                // Link each village to its closest or optimal FSTP
                const vilPos = nodePositions[vil.id];
                // Determine targeted FSTP
                let assignedFstp = 'fstp-1'; // Default
                if (vil.district === 'Durg') assignedFstp = 'fstp-3'; // Patan
                else if (vil.block === 'Dharsiwa') assignedFstp = 'fstp-2'; // Dharsiwa Regional
                const fstpPos = nodePositions[assignedFstp];

                if (!vilPos || !fstpPos) return null;

                const start = mapCoords(vilPos.lat, vilPos.lng);
                const end = mapCoords(fstpPos.lat, fstpPos.lng);

                // AI Optimization path line (curved arc instead of rigid line)
                const midX = (start.x + end.x) / 2;
                const midY = (start.y + end.y) / 2 - 25; // Create elegant curved bridges

                return (
                  <g key={`link-${vil.id}`}>
                    <path
                      d={`M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2.0"
                      strokeDasharray="4,2"
                      opacity="0.55"
                    />
                    {/* Tiny laser beam flowing down linkage thread representing traffic simulation */}
                    <circle r="3.5" fill="#60a5fa" className="animate-pulse">
                      <animateMotion
                        dur="4s"
                        repeatCount="indefinite"
                        path={`M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`}
                      />
                    </circle>
                  </g>
                );
              })}
            </g>
          )}

          {/* Heatmap intensity bubbles */}
          {activeLayer === 'heatmap' && (
            <g opacity="0.85">
              {villages.map((vil) => {
                const pos = nodePositions[vil.id];
                if (!pos) return null;
                const coords = mapCoords(pos.lat, pos.lng);
                const radius = vil.serviceDensity === 'High' ? 140 : vil.serviceDensity === 'Medium' ? 90 : 60;
                const gradientId = vil.serviceDensity === 'High' ? 'url(#heat-high)' : 'url(#heat-med)';

                return (
                  <circle
                    key={`heat-${vil.id}`}
                    cx={coords.x}
                    cy={coords.y}
                    r={radius}
                    fill={gradientId}
                  />
                );
              })}
            </g>
          )}

          {/* Standard background routes network drawing roads */}
          <g stroke="#1e293b" strokeWidth="2.5" opacity="0.6">
            <line x1="200" y1="450" x2="480" y2="350" />
            <line x1="480" y1="350" x2="850" y2="201" />
            <line x1="745" y1="134" x2="850" y2="201" />
            <line x1="145" y1="412" x2="352" y2="121" stopColor="blue" />
          </g>

          {/* Render Villages */}
          {villages.map((vil) => {
            const pos = nodePositions[vil.id];
            if (!pos) return null;
            const coords = mapCoords(pos.lat, pos.lng);

            // High priority gets flashing warning glow outline
            const isHigh = vil.serviceDensity === 'High';
            const isAlarm = vil.id === 'v1' || vil.id === 'v3';

            return (
              <g
                key={vil.id}
                transform={`translate(${coords.x}, ${coords.y})`}
                className="cursor-pointer group"
                onClick={() => setSelectedNode({ type: 'village', id: vil.id, name: vil.name, details: vil })}
              >
                {/* Flashing glow indicator */}
                {isHigh && (
                  <circle
                    r="28"
                    fill="url(#glow-red)"
                    className="opacity-75 animate-pulse"
                  />
                )}
                <circle
                  r={isHigh ? "12" : "10"}
                  className={`transition-colors shadow-lg ${
                    isHigh
                      ? 'fill-rose-500 stroke-rose-300 group-hover:fill-rose-400'
                      : vil.serviceDensity === 'Medium'
                      ? 'fill-amber-500 stroke-amber-300 group-hover:fill-amber-400'
                      : 'fill-emerald-500 stroke-emerald-300 group-hover:fill-emerald-400'
                  }`}
                  strokeWidth="2"
                />
                {/* Micro core dot */}
                <circle r="4" fill="#ffffff" />

                {/* Village name tag floating overlay */}
                <text
                  y="-18"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11"
                  fontWeight="600"
                  className="bg-slate-900 group-hover:fill-white font-sans drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]"
                >
                  {vil.name}
                </text>
              </g>
            );
          })}

          {/* Render FSTP facilities */}
          {fstps.map((plant) => {
            const pos = nodePositions[plant.id];
            if (!pos) return null;
            const coords = mapCoords(pos.lat, pos.lng);
            const isWarning = plant.status === 'Overcapacity';

            return (
              <g
                key={plant.id}
                transform={`translate(${coords.x}, ${coords.y})`}
                className="cursor-pointer group"
                onClick={() => setSelectedNode({ type: 'fstp', id: plant.id, name: plant.name, details: plant })}
              >
                {/* Structural FSTP halo */}
                <circle
                  r="36"
                  fill={isWarning ? "url(#glow-gold)" : "url(#glow-green)"}
                  className="opacity-70 animate-pulse"
                />
                <circle
                  r="18"
                  className={`transition-all stroke-2 ${
                    isWarning ? 'fill-amber-600 stroke-amber-400 group-hover:fill-amber-500' : 'fill-sky-700 stroke-sky-400 group-hover:fill-sky-600'
                  }`}
                />
                {/* Industrial mini fortress graphic block in SVG */}
                <rect x="-8" y="-8" width="16" height="16" rx="2" className="fill-slate-900 stroke-white stroke-[1.5]" />
                <path d="M-4 -4 L-4 4 L0 2 L4 4 L4 -4 Z" fill="#38bdf8" />

                {/* Tag label */}
                <text
                  y="-26"
                  textAnchor="middle"
                  fill="#93c5fd"
                  fontSize="10"
                  fontWeight="bold"
                  letterSpacing="1"
                  className="font-mono bg-slate-900 px-1 rounded drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]"
                >
                  {plant.name.toUpperCase().replace("FACILITY", "")}
                </text>
              </g>
            );
          })}

          {/* Render Live Moving GPS Trucks */}
          {vehicles.map((truck) => {
            const coords = getVehicleCoordinates(truck);
            const isSelected = selectedVehicleId === truck.id;

            // Compute rotation angle based on status
            let angle = 0;
            if (truck.status === 'EnRoute') {
              angle = (simulationTick * 3.6) % 360; // spinning just for fun / indicator directionality
            }

            return (
              <g
                key={truck.id}
                transform={`translate(${coords.x}, ${coords.y})`}
                className="cursor-pointer group"
                onClick={() => {
                  if (onSelectVehicle) onSelectVehicle(truck);
                  setSelectedNode({ type: 'vehicle', id: truck.id, name: truck.plateNumber, details: truck });
                }}
              >
                {/* Glowing footprint selector for selected truck */}
                {isSelected ? (
                  <circle r="22" className="fill-blue-500/30 stroke-blue-400 animate-ping" strokeWidth="1.5" />
                ) : (
                  <circle r="14" className="fill-slate-800/60 stroke-slate-700 group-hover:fill-slate-700/85" strokeWidth="1" />
                )}

                {/* Interactive Truck direction arrow pin indicator */}
                <g transform={`rotate(${angle})`}>
                  <polygon
                    points="0,-9 7,7 0,3 -7,7"
                    className={`transition-colors ${
                      truck.routeDeviation
                        ? 'fill-rose-500 stroke-rose-300'
                        : truck.status === 'InOperation'
                        ? 'fill-amber-400 stroke-amber-200'
                        : truck.status === 'Disposing'
                        ? 'fill-sky-400 stroke-sky-200'
                        : 'fill-emerald-400 stroke-emerald-200'
                    }`}
                    strokeWidth="1.5"
                  />
                </g>

                {/* Floating mini-label on top of vehicles */}
                {isSelected && (
                  <g transform="translate(0, 24)">
                    <rect x="-45" y="-12" width="90" height="15" rx="3" fill="#0f172a" stroke="#3b82f6" strokeWidth="1" />
                    <text x="0" y="-1" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold" className="font-mono">
                      {truck.plateNumber}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Legend overlays inside card */}
        <div className="absolute bottom-4 right-4 z-10 backdrop-blur-md bg-slate-900/90 border border-slate-700/60 p-3 rounded-lg text-[10px] text-slate-400 flex flex-col gap-1.5 shadow-xl max-w-[200px]">
          <p className="font-bold text-white text-[11px] pb-1 border-b border-slate-800">MAP LAYERS & MAP LEGEND</p>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500 border border-rose-300" />
            <span>High Density Swachh Area</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 border border-amber-300" />
            <span>Medium Volume Village</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 border border-emerald-300" />
            <span>Low Volume Village</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 flex items-center justify-center bg-sky-700 border border-sky-400 rounded-sm text-[8px] font-bold text-white">F</span>
            <span>FSTP Treatment Facility</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block transform rotate-0 border-t-4 border-b-4 border-l-8 border-t-transparent border-b-transparent border-l-blue-400 mr-1" />
            <span>Moving Desludging Tanker</span>
          </div>
          <div className="text-[9px] text-rose-400 flex items-center gap-1 mt-1 font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping inline-block" />
            Red alert bounds checked
          </div>
        </div>
      </div>

      {/* Embedded node inspector panel at bottom */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        {selectedNode ? (
          <div className="flex-1 flex gap-3 items-center">
            <div className="p-2 bg-slate-800/80 rounded-lg text-blue-400">
              {selectedNode.type === 'village' && <MapPin className="h-5 w-5" />}
              {selectedNode.type === 'fstp' && <Shield className="h-5 w-5" />}
              {selectedNode.type === 'vehicle' && <Navigation className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{selectedNode.type} Node Focus</p>
              <h4 className="text-sm font-semibold text-white">{selectedNode.name}</h4>
              <p className="text-xs text-slate-400">
                {selectedNode.type === 'village' && `Pop: ${selectedNode.details.population} | Dist FSTP: ${selectedNode.details.fstpDistanceKm} km | Last: ${selectedNode.details.lastDesludgingDate}`}
                {selectedNode.type === 'fstp' && `Intake Usage: ${selectedNode.details.currentCapacityUsageLitres} L / ${selectedNode.details.designCapacityKld} KLD capacity limits`}
                {selectedNode.type === 'vehicle' && `Capacity: ${selectedNode.details.capacityLitres} L | Speed: ${selectedNode.details.speedKmh} km/h | Status: ${selectedNode.details.status}`}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-500">
            <Info className="h-4 w-4 shrink-0" />
            <span className="text-xs font-medium">Click on any village, FSTP plant, or moving tanker marker on the map to inspect live spatial telemetries.</span>
          </div>
        )}

        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setSelectedNode(null)}
            className="text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
          >
            Clear Selected
          </button>
        </div>
      </div>
    </div>
  );
}
