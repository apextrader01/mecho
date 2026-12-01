'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PHASE1_CITIES, CityHub, findCityByName } from '../lib/cities';
import { compressImageFile } from '../lib/compressImage';
import { detectDeviceLocation, LocationData } from '../lib/location';
import {
  MapPin,
  Search,
  Navigation,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  UserCheck,
  Globe,
  Camera
} from 'lucide-react';

interface CustomerOnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

export default function CustomerOnboardingModal({ isOpen, onComplete }: CustomerOnboardingModalProps) {
  const { user, lang, setLang, userCoords, setUserCoords, updateProfile } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedCity, setSelectedCity] = useState<CityHub>(() =>
    findCityByName(userCoords?.city || 'Bangalore')
  );
  const [selectedArea, setSelectedArea] = useState<string>(userCoords?.area || 'Current Area');
  const [areaSearch, setAreaSearch] = useState('');
  const [landmark, setLandmark] = useState('');
  const [locating, setLocating] = useState(false);
  const [detectedLoc, setDetectedLoc] = useState<LocationData | null>(null);
  const [locError, setLocError] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredAreas = selectedCity.areas.filter((a) =>
    a.toLowerCase().includes(areaSearch.toLowerCase().trim())
  );

  const handleFinish = () => {
    const useGps = detectedLoc && detectedLoc.area === selectedArea;
    const fullAddress = landmark.trim()
      ? `${landmark.trim()}, ${selectedArea}, ${selectedCity.name}`
      : useGps
      ? detectedLoc.address
      : `${selectedArea}, ${selectedCity.name}`;

    setUserCoords({
      lat: useGps ? detectedLoc.lat : selectedCity.lat,
      lng: useGps ? detectedLoc.lng : selectedCity.lng,
      address: fullAddress,
      city: useGps ? detectedLoc.city : selectedCity.name,
      area: selectedArea
    });
    onComplete();
  };

  const handleDetectGps = async () => {
    setLocating(true);
    setLocError(null);
    try {
      const loc = await detectDeviceLocation();
      setDetectedLoc(loc);
      setUserCoords(loc);
      const matchedCity = findCityByName(loc.city);
      if (matchedCity) {
        setSelectedCity(matchedCity);
      }
      setSelectedArea(loc.area);
      if (!landmark) {
        setLandmark(loc.address);
      }
    } catch (err: any) {
      setLocError('Could not access device GPS. Please check location permissions.');
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-2xl w-full max-h-[90dvh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20">
              Welcome to ShortEdge • Step {step} of 2
            </span>
            <span className="text-xs font-bold text-orange-100">
              {user?.name || 'New Member'}
            </span>
          </div>
          <h2 className="text-xl font-black mt-2 flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            <span>
              {step === 1
                ? 'Personalize Your Super-App Experience'
                : 'Choose Your City & Available Locality'}
            </span>
          </h2>
          <p className="text-xs text-orange-100 mt-1">
            {step === 1
              ? 'Confirm your language and home landmark for faster doorstep arrivals.'
              : 'Select from our Phase 1 Top 10 Cities. You can change your location anytime.'}
          </p>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {step === 1 ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label className="relative w-12 h-12 rounded-2xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center overflow-hidden cursor-pointer shrink-0 group" title="Add Profile Photo">
                    {user?.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserCheck className="w-6 h-6" />
                    )}
                    <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Camera className="w-4 h-4 text-white" />
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const compressed = await compressImageFile(file, 320, 0.78);
                        await updateProfile({ avatarUrl: compressed });
                      }}
                    />
                  </label>
                  <div className="text-xs">
                    <p className="font-black text-emerald-900">Account Created Successfully!</p>
                    <p className="text-emerald-700 mt-0.5">
                      Signed in as <strong>{user?.name || 'Customer'}</strong> ({user?.phone || ''})
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 hidden sm:inline">Tap icon to add photo</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-orange-500" />
                  <span>Preferred App Language</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`p-3 rounded-2xl border text-left text-xs font-bold transition-all ${
                      lang === 'en'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    🇬🇧 English (Default)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('hi')}
                    className={`p-3 rounded-2xl border text-left text-xs font-bold transition-all ${
                      lang === 'hi'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    🇮🇳 हिन्दी (Hindi)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  House / Flat / Street Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Flat 302, Green Park Apartments, Near Metro..."
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* 1-Tap Current Location GPS Fetcher */}
              <div className="p-4 rounded-2xl bg-orange-50/90 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Navigation className={`w-4 h-4 text-orange-600 dark:text-orange-400 ${locating ? 'animate-spin' : ''}`} />
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      Live Delivery Location
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDetectGps}
                    disabled={locating}
                    className="px-3.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-[11px] shadow-sm flex items-center gap-1.5 active:scale-95 transition-all"
                  >
                    <span>{locating ? 'Detecting GPS...' : '📍 Fetch Current Location'}</span>
                  </button>
                </div>

                {detectedLoc ? (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/80 text-xs flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-emerald-900 dark:text-emerald-200">
                        {detectedLoc.address}
                      </p>
                      <p className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                        ✓ High accuracy GPS coordinates locked for instant doorstep dispatches &amp; deliveries
                      </p>
                    </div>
                  </div>
                ) : locError ? (
                  <p className="text-[11px] text-red-600 font-bold">{locError}</p>
                ) : (
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Auto-detects your current neighborhood so fuel runners, mechanics, and food couriers reach you immediately.
                  </p>
                )}
              </div>

              {detectedLoc ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setUserCoords(detectedLoc);
                      onComplete();
                    }}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm &amp; Start Exploring</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                  >
                    <span>Or Choose City Manually</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-black text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg"
                >
                  <span>Next: Choose Your City &amp; Locality</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Top 10 Cities */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                    1. Available Cities (Phase 1 — Top 10)
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectGps}
                    disabled={locating}
                    className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
                  >
                    <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                    <span>{locating ? 'Detecting GPS...' : '📍 Use GPS Location'}</span>
                  </button>
                </div>

                {detectedLoc && (
                  <div className="mb-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-xs flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-extrabold text-emerald-900 dark:text-emerald-200 truncate">
                        GPS Locked: {detectedLoc.address}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUserCoords(detectedLoc);
                        onComplete();
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-black text-xs shrink-0 hover:bg-emerald-500 shadow-sm"
                    >
                      Use &amp; Enter
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {PHASE1_CITIES.map((c) => {
                    const active = selectedCity.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedCity(c);
                          setSelectedArea(c.defaultArea);
                          setAreaSearch('');
                        }}
                        className={`px-3 py-2 rounded-2xl text-xs font-extrabold border text-left transition-all ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 shadow'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-orange-400'
                        }`}
                      >
                        <span className="block truncate">{c.name}</span>
                        <span className={`text-[9px] block truncate ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                          {c.areas.length} areas
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* All Areas in Selected City */}
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2">
                  2. Select Locality in {selectedCity.name}
                </label>
                <div className="relative mb-2.5">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={areaSearch}
                    onChange={(e) => setAreaSearch(e.target.value)}
                    placeholder={`Search area in ${selectedCity.name}...`}
                    className="w-full pl-10 pr-4 py-2 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                  {filteredAreas.map((area) => {
                    const isPicked = selectedArea === area;
                    return (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setSelectedArea(area)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border text-left flex items-center justify-between gap-1 ${
                          isPicked
                            ? 'bg-orange-50 border-orange-500 text-orange-800'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-orange-300'
                        }`}
                      >
                        <span className="truncate">{area}</span>
                        {isPicked && <CheckCircle2 className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Confirm {selectedArea}, {selectedCity.name} &amp; Start</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
