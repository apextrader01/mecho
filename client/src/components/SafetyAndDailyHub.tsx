'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  PhoneCall,
  HeartPulse,
  Users,
  CheckCircle2,
  Plus,
  Trash2,
  MapPin,
  Copy,
  Share2,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ListChecks,
  BookOpen
} from 'lucide-react';

interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

interface DailyActivity {
  id: string;
  title: string;
  category: 'Routine' | 'Health & Meds' | 'Errands';
  time: string;
  done: boolean;
}

interface MedicalId {
  fullName: string;
  bloodType: string;
  allergies: string;
  medications: string;
  conditions: string;
  notes: string;
}

const FIRST_AID_GUIDES = [
  {
    id: 'cpr',
    title: 'CPR (Unresponsive & Not Breathing)',
    steps: [
      'Call 112 / 108 immediately and put phone on speaker.',
      'Place person flat on their back on a firm surface.',
      'Push hard and fast in the center of the chest (100–120 compressions/min, ~5 cm deep).',
      'Continue without stopping until medical help arrives or the person breathes normally.'
    ]
  },
  {
    id: 'choking',
    title: 'Choking (Severe Airway Blockage)',
    steps: [
      'Ask "Are you choking?" — if unable to speak or cough, act immediately.',
      'Give 5 firm back blows between the shoulder blades with the heel of your hand.',
      'Give 5 abdominal thrusts (Heimlich): fist just above the navel, pull inward and upward.',
      'Alternate 5 back blows and 5 thrusts until object clears or help arrives.'
    ]
  },
  {
    id: 'bleeding',
    title: 'Severe Bleeding',
    steps: [
      'Apply firm, direct pressure on the wound with a clean cloth or sterile dressing.',
      'Do not remove soaked cloths — add fresh layers on top and keep pressing.',
      'Keep the person warm and still; call 112 / 108 if bleeding does not slow.'
    ]
  },
  {
    id: 'burns',
    title: 'Thermal Burns',
    steps: [
      'Cool the burn under cool (not ice-cold) running water for 15–20 minutes.',
      'Remove rings or tight items near the area before swelling starts.',
      'Cover loosely with a clean non-stick dressing; never apply butter, oil, or toothpaste.'
    ]
  }
];

const DEFAULT_ACTIVITIES: DailyActivity[] = [
  { id: 'act-1', title: 'Morning hydration & daily medications', category: 'Health & Meds', time: '08:00', done: false },
  { id: 'act-2', title: '30-min walk or light stretching', category: 'Routine', time: '09:30', done: false },
  { id: 'act-3', title: 'Check groceries / 20L water stock', category: 'Errands', time: '18:00', done: false }
];

export default function SafetyAndDailyHub() {
  const [subView, setSubView] = useState<'overview' | 'medical' | 'firstaid'>('overview');

  // Personal SOS State
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const [sosActive, setSosActive] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('Tap SOS or Share Location to attach live GPS');
  const [notice, setNotice] = useState<string | null>(null);

  // Safety Check-In Timer ("I'm OK")
  const [checkInHours, setCheckInHours] = useState<number>(8);
  const [lastCheckIn, setLastCheckIn] = useState<number>(() => Date.now());
  const [nowTs, setNowTs] = useState<number>(() => Date.now());

  // Daily Activities State
  const [activities, setActivities] = useState<DailyActivity[]>(DEFAULT_ACTIVITIES);
  const [activityFilter, setActivityFilter] = useState<'ALL' | 'Routine' | 'Health & Meds' | 'Errands'>('ALL');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCat, setNewTaskCat] = useState<DailyActivity['category']>('Routine');
  const [newTaskTime, setNewTaskTime] = useState('09:00');

  // Trusted Contacts & Medical ID
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [newContactName, setNewContactName] = useState('');
  const [newContactRel, setNewContactRel] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [medicalId, setMedicalId] = useState<MedicalId>({
    fullName: '',
    bloodType: 'O+',
    allergies: '',
    medications: '',
    conditions: '',
    notes: ''
  });
  const [expandedGuide, setExpandedGuide] = useState<string | null>('cpr');

  // Hydrate persisted state from localStorage
  useEffect(() => {
    try {
      const savedActs = localStorage.getItem('shortedge_daily_activities_v1');
      if (savedActs) setActivities(JSON.parse(savedActs));
      const savedContacts = localStorage.getItem('shortedge_ice_contacts_v1');
      if (savedContacts) setContacts(JSON.parse(savedContacts));
      const savedMed = localStorage.getItem('shortedge_medical_id_v1');
      if (savedMed) setMedicalId(JSON.parse(savedMed));
      const savedCheckIn = localStorage.getItem('shortedge_last_checkin_v1');
      if (savedCheckIn) setLastCheckIn(Number(savedCheckIn));
      const savedHours = localStorage.getItem('shortedge_checkin_hours_v1');
      if (savedHours) setCheckInHours(Number(savedHours));
    } catch {}
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNowTs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (sosCountdown === null) return;
    if (sosCountdown === 0) {
      setSosCountdown(null);
      setSosActive(true);
      fetchLiveGps();
      return;
    }
    const t = setTimeout(() => setSosCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [sosCountdown]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const persistActivities = (next: DailyActivity[]) => {
    setActivities(next);
    try { localStorage.setItem('shortedge_daily_activities_v1', JSON.stringify(next)); } catch {}
  };

  const persistContacts = (next: EmergencyContact[]) => {
    setContacts(next);
    try { localStorage.setItem('shortedge_ice_contacts_v1', JSON.stringify(next)); } catch {}
  };

  const persistMedicalId = (next: MedicalId) => {
    setMedicalId(next);
    try { localStorage.setItem('shortedge_medical_id_v1', JSON.stringify(next)); } catch {}
  };

  const fetchLiveGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('Geolocation unavailable on this browser');
      return;
    }
    setGpsStatus('Acquiring GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setCoords({ lat, lng });
        setGpsStatus(`Live GPS locked: ${lat}, ${lng}`);
      },
      () => {
        setGpsStatus('Location permission denied — enable GPS to include map link');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const buildSosMessage = () => {
    const mapLink = coords ? `https://maps.google.com/?q=${coords.lat},${coords.lng}` : 'GPS unavailable';
    const nameStr = medicalId.fullName ? `${medicalId.fullName}` : 'ShortEdge User';
    const medStr = medicalId.bloodType ? `Blood: ${medicalId.bloodType}${medicalId.allergies ? `, Allergies: ${medicalId.allergies}` : ''}` : '';
    return `🚨 EMERGENCY SOS from ${nameStr}!\nI need help right now.\nLocation: ${mapLink}${medStr ? `\nMedical ID: ${medStr}` : ''}`;
  };

  const handleCopySos = async () => {
    try {
      await navigator.clipboard.writeText(buildSosMessage());
      showNotice('Emergency SOS message + location copied to clipboard!');
    } catch {
      showNotice('Unable to copy automatically — please share manually.');
    }
  };

  const handleShareSos = async () => {
    const text = buildSosMessage();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'Emergency SOS', text });
        return;
      } catch {}
    }
    handleCopySos();
  };

  const handleCheckInNow = () => {
    const ts = Date.now();
    setLastCheckIn(ts);
    setNowTs(ts);
    try {
      localStorage.setItem('shortedge_last_checkin_v1', String(ts));
      localStorage.setItem('shortedge_checkin_hours_v1', String(checkInHours));
    } catch {}
    showNotice('Safety check-in recorded! Timer reset.');
  };

  const dueAt = lastCheckIn + checkInHours * 3600 * 1000;
  const remainingMs = dueAt - nowTs;
  const isOverdue = remainingMs <= 0;
  const remainingHrs = Math.max(0, Math.floor(remainingMs / 3600000));
  const remainingMins = Math.max(0, Math.floor((remainingMs % 3600000) / 60000));

  const completedCount = activities.filter((a) => a.done).length;
  const filteredActivities = activities.filter((a) => activityFilter === 'ALL' || a.category === activityFilter);

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const next: DailyActivity[] = [
      {
        id: `act-${Date.now()}`,
        title: newTaskTitle.trim(),
        category: newTaskCat,
        time: newTaskTime || '09:00',
        done: false
      },
      ...activities
    ];
    persistActivities(next);
    setNewTaskTitle('');
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    const next: EmergencyContact[] = [
      ...contacts,
      {
        id: `ice-${Date.now()}`,
        name: newContactName.trim(),
        relation: newContactRel.trim() || 'Family / Friend',
        phone: newContactPhone.trim()
      }
    ];
    persistContacts(next);
    setNewContactName('');
    setNewContactRel('');
    setNewContactPhone('');
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {notice && (
        <div className="p-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-between shadow-md">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="text-emerald-100 hover:text-white">✕</button>
        </div>
      )}

      {/* Top Sub-Navigation */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-black text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            <span>Personal Safety SOS &amp; Daily Routine Hub</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            1-tap emergency helplines, trusted contacts, Medical ID, check-in timer &amp; daily task tracker
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl text-xs font-bold self-start sm:self-auto">
          {[
            { id: 'overview', label: 'SOS & Daily', icon: ListChecks },
            { id: 'medical', label: 'Medical ID & ICE', icon: HeartPulse },
            { id: 'firstaid', label: 'First-Aid', icon: BookOpen }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSubView(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
                  subView === tab.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Personal Emergency SOS + Check-In Timer */}
          <div className="lg:col-span-5 space-y-4">
            <div className={`rounded-3xl p-5 border shadow-sm space-y-4 ${
              sosActive
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                  sosActive
                    ? 'bg-white/20 text-white'
                    : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                }`}>
                  {sosActive ? 'SOS ACTIVE' : 'PERSONAL SAFETY'}
                </span>
                <button
                  type="button"
                  onClick={fetchLiveGps}
                  className={`text-[11px] font-bold flex items-center gap-1 ${
                    sosActive ? 'text-rose-100 hover:text-white' : 'text-orange-600 dark:text-orange-400 hover:underline'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Refresh GPS</span>
                </button>
              </div>

              {sosCountdown !== null ? (
                <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-center space-y-3">
                  <p className="text-xs font-bold text-rose-800 dark:text-rose-200">Activating Personal SOS in...</p>
                  <div className="text-4xl font-black text-rose-600">{sosCountdown}</div>
                  <button
                    type="button"
                    onClick={() => setSosCountdown(null)}
                    className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    Cancel SOS
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (sosActive) setSosActive(false);
                    else setSosCountdown(3);
                  }}
                  className={`w-full py-4 rounded-2xl font-black text-sm shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
                    sosActive
                      ? 'bg-white text-rose-700 hover:bg-rose-50'
                      : 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white'
                  }`}
                >
                  <ShieldAlert className="w-5 h-5" />
                  <span>{sosActive ? 'Deactivate SOS Mode' : 'Trigger Personal SOS (3s)'}</span>
                </button>
              )}

              <p className={`text-[11px] font-medium ${sosActive ? 'text-rose-100' : 'text-slate-500 dark:text-slate-400'}`}>
                📍 {gpsStatus}
              </p>

              {/* Quick Emergency Helplines */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                {[
                  { label: '112 National SOS', num: '112' },
                  { label: '108 Ambulance', num: '108' },
                  { label: '100 Police', num: '100' },
                  { label: '101 Fire', num: '101' }
                ].map((h) => (
                  <a
                    key={h.num}
                    href={`tel:${h.num}`}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors ${
                      sosActive
                        ? 'bg-white/15 border-white/25 text-white hover:bg-white/25'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                    }`}
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-rose-500" />
                    <span>{h.label}</span>
                  </a>
                ))}
              </div>

              {/* Share / Copy Live SOS Message */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShareSos}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                    sosActive
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800'
                  }`}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Live Location</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySos}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-1 ${
                    sosActive
                      ? 'bg-white/15 border-white/25 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
            </div>

            {/* Safety Check-In Timer */}
            <div className={`rounded-3xl p-5 border shadow-sm space-y-3 ${
              isOverdue
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Safety Check-In (&ldquo;I&apos;m OK&rdquo;)</span>
                </span>
                <select
                  value={checkInHours}
                  onChange={(e) => {
                    const hrs = Number(e.target.value);
                    setCheckInHours(hrs);
                    try { localStorage.setItem('shortedge_checkin_hours_v1', String(hrs)); } catch {}
                  }}
                  className="text-xs font-bold px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                >
                  <option value={4}>Every 4h</option>
                  <option value={8}>Every 8h</option>
                  <option value={12}>Every 12h</option>
                  <option value={24}>Every 24h</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  {isOverdue ? (
                    <p className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Check-in overdue! Tap below to confirm you&apos;re safe.</span>
                    </p>
                  ) : (
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Next check-in due in <span className="text-teal-600 dark:text-teal-400 font-black">{remainingHrs}h {remainingMins}m</span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCheckInNow}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black shrink-0 shadow-sm active:scale-95 transition-all"
                >
                  ✓ I&apos;m OK
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Day-to-Day Activity & Reminder Tracker */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                  Day-to-Day Activities &amp; Reminders ({completedCount}/{activities.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track daily health routines, medications, and errands
                </p>
              </div>
              <div className="w-full sm:w-32 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-teal-600 transition-all duration-300"
                  style={{ width: `${activities.length ? Math.round((completedCount / activities.length) * 100) : 0}%` }}
                />
              </div>
            </div>

            {/* Add Activity Form */}
            <form onSubmit={handleAddActivity} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                placeholder="Add daily task, medicine, or errand..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="sm:col-span-6 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                required
              />
              <select
                value={newTaskCat}
                onChange={(e) => setNewTaskCat(e.target.value as any)}
                className="sm:col-span-3 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="Routine">Routine</option>
                <option value="Health & Meds">Health &amp; Meds</option>
                <option value="Errands">Errands</option>
              </select>
              <input
                type="time"
                value={newTaskTime}
                onChange={(e) => setNewTaskTime(e.target.value)}
                className="sm:col-span-2 px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200"
              />
              <button
                type="submit"
                className="sm:col-span-1 py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs flex items-center justify-center"
                title="Add Activity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'Routine', 'Health & Meds', 'Errands'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActivityFilter(cat)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                    activityFilter === cat
                      ? 'bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Activities List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredActivities.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-xs text-slate-500 dark:text-slate-400">
                  No activities in this category yet.
                </div>
              ) : (
                filteredActivities.map((act) => (
                  <div
                    key={act.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                      act.done
                        ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 opacity-75'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        persistActivities(
                          activities.map((a) => (a.id === act.id ? { ...a, done: !a.done } : a))
                        )
                      }
                      className="flex items-center gap-3 text-left flex-1 min-w-0"
                    >
                      <CheckCircle2
                        className={`w-5 h-5 shrink-0 ${
                          act.done ? 'text-teal-600 dark:text-teal-400' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className={`text-xs font-bold truncate ${act.done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                          {act.title}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          {act.time} • {act.category}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => persistActivities(activities.filter((a) => a.id !== act.id))}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {subView === 'medical' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Medical ID Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-rose-600" />
              <span>Medical ID (In Case of Emergency)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={medicalId.fullName}
                  onChange={(e) => persistMedicalId({ ...medicalId, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Blood Type</label>
                <select
                  value={medicalId.bloodType}
                  onChange={(e) => persistMedicalId({ ...medicalId, bloodType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Allergies</label>
                <input
                  type="text"
                  placeholder="e.g. Penicillin, Peanuts, None"
                  value={medicalId.allergies}
                  onChange={(e) => persistMedicalId({ ...medicalId, allergies: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Current Medications</label>
                <input
                  type="text"
                  placeholder="e.g. Metformin 500mg, Inhaler"
                  value={medicalId.medications}
                  onChange={(e) => persistMedicalId({ ...medicalId, medications: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Medical Conditions / Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Asthma, Diabetes, Doctor contact"
                  value={medicalId.conditions}
                  onChange={(e) => persistMedicalId({ ...medicalId, conditions: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Trusted Emergency Contacts */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-orange-600" />
              <span>Trusted Emergency Contacts ({contacts.length})</span>
            </h3>

            <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
              <input
                type="text"
                placeholder="Contact Name"
                value={newContactName}
                onChange={(e) => setNewContactName(e.target.value)}
                className="sm:col-span-4 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
                required
              />
              <input
                type="text"
                placeholder="Relation"
                value={newContactRel}
                onChange={(e) => setNewContactRel(e.target.value)}
                className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={newContactPhone}
                onChange={(e) => setNewContactPhone(e.target.value)}
                className="sm:col-span-4 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                required
              />
              <button
                type="submit"
                className="sm:col-span-1 py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black flex items-center justify-center"
                title="Add Contact"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2">
              {contacts.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-xs text-slate-500 dark:text-slate-400">
                  Add family or close friends above for 1-tap SOS calling and SMS alerts.
                </div>
              ) : (
                contacts.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-black text-slate-900 dark:text-white">{c.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {c.relation} • {c.phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${c.phone}`}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1"
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`sms:${c.phone}?body=${encodeURIComponent(buildSosMessage())}`}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white font-bold"
                      >
                        SOS SMS
                      </a>
                      <button
                        type="button"
                        onClick={() => persistContacts(contacts.filter((x) => x.id !== c.id))}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {subView === 'firstaid' && (
        <div className="space-y-3">
          {FIRST_AID_GUIDES.map((g) => {
            const isOpen = expandedGuide === g.id;
            return (
              <div
                key={g.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setExpandedGuide(isOpen ? null : g.id)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left"
                >
                  <span className="font-black text-sm text-slate-900 dark:text-white">{g.title}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <ol className="px-5 pb-5 space-y-2 list-decimal list-inside text-xs text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
                    {g.steps.map((s, idx) => (
                      <li key={idx} className="leading-relaxed">{s}</li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
