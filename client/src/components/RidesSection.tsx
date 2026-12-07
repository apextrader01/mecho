'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, hasAuthToken, promptLogin } from '../lib/api';
import { MapPin, Navigation, Clock, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

interface RidesSectionProps {
  onDispatchCreated: (dispatch: any) => void;
}

const RIDE_OPTIONS = [
  {
    id: 'Bike',
    name: 'Bike',
    emoji: '🏍️',
    eta: '3 mins',
    baseFare: 40,
    perKm: 10,
    desc: 'Fastest solo ride • Beat traffic • Helmet provided',
    slug: 'bike-ride',
    vehicleType: 'bike'
  },
  {
    id: 'Scooter',
    name: 'Scooter',
    emoji: '🛵',
    eta: '4 mins',
    baseFare: 40,
    perKm: 11,
    desc: 'Easy city hop • Helmet included • Woman driver available',
    slug: 'scooter-ride',
    vehicleType: 'scooter'
  },
  {
    id: 'Auto',
    name: 'Auto',
    emoji: '🛺',
    eta: '5 mins',
    baseFare: 45,
    perKm: 14,
    desc: '3-Wheeler passenger auto • Up to 3 seats • Metered fare',
    slug: 'auto-ride',
    vehicleType: 'auto'
  },
  {
    id: 'Car / Cab',
    name: 'Car / Cab',
    emoji: '🚗',
    eta: '6 mins',
    baseFare: 99,
    perKm: 16,
    desc: 'AC Hatchback / Sedan • Up to 4 seats • Airport trips',
    slug: 'car-ride',
    vehicleType: 'car'
  }
];

export default function RidesSection({ onDispatchCreated }: RidesSectionProps) {
  const { userCoords } = useAuth();
  const [selectedRide, setSelectedRide] = useState(RIDE_OPTIONS[2]); // Auto default
  const [pickup, setPickup] = useState(userCoords?.address || 'Current Location');
  const [drop, setDrop] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [estimatedDistance, setEstimatedDistance] = useState<number | null>(null);
  const [estimatedFare, setEstimatedFare] = useState<number | null>(null);

  const calculateEstimatedFare = () => {
    if (!estimatedDistance) return null;
    const base = selectedRide.baseFare;
    const perKm = selectedRide.perKm;
    const perMin = 2;
    const minutes = Math.max(5, Math.round(estimatedDistance * 2.5));
    const isNight = new Date().getHours() >= 22 || new Date().getHours() < 6;
    let fare = base + estimatedDistance * perKm + minutes * perMin;
    if (isNight) fare = fare * 1.25;
    return Math.max(selectedRide.baseFare, Math.round(fare * 100) / 100);
  };

  useEffect(() => {
    setEstimatedFare(calculateEstimatedFare());
  }, [estimatedDistance, selectedRide]);

  const handleBookRide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAuthToken()) {
      promptLogin('Please sign in with your mobile number to book a ride.');
      return;
    }
    if (!drop.trim()) {
      setError('Please enter your drop-off destination.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug: selectedRide.slug,
          pickupLatitude: userCoords?.lat || 12.9716,
          pickupLongitude: userCoords?.lng || 77.5946,
          pickupAddress: pickup.trim() || userCoords?.address || 'Current Location',
          dropLatitude: userCoords?.lat || 12.9716,
          dropLongitude: userCoords?.lng || 77.5946,
          dropAddress: drop.trim(),
          requestDetails: {
            rideType: selectedRide.name,
            vehicleType: selectedRide.vehicleType,
            estimatedFare: estimatedFare || selectedRide.baseFare,
            estimatedDistanceKm: estimatedDistance
          }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to book ride');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white rounded-3xl p-5 sm:p-6 shadow-lg border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 mb-2">
            <Sparkles className="w-3 h-3" /> Instant City Rides
          </span>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Bike, Scooter, Auto &amp; Car Rides
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Zero surge pricing • Verified local drivers • Live OTP &amp; GPS tracking
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold bg-white/10 px-3.5 py-2 rounded-2xl border border-white/10 shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>24/7 SOS Protected</span>
        </div>
      </div>

      {/* Booking Card */}
      <form
        onSubmit={handleBookRide}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-5"
      >
        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs font-bold text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Pickup & Drop Inputs */}
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              Pickup Location
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="Enter pickup point"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
              Drop-Off Destination
            </label>
            <div className="relative">
              <Navigation className="w-4 h-4 text-orange-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
                placeholder="Where to? (e.g. Railway Station, Tech Park, Mall)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>
        </div>

        {/* Estimated Distance Input */}
        <div className="space-y-2">
          <label className="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400">
            Estimated Distance (km)
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              step="0.1"
              min="0"
              value={estimatedDistance ?? ''}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setEstimatedDistance(isNaN(v) ? null : v);
              }}
              placeholder="e.g. 5 km"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          {estimatedDistance && estimatedFare !== null && (
            <div className="flex items-center justify-between text-xs font-bold bg-blue-50 dark:bg-blue-950/30 px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-800">
              <span>Estimated Fare</span>
              <span className="text-orange-600 dark:text-orange-400">₹{estimatedFare}</span>
            </div>
          )}
        </div>

        {/* Vehicle Selection */}
        <div className="space-y-2.5">
          <label className="block text-[11px] font-black uppercase text-slate-500 dark:text-slate-400">
            Choose Ride Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RIDE_OPTIONS.map((ride) => {
              const active = selectedRide.id === ride.id;
              const estFare = estimatedDistance ? Math.max(ride.baseFare, Math.round((ride.baseFare + estimatedDistance * ride.perKm + Math.max(5, Math.round(estimatedDistance * 2.5)) * 2) * 100) / 100) : ride.baseFare;
              return (
                <button
                  key={ride.id}
                  type="button"
                  onClick={() => setSelectedRide(ride)}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${
                    active
                      ? 'border-orange-500 bg-orange-50/70 dark:bg-orange-950/40 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-orange-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl sm:text-3xl shrink-0">{ride.emoji}</span>
                    <div className="min-w-0">
                      <div className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{ride.name}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" /> {ride.eta}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {ride.desc}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 font-bold">
                        <span>₹{ride.baseFare} base</span>
                        <span>•</span>
                        <span>₹{ride.perKm}/km</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-black text-base text-slate-900 dark:text-white">
                      ₹{estFare}
                    </span>
                    <span className="block text-[10px] text-slate-400">est.</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !drop.trim()}
          className="w-full py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black text-sm shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
        >
          <span>
            {loading
              ? 'Finding Nearby Driver...'
              : `Book ${selectedRide.name} • ₹${estimatedFare ?? selectedRide.baseFare}`}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
