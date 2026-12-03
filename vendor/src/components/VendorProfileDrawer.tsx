'use client';

import React, { useState, useEffect } from 'react';
import { useVendorAuth } from '../context/VendorAuthContext';
import {
  X,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Building,
  User,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  Save,
  CheckCircle2,
  Clock,
  Sparkles,
  Power,
  Sliders,
  DollarSign,
  AlertTriangle,
  Globe,
  Share2,
  ExternalLink,
  Upload,
  Check,
  FileText,
  Compass
} from 'lucide-react';
import { InstagramIcon, YoutubeIcon, FacebookIcon } from './SocialIcons';
import {
  VENDOR_SPECIALTY_OPTIONS,
  detectSpecialtyKey,
  getRequirementsForSpecialty,
  KycDocEntry
} from '../lib/kycRequirements';
import { PHASE1_CITIES } from '../lib/cities';
import { compressImageFile } from '../lib/compressImage';
import { detectDeviceLocation } from '../lib/location';
import ThemeAndFontToggle from './ThemeAndFontToggle';

interface VendorProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
}

export default function VendorProfileDrawer({ isOpen, onClose, onOpenLogin }: VendorProfileDrawerProps) {
  const {
    vendor,
    logout,
    updateSettings,
    submitVerification,
    toggleOnline,
    toggleEmergency247,
    loginAsVendor,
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
  const [specialtyKey, setSpecialtyKey] = useState<string>(() =>
    detectSpecialtyKey(vendor?.categories, vendor?.businessType)
  );
  const [kycDocsMap, setKycDocsMap] = useState<Record<string, KycDocEntry>>({});
  const [saving, setSaving] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submittingKyc, setSubmittingKyc] = useState(false);
  const [kycMsg, setKycMsg] = useState<string | null>(null);
  const [showKycUploader, setShowKycUploader] = useState(false);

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

  useEffect(() => {
    if (vendor) {
      setBusinessName(vendor.businessName || '');
      setCity(vendor.city || 'Bangalore');
      setAddress(vendor.address || '');
      setServiceRadiusKm(vendor.serviceRadiusKm || 15);
      setDayRunnerFee(vendor.dayRunnerFee || 150);
      setNightRunnerFee(vendor.nightRunnerFee || 250);
      setInstagramUrl(vendor.instagramUrl || '');
      setYoutubeUrl(vendor.youtubeUrl || '');
      setFacebookUrl(vendor.facebookUrl || '');
      setWebsiteUrl(vendor.websiteUrl || '');
      setIdProofNumber(vendor.idProofNumber || '');
      setKycDocumentUrl(vendor.kycDocumentUrl || '');
      setSpecialtyKey(detectSpecialtyKey(vendor.categories, vendor.businessType));
      if (vendor.kycDocuments) {
        try {
          const parsed: KycDocEntry[] = JSON.parse(vendor.kycDocuments);
          const map: Record<string, KycDocEntry> = {};
          for (const entry of parsed) {
            map[entry.key] = entry;
          }
          setKycDocsMap(map);
        } catch {}
      }
    }
  }, [vendor]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setKycDocumentUrl(reader.result as string);
        setKycMsg(`Document "${file.name}" attached. Click submit to send for verification.`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChecklistFileChange = async (docKey: string, label: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const dataUrl = await compressImageFile(file, 1000, 0.75);
      setKycDocsMap((prev) => ({
        ...prev,
        [docKey]: {
          ...(prev[docKey] || { key: docKey, label }),
          key: docKey,
          label,
          fileUrl: dataUrl,
          fileName: file.name
        }
      }));
      if (!kycDocumentUrl) setKycDocumentUrl(dataUrl);
      setKycMsg(`"${file.name}" compressed & attached for ${label}.`);
    }
  };

  const handleSubmitKyc = async () => {
    const govtIdVal = kycDocsMap['govt_id']?.docNumber?.trim() || idProofNumber.trim();
    if (!govtIdVal) {
      alert('Please enter your Government ID / PAN / Aadhaar number first.');
      return;
    }
    setSubmittingKyc(true);
    setKycMsg(null);

    const reqs = getRequirementsForSpecialty(specialtyKey);
    const entries: KycDocEntry[] = reqs.map((r) => ({
      key: r.key,
      label: r.label,
      docNumber: r.key === 'govt_id' ? govtIdVal : (kycDocsMap[r.key]?.docNumber || ''),
      fileUrl: kycDocsMap[r.key]?.fileUrl || (r.key === 'govt_id' ? kycDocumentUrl : ''),
      fileName: kycDocsMap[r.key]?.fileName
    })).filter((entry) => entry.docNumber || entry.fileUrl);

    const primaryFileUrl =
      kycDocsMap['govt_id']?.fileUrl ||
      entries.find((e) => e.fileUrl)?.fileUrl ||
      kycDocumentUrl ||
      undefined;

    const res = await submitVerification({
      idProofNumber: govtIdVal,
      kycDocumentUrl: primaryFileUrl,
      kycDocuments: JSON.stringify(entries),
      businessName,
      address
    });

    setSubmittingKyc(false);
    if (res.success) {
      setIdProofNumber(govtIdVal);
      setKycMsg('✓ Category documents submitted for Admin Verification!');
    } else {
      setKycMsg(res.error || 'Failed to submit verification request.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const selectedCityObj = PHASE1_CITIES.find(
      (c) => c.name.toLowerCase() === city.trim().toLowerCase() || c.id.toLowerCase() === city.trim().toLowerCase()
    );
    const res = await updateSettings({
      businessName,
      city,
      address,
      latitude: selectedCityObj?.lat,
      longitude: selectedCityObj?.lng,
      serviceRadiusKm,
      dayRunnerFee,
      nightRunnerFee,
      instagramUrl,
      youtubeUrl,
      facebookUrl,
      websiteUrl,
      idProofNumber,
      kycDocumentUrl
    });

    setSaving(false);
    if (res.success) {
      setStatusMsg('Vendor settings & social channels updated successfully!');
    } else {
      setStatusMsg(res.error || 'Failed to update settings');
    }
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="vendor-theme-surface w-screen max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col text-slate-900 dark:text-white">
          {/* Header */}
          <div className="bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white transition-all flex items-center gap-1 active:scale-95"
                title="Go Back"
              >
                <ArrowLeft className="w-4 h-4 text-orange-500 dark:text-orange-400" />
                <span className="text-xs font-bold">Back</span>
              </button>
              <div>
                <h3 className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">Partner Account</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">KYC, Pricing &amp; Documents</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Vendor Profile Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-5 border border-slate-700 shadow-sm relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                    {vendor?.businessName?.charAt(0) || 'V'}
                  </div>
                  <div>
                    <h4 className="font-black text-lg text-white tracking-tight flex items-center gap-1.5">
                      <span>{vendor?.businessName || 'Loading Partner...'}</span>
                    </h4>
                    <p className="text-xs text-slate-400 font-semibold mt-0.5 flex items-center gap-1">
                      <User className="w-3 h-3 text-orange-400" />
                      <span>{vendor?.user?.name || 'Authorized Partner'}</span>
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{vendor?.user?.phone || 'No phone'}</span>
                    </p>
                  </div>
                </div>

                <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                  vendor?.kycStatus === 'APPROVED'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {vendor?.kycStatus === 'APPROVED' ? '✓ KYC APPROVED' : 'PENDING KYC'}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>Categories: <strong className="text-white">{vendor?.categories}</strong></span>
                <div className="flex items-center gap-2">
                  {vendor?.id && (
                    <span className="font-mono text-[10px] font-black text-sky-300 bg-sky-950/60 px-2 py-0.5 rounded border border-sky-700/50">
                      SA-P-{vendor.id.replace(/-/g, '').slice(0, 10).toUpperCase()}
                    </span>
                  )}
                  <span>{vendor?.city}</span>
                </div>
              </div>

              {/* Verified Social Media Channels */}
              {(vendor?.instagramUrl || vendor?.youtubeUrl || vendor?.facebookUrl || vendor?.websiteUrl) && (
                <div className="mt-3 pt-3 border-t border-slate-800/80">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Verified Customer Channels
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {vendor?.instagramUrl && (
                      <a
                        href={vendor.instagramUrl.startsWith('http') ? vendor.instagramUrl : `https://instagram.com/${vendor.instagramUrl.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-pink-500/15 text-pink-300 border border-pink-500/30 hover:bg-pink-500/25 transition-all"
                      >
                        <InstagramIcon className="w-3.5 h-3.5 text-pink-400" />
                        <span>Instagram</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    )}
                    {vendor?.youtubeUrl && (
                      <a
                        href={vendor.youtubeUrl.startsWith('http') ? vendor.youtubeUrl : `https://youtube.com/@${vendor.youtubeUrl.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 transition-all"
                      >
                        <YoutubeIcon className="w-3.5 h-3.5 text-red-400" />
                        <span>YouTube</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    )}
                    {vendor?.facebookUrl && (
                      <a
                        href={vendor.facebookUrl.startsWith('http') ? vendor.facebookUrl : `https://facebook.com/${vendor.facebookUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30 hover:bg-blue-500/25 transition-all"
                      >
                        <FacebookIcon className="w-3.5 h-3.5 text-blue-400" />
                        <span>Facebook</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    )}
                    {vendor?.websiteUrl && (
                      <a
                        href={vendor.websiteUrl.startsWith('http') ? vendor.websiteUrl : `https://${vendor.websiteUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all"
                      >
                        <Globe className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Portfolio / Site</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Business Verification Card & Submit for Verification */}
            <div className={`rounded-3xl p-5 border shadow-sm space-y-3.5 transition-all ${
              vendor?.kycStatus === 'APPROVED'
                ? 'bg-emerald-950/40 border-emerald-500/50'
                : vendor?.kycStatus === 'PENDING'
                ? 'bg-amber-950/30 border-amber-500/50'
                : 'bg-slate-800/80 border-slate-700'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black ${
                    vendor?.kycStatus === 'APPROVED'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : vendor?.kycStatus === 'PENDING'
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-orange-500/20 text-orange-400'
                  }`}>
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-xs uppercase tracking-wider text-white">
                      Partner Verification & KYC Audit
                    </h5>
                    <p className="text-[11px] text-slate-400">
                      {vendor?.kycStatus === 'APPROVED'
                        ? 'Government ID & Trade Verified by Admin'
                        : vendor?.kycStatus === 'PENDING'
                        ? 'Details submitted — Waiting for Admin Review'
                        : 'Upload shop/trade license details for Admin verification'}
                    </p>
                  </div>
                </div>

                <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                  vendor?.kycStatus === 'APPROVED'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : vendor?.kycStatus === 'PENDING'
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 animate-pulse'
                    : 'bg-red-500/20 text-red-400 border-red-500/40'
                }`}>
                  {vendor?.kycStatus === 'APPROVED'
                    ? '✓ VERIFIED'
                    : vendor?.kycStatus === 'PENDING'
                    ? '⏳ UNDER REVIEW'
                    : 'ACTION NEEDED'}
                </span>
              </div>

              {/* If Approved, show badge & verified credentials */}
              {vendor?.kycStatus === 'APPROVED' && (
                <div className="p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-800/60 text-xs space-y-2 text-emerald-200">
                  <div className="flex items-center gap-1.5 font-black text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Your account is officially verified!</span>
                  </div>
                  <p className="text-[11px] text-emerald-300/80">
                    Customers see your verified green checkmark badge on all bids and quotes.
                  </p>
                  {vendor?.idProofNumber && (
                    <div className="pt-2 border-t border-emerald-800/40 flex items-center justify-between text-[11px]">
                      <span className="text-emerald-400 font-bold">Document ID on file:</span>
                      <span className="font-mono font-bold text-white bg-emerald-900/40 px-2 py-0.5 rounded border border-emerald-700/50">
                        {vendor.idProofNumber}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowKycUploader(!showKycUploader)}
                    className="w-full mt-2 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-700/60 text-emerald-300 text-xs font-bold flex items-center justify-between transition-all active:scale-98"
                  >
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{showKycUploader ? 'Hide Verification Documents' : 'Upload / Manage Verification Documents'}</span>
                    </span>
                    {showKycUploader ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-emerald-400" />}
                  </button>
                </div>
              )}

              {/* Verification Submission Form */}
              {(vendor?.kycStatus !== 'APPROVED' || showKycUploader) && (
                <div className="space-y-3 pt-2 border-t border-slate-700/60">
                  {vendor?.kycStatus === 'PENDING' ? (
                    <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-amber-300">
                        <Clock className="w-4 h-4 text-amber-400" />
                        <span>Verification Details Under Review by Admin</span>
                      </div>
                      <p className="text-[11px] text-amber-300/80">
                        ShortEdge Admin has received your details (ID: <strong className="text-white">{vendor?.idProofNumber || idProofNumber}</strong>). You will be approved shortly!
                      </p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-300">
                      Submit your trade license or government ID to get the verified pro checkmark badge. Admin will review within 24 hours.
                    </p>
                  )}

                  {kycMsg && (
                    <div className="p-2.5 rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-200 text-xs flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-orange-400 shrink-0" />
                      <span>{kycMsg}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Select Your Service / Product Category for Document Checklist
                    </label>
                    <select
                      value={specialtyKey}
                      onChange={(e) => setSpecialtyKey(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      {VENDOR_SPECIALTY_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Dynamic Category-Specific Document Checklist */}
                  <div className="space-y-2.5">
                    {getRequirementsForSpecialty(specialtyKey).map((req) => {
                      const currentEntry = kycDocsMap[req.key];
                      const currentNum =
                        req.key === 'govt_id'
                          ? currentEntry?.docNumber ?? idProofNumber
                          : currentEntry?.docNumber || '';
                      const hasFile = Boolean(currentEntry?.fileUrl || (req.key === 'govt_id' && kycDocumentUrl));

                      return (
                        <div
                          key={req.key}
                          className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700/80 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-bold text-white block">
                                {req.label}{' '}
                                {req.required ? (
                                  <span className="text-orange-400">*</span>
                                ) : (
                                  <span className="text-slate-400 font-normal">(Optional)</span>
                                )}
                              </span>
                              <span className="text-[10px] text-slate-400 block mt-0.5">
                                {req.hint}
                              </span>
                            </div>
                            {hasFile && (
                              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30 shrink-0 flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                Attached
                              </span>
                            )}
                          </div>

                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            {req.needsNumber && (
                              <input
                                type="text"
                                value={currentNum}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (req.key === 'govt_id') setIdProofNumber(val);
                                  setKycDocsMap((prev) => ({
                                    ...prev,
                                    [req.key]: {
                                      ...(prev[req.key] || { key: req.key, label: req.label }),
                                      key: req.key,
                                      label: req.label,
                                      docNumber: val
                                    }
                                  }));
                                }}
                                placeholder={req.numberPlaceholder || 'Enter document number...'}
                                className="flex-1 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder:text-slate-500"
                              />
                            )}
                            <label className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-[11px] font-bold cursor-pointer shrink-0 transition-colors flex items-center justify-center gap-1.5">
                              <Upload className="w-3.5 h-3.5 text-orange-400" />
                              <span>{hasFile ? 'Replace File' : 'Upload Photo / PDF'}</span>
                              <input
                                type="file"
                                accept="image/*,application/pdf"
                                className="hidden"
                                onChange={(e) => handleChecklistFileChange(req.key, req.label, e)}
                              />
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={submittingKyc || !(kycDocsMap['govt_id']?.docNumber?.trim() || idProofNumber.trim() || vendor?.idProofNumber)}
                    onClick={handleSubmitKyc}
                    className="w-full bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-700 hover:to-amber-700 disabled:opacity-50 text-white font-black py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-orange-600/20 active:scale-95 transition-all"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{submittingKyc ? 'Submitting to Admin...' : '🛡️ Submit Details for Admin Verification'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Quick Availability Controls */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => toggleOnline(!vendor?.isOnline)}
                className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  vendor?.isOnline
                    ? 'bg-emerald-950/40 border-emerald-600/50 text-emerald-300'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Power className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-black tracking-wider">
                    {vendor?.isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
                <span className="text-xs font-bold mt-2">
                  {vendor?.isOnline ? 'Accepting Dispatches' : 'Offline (Paused)'}
                </span>
              </button>

              <button
                onClick={() => toggleEmergency247(!vendor?.is24x7Emergency)}
                className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  vendor?.is24x7Emergency
                    ? 'bg-red-950/40 border-red-600/50 text-red-300'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <ShieldAlert className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-black tracking-wider">
                    {vendor?.is24x7Emergency ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <span className="text-xs font-bold mt-2">
                  24/7 Priority Standby
                </span>
              </button>
            </div>

            {/* Status Feedback */}
            {statusMsg && (
              <div className="p-3 rounded-2xl bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{statusMsg}</span>
              </div>
            )}

            {/* Business Settings Form */}
            <form onSubmit={handleSaveSettings} className="bg-slate-800/60 rounded-3xl p-5 border border-slate-700 space-y-3">
              <h5 className="font-extrabold text-xs uppercase tracking-wider text-slate-300">
                Service Radius & Pricing Configuration
              </h5>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Business Name</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Operating City (Phase 1 Hub)</label>
                  <select
                    value={city}
                    onChange={(e) => {
                      const nextCity = e.target.value;
                      setCity(nextCity);
                      const cityObj = PHASE1_CITIES.find((c) => c.name === nextCity);
                      if (cityObj && (!address || PHASE1_CITIES.some((c) => address.includes(c.name)))) {
                        setAddress(`${cityObj.defaultArea}, ${cityObj.name}`);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {PHASE1_CITIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} ({c.state})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Quick Area / Locality</label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setAddress(`${e.target.value}, ${city}`);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Pick an area in {city}...</option>
                    {(PHASE1_CITIES.find((c) => c.name === city)?.areas || []).map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-slate-400">Shop / Workspace Address</label>
                  <button
                    type="button"
                    onClick={handleDetectGps}
                    disabled={detectingGps}
                    className="text-[11px] font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 transition-colors"
                  >
                    <Compass className={`w-3.5 h-3.5 ${detectingGps ? 'animate-spin' : ''}`} />
                    <span>{detectingGps ? 'Detecting GPS...' : '📍 Auto-Detect GPS'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Coverage (km)</label>
                  <input
                    type="number"
                    min="3"
                    max="100"
                    value={serviceRadiusKm}
                    onChange={(e) => setServiceRadiusKm(parseFloat(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Day Fee (₹)</label>
                  <input
                    type="number"
                    value={dayRunnerFee}
                    onChange={(e) => setDayRunnerFee(parseFloat(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Night Fee (₹)</label>
                  <input
                    type="number"
                    value={nightRunnerFee}
                    onChange={(e) => setNightRunnerFee(parseFloat(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold"
                  />
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-1.5 pt-1 overflow-x-auto pb-0.5">
                <span className="text-[10px] text-slate-400 shrink-0 font-medium">Quick Radius:</span>
                {[5, 15, 30, 50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setServiceRadiusKm(preset)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                      serviceRadiusKm === preset
                        ? 'bg-orange-500 text-white shadow-sm ring-1 ring-orange-400'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-700'
                    }`}
                  >
                    {preset} km
                  </button>
                ))}
              </div>

              {/* Delivery Fulfillment Model (Especially for Home Makers & Product Sellers) */}
              <div className="pt-3 border-t border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-slate-300">
                    Order Delivery &amp; Fulfillment Model
                  </label>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-950 text-sky-400 border border-sky-800">
                    Logistics
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-900 border border-sky-700/60 flex items-start gap-2.5">
                    <span className="text-xl">🛵</span>
                    <div>
                      <span className="font-extrabold text-white block">ShortEdge Auto-Dispatch (Local Genie Runners)</span>
                      <p className="text-[11px] text-slate-400 leading-snug">
                        Ideal for Home Makers &amp; Crafters! You only pack the item at home. When you tap "Package Ready", our app automatically assigns the nearest 2-wheeler runner to collect and deliver it to your customer.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Channels & Portfolios (Share with Customers) */}
              <div className="pt-3 border-t border-slate-700/80 space-y-3">
                <div>
                  <h6 className="text-[11px] font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Social Media & Work Portfolios</span>
                  </h6>
                  <p className="text-[10px] text-slate-400">
                    Customers will see your channel links on your bids & quotes to review past work!
                  </p>
                </div>

                {/* Instagram */}
                <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-bold text-pink-400 mb-1">
                    <InstagramIcon className="w-3 h-3" />
                    <span>Instagram Profile / Reels (@handle or URL)</span>
                  </label>
                  <input
                    type="text"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="https://instagram.com/your_handle"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder:text-slate-600"
                  />
                </div>

                {/* YouTube */}
                <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-bold text-red-400 mb-1">
                    <YoutubeIcon className="w-3 h-3" />
                    <span>YouTube Channel / Past Work Videos</span>
                  </label>
                  <input
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://youtube.com/@your_channel"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500 placeholder:text-slate-600"
                  />
                </div>

                {/* Facebook */}
                <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-bold text-blue-400 mb-1">
                    <FacebookIcon className="w-3 h-3" />
                    <span>Facebook Page / Business Page</span>
                  </label>
                  <input
                    type="text"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    placeholder="https://facebook.com/your_page"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-600"
                  />
                </div>

                {/* Website / Portfolio */}
                <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 mb-1">
                    <Globe className="w-3 h-3" />
                    <span>Website / Google Drive / Portfolio Link</span>
                  </label>
                  <input
                    type="text"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourportfolio.com or drive link"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-600"
                  />
                </div>

                {/* Live Customer Preview Pill Badges */}
                {(instagramUrl || youtubeUrl || facebookUrl || websiteUrl) && (
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                      👁️ Customer View Live Preview:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {instagramUrl && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-pink-500/10 text-pink-400 border border-pink-500/20">
                          <InstagramIcon className="w-2.5 h-2.5" /> Instagram
                        </span>
                      )}
                      {youtubeUrl && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                          <YoutubeIcon className="w-2.5 h-2.5" /> YouTube
                        </span>
                      )}
                      {facebookUrl && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          <FacebookIcon className="w-2.5 h-2.5" /> Facebook
                        </span>
                      )}
                      {websiteUrl && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <Globe className="w-2.5 h-2.5" /> Portfolio
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full mt-2 bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Updating Settings...' : 'Save Configuration & Channels'}</span>
              </button>
            </form>

            {/* Display, Theme & Font Scale Settings */}
            <div>
              <h5 className="font-extrabold text-xs uppercase tracking-wider text-slate-400 mb-2">
                Theme & Font Preference
              </h5>
              <div className="bg-slate-900 rounded-2xl p-3.5 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-white block">Visual Appearance</span>
                  <span className="text-[11px] text-slate-400 block">Switch light/dark mode & font scaling</span>
                </div>
                <ThemeAndFontToggle />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="flex-1 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs shadow-sm transition-colors text-center"
            >
              Sign In with Another Account
            </button>

            <button
              onClick={handleLogout}
              className="p-2.5 rounded-2xl bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-400 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
