'use client';

import React, { useState } from 'react';
import { PHASE1_CITIES, CityHub, findCityByName } from '../lib/cities';
import { useAuth } from '../context/AuthContext';
import { X, MapPin, Search, Navigation, CheckCircle2 } from 'lucide-react';
import dynamic from 'next/dynamic';

const LiveMap = dynamic(() => import('./LiveMap'), { ssr: false });

interface CityAreaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CityAreaModal({ isOpen, onClose }: CityAreaModalProps) {
  const { userCoords, setUserCoords } = useAuth();
  const initialCity = findCityByName(userCoords?.city || userCoords?.address);
  const [selectedCity, setSelectedCity] = useState<CityHub>(initialCity);
  const [areaSearch, setAreaSearch] = useState('');
  const [customArea, setCustomArea] = useState('');
  const [locating, setLocating] = useState(false);
  const [showMapPin, setShowMapPin] = useState(false);
  const [pinCoords, setPinCoords] = useState<{ lat: number; lng: number }>({
    lat: initialCity.lat,
    lng: initialCity.lng
  });

  if (!isOpen) return null;

  const filteredAreas = selectedCity.areas.filter((area) =>
    area.toLowerCase().includes(areaSearch.toLowerCase().trim())
  );

  const handleSelectArea = (areaName: string) => {
    setUserCoords({
      lat: selectedCity.lat,
      lng: selectedCity.lng,
      address: `${areaName}, ${selectedCity.name}`,
      city: selectedCity.name,
      area: areaName
    });
    onClose();
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported on this device/browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let detectedCity = selectedCity.name;
        let detectedArea = selectedCity.defaultArea;
        let detectedAddress = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
          );
          if (resp.ok) {
            const data = await resp.json();
            const addr = data.address || {};
            detectedCity =
              addr.city || addr.town || addr.state_district || addr.county || selectedCity.name;
            detectedArea =
              addr.suburb || addr.neighbourhood || addr.road || addr.village || detectedCity;
            detectedAddress = `${detectedArea}, ${detectedCity}`;
          }
        } catch {}

        const matchedHub = findCityByName(detectedCity);
        setSelectedCity(matchedHub);
        setPinCoords({ lat, lng });

        setUserCoords({
          lat,
          lng,
          address: detectedAddress,
          city: detectedCity,
          area: detectedArea
        });
        setLocating(false);
        onClose();
      },
      () => {
        setLocating(false);
        alert('Could not access GPS permission. Please select your area from the list below.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-2xl w-full max-h-[88dvh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300">
              Phase 1 • Top 10 Cities
            </span>
            <h3 className="font-black text-lg text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
              <MapPin className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <span>Select Your City &amp; Locality</span>
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200/70 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Step 1: Top 10 Cities */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2">
              1. Choose City ({PHASE1_CITIES.length} Live Hubs)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {PHASE1_CITIES.map((city) => {
                const active = selectedCity.id === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      setSelectedCity(city);
                      setAreaSearch('');
                    }}
                    className={`px-3 py-2 rounded-2xl text-xs font-extrabold border text-left transition-all ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-orange-400 hover:bg-orange-50/40'
                    }`}
                  >
                    <span className="block truncate">{city.name}</span>
                    <span className={`text-[9px] font-semibold block truncate ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                      {city.areas.length} areas
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Search & All Parts of Selected City */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                2. All Areas in {selectedCity.name} ({filteredAreas.length})
              </label>
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={locating}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{locating ? 'Detecting GPS...' : 'Use Current GPS Location'}</span>
              </button>
            </div>

            <div className="relative mb-3">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={areaSearch}
                onChange={(e) => setAreaSearch(e.target.value)}
                placeholder={`Search any area or part in ${selectedCity.name}...`}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredAreas.map((area) => {
                const isCurrent =
                  userCoords?.city === selectedCity.name && userCoords?.area === area;
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => handleSelectArea(area)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border text-left flex items-center justify-between gap-1 transition-all ${
                      isCurrent
                        ? 'bg-orange-50 border-orange-500 text-orange-800'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-orange-50/50 hover:border-orange-300'
                    }`}
                  >
                    <span className="truncate">{area}</span>
                    {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Locality / Pincode fallback */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customArea.trim()) handleSelectArea(customArea.trim());
            }}
            className="pt-3 border-t border-slate-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={customArea}
              onChange={(e) => setCustomArea(e.target.value)}
              placeholder={`Other locality or pincode in ${selectedCity.name}...`}
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              type="submit"
              disabled={!customArea.trim()}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white text-xs font-black"
            >
              Set Area
            </button>
          </form>

          {/* Interactive Free Live Map Pin-Drop */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setPinCoords({ lat: selectedCity.lat, lng: selectedCity.lng });
                  setShowMapPin(!showMapPin);
                }}
                className="text-xs font-extrabold text-sky-700 hover:text-sky-800 flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{showMapPin ? 'Hide Interactive Map' : '📍 Drop Exact Pin on Free Live Map'}</span>
              </button>
              {showMapPin && (
                <button
                  type="button"
                  onClick={() => {
                    setUserCoords({
                      lat: pinCoords.lat,
                      lng: pinCoords.lng,
                      address: `Pinned Location, ${selectedCity.name}`,
                      city: selectedCity.name,
                      area: selectedCity.defaultArea
                    });
                    onClose();
                  }}
                  className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black"
                >
                  Confirm Pin ({pinCoords.lat.toFixed(3)}, {pinCoords.lng.toFixed(3)})
                </button>
              )}
            </div>
            {showMapPin && (
              <LiveMap
                centerLat={pinCoords.lat}
                centerLng={pinCoords.lng}
                interactivePin={true}
                onPinChange={(lat, lng) => setPinCoords({ lat, lng })}
                heightClass="h-44"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
