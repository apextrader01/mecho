'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Fuel,
  Wrench,
  ShieldAlert,
  X,
  MapPin,
  CheckCircle,
  AlertTriangle,
  Clock,
  Pill,
  PackageCheck,
  Truck,
  UserCheck,
  Zap,
  Droplets,
  Camera,
  Upload
} from 'lucide-react';
import { apiRequest, hasAuthToken, promptLogin } from '../lib/api';
import { SERVICE_NAME_TRANSLATIONS } from '../lib/i18n';

export type SosModalType = 'fuel' | 'puncture' | 'pharmacy' | 'genie' | 'truck' | 'passenger_auto' | 'heavy_truck' | 'driver' | 'electrician' | 'plumber' | null;

interface SosSectionProps {
  onDispatchCreated: (dispatch: any) => void;
  sosModal: SosModalType;
  setSosModal: (modal: SosModalType) => void;
}

export default function SosSection({ onDispatchCreated, sosModal, setSosModal }: SosSectionProps) {
  const { t, userCoords, lang } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nearbyPartners, setNearbyPartners] = useState<any[]>([]);
  const [loadingPartners, setLoadingPartners] = useState(false);

  const SOS_SLUG_MAP: Record<Exclude<SosModalType, null>, string> = {
    fuel: 'emergency-fuel',
    puncture: 'roadside-puncture',
    pharmacy: 'emergency-pharmacy',
    genie: 'local-genie',
    truck: 'goods-auto-booking',
    passenger_auto: 'passenger-auto',
    heavy_truck: 'heavy-commercial-truck',
    driver: 'acting-drivers',
    electrician: 'electrician-services',
    plumber: 'plumbing-services'
  };

  useEffect(() => {
    if (!sosModal) return;
    let active = true;
    const slug = SOS_SLUG_MAP[sosModal];
    async function loadPartners() {
      setLoadingPartners(true);
      try {
        const lat = userCoords?.lat || 12.9716;
        const lng = userCoords?.lng || 77.5946;
        const cityParam = userCoords?.city ? `&city=${encodeURIComponent(userCoords.city)}` : '';
        const res = await apiRequest(`/vendor/discover?lat=${lat}&lng=${lng}${cityParam}&categorySlug=${slug}`);
        if (active && res.success) {
          setNearbyPartners(res.vendors || []);
        }
      } catch {
        if (active) setNearbyPartners([]);
      } finally {
        if (active) setLoadingPartners(false);
      }
    }
    loadPartners();
    return () => { active = false; };
  }, [sosModal, userCoords?.lat, userCoords?.lng, userCoords?.city]);

  const renderNearbyPartnersBanner = () => {
    const localList = nearbyPartners.filter((v) => v.withinRadius);
    const displayList = (localList.length > 0 ? localList : nearbyPartners).slice(0, 3);
    return (
      <div className="mt-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-black text-[11px] text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <span>{localList.length > 0 ? '🟢' : '📡'}</span>
            <span>
              {loadingPartners
                ? `Scanning verified pros near ${userCoords?.area || userCoords?.city || 'you'}...`
                : localList.length > 0
                ? `${localList.length} Verified Local Pro${localList.length > 1 ? 's' : ''} near ${userCoords?.area || userCoords?.city || 'you'}`
                : `No dedicated local shop yet in ${userCoords?.area || userCoords?.city || 'this area'} — broadcasting city-wide`}
            </span>
          </span>
        </div>
        {!loadingPartners && displayList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {displayList.map((v) => (
              <span
                key={v.id}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-bold border ${
                  v.isOnline
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <span>{v.isOnline ? '🟢' : '⚪'}</span>
                <span className="truncate max-w-[140px]">{v.businessName}</span>
                <span className="text-slate-400">• {v.distanceKm} km</span>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  };

  // 1. Fuel Assist State
  const [fuelType, setFuelType] = useState<'PETROL' | 'DIESEL'>('PETROL');
  const [liters, setLiters] = useState<number>(3);
  const [vehicleModel, setVehicleModel] = useState('');
  const [notes, setNotes] = useState('');

  // 2. Roadside Puncture State
  const [roadsideIssue, setRoadsideIssue] = useState('Tyre Puncture');
  const [vehicleType, setVehicleType] = useState('Car / Sedan');

  // 3. Emergency Pharmacy State
  const [pharmacyItems, setPharmacyItems] = useState('');
  const [prescriptionPhoto, setPrescriptionPhoto] = useState<string | null>(null);

  // 4. Local Genie State
  const [genieVehicle, setGenieVehicle] = useState<'bike' | 'normal_auto' | 'car' | 'auto' | 'tata_ace' | 'pickup'>('bike');
  const [genieItem, setGenieItem] = useState('');
  const [genieDropAddress, setGenieDropAddress] = useState('');
  const [genieRecipientPhone, setGenieRecipientPhone] = useState('');

  // 5. Mini-Truck & Cargo State
  const [truckType, setTruckType] = useState('Tata Ace / Chota Hathi (1 Ton Mini-Truck)');
  const [truckDropAddress, setTruckDropAddress] = useState('');
  const [truckGoodsType, setTruckGoodsType] = useState('');
  const [truckHelpers, setTruckHelpers] = useState(1);

  // 6. Acting Driver State
  const [driverTransmission, setDriverTransmission] = useState<'Manual' | 'Automatic'>('Manual');
  const [driverTripType, setDriverTripType] = useState('City Hourly (4 Hours - ₹350)');
  const [driverCarModel, setDriverCarModel] = useState('');

  // 7. Electrician State
  const [electricianIssue, setElectricianIssue] = useState('Short Circuit / MCB Tripping');
  const [electricianNotes, setElectricianNotes] = useState('');

  // 8. Plumber State
  const [plumberIssue, setPlumberIssue] = useState('Pipe Burst / Major Leakage');
  const [plumberNotes, setPlumberNotes] = useState('');

  // Submit Handlers
  const handleFuelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug: 'emergency-fuel',
          pickupLatitude: userCoords.lat,
          pickupLongitude: userCoords.lng,
          pickupAddress: userCoords.address,
          requestDetails: { fuelType, liters, vehicleModel, notes }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
        setSosModal(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch fuel runner');
    } finally {
      setLoading(false);
    }
  };

  const handlePunctureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug: 'roadside-puncture',
          pickupLatitude: userCoords.lat,
          pickupLongitude: userCoords.lng,
          pickupAddress: userCoords.address,
          requestDetails: { issue: roadsideIssue, vehicleType, vehicleModel }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
        setSosModal(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch mechanic');
    } finally {
      setLoading(false);
    }
  };

  const handlePharmacySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug: 'emergency-pharmacy',
          pickupLatitude: userCoords.lat,
          pickupLongitude: userCoords.lng,
          pickupAddress: userCoords.address,
          requestDetails: {
            medicines: pharmacyItems,
            prescriptionUploaded: !!prescriptionPhoto,
            urgentDelivery: true
          }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
        setSosModal(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch pharmacy runner');
    } finally {
      setLoading(false);
    }
  };

  const handleGenieSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug: 'genie-pickup-drop',
          pickupLatitude: userCoords.lat,
          pickupLongitude: userCoords.lng,
          pickupAddress: userCoords.address,
          dropAddress: genieDropAddress,
          requestDetails: {
            vehicleType: genieVehicle,
            itemDescription: genieItem,
            recipientPhone: genieRecipientPhone
          }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
        setSosModal(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch Genie runner');
    } finally {
      setLoading(false);
    }
  };

  const handleTruckSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAuthToken()) {
      promptLogin('Please sign in to dispatch a vehicle.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug:
            sosModal === 'passenger_auto'
              ? 'passenger-auto'
              : sosModal === 'heavy_truck'
              ? 'heavy-commercial-truck'
              : 'goods-auto-booking',
          pickupLatitude: userCoords.lat,
          pickupLongitude: userCoords.lng,
          pickupAddress: userCoords.address,
          dropAddress: truckDropAddress,
          requestDetails: {
            vehicleType: truckType,
            goodsType: truckGoodsType,
            helpers: truckHelpers
          }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
        setSosModal(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch mini-truck');
    } finally {
      setLoading(false);
    }
  };

  const handleDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug: 'acting-drivers',
          pickupLatitude: userCoords.lat,
          pickupLongitude: userCoords.lng,
          pickupAddress: userCoords.address,
          requestDetails: {
            transmission: driverTransmission,
            tripType: driverTripType,
            carModel: driverCarModel
          }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
        setSosModal(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch acting driver');
    } finally {
      setLoading(false);
    }
  };

  const handleElectricianSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug: 'electrician-services',
          pickupLatitude: userCoords.lat,
          pickupLongitude: userCoords.lng,
          pickupAddress: userCoords.address,
          requestDetails: {
            issue: electricianIssue,
            notes: electricianNotes
          }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
        setSosModal(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch electrician');
    } finally {
      setLoading(false);
    }
  };

  const handlePlumberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest('/dispatch/request', {
        method: 'POST',
        body: JSON.stringify({
          categorySlug: 'plumbing-services',
          pickupLatitude: userCoords.lat,
          pickupLongitude: userCoords.lng,
          pickupAddress: userCoords.address,
          requestDetails: {
            issue: plumberIssue,
            notes: plumberNotes
          }
        })
      });
      if (res.success && res.dispatch) {
        onDispatchCreated(res.dispatch);
        setSosModal(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch emergency plumber');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ==================================================================== */}
      {/* MODAL 1: EMERGENCY FUEL ASSIST */}
      {/* ==================================================================== */}
      {sosModal === 'fuel' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                  <Fuel className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    {SERVICE_NAME_TRANSLATIONS['emergency-fuel']?.[lang] || (lang === 'hi' ? 'आपातकालीन पेट्रोल/डीजल डिलीवरी' : 'Emergency Highway Fuel Assist')}
                  </h3>
                  <p className="text-xs text-slate-500">Reach-to-Pump Safety Can Delivery</p>
                </div>
              </div>
              <button
                onClick={() => setSosModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNearbyPartnersBanner()}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleFuelSubmit} className="mt-4 space-y-4">
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-800">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Strict Emergency Regulatory Rule:</span>
                </div>
                <p>
                  Fuel delivery is <strong>strictly capped between 2.0 and 5.0 Litres</strong> in PESO-certified safety cans. The partner will upload the official fuel pump receipt photo and verify your 4-digit start OTP upon arrival.
                </p>
              </div>

              {/* Fuel Type Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  {t.fuelType}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFuelType('PETROL')}
                    className={`py-2.5 px-3 rounded-xl font-bold text-xs border text-center transition-all ${
                      fuelType === 'PETROL'
                        ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    ⛽ Petrol (पेट्रोल)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFuelType('DIESEL')}
                    className={`py-2.5 px-3 rounded-xl font-bold text-xs border text-center transition-all ${
                      fuelType === 'DIESEL'
                        ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    🛢️ Diesel (डीजल)
                  </button>
                </div>
              </div>

              {/* Liters Selector */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase">
                    {t.fuelLiters}
                  </label>
                  <span className="text-xs font-black text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">
                    {liters} Litres
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="5"
                  step="0.5"
                  value={liters}
                  onChange={(e) => setLiters(parseFloat(e.target.value))}
                  className="w-full accent-orange-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-semibold px-0.5">
                  <span>2.0L (Min)</span>
                  <span>3.0L</span>
                  <span>4.0L</span>
                  <span>5.0L (Max Capped)</span>
                </div>
              </div>

              {/* Vehicle Model */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {t.vehicleModel}
                </label>
                <input
                  type="text"
                  required
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="e.g. Maruti Swift (KA 03 AB 1234)"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {t.dropGpsPin}
                </label>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-800">{userCoords.address}</p>
                    <p className="text-slate-400 text-[10px]">Lat: {userCoords.lat}, Lng: {userCoords.lng}</p>
                  </div>
                </div>
              </div>

              {/* Fee Notice */}
              <div className="p-3 rounded-xl bg-slate-100 text-slate-700 text-xs space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>Day Runner Service Charge:</span>
                  <span>₹150 (Flat)</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>Night SOS Charge (10 PM - 6 AM):</span>
                  <span>₹250</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>Fuel Cost:</span>
                  <span>Actual Pump Receipt Attached</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold py-3 rounded-2xl shadow-lg shadow-orange-500/25 active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Broadcasting to Nearest Runners...' : '🚨 Request Emergency Fuel Runner'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: 24/7 ROADSIDE PUNCTURE & BREAKDOWN */}
      {/* ==================================================================== */}
      {sosModal === 'puncture' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-red-100 text-red-600">
                  <Wrench className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    {SERVICE_NAME_TRANSLATIONS['roadside-puncture']?.[lang] || (lang === 'hi' ? '24/7 रोडसाइड पंक्चर व मैकेनिक' : '24/7 Roadside & Tyre Puncture Assist')}
                  </h3>
                  <p className="text-xs text-slate-500">Immediate On-Site Mobile Mechanic</p>
                </div>
              </div>
              <button
                onClick={() => setSosModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNearbyPartnersBanner()}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handlePunctureSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Select Issue
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Tyre Puncture', 'Battery Jumpstart', 'Towing Assistance', 'Key Lockout'].map((issue) => (
                    <button
                      key={issue}
                      type="button"
                      onClick={() => setRoadsideIssue(issue)}
                      className={`p-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                        roadsideIssue === issue
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {issue}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Vehicle Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '2-Wheeler', label: t.twoWheeler || '2-Wheeler' },
                    { id: 'Car / Sedan', label: t.carSedan || 'Car / Sedan' },
                    { id: 'SUV / Mini-Truck', label: t.suvTruck || 'SUV / Mini-Truck' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setVehicleType(item.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border text-center transition-all ${
                        vehicleType === item.id
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {t.vehicleModel}
                </label>
                <input
                  type="text"
                  required
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="e.g. Royal Enfield Hunter / Tata Nexon"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {t.dropGpsPin}
                </label>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-800">{userCoords.address}</p>
                    <p className="text-slate-400 text-[10px]">Lat: {userCoords.lat}, Lng: {userCoords.lng}</p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-100 text-slate-700 text-xs">
                Base Visit & Inspection Fee: <strong>₹200</strong>. Includes 4-digit start/end verification OTP.
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-black text-white font-extrabold py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Locating Nearest Mechanics...' : '🚨 Dispatch Mobile Mechanic Now'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: 24/7 EMERGENCY PHARMACY & RUNNER */}
      {/* ==================================================================== */}
      {sosModal === 'pharmacy' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-100 text-rose-600">
                  <Pill className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    Pharmacy & Medicine Delivery
                  </h3>
                  <p className="text-xs text-slate-500">30-Min Delivery from Verified Chemists</p>
                </div>
              </div>
              <button
                onClick={() => setSosModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNearbyPartnersBanner()}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handlePharmacySubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Required Medicines / Emergency Medical Supplies
                </label>
                <textarea
                  required
                  rows={3}
                  value={pharmacyItems}
                  onChange={(e) => setPharmacyItems(e.target.value)}
                  placeholder="e.g. Paracetamol 650, ORS Sachet, Inhaler, Insulin, Baby Care"
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Upload Doctor&apos;s Prescription (Optional / Required for Rx Drugs)
                </label>
                <div className="flex items-center gap-2">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 border-dashed border-rose-300 hover:border-rose-500 bg-rose-50/50 text-rose-700 text-xs font-bold transition-all">
                    <Camera className="w-4 h-4" />
                    <span>{prescriptionPhoto ? 'Prescription Attached ✓' : 'Take Photo / Upload Prescription'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          setPrescriptionPhoto(e.target.files[0].name);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Delivery Destination (GPS Pin)
                </label>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-800">{userCoords.address}</p>
                    <p className="text-slate-400 text-[10px]">Lat: {userCoords.lat}, Lng: {userCoords.lng}</p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>Urgent Pharmacy Runner Fee:</span>
                  <span>₹80</span>
                </div>
                <p className="text-[11px] text-rose-700">
                  Medicines purchased at actual MRP bill. Bill receipt verified with 4-digit completion OTP.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-extrabold py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Assigning Nearest Runner...' : '💊 Dispatch Pharmacy Runner Now'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 4: LOCAL GENIE (PICKUP & DROP) */}
      {/* ==================================================================== */}
      {sosModal === 'genie' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-600">
                  <PackageCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    Local Genie (Pickup & Drop)
                  </h3>
                  <p className="text-xs text-slate-500">Point-to-Point City Courier for Keys, Documents, Tiffins</p>
                </div>
              </div>
              <button
                onClick={() => setSosModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNearbyPartnersBanner()}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleGenieSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Select Delivery Vehicle
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {[
                    {
                      id: 'bike' as const,
                      emoji: '🛵',
                      name: '2-Wheeler Bike Runner',
                      sub: 'Up to 20 kg',
                      fee: '₹40',
                      bestFor: 'Keys, Documents, Dabbas, Pickles'
                    },
                    {
                      id: 'normal_auto' as const,
                      emoji: '🛺',
                      name: 'Normal Auto (Auto Rickshaw)',
                      sub: 'Up to 70 kg • 3 Pax',
                      fee: '₹60',
                      bestFor: 'Cartons, Luggage/Bags, Home Items'
                    },
                    {
                      id: 'car' as const,
                      emoji: '🚗',
                      name: 'Car Boot Delivery',
                      sub: 'Up to 100 kg',
                      fee: '₹120',
                      bestFor: 'Fragile Cakes, Clay Pots, Rainproof'
                    },
                    {
                      id: 'auto' as const,
                      emoji: '🛻',
                      name: '3-Wheeler Goods Auto',
                      sub: 'Up to 500 kg',
                      fee: '₹220',
                      bestFor: 'Paint Cans, Heavy Pots, Appliances'
                    },
                    {
                      id: 'tata_ace' as const,
                      emoji: '🚚',
                      name: 'Tata Ace (Chota Hathi)',
                      sub: 'Up to 1,000 kg',
                      fee: '₹450',
                      bestFor: 'Steel Pipes, Hardware, Shifting'
                    },
                    {
                      id: 'pickup' as const,
                      emoji: '🚛',
                      name: 'Pickup / Maxi Truck',
                      sub: 'Up to 2,500 kg',
                      fee: '₹750',
                      bestFor: 'Industrial Steel, Bulk Wholesale'
                    }
                  ].map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setGenieVehicle(v.id)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        genieVehicle === v.id
                          ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-500 ring-2 ring-amber-500/30 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xl">{v.emoji}</span>
                        <span className="text-xs font-black text-amber-700 dark:text-amber-300 font-mono">From {v.fee}</span>
                      </div>
                      <div className="font-extrabold text-xs text-slate-900 dark:text-white mt-1.5">{v.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{v.sub}</div>
                      <div className="text-[10px] text-amber-900 dark:text-amber-200 font-medium mt-1.5 bg-amber-100/80 dark:bg-amber-900/50 px-2 py-0.5 rounded-lg inline-block">
                        {v.bestFor}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  What should the runner / driver pick up?
                </label>
                <input
                  type="text"
                  required
                  value={genieItem}
                  onChange={(e) => setGenieItem(e.target.value)}
                  placeholder={
                    genieVehicle === 'tata_ace' || genieVehicle === 'pickup'
                      ? 'e.g. Steel pipes, 6 boxes of tiles, timber planks'
                      : genieVehicle === 'auto'
                      ? 'e.g. 4 paint buckets (20L), 2 clay pots, hardware'
                      : genieVehicle === 'car'
                      ? 'e.g. 2-tier celebration cake, delicate ceramic pots'
                      : genieVehicle === 'normal_auto'
                      ? 'e.g. 2 luggage bags, 3 grocery cartons, home supplies'
                      : 'e.g. Homemade pickle jar, keys, laptop charger, documents'
                  }
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Pickup Location (Your Current Pin)
                </label>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{userCoords.address}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Drop-off Address & Destination
                </label>
                <input
                  type="text"
                  required
                  value={genieDropAddress}
                  onChange={(e) => setGenieDropAddress(e.target.value)}
                  placeholder="e.g. Flat 302, Green Glen Layout, Bellandur, Bangalore"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Recipient Contact Phone
                </label>
                <input
                  type="text"
                  required
                  value={genieRecipientPhone}
                  onChange={(e) => setGenieRecipientPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-100 text-slate-700 text-xs flex items-center justify-between">
                <span>
                  Base Rate: <strong>
                    {genieVehicle === 'pickup' ? '₹750' : genieVehicle === 'tata_ace' ? '₹450' : genieVehicle === 'auto' ? '₹220' : genieVehicle === 'car' ? '₹120' : genieVehicle === 'normal_auto' ? '₹60' : '₹40'}
                  </strong> • Verified with 4-digit pickup & drop OTPs
                </span>
                <span className="font-mono text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Live GPS
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-extrabold py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Finding Nearby Genie Runner...' : '📦 Dispatch Genie Runner Now'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 5: MINI-TRUCK & GOODS AUTO */}
      {/* ==================================================================== */}
      {(sosModal === 'truck' || sosModal === 'passenger_auto' || sosModal === 'heavy_truck') && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-600">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    {sosModal === 'passenger_auto'
                      ? 'Passenger Auto Rickshaw on Call'
                      : sosModal === 'heavy_truck'
                      ? 'Heavy Commercial Truck (Tata 407 / 14ft)'
                      : 'Mini-Truck & Goods Auto'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {sosModal === 'passenger_auto'
                      ? 'Instant local city commute, errands & railway/bus drop'
                      : sosModal === 'heavy_truck'
                      ? 'Heavy steel, timber, industrial materials & bulk cargo'
                      : 'Instant Booking for House Shifting, Furniture & Goods'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSosModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNearbyPartnersBanner()}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleTruckSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Choose Transport Fleet & Capacity
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      id: '3-Wheeler Goods Auto (Piaggio Ape - 500kg)',
                      emoji: '🛺',
                      name: '3W Goods Auto',
                      sub: 'Piaggio Ape / Maxima',
                      fee: '₹220',
                      capacity: '500 kg',
                      bestFor: '20L Paint Cans, Pots, Furniture'
                    },
                    {
                      id: 'Tata Ace / Chota Hathi (1 Ton Mini-Truck)',
                      emoji: '🚚',
                      name: 'Tata Ace (1 Ton)',
                      sub: 'Chhota Hathi / Bolero',
                      fee: '₹450',
                      capacity: '1,000 kg',
                      bestFor: 'Steel Rods, Bulk Paint, Shifting'
                    },
                    {
                      id: 'Heavy Commercial Truck (3 Ton - Tata 407 / Eicher)',
                      emoji: '🚛',
                      name: 'Heavy Truck (3 Ton)',
                      sub: 'Tata 407 / 14ft Eicher',
                      fee: '₹750',
                      capacity: '3,000 kg',
                      bestFor: 'Heavy Steel, Wholesale, Industrial'
                    }
                  ].map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setTruckType(v.id)}
                      className={`p-3 rounded-2xl text-left border transition-all ${
                        truckType === v.id
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 ring-2 ring-blue-500/30 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{v.emoji}</span>
                        <span className="text-xs font-black text-blue-700 dark:text-blue-300 font-mono">From {v.fee}</span>
                      </div>
                      <div className="font-extrabold text-xs text-slate-900 dark:text-white mt-1.5">{v.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{v.sub} • {v.capacity}</div>
                      <div className="text-[10px] text-blue-900 dark:text-blue-200 font-semibold mt-1.5 bg-blue-100/80 dark:bg-blue-900/50 px-2 py-0.5 rounded-lg inline-block">
                        {v.bestFor}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase">
                    Goods / Items Description
                  </label>
                  <span className="text-[10px] text-slate-400">Click quick tags below</span>
                </div>
                <input
                  type="text"
                  required
                  value={truckGoodsType}
                  onChange={(e) => setTruckGoodsType(e.target.value)}
                  placeholder="e.g. 10 Steel Pipes (8ft), 4 Paint Cans (20L), 2 Clay Pots"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    'Steel Pipes & TMT Rods',
                    '20L Paint Buckets',
                    'Clay Pots & Ceramics',
                    'House Shifting Furniture',
                    'Cement & Building Tiles',
                    'Bulk Wholesale Cartons'
                  ].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setTruckGoodsType(tag)}
                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-600 text-[11px] font-medium transition-colors"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Drop-off Destination
                </label>
                <input
                  type="text"
                  required
                  value={truckDropAddress}
                  onChange={(e) => setTruckDropAddress(e.target.value)}
                  placeholder="e.g. ITPL Main Road, Whitefield, Bangalore"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Loading Helpers Needed?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { count: 0, label: 'Driver Only (₹0)' },
                    { count: 1, label: '1 Helper (+₹200)' },
                    { count: 2, label: '2 Helpers (+₹400)' }
                  ].map((h) => (
                    <button
                      key={h.count}
                      type="button"
                      onClick={() => setTruckHelpers(h.count)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border text-center transition-all ${
                        truckHelpers === h.count
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Contacting Fleet Drivers...' : '🚚 Dispatch Mini-Truck Driver'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 6: ACTING DRIVERS ON CALL */}
      {/* ==================================================================== */}
      {sosModal === 'driver' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                    Acting Drivers on Call
                  </h3>
                  <p className="text-xs text-slate-500">Verified Professional Drivers for Your Own Car</p>
                </div>
              </div>
              <button
                onClick={() => setSosModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNearbyPartnersBanner()}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleDriverSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Car Transmission
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Manual', 'Automatic'].map((trans) => (
                    <button
                      key={trans}
                      type="button"
                      onClick={() => setDriverTransmission(trans as any)}
                      className={`py-2.5 px-3 rounded-xl font-bold text-xs border text-center transition-all ${
                        driverTransmission === trans
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {trans} Transmission
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Trip Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    'City Hourly (4 Hours - ₹350)',
                    'Night Drop (One-way - ₹250)',
                    'Outstation Return (₹800/day)'
                  ].map((trip) => (
                    <button
                      key={trip}
                      type="button"
                      onClick={() => setDriverTripType(trip)}
                      className={`p-2 rounded-xl text-xs font-bold border text-left transition-all ${
                        driverTripType === trip
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {trip}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Car Make & Model
                </label>
                <input
                  type="text"
                  required
                  value={driverCarModel}
                  onChange={(e) => setDriverCarModel(e.target.value)}
                  placeholder="e.g. Hyundai Creta / Honda City"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Pickup Location & Driver Reporting Point
                </label>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-800">{userCoords.address}</p>
                    <p className="text-slate-400 text-[10px]">Lat: {userCoords.lat}, Lng: {userCoords.lng}</p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Finding Available Drivers...' : '🚗 Book Verified Acting Driver'}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* 7. Emergency Electrician Modal */}
      {sosModal === 'electrician' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-100 dark:border-slate-800 max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    24/7 Electrician & Power Breakdown
                  </h3>
                  <p className="text-xs text-slate-500">20-Min Rapid Arrival • ₹149 Base Inspection</p>
                </div>
              </div>
              <button
                onClick={() => setSosModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNearbyPartnersBanner()}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleElectricianSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Select Electrical Issue
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    'Short Circuit / MCB Tripping',
                    'Switchboard Burning / Sparking',
                    'Fan / Geyser Wiring Issue',
                    'Complete House Blackout'
                  ].map((issue) => (
                    <button
                      key={issue}
                      type="button"
                      onClick={() => setElectricianIssue(issue)}
                      className={`p-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                        electricianIssue === issue
                          ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {issue}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Describe Problem (Optional)
                </label>
                <input
                  type="text"
                  value={electricianNotes}
                  onChange={(e) => setElectricianNotes(e.target.value)}
                  placeholder="e.g. Sparking sound from main distribution box"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Service Address & GPS Location
                </label>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-800">{userCoords.address}</p>
                    <p className="text-slate-400 text-[10px]">Lat: {userCoords.lat}, Lng: {userCoords.lng}</p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-extrabold py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Broadcasting to Nearest Electricians...' : '⚡ Dispatch 24/7 Electrician (₹149)'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 8. Emergency Plumber Modal */}
      {sosModal === 'plumber' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-100 dark:border-slate-800 max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Emergency Plumber & Leak Repair
                  </h3>
                  <p className="text-xs text-slate-500">25-Min Rapid Arrival • ₹149 Base Inspection</p>
                </div>
              </div>
              <button
                onClick={() => setSosModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNearbyPartnersBanner()}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handlePlumberSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Select Plumbing Issue
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    'Pipe Burst / Major Leakage',
                    'Water Pump Motor Not Working',
                    'Tap Broken / Continuous Gush',
                    'Bathroom / Kitchen Drain Choked'
                  ].map((issue) => (
                    <button
                      key={issue}
                      type="button"
                      onClick={() => setPlumberIssue(issue)}
                      className={`p-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                        plumberIssue === issue
                          ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {issue}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Describe Leak / Details (Optional)
                </label>
                <input
                  type="text"
                  value={plumberNotes}
                  onChange={(e) => setPlumberNotes(e.target.value)}
                  placeholder="e.g. Under-sink supply line joint is broken"
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Service Address & GPS Location
                </label>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold text-slate-800">{userCoords.address}</p>
                    <p className="text-slate-400 text-[10px]">Lat: {userCoords.lat}, Lng: {userCoords.lng}</p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-extrabold py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Broadcasting to Nearest Plumbers...' : '🚰 Dispatch Emergency Plumber (₹149)'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
