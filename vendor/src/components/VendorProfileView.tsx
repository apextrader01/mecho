'use client';

import React, { useState } from 'react';
import { useVendorAuth } from '../context/VendorAuthContext';
import {
  Building2,
  MapPin,
  Compass,
  Phone,
  Mail,
  ShieldCheck,
  Clock,
  Sparkles,
  Zap,
  Save,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Upload,
  Globe,
  Share2,
  Car,
  Truck,
  Package,
  Layers,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import {
  KycDocEntry,
  detectSpecialtyKey
} from '../lib/kycRequirements';
import { PHASE1_CITIES } from '../lib/cities';
import { detectDeviceLocation } from '../lib/location';
import ThemeAndFontToggle from './ThemeAndFontToggle';
import { InstagramIcon, YoutubeIcon, FacebookIcon } from './SocialIcons';
import { VENDOR_SUPPORTED_LANGUAGES } from '../lib/i18n';

interface VendorProfileViewProps {
  onOpenLogin: () => void;
}

export default function VendorProfileView({ onOpenLogin }: VendorProfileViewProps) {
  const {
    vendor,
    logout,
    updateSettings,
    submitVerification,
    toggleOnline,
    toggleEmergency247,
    lang,
    setLang,
    t
  } = useVendorAuth();

  const [businessName, setBusinessName] = useState(vendor?.businessName || '');
  const [city, setCity] = useState(vendor?.city || 'Bangalore');
  const [address, setAddress] = useState(vendor?.address || '');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(vendor?.serviceRadiusKm || 15);
  const [dayRunnerFee, setDayRunnerFee] = useState(vendor?.dayRunnerFee || 150);
  const [nightRunnerFee, setNightRunnerFee] = useState(vendor?.nightRunnerFee || 250);
  const [instagramUrl, setInstagramUrl] = useState(vendor?.instagramUrl || '');
  const [youtubeUrl, setYoutubeUrl] = useState(vendor?.youtubeUrl || '');
  const [facebookUrl, setFacebookUrl] = useState(vendor?.facebookUrl || '');
  const [websiteUrl, setWebsiteUrl] = useState(vendor?.websiteUrl || '');
  const [idProofNumber, setIdProofNumber] = useState(vendor?.idProofNumber || '');
  const [kycDocumentUrl, setKycDocumentUrl] = useState(vendor?.kycDocumentUrl || '');
  const [deliveryModel, setDeliveryModel] = useState<string>(
    (vendor as any)?.deliveryModel || 'shortedge_runner'
  );
  const [saving, setSaving] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submittingKyc, setSubmittingKyc] = useState(false);
  const [kycMsg, setKycMsg] = useState<string | null>(null);

  const currentLang = VENDOR_SUPPORTED_LANGUAGES.find(l => l.code === lang) || VENDOR_SUPPORTED_LANGUAGES[0];

  const handleDetectGps = async () => {
    setDetectingGps(true);
    setStatusMsg(null);
    try {
      const loc = await detectDeviceLocation();
      setAddress(loc.address);
      setCity(loc.city);
      setStatusMsg(`📍 Shop location updated to GPS: ${loc.address}`);
    } catch (err) {
      setStatusMsg('Could not detect GPS. Please ensure location is enabled.');
    } finally {
      setDetectingGps(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const res = await updateSettings({
      businessName,
      city,
      address,
      serviceRadiusKm: Number(serviceRadiusKm),
      dayRunnerFee: Number(dayRunnerFee),
      nightRunnerFee: Number(nightRunnerFee),
      instagramUrl: instagramUrl || undefined,
      youtubeUrl: youtubeUrl || undefined,
      facebookUrl: facebookUrl || undefined,
      websiteUrl: websiteUrl || undefined,
      idProofNumber: idProofNumber || undefined,
      kycDocumentUrl: kycDocumentUrl || undefined
    });

    setSaving(false);
    if (res.success) {
      setStatusMsg('Workshop configuration updated successfully!');
    } else {
      setStatusMsg(res.error || 'Failed to update settings');
    }
  };

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idProofNumber && !kycDocumentUrl) {
      setKycMsg('Please provide either an ID Proof Number or Document URL');
      return;
    }

    setSubmittingKyc(true);
    setKycMsg(null);

    const res = await submitVerification({
      idProofNumber,
      kycDocumentUrl
    });

    setSubmittingKyc(false);
    if (res.success) {
      setKycMsg('KYC documents submitted for admin review!');
    } else {
      setKycMsg(res.error || 'Failed to submit verification');
    }
  };

  if (!vendor) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center space-y-4 animate-in fade-in">
        <div className="w-16 h-16 rounded-3xl bg-slate-800 text-orange-400 flex items-center justify-center text-3xl mx-auto">
          🛵
        </div>
        <h2 className="text-xl font-black text-white">Partner Access Required</h2>
        <p className="text-xs text-slate-400">
          Sign in to your ShortEdge Partner account to manage dispatches, service coverage, and payouts.
        </p>
        <button
          onClick={onOpenLogin}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-extrabold text-xs shadow-lg active:scale-95 transition-all"
        >
          Sign In to Partner Portal →
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-16 animate-in fade-in duration-150">
      {/* 1. Partner Header Banner (Zomato Partner Style) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 p-0.5 shadow-lg flex items-center justify-center text-white text-2xl font-black">
              {vendor.businessName ? vendor.businessName.slice(0, 2).toUpperCase() : 'SE'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-black text-xl text-white tracking-tight">
                  {vendor.businessName}
                </h2>
                {vendor.kycStatus === 'VERIFIED' ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Verified Partner
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {vendor.kycStatus || 'KYC Pending'}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 mt-1">
                <span>📍 {vendor.city} • {vendor.address}</span>
                <span>⭐ {vendor.rating || 4.8} / 5.0 ({vendor.reviewCount || 142} ratings)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Operational Status Switches */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-between">
            <div>
              <span className="font-extrabold text-xs text-white block">Online / Taking Orders</span>
              <span className="text-[10px] text-slate-400 block">Receive live dispatches and orders</span>
            </div>
            <button
              onClick={() => toggleOnline(!vendor.isOnline)}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                vendor.isOnline ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                  vendor.isOnline ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-between">
            <div>
              <span className="font-extrabold text-xs text-white block">24/7 Emergency Siren</span>
              <span className="text-[10px] text-slate-400 block">Audio alerts for urgent roadside dispatches</span>
            </div>
            <button
              onClick={() => toggleEmergency247(!vendor.is24x7Emergency)}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                vendor.is24x7Emergency ? 'bg-red-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                  vendor.is24x7Emergency ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-orange-950/40 border border-orange-800 text-xs font-semibold text-orange-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* 2. Workshop & Coverage Settings Form */}
      <form onSubmit={handleSaveSettings} className="bg-slate-900 rounded-3xl p-5 border border-slate-800 shadow-sm space-y-4">
        <h3 className="font-black text-xs uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-800 flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-orange-400" />
          <span>Workshop Profile &amp; Dispatch Reach</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Business / Workshop Name</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Operating City</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              {PHASE1_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.state})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-bold text-slate-300">Workshop / Hub Address</label>
            <button
              type="button"
              onClick={handleDetectGps}
              disabled={detectingGps}
              className="text-[11px] font-bold text-orange-400 flex items-center gap-1 hover:underline"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{detectingGps ? 'Detecting...' : 'Detect GPS Address'}</span>
            </button>
          </div>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            required
          />
        </div>

        {/* Dispatch Coverage Slider (Up to 100 km) */}
        <div className="pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-1.5">
            <span>Service Dispatch Coverage Radius</span>
            <div className="flex items-center gap-1.5">
              <span className="text-orange-400 font-extrabold text-sm">{serviceRadiusKm} km</span>
              {serviceRadiusKm <= 10 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Hyperlocal
                </span>
              )}
              {serviceRadiusKm > 10 && serviceRadiusKm <= 30 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/20 text-sky-400 border border-sky-500/30">
                  City Hub
                </span>
              )}
              {serviceRadiusKm > 30 && serviceRadiusKm <= 60 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Greater Metro (50 km)
                </span>
              )}
              {serviceRadiusKm > 60 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-500/20 text-purple-400 border border-purple-500/30">
                  Intercity / Heavy Cargo (100 km)
                </span>
              )}
            </div>
          </div>
          <input
            type="range"
            min="3"
            max="100"
            step="1"
            value={serviceRadiusKm}
            onChange={(e) => setServiceRadiusKm(parseInt(e.target.value))}
            className="w-full accent-orange-500 cursor-pointer h-2 bg-slate-700 rounded-lg"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-medium mt-1">
            <span>3 km</span>
            <span>15 km (Hub)</span>
            <span>35 km (City)</span>
            <span>50 km (Metro)</span>
            <span className="text-orange-400 font-bold">100 km (Cargo/Intercity)</span>
          </div>

          <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto pb-0.5">
            <span className="text-[10px] text-slate-400 shrink-0 font-medium">Quick Select:</span>
            {[5, 15, 30, 50, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setServiceRadiusKm(preset)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                  serviceRadiusKm === preset
                    ? 'bg-orange-500 text-white shadow-sm ring-1 ring-orange-400'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                }`}
              >
                {preset} km
              </button>
            ))}
          </div>
        </div>

        {/* Pricing & Callout Rates */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Day Runner / Visit Fee (₹)</label>
            <input
              type="number"
              value={dayRunnerFee}
              onChange={(e) => setDayRunnerFee(parseFloat(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Night Emergency Fee (₹)</label>
            <input
              type="number"
              value={nightRunnerFee}
              onChange={(e) => setNightRunnerFee(parseFloat(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-md active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Updating Settings...' : 'Save Configuration'}</span>
          </button>
        </div>
      </form>

      {/* 3. KYC Document Verification Section */}
      <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 shadow-sm space-y-3.5">
        <h3 className="font-black text-xs uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-800 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Partner Verification &amp; KYC Audit</span>
        </h3>

        {kycMsg && (
          <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200">
            {kycMsg}
          </div>
        )}

        <form onSubmit={handleSubmitKyc} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Aadhar / PAN / Driving License Number</label>
              <input
                type="text"
                placeholder="e.g. ABCDE1234F"
                value={idProofNumber}
                onChange={(e) => setIdProofNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Document / Shop Photo Link</label>
              <input
                type="text"
                placeholder="https://..."
                value={kycDocumentUrl}
                onChange={(e) => setKycDocumentUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submittingKyc}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{submittingKyc ? 'Submitting...' : 'Submit Documents for Verification'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 4. App Preferences (Dark/Light & Language) */}
      <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 shadow-sm space-y-4">
        <h3 className="font-black text-xs uppercase tracking-wider text-slate-400">
          App Preferences &amp; Display
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <span className="font-black text-xs text-white block">Theme &amp; Font Size</span>
            <span className="text-[11px] text-slate-400 block">Switch light/dark AMOLED mode</span>
          </div>
          <ThemeAndFontToggle />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="font-black text-xs text-white block">Partner App Language</span>
            <span className="text-[11px] text-slate-400 block">Current: {currentLang.nativeLabel} ({currentLang.label})</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {VENDOR_SUPPORTED_LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                  lang === l.code
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {l.nativeLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Sign Out Button */}
      <button
        onClick={logout}
        className="w-full py-3.5 rounded-2xl bg-red-950/40 hover:bg-red-950/70 border border-red-900 text-red-400 font-black text-xs transition-all flex items-center justify-center gap-2 active:scale-98"
      >
        <LogOut className="w-4 h-4" />
        <span>Sign Out of Partner Portal</span>
      </button>
    </div>
  );
}
