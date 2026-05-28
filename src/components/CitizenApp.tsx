import React, { useState, useEffect } from 'react';
import { Phone, Users, Calendar, Clock, DollarSign, ArrowLeft, Navigation, Star, CheckCircle, RefreshCw, Send, Lock } from 'lucide-react';
import { ServiceRequest, Village, SepticTankDetails } from '../types';

interface CitizenAppProps {
  villages: Village[];
  requests: ServiceRequest[];
  onSubmitRequest: (request: Partial<ServiceRequest>) => void;
  onUpdateFeedback: (requestId: string, rating: number, feedback: string) => void;
}

export default function CitizenApp({
  villages,
  requests,
  onSubmitRequest,
  onUpdateFeedback
}: CitizenAppProps) {
  // Mobile app sub-flows: 'login' | 'otp' | 'dashboard' | 'book_map' | 'book_form' | 'payment' | 'tracking' | 'rating'
  const [currentStep, setCurrentStep] = useState<'login' | 'otp' | 'dashboard' | 'book_map' | 'book_form' | 'payment' | 'tracking' | 'rating'>('login');
  const [language, setLanguage] = useState<'en' | 'hi' | 'cg'>('en');

  // Input states
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');

  // Booking states
  const [selectedVillageId, setSelectedVillageId] = useState('v1');
  const [landmark, setLandmark] = useState('');
  const [tankSize, setTankSize] = useState<'Small' | 'Medium' | 'Large'>('Medium');
  const [tankLocation, setTankLocation] = useState<'Residential' | 'Commercial' | 'Public'>('Residential');
  const [lastDeslugedDate, setLastDeslugedDate] = useState('2024-01-22');
  const [entryRoadWidthFt, setEntryRoadWidthFt] = useState(10);
  const [accessibility, setAccessibility] = useState<'Easy' | 'Medium' | 'Difficult'>('Easy');
  const [tankDepthFt, setTankDepthFt] = useState(6);
  const [constructionYear, setConstructionYear] = useState(2018);
  const [safetyPrecautions, setSafetyPrecautions] = useState<string[]>(['Access area cleared']);

  const [scheduledDate, setScheduledDate] = useState('2026-05-23');
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState('10:00 AM - 12:00 PM');

  // Active tracking & active payment target request
  const [activeRequest, setActiveRequest] = useState<ServiceRequest | null>(null);
  const [tempFeedbackRating, setTempFeedbackRating] = useState(5);
  const [tempFeedbackText, setTempFeedbackText] = useState('');

  // Translations
  const loc = {
    en: {
      title: 'CG Swachh Citizen',
      subtitle: 'Rural Desludging Portal',
      login: 'Get OTP',
      phonePl: 'Enter 10-digit mobile number',
      otpTitle: 'Verify Mobile',
      otpDesc: 'Enter 4-digit code sent to',
      verify: 'Verify Account',
      bookTitle: 'Book Desludging',
      village: 'Gram Panchayat / Village',
      landmark: 'Nearest Landmark',
      tankSize: 'Septic Tank Size',
      roadWidth: 'Entry Road Width (feet)',
      priceEst: 'Calculated Price Estimate',
      base: 'Base Fare',
      volumeFee: 'Tank Capacity Multiplier',
      dangerPre: 'Safety Precautions Checked',
      submit: 'Confirm Location & Booking',
      payTitle: 'Select Payment Method',
      payUpi: 'UPI Instant Payment',
      payCash: 'Cash on Delivery receipt',
      trackingTitle: 'Live Truck Tracker',
      eta: 'Assigned Driver ETA',
      status: 'Current Operational Status',
      submitFeedback: 'Submit Service Rating',
      historyTitle: 'Your Desludging Records',
      noHistory: 'No requests found matching login.'
    },
    hi: {
      title: 'छ.ग. स्वच्छ नागरिक',
      subtitle: 'ग्रामीण सेप्टेज प्रबंधन',
      login: 'ओ.टी.पी. प्राप्त करें',
      phonePl: '10 अंकों का मोबाइल नंबर दर्ज करें',
      otpTitle: 'सत्यापन करें',
      otpDesc: 'भेजे गए 4 अंकों का कोड दर्ज करें',
      verify: 'सत्यापन करें',
      bookTitle: 'टैंकर बुकिंग',
      village: 'ग्राम पंचायत / गांव',
      landmark: 'निकटतम लैंडमार्क',
      tankSize: 'सेप्टिक टैंक का आकार',
      roadWidth: 'प्रवेश मार्ग चौड़ाई (फिट)',
      priceEst: 'अनुमानित किराया शुल्क',
      base: 'मूल किराया शुल्क',
      volumeFee: 'टैंक आकार अतिरिक्त चार्ज',
      dangerPre: 'सुरक्षा सावधानियों का सत्यापन',
      submit: 'लोकेशन और बुकिंग की पुष्टि करें',
      payTitle: 'भुगतान विधि चुनें',
      payUpi: 'यू.पी.आई. ऑनलाइन भुगतान',
      payCash: 'काम समाप्त होने पर नकद भुगतान',
      trackingTitle: 'लाइव ट्रैकर',
      eta: 'ड्राइवर का अनुमानित समय',
      status: 'स्वच्छता कार्य स्थिति',
      submitFeedback: 'सेवा प्रतिक्रिया और रेटिंग दर्ज करें',
      historyTitle: 'आपकी पुरानी बुकिंग रिकॉर्ड',
      noHistory: 'लॉगिन नंबर पर कोई बुकिंग नहीं मिली।'
    },
    cg: {
      title: 'संगवारी स्वच्छ नागरिक',
      subtitle: 'गाव घाघर सफाई पोर्टल',
      login: 'ओटीपी पावा',
      phonePl: 'पन 10 अक्षर के नंबर लिखव',
      otpTitle: 'सत्यापन करे बर',
      otpDesc: 'पठाय कोड इहां लिखव',
      verify: 'सत्यापन स्वीकृत करव',
      bookTitle: 'गाड़ी बुकिंग करव',
      village: 'ग्राम पंचायत / कोन्हा गाव',
      landmark: 'नजीक के चिनहा मन्दिर',
      tankSize: 'टंकी के आकार चुनव',
      roadWidth: 'गाडी के रस्ता चौड़ाई',
      priceEst: 'निकाले संबल किराया',
      base: 'सफाई किराया दर',
      volumeFee: 'अकार मान ले अतिरिक्त संबल',
      dangerPre: 'सुरक्षा के रख्या ख्याल',
      submit: 'पता लॉक करव अउ गाड़ी बुक करव',
      payTitle: 'पैसा चुकाय के रस्ता',
      payUpi: 'फोन पे / गूगल पे यूपीआई',
      payCash: 'काम ख़तम होय म नकद देव',
      trackingTitle: 'लाइव गाड़ी देखाव',
      eta: 'ड्राइवर पहुंचही तब',
      status: 'काम कइसन हवे',
      submitFeedback: 'रेटिंग अउ जोहार लिखव',
      historyTitle: 'पुरान साफ-सफाई खाता',
      noHistory: 'ए मोबाइल नंबर म कोनो रिकॉड नई हे।'
    }
  };

  const t = loc[language];

  // Auto calculate fare
  const baseFee = 1000;
  const sizeFares = { Small: 500, Medium: 1500, Large: 4000 };
  const calculatedFare = baseFee + sizeFares[tankSize] + (entryRoadWidthFt < 10 ? 300 : 0) + (accessibility === 'Difficult' ? 200 : 0);

  // Trigger default OTP code on typing
  const handleGetOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }
    // Auto simulate sending code
    setOtpCode('1234'); // default preview helper
    setCurrentStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode !== '1234') {
      setOtpError('Invalid Code. Enter "1234" to test verification demo.');
    } else {
      setOtpError('');
      // Find matches in existing logs if any
      const match = requests.find(r => r.citizenName === 'Suresh Baghel');
      if (match) {
        setActiveRequest(match);
      }
      setCurrentStep('dashboard');
    }
  };

  const handleCreateRequest = () => {
    // Generate mock request properties
    const villageRef = villages.find(v => v.id === selectedVillageId) || villages[0];

    const newRequestPayload: Partial<ServiceRequest> = {
      citizenName: 'Suresh Baghel',
      citizenPhone: phone || '98765-43210',
      villageId: selectedVillageId,
      villageName: villageRef.name,
      gramPanchayat: villageRef.gramPanchayat,
      landmark,
      tankDetails: {
        tankSize,
        tankLocation,
        lastDeslugedDate,
        entryRoadWidthFt,
        accessibility,
        tankDepthFt,
        constructionYear,
        safetyPrecautions
      },
      status: 'Pending',
      price: calculatedFare,
      paymentStatus: 'Unpaid',
      scheduledDate,
      scheduledTimeSlot
    };

    onSubmitRequest(newRequestPayload);
    // Find newly added request
    setTimeout(() => {
      // Find the last request triggered for citizen सुरेश
      const latest = requests[requests.length - 1] || requests[0];
      setActiveRequest(latest);
      setCurrentStep('payment');
    }, 100);
  };

  const handleTriggerPayment = (method: 'UPI' | 'Cash') => {
    if (!activeRequest) return;
    activeRequest.paymentStatus = method === 'UPI' ? 'Paid - UPI' : 'Paid - Cash';
    // Simulate updating backend status log & auto-assign default driver
    activeRequest.status = 'EnRoute';
    activeRequest.assignedVehicleId = 't-1';
    activeRequest.assignedDriverId = 'u6';

    setCurrentStep('tracking');
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequest) return;
    onUpdateFeedback(activeRequest.id, tempFeedbackRating, tempFeedbackText);
    setCurrentStep('dashboard');
  };

  // Pre-fill active test codes
  const fillTestPhone = () => {
    setPhone('98765-43210');
  };

  const togglePrecaution = (item: string) => {
    setSafetyPrecautions(prev =>
      prev.includes(item) ? prev.filter(p => p !== item) : [...prev, item]
    );
  };

  return (
    <div className="flex justify-center items-center py-6 px-4 bg-slate-950">
      {/* Visual elegant physical phone bezel frame mock */}
      <div className="w-full max-w-[390px] h-[780px] bg-slate-900 rounded-[50px] shadow-2xl border-[11px] border-slate-800 flex flex-col overflow-hidden relative" style={{ height: '740px' }}>
        {/* Dynamic Notch Speaker block */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-xl z-30 flex items-center justify-center">
          <div className="w-12 h-1 bg-slate-950 rounded-full" />
          <div className="w-2 h-2 bg-slate-950 rounded-full ml-2" />
        </div>

        {/* Localized Language Picker Header inside phone screen */}
        <div className="bg-slate-950 py-2.5 px-4 pt-6 flex justify-between items-center text-xs border-b border-slate-800 z-20">
          <span className="text-sky-400 font-extrabold tracking-tight text-[11px]">{t.title}</span>
          <div className="flex gap-1.5 font-bold uppercase text-[9px]">
            <button
              onClick={() => setLanguage('en')}
              className={`p-1 rounded ${language === 'en' ? 'bg-sky-500 text-white' : 'text-slate-400 bg-slate-900'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`p-1 rounded ${language === 'hi' ? 'bg-sky-500 text-white' : 'text-slate-400 bg-slate-900'}`}
            >
              हिंदी
            </button>
            <button
              onClick={() => setLanguage('cg')}
              className={`p-1 rounded ${language === 'cg' ? 'bg-sky-500 text-white' : 'text-slate-400 bg-slate-900'}`}
            >
              छग
            </button>
          </div>
        </div>

        {/* Scrolling App content */}
        <div className="flex-1 overflow-y-auto bg-slate-900 text-white p-4 pb-12">
          {/* STEP: LOGIN ACCOUNT */}
          {currentStep === 'login' && (
            <div className="flex flex-col justify-center h-full gap-6 px-2">
              <div className="text-center">
                <div className="h-16 w-16 bg-gradient-to-tr from-sky-400 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-sky-500/20">
                  <Phone className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-xl font-bold tracking-tight mt-4 text-white">{t.title}</h2>
                <p className="text-slate-400 text-xs mt-1 leading-snug">{t.subtitle}</p>
              </div>

              <form onSubmit={handleGetOtp} className="space-y-4">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder={t.phonePl}
                    maxLength={10}
                    className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={fillTestPhone}
                    className="text-sky-400 hover:text-sky-300 text-[10px] font-bold block mt-2 cursor-pointer"
                  >
                    ⚡ Auto-fill Suresh test number
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full bg-sky-500 hover:bg-sky-400 text-white font-semibold py-3 rounded-lg shadow-md hover:shadow-sky-500/10 transition-all text-xs cursor-pointer"
                >
                  {t.login}
                </button>
              </form>

              <div className="text-center p-3 bg-slate-950/40 border border-slate-800/60 rounded-xl text-[10px] text-slate-500">
                Authorized Gram Panchayat sanitation portal. Your session is protected by Government OTP bounds.
              </div>
            </div>
          )}

          {/* STEP: OTP CODE ENTRY */}
          {currentStep === 'otp' && (
            <div className="flex flex-col justify-center h-full gap-6 px-2">
              <div>
                <button
                  onClick={() => setCurrentStep('login')}
                  className="text-slate-400 hover:text-white flex items-center gap-1 text-xs mb-4 font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <h2 className="text-lg font-bold">{t.otpTitle}</h2>
                <p className="text-xs text-slate-400 mt-1">{t.otpDesc} <span className="text-sky-300 font-mono font-bold">{phone || 'your phone'}</span></p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <input
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter Code (Use '1234')"
                    className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-center font-mono text-lg tracking-widest text-white focus:outline-none focus:border-sky-500"
                    required
                  />
                  {otpError && <p className="text-xs text-rose-400 mt-1.5 font-semibold text-center">⚠ {otpError}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full bg-sky-500 hover:bg-sky-400 text-white font-semibold py-3 rounded-lg text-xs cursor-pointer"
                >
                  {t.verify}
                </button>
              </form>

              <p className="text-[10px] text-slate-500 text-center">Didn't receive code? <span className="text-sky-500 underline cursor-pointer">Resend OTP SMS</span></p>
            </div>
          )}

          {/* STEP: CITIZEN HOME DASHBOARD */}
          {currentStep === 'dashboard' && (
            <div className="space-y-5">
              <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Welcome back</p>
                  <h4 className="text-xs font-bold text-slate-200">Suresh Baghel (Kharora)</h4>
                </div>
                <Users className="h-5 w-5 text-sky-400 shrink-0" />
              </div>

              {/* Outstanding requested order list */}
              {activeRequest && (
                <div className="bg-sky-950/60 border border-sky-800 p-4 rounded-xl flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold text-sky-300">Active Desludging Order</span>
                    <span className="bg-sky-500 text-[10px] font-bold px-2 py-0.5 rounded text-white animate-pulse">
                      {activeRequest.status.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-300 font-semibold">{activeRequest.villageName} GP Village</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Scheduled for: {activeRequest.scheduledDate} ({activeRequest.scheduledTimeSlot})</p>
                    <p className="text-xs text-amber-300 font-bold mt-1">₹{activeRequest.price} Tariffs Auto-locked</p>
                  </div>
                  <div className="flex gap-2">
                    {activeRequest.status !== 'Completed' && (
                      <button
                        onClick={() => setCurrentStep('tracking')}
                        className="bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs px-3 py-2 rounded-md flex-1 text-center cursor-pointer"
                      >
                        Track Truck Live
                      </button>
                    )}
                    {activeRequest.status === 'Completed' && (
                      <button
                        onClick={() => {
                          setTempFeedbackRating(5);
                          setTempFeedbackText('');
                          setCurrentStep('rating');
                        }}
                        className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs px-3 py-2 rounded-md flex-1 text-center cursor-pointer"
                      >
                        Enter Feedback
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Book Tanker Promo block button card */}
              <div className="bg-gradient-to-tr from-sky-950/80 to-slate-950 border border-slate-800 p-5 rounded-xl text-center flex flex-col gap-3">
                <h3 className="text-sm font-bold text-white">Need scheduled Septic Emptying?</h3>
                <p className="text-xs text-slate-400 leading-snug">Auto calculated tariff bounds. Instant operator allocation with Swachh audit-checked receipts.</p>
                <button
                  onClick={() => setCurrentStep('book_map')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2.5 rounded-lg text-xs mt-1 cursor-pointer shadow-lg shadow-emerald-500/10"
                >
                  ⚡ Start Booking Wizard
                </button>
              </div>

              {/* Booking History section */}
              <div className="space-y-2.5">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{t.historyTitle}</h4>
                <div className="space-y-2">
                  {requests.filter(r => r.citizenName === 'Suresh Baghel').map((req, i) => (
                    <div key={i} className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg text-xs flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-200">{req.villageName} GP Village</p>
                        <p className="text-[10px] text-slate-500">{req.scheduledDate} • {req.scheduledTimeSlot}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold block w-fit ml-auto">
                          {req.status}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-400 mt-1 block">₹{req.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP: BOOKING MAP SELECTION BOX */}
          {currentStep === 'book_map' && (
            <div className="space-y-4">
              <div>
                <button
                  onClick={() => setCurrentStep('dashboard')}
                  className="text-slate-400 hover:text-white flex items-center gap-1 text-xs mb-3 font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <h3 className="text-sm font-bold">1. Pin Household Location</h3>
                <p className="text-xs text-slate-400 mt-0.5">Place your location marker within linked Gram Panchayat grid limits.</p>
              </div>

              {/* Mini visual coordinate selector screen inside phone */}
              <div className="h-72 bg-slate-950 border border-slate-850 rounded-xl overflow-hidden relative flex flex-col justify-end p-3">
                {/* SVG mock village grid picker */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1.5px,transparent_1.5px)] bg-[size:1rem_1rem] opacity-35" />
                <svg className="absolute inset-0 w-full h-full p-4" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="16" fill="cyan" opacity="0.15" />
                  <path d="M 10 20 L 90 80" stroke="#334155" strokeWidth="0.5" />
                  {/* Flashing blue map target */}
                  <g transform="translate(50, 42)">
                    <circle r="6" fill="#3b82f6" className="animate-ping" />
                    <circle r="3.5" fill="#3b82f6" />
                  </g>
                </svg>

                <div className="absolute top-3 left-3 bg-slate-900/90 border border-slate-800 text-[9px] font-mono text-emerald-400 p-1.5 rounded">
                  📍 RAIPUR GPS LOCKED
                </div>

                <div className="backdrop-blur-md bg-slate-900/80 border border-slate-700/60 p-2.5 rounded-lg text-xs z-10">
                  <p className="font-bold text-white text-[11px]">📍 Nearest verified linkage GP</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Kharora Gram Panchayat Division</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">{t.village}</label>
                  <select
                    value={selectedVillageId}
                    onChange={(e) => setSelectedVillageId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-xs text-white"
                  >
                    {villages.map(v => (
                      <option key={v.id} value={v.id}>{v.name} GP - {v.block} Block ({v.district})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">{t.landmark}</label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Opposite Shiv Temple, main road"
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-xs text-white"
                  />
                </div>
              </div>

              <button
                onClick={() => setCurrentStep('book_form')}
                className="w-full bg-sky-500 hover:bg-sky-400 text-white font-bold py-3 rounded-lg text-xs cursor-pointer"
              >
                Proceed to Tank Details Form ➔
              </button>
            </div>
          )}

          {/* STEP: BOOKING DETAILS FORM */}
          {currentStep === 'book_form' && (
            <div className="space-y-4">
              <div>
                <button
                  onClick={() => setCurrentStep('book_map')}
                  className="text-slate-400 hover:text-white flex items-center gap-1 text-xs mb-3 font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <h3 className="text-sm font-bold">2. Capture Tank & Site Details</h3>
                <p className="text-xs text-slate-400">Provide characteristics for proper desludging planning.</p>
              </div>

              <div className="space-y-3">
                {/* Tank Size Selection */}
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">{t.tankSize}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Small', 'Medium', 'Large'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setTankSize(sz)}
                        className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                          tankSize === sz ? 'bg-sky-800 border-sky-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {sz}<br />
                        <span className="text-[8px] font-normal font-mono">{sz === 'Small' ? '1500L' : sz === 'Medium' ? '3000L' : '5000L'}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Entry Road Width feet */}
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold hover:text-slate-200 block mb-1">
                    {t.roadWidth}
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="range"
                      min={4}
                      max={20}
                      value={entryRoadWidthFt}
                      onChange={(e) => setEntryRoadWidthFt(Number(e.target.value))}
                      className="w-full max-w-[70%] accent-sky-500"
                    />
                    <span className="text-xs font-mono font-bold bg-slate-950 px-2 py-1 rounded border border-slate-800">{entryRoadWidthFt} Ft</span>
                  </div>
                  {entryRoadWidthFt < 8 && <p className="text-[9px] text-amber-400 mt-1">⚠ Narrow road: Requires customized long-reach hose tankers.</p>}
                </div>

                {/* Road accessibility and construction details */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Accessibility</label>
                    <select
                      value={accessibility}
                      onChange={(e) => setAccessibility(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs text-white"
                    >
                      <option value="Easy">Easy Access</option>
                      <option value="Medium">Medium Obstructions</option>
                      <option value="Difficult">Difficult Reach</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Depth (Ft)</label>
                    <input
                      type="number"
                      value={tankDepthFt}
                      onChange={(e) => setTankDepthFt(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs text-white font-mono"
                    />
                  </div>
                </div>

                {/* Site safety checkboxes */}
                <div>
                  <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Safety Constraints Checked</label>
                  <div className="space-y-1">
                    {['Access path cleared of tree limbs', 'No overhead electrical lines below 12ft', 'Septic lid has functional handles'].map((p) => {
                      const hasIt = safetyPrecautions.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => togglePrecaution(p)}
                          className="w-full text-left p-1.5 bg-slate-950 border border-slate-850 rounded flex items-center gap-1.5 text-[9px] hover:bg-slate-900"
                        >
                          <span className={`h-2.5 w-2.5 rounded-sm border ${hasIt ? 'bg-emerald-500 border-emerald-300' : 'border-slate-750'}`} />
                          <span className={hasIt ? 'text-slate-200' : 'text-slate-500'}>{p}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Slot Scheduling dates */}
                <div className="grid grid-cols-2 gap-2 border-t border-slate-850 pt-3">
                  <div>
                    <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Preferred Date</label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Preferred Slot</label>
                    <select
                      value={scheduledTimeSlot}
                      onChange={(e) => setScheduledTimeSlot(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-xs text-slate-200"
                    >
                      <option value="08:00 AM - 10:00 AM">Morning 8AM</option>
                      <option value="10:00 AM - 12:00 PM">Midday 10AM</option>
                      <option value="02:00 PM - 04:00 PM">Afternoon 2PM</option>
                    </select>
                  </div>
                </div>

                {/* Computed Fare Invoice Slider box */}
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex justify-between items-center text-xs mt-2">
                  <div>
                    <p className="text-slate-400 font-medium text-[10px]">{t.priceEst}</p>
                    <p className="text-[8px] text-slate-500 font-mono mt-0.5">Base: ₹{baseFee} + Vol multiplier</p>
                  </div>
                  <span className="text-base font-extrabold text-[#10b981]">₹{calculatedFare}</span>
                </div>
              </div>

              <button
                onClick={handleCreateRequest}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 rounded-lg text-xs cursor-pointer shadow-xl shadow-emerald-500/15"
              >
                {t.submit}
              </button>
            </div>
          )}

          {/* STEP: PAYMENT SCREEN */}
          {currentStep === 'payment' && activeRequest && (
            <div className="space-y-4">
              <div>
                <button
                  onClick={() => setCurrentStep('book_form')}
                  className="text-slate-400 hover:text-white flex items-center gap-1 text-xs mb-3 font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <h3 className="text-sm font-bold">{t.payTitle}</h3>
                <p className="text-slate-400 text-xs mt-0.5">Applet secure gateway. Securely lock Swachh service fees.</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center gap-3">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Emptying Bill Amount</p>
                <div className="text-2xl font-black text-white">₹{activeRequest.price}</div>
                <div className="text-[10px] text-slate-500 leading-snug">
                  Village destination: <span className="text-slate-300 font-semibold">{activeRequest.villageName} GP</span><br />
                  Accessibility check: <span className="text-slate-300 font-semibold">{activeRequest.tankDetails.accessibility}</span>
                </div>
              </div>

              <div className="space-y-3.5 pt-3">
                {/* Simulate UPI checkout */}
                <button
                  onClick={() => handleTriggerPayment('UPI')}
                  className="w-full bg-slate-950 hover:bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4 text-left transition-colors cursor-pointer group"
                >
                  <div className="p-2.5 bg-indigo-950 text-indigo-400 rounded-lg group-hover:text-indigo-300">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{t.payUpi}</h4>
                    <p className="text-[9px] text-slate-400 mt-0.5">Instant online confirmation. Locks billing receipt.</p>
                  </div>
                </button>

                {/* Cash Payment */}
                <button
                  onClick={() => handleTriggerPayment('Cash')}
                  className="w-full bg-slate-950 hover:bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4 text-left transition-colors cursor-pointer group"
                >
                  <div className="p-2.5 bg-amber-950 text-amber-400 rounded-lg group-hover:text-amber-300">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{t.payCash}</h4>
                    <p className="text-[9px] text-slate-400 mt-0.5">Pay standard cash directly to vehicle operator on cleanup.</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP: LIVE TRUCK TRACKER */}
          {currentStep === 'tracking' && activeRequest && (
            <div className="space-y-4">
              <div>
                <button
                  onClick={() => setCurrentStep('dashboard')}
                  className="text-slate-400 hover:text-white flex items-center gap-1 text-xs mb-3 font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to GP Panel
                </button>
                <h3 className="text-sm font-bold">{t.trackingTitle}</h3>
              </div>

              {/* Truck Driver Profile Detail widget */}
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-xs flex justify-between items-center">
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider">{t.eta}</p>
                  <h4 className="text-sm font-bold text-slate-100 mt-1">14 mins remaining</h4>
                  <p className="text-[10px] text-sky-400 mt-1">Driver: <span className="font-semibold text-white">Rajesh Kumar (91992-10821)</span></p>
                </div>
                <Users className="h-10 w-10 text-slate-400 bg-slate-900 p-2 rounded-full border border-slate-800" />
              </div>

              {/* Mini visual operational tracking step progress line */}
              <div className="bg-slate-950/40 border border-slate-800/80 p-4 rounded-xl space-y-3.5">
                <p className="text-[9px] text-slate-450 uppercase font-bold">{t.status}</p>
                <div className="relative pb-2 pl-6 space-y-4">
                  {/* Step 1 */}
                  <div className="relative">
                    <span className="absolute -left-6 top-1 h-3 w-3 bg-emerald-500 rounded-full border border-sky-450" />
                    <p className="text-xs font-bold text-white">Order Registered & Payment Locked</p>
                    <p className="text-[10px] text-slate-400">Base tariffs securely configured in state ledger.</p>
                  </div>
                  {/* Step 2 */}
                  <div className="relative">
                    <span className="absolute -left-6 top-1 h-3 w-3 bg-amber-500 rounded-full animate-pulse border border-amber-300" />
                    <p className="text-xs font-bold text-white">Tanker Truck CG-04-ME-4820 En Route</p>
                    <p className="text-[10px] text-slate-400">Operator carrying specialized high-hose gear.</p>
                  </div>
                  {/* Step 3 */}
                  <div className="relative opacity-40">
                    <span className="absolute -left-6 top-1 h-3 w-3 bg-slate-800 rounded-full border" />
                    <p className="text-xs font-bold">Extraction & GPS Audit Trail</p>
                  </div>
                </div>
              </div>

              {/* Push simulation to allow citizen to complete flow immediately */}
              <div className="bg-slate-950 p-4 rounded-xl text-center space-y-3 border border-slate-850">
                <p className="text-[10px] text-slate-400">Citizen Simulation Helper:</p>
                <button
                  type="button"
                  onClick={() => {
                    activeRequest.status = 'Completed';
                    activeRequest.beforePhoto = 'https://images.unsplash.com/photo-1542060748-10c28b629f6f?w=450';
                    activeRequest.afterPhoto = 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=450';
                    activeRequest.disposalProofPhoto = 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=450';
                    activeRequest.completedTime = new Date().toISOString();
                    setCurrentStep('rating');
                  }}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold py-2 px-3 rounded-lg text-[10px] w-full cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="h-3 w-3 animate-spin" /> Speedup & Complete Service
                </button>
              </div>
            </div>
          )}

          {/* STEP: RATING & FEEDBACK */}
          {currentStep === 'rating' && activeRequest && (
            <div className="space-y-4">
              <div className="text-center">
                <CheckCircle className="h-14 w-14 text-emerald-500 mx-auto animate-bounce mt-4" />
                <h3 className="text-base font-extrabold mt-3">Emptying Completed!</h3>
                <p className="text-xs text-slate-400 mt-0.5">Please review the safe sanitation service provider.</p>
              </div>

              <form onSubmit={handleFeedbackSubmit} className="space-y-4 pt-3">
                {/* Dynamic Stars */}
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setTempFeedbackRating(star)}
                      className="p-1 cursor-pointer focus:outline-none focus:scale-110 transition-transform"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= tempFeedbackRating ? 'fill-amber-400 text-amber-300' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-[9px] text-slate-400 uppercase tracking-widest font-extrabold block mb-1">Detailed Remarks</label>
                  <textarea
                    value={tempFeedbackText}
                    onChange={(e) => setTempFeedbackText(e.target.value)}
                    placeholder="e.g. Complete extraction verified. Tank lid carefully sealed back with Swachh precautions checked."
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-sky-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 rounded-lg text-xs cursor-pointer shadow-lg shadow-emerald-500/10"
                >
                  Submit Certified Review
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Home Screen Home Button strip */}
        <div className="mt-auto bg-slate-950 py-3.5 px-6 border-t border-slate-850 flex justify-around items-center text-[10px] text-slate-500 z-10 select-none">
          <button
            onClick={() => {
              if (currentStep !== 'login' && currentStep !== 'otp') {
                setCurrentStep('dashboard');
              }
            }}
            className={`flex flex-col items-center gap-1 focus:outline-none cursor-pointer ${
              currentStep === 'dashboard' ? 'text-sky-400' : 'text-slate-550'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>App Home</span>
          </button>
          <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
          <button
            onClick={() => {
              if (currentStep !== 'login' && currentStep !== 'otp') {
                setCurrentStep('book_map');
              }
            }}
            className={`flex flex-col items-center gap-1 focus:outline-none cursor-pointer ${
              currentStep === 'book_map' || currentStep === 'book_form' ? 'text-sky-400' : 'text-slate-550'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Book Clean</span>
          </button>
        </div>
      </div>
    </div>
  );
}
