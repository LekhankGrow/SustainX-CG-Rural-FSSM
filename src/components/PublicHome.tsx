import React, { useState } from 'react';
import { ArrowRight, Flame, ShieldAlert, CheckCircle, Database, HelpCircle, Activity, Layout, Layers, BarChart2 } from 'lucide-react';
import { Village, FstpFacility, ServiceRequest } from '../types';

interface PublicHomeProps {
  villages: Village[];
  fstps: FstpFacility[];
  requests: ServiceRequest[];
  onNavigateToCitizenApp: () => void;
  onNavigateToAdminPortal: () => void;
}

export default function PublicHome({
  villages,
  fstps,
  requests,
  onNavigateToCitizenApp,
  onNavigateToAdminPortal
}: PublicHomeProps) {
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

  // Compute stats
  const totalCompleted = requests.filter(r => r.status === 'Completed').length + 14225; // 14230 from PDF
  const totalSludgeTreated = 450; // ML from PDF page 22
  const activeVehiclesCount = 84; // From PDF page 22
  const averageFstpCapacityPct = 72; // From PDF page 22
  const villageCoveragePct = 94; // From PDF page 22
  const revenueCollectedCr = "1.24"; // Crore from PDF page 22 (₹12.4M)

  const steps = [
    { num: '01', title: 'Citizen Service Order', desc: 'Book scheduled desludging through OTP validated mobile app or Common Service Center (CSC).' },
    { num: '02', title: 'Smart Dispatching', desc: 'AI routes service order to the nearest available tanker truck based on septic volume, road thickness and plant queue.' },
    { num: '03', title: 'Evidence-Based Desludging', desc: 'Sanitation operators arrive on-site and record GPS-locked before/after photos ensuring complete extraction.' },
    { num: '04', title: 'Secure Transport & Geofencing', desc: 'Active GPS alerts trigger if vehicle deviates from the predefined route grid to avoid illicit dumping.' },
    { num: '05', title: 'FSTP QR Intake Code', desc: 'Truck arrives at Faecal Sludge Treatment Plant. Intake logged with digital signature verification.' },
    { num: '06', title: 'Nutrient/Resource Recovery', desc: 'Multi-stage treatment (ABR, PGF, Sludge Drying Bed) yields bio-solid fertilizer compost and safe recycled water.' }
  ];

  const faqs = [
    { q: 'What is CG Rural FSSM Digital Platform?', a: 'It is the centralized digital operating system launched by the Government of Chhattisgarh in technical partnership with UNICEF to monitor, streamline, and enforce safe disposal practices in rural sanitation chain across Gram Panchayats.' },
    { q: 'How does the automatic tariff billing calculate price?', a: 'Dynamic pricing maps to your septic tank size (Small 1500L, Medium 3000L, Large 5000L) and distance to the linked FSTP. Base rates are pre-configured in Master CMS to prevent vendor markup and ensure citizen affordability.' },
    { q: 'How is illegal sludge dumping discouraged?', a: 'The system uses live GPS geofencing. Whenever a driver triggers site clean verification, the vehicle must enter the dedicated FSTP perimeter within the assigned ETA. Deviation logs generate automated, non-repudiable admin SLA alerts to block payouts.' },
    { q: 'Can Gram Panchayat operators deploy this platform locally?', a: 'Yes. The Monorepo plug-in model allows Block and District Officers to instantly link new villages or construct local GPS boundaries for private septic vehicles on a scalable software hub.' }
  ];

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen flex flex-col font-sans">
      {/* State & UNICEF Header Branding Toolbar */}
      <div className="bg-white text-slate-900 border-b border-slate-200 py-3.5 px-6 flex justify-between items-center flex-wrap gap-4 select-none">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            {/* Swachh Bharat visual logo */}
            <div className="h-10 flex items-center">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/e/ee/Swachh_Bharat_Abhiyaan_logo.svg"
                alt="Swachh Bharat"
                className="h-8 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="border-l border-slate-300 h-6 mx-1" />
            <span className="text-[10px] font-bold tracking-tight text-slate-600 block leading-tight">
              स्वच्छ भारत<br />एक कदम स्वच्छता की ओर
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">GOVERNMENT OF CHHATTISGARH</span>
            <span className="text-[11px] font-extrabold text-slate-800 tracking-tight">DEP. OF PANCHAYAT & RURAL DEVELOPMENT</span>
          </div>
          <div className="border-l border-slate-300 h-8 hidden sm:block" />
          <div className="h-10 flex items-center">
            {/* UNICEF logo */}
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/e/e0/UNICEF_Logo.svg"
              alt="UNICEF Logo"
              className="h-6 object-contain filter grayscale text-sky-600"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* Hero Banner Section with frosted glass look */}
      <section className="relative overflow-hidden bg-slate-950 py-16 px-6 border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-r from-sky-950/40 via-transparent to-slate-950 opacity-40 pointer-events-none" />
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-950/80 border border-sky-800 text-sky-300 rounded-full text-xs font-semibold w-fit">
              <Flame className="h-3 w-3 text-sky-400 animate-pulse" />
              Empowering Swachh Bharat Mission (Grameen) Phase II
            </div>
            <h1 className="text-4xl sm:text-5xl font-sans font-extrabold text-white tracking-tight leading-tight">
              CG Rural FSSM <span className="text-sky-400">Digital Platform</span>
            </h1>
            <p className="text-slate-300 text-base max-w-lg leading-relaxed">
              Digitally transforming rural sanitation. Providing state-wide operational visibility, route geofencing, dynamic billing, and GPS audit trails for faecal sludge and septage management.
            </p>
            <div className="flex flex-wrap gap-3 mt-2">
              <button
                onClick={onNavigateToCitizenApp}
                className="bg-sky-500 hover:bg-sky-400 text-white font-semibold text-sm px-6 py-3 rounded-lg shadow-lg shadow-sky-950/40 transition-all flex items-center gap-2 group cursor-pointer"
              >
                Citizen Portal / Book Tanker
                <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={onNavigateToAdminPortal}
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-sm px-6 py-3 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                Operational Command Center
              </button>
            </div>
          </div>

          {/* Right graphics: ecosystem card preview */}
          <div className="md:col-span-5 relative">
            <div className="backdrop-blur-md bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-2xl flex flex-col gap-4">
              <h3 className="text-xs font-extrabold tracking-widest text-sky-400 uppercase">PLATFORM ECOSYSTEM INTEGRITY</h3>
              <div className="space-y-3.5">
                <div className="flex gap-3 items-start p-2.5 bg-slate-950/80 rounded-xl border border-slate-800">
                  <div className="p-2 bg-sky-950/80 text-sky-400 rounded-lg shrink-0">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Universal GP Registry</h4>
                    <p className="text-[10px] text-slate-400">Linked village and block geographical models optimized across political borders.</p>
                  </div>
                </div>

                <div className="flex gap-3 items-start p-2.5 bg-slate-950/80 rounded-xl border border-slate-800">
                  <div className="p-2 bg-emerald-950/80 text-emerald-400 rounded-lg shrink-0">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Live Logistics Geofence</h4>
                    <p className="text-[10px] text-slate-400">Preventing illicit agricultural dumping with automated route deviation monitors.</p>
                  </div>
                </div>

                <div className="flex gap-3 items-start p-2.5 bg-slate-950/80 rounded-xl border border-slate-800">
                  <div className="p-2 bg-indigo-950/80 text-indigo-400 rounded-lg shrink-0">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Verified FSTP Intake</h4>
                    <p className="text-[10px] text-slate-400">Treatment lifecycle auditing with resource recycling and bio-solids registry.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Operational Statistics Strip */}
      <section className="bg-slate-950 border-b border-slate-800 py-10 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-slate-400 text-xs font-extrabold tracking-widest uppercase text-center mb-8">Real-Time State Sanitation Matrix</p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 justify-center">
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl text-center">
              <span className="text-2xl font-extrabold text-sky-400 block">{totalCompleted.toLocaleString()}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">Requests Completed</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl text-center">
              <span className="text-2xl font-extrabold text-emerald-400 block">{totalSludgeTreated} ML</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">Total Sludge Treated</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl text-center">
              <span className="text-2xl font-extrabold text-amber-500 block">{activeVehiclesCount}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">Active Vehicles</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl text-center">
              <span className="text-2xl font-extrabold text-indigo-400 block">{averageFstpCapacityPct}%</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">FSTP Capacity Used</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl text-center">
              <span className="text-2xl font-extrabold text-teal-400 block">{villageCoveragePct}%</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">Village Coverage</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl text-center">
              <span className="text-2xl font-extrabold text-rose-400 block">₹{revenueCollectedCr} Cr</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">Revenue Tracking</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Service Chain Visualizer block */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">End-to-End Desludging Value Chain</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-3 leading-relaxed">
            Eliminating open-air dumping completely through rigid logistical accountability and resource recovery.
          </p>
        </div>

        {/* Visual ecosystem flow diagram */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 relative mt-6">
          {steps.map((step, idx) => (
            <div key={idx} className="bg-slate-950 border border-slate-800/80 p-5 rounded-xl flex flex-col gap-3 relative hover:border-sky-500 transition-colors group">
              <div className="text-sky-500 text-3xl font-black opacity-80 group-hover:text-sky-400 transition-colors">
                {step.num}
              </div>
              <h3 className="text-sm font-bold text-white leading-tight">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-snug">{step.desc}</p>
              {idx < steps.length - 1 && (
                <div className="hidden lg:block absolute top-[40%] -right-3.5 z-10 transform translate-x-1 translate-y-1 text-slate-700">
                  →
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Ecosystem Administrative Ownership */}
        <div className="mt-12 bg-slate-950 border border-slate-800/60 rounded-2xl p-6">
          <h4 className="text-xs uppercase tracking-widest text-slate-400 font-extrabold mb-4 flex items-center gap-1.5 justify-center sm:justify-start">
            <Layout className="h-4 w-4 text-sky-400" />
            Administrative Ownership Chain
          </h4>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 flex-wrap">
            {['State Government', 'District Coordinator', 'Block Coordinator', 'Gram Panchayat', 'Rural Household'].map((level, i) => (
              <React.Fragment key={i}>
                <div className="flex-1 bg-slate-900 border border-slate-800 px-4 py-3 rounded-lg text-xs font-semibold text-center text-slate-200 shadow-md">
                  {level}
                </div>
                {i < 4 && <span className="text-slate-600 hidden sm:inline text-sm">➔</span>}
                {i < 4 && <span className="text-slate-600 inline sm:hidden text-sm">▼</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* AI Intelligence Module Feature Highlight Preview */}
      <section className="bg-slate-950 py-16 px-6 border-y border-slate-800">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-full text-xs font-semibold mb-6">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
              Machine Learning Core Enabled
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
              GIS Routing Coupled with Predictive Analytics
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mt-4">
              CG FSSM provides spatial telemetry modules that look at the district-wide village density parameters. Instead of blind dispatching, our machine learning models forecast seasonal septic overflows and optimize fleet distribution to protect critical FSTP plant limits.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-slate-900 border border-slate-800 rounded-md text-sky-400 mt-1">
                  <BarChart2 className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Tank-Size Tariff Rules</h4>
                  <p className="text-slate-400 text-xs mt-1">Automatic distance verification locks fees based on verified spatial distances to stop commercial overcharging.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-slate-900 border border-slate-800 rounded-md text-sky-400 mt-1">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Anomalous Activity Detection</h4>
                  <p className="text-slate-400 text-xs mt-1">Identifies trucks lingering near water bodies or fields with filled cargo to alert sanitation officers.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Graphical Mock dashboard preview block inside landing page */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col gap-6 relative">
            <h3 className="text-xs font-extrabold text-sky-400 uppercase tracking-widest">PREDICTIVE SERVICE FORECAST (RAIPUR DIVISION)</h3>
            <div className="h-48 border border-slate-800 rounded-lg bg-slate-950 overflow-hidden relative flex flex-col justify-end p-4">
              {/* Simulated Spline Graph */}
              <svg className="w-full h-32" viewBox="0 0 300 100">
                <path
                  d="M 0 80 Q 50 60 100 70 T 200 30 T 300 10"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  className="animate-pulse"
                />
                {/* Under shaded area */}
                <path
                  d="M 0 80 Q 50 60 100 70 T 200 30 T 300 10 L 300 100 L 0 100 Z"
                  fill="url(#area-blue)"
                  opacity="0.1"
                />
                <circle cx="200" cy="30" r="5" fill="#f43f5e" />
              </svg>
              <div className="absolute top-4 left-4 bg-slate-900/90 border border-slate-800 px-2 py-1 rounded text-[10px] text-amber-400 font-bold flex items-center gap-1">
                <span>⚠ July Spike forecast: 44% overflow probability in Arang GP</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-3">
                <span>MAY (ACTUAL)</span>
                <span>JUN (PROJECTED)</span>
                <span>JUL (MONSOON PEAK)</span>
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex justify-between items-center text-xs">
              <span className="text-slate-400">AI Recommendation Link:</span>
              <span className="text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">Assign Truck CG-04-NF-1085</span>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions (FAQ) Section */}
      <section className="py-16 px-6 max-w-4xl mx-auto w-full">
        <div className="text-center mb-10">
          <HelpCircle className="h-10 w-10 text-sky-500 mx-auto animate-bounce" />
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-3">FSSM FAQ & Knowledge Hub</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2">Answers to common rural sanitation management guidelines.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-slate-950 border border-slate-800/80 rounded-xl overflow-hidden transition-all text-left"
            >
              <button
                onClick={() => setActiveFAQ(activeFAQ === idx ? null : idx)}
                className="w-full text-left p-5 flex justify-between items-center text-sm font-semibold text-white focus:outline-none cursor-pointer hover:bg-slate-900/60 transition-colors"
              >
                <span>{faq.q}</span>
                <span className="text-sky-500 font-bold">{activeFAQ === idx ? '−' : '+'}</span>
              </button>
              {activeFAQ === idx && (
                <div className="px-5 pb-5 pt-1 text-xs text-slate-400 leading-relaxed border-t border-slate-800 animate-fade-in">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Government Footer branding */}
      <footer className="mt-auto bg-slate-950 border-t border-slate-800 py-12 px-6 text-center select-none">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-extrabold text-white tracking-tight mr-1">Chhattisgarh Rural FSSM Digital Platform</span>
            <span className="bg-slate-800 text-[10px] text-sky-400 px-2 py-0.5 rounded font-bold uppercase">v2.4 Production</span>
          </div>
          <div className="text-center md:text-right leading-relaxed max-w-sm">
            <p>Designed and hosted under the technical guidance of Panchayat & Department of Rural Development, Raipur, in partnership with United Nations International Children’s Emergency Fund (UNICEF).</p>
            <p className="text-[10px] text-slate-600 mt-2">© 2026 Chhattisgarh Swachh Bharat Mission (Grameen). All Rights Reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
