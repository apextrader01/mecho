'use client';

import React, { useState, useEffect } from 'react';
import { adminApiRequest } from '../lib/api';
import {
  Building,
  Search,
  Phone,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  Power,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Sliders,
  Globe,
  ExternalLink
} from 'lucide-react';
import { InstagramIcon, YoutubeIcon, FacebookIcon } from './SocialIcons';
import { PHASE1_CITY_NAMES } from '../lib/cities';
import { SHORTEDGE_SERVICES } from '../lib/services';

export default function VendorRosterTab() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [businessFilter, setBusinessFilter] = useState('ALL');

  const loadVendors = async () => {
    try {
      setLoading(true);
      const [res, catRes] = await Promise.all([
        adminApiRequest('/admin/vendors'),
        adminApiRequest('/categories').catch(() => ({ success: false, categories: [] }))
      ]);
      if (res.success && res.vendors) {
        setVendors(res.vendors);
      }
      if (catRes?.success && Array.isArray(catRes.categories)) {
        setAllCategories(catRes.categories);
      }
    } catch (err) {
      console.error('Failed to load vendors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const handleUpdateKyc = async (vendorId: string, status: string) => {
    try {
      const res = await adminApiRequest(`/admin/vendors/${vendorId}/kyc`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      if (res.success) {
        await loadVendors();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update KYC status');
    }
  };

  const businessOptions = Array.from(
    new Set([
      ...SHORTEDGE_SERVICES.map((s) => s.slug),
      ...allCategories.map((c: any) => c.slug).filter(Boolean),
      ...vendors.flatMap((v) =>
        (v.categories || '')
          .split(',')
          .map((c: string) => c.trim())
          .filter(Boolean)
      )
    ])
  ).sort((a, b) => {
    const nameA = SHORTEDGE_SERVICES.find((s) => s.slug === a)?.name || a;
    const nameB = SHORTEDGE_SERVICES.find((s) => s.slug === b)?.name || b;
    return nameA.localeCompare(nameB);
  });

  const filteredVendors = vendors.filter((v) => {
    if (cityFilter !== 'ALL' && (v.city || 'Bangalore').toLowerCase() !== cityFilter.toLowerCase()) {
      return false;
    }
    if (businessFilter !== 'ALL') {
      const vendorCats = (v.categories || '')
        .split(',')
        .map((c: string) => c.trim().toLowerCase());
      if (!vendorCats.includes(businessFilter.toLowerCase())) {
        return false;
      }
    }
    const term = searchTerm.toLowerCase();
    const partnerCode = v.id ? `sa-p-${v.id.replace(/-/g, '').slice(0, 10).toLowerCase()}` : '';
    return (
      v.businessName?.toLowerCase().includes(term) ||
      v.user?.name?.toLowerCase().includes(term) ||
      v.user?.phone?.toLowerCase().includes(term) ||
      v.categories?.toLowerCase().includes(term) ||
      v.city?.toLowerCase().includes(term) ||
      partnerCode.includes(term) ||
      v.id?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center font-black">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Vendor Roster & Fleet Directory</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                {vendors.length} Onboarded
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Coverage radius, day/night runner fees, live 24/7 status & KYC compliance
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {PHASE1_CITY_NAMES.map((city) => (
              <option key={city} value={city}>
                {city === 'ALL' ? 'All 10 City Hubs' : city}
              </option>
            ))}
          </select>
          <select
            value={businessFilter}
            onChange={(e) => setBusinessFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 max-w-[180px]"
          >
            <option value="ALL">All Businesses / Services</option>
            {businessOptions.map((biz) => {
              const matchedService = SHORTEDGE_SERVICES.find((s) => s.slug === biz);
              const label = matchedService
                ? matchedService.name
                : biz.replace(/-/g, ' ').replace(/\b\w/g, (ch: string) => ch.toUpperCase());
              return (
                <option key={biz} value={biz}>
                  {label}
                </option>
              );
            })}
          </select>
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search vendor or shop..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-2 sm:py-1.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 w-full sm:w-64"
            />
          </div>

          <button
            onClick={loadVendors}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
            title="Refresh Vendors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Vendors List & Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 animate-pulse">
            Loading real-time vendor roster...
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No vendors found matching "{searchTerm}"
          </div>
        ) : (
          <>
            {/* Mobile Card Layout (sm:hidden) */}
            <div className="sm:hidden divide-y divide-slate-100">
              {filteredVendors.map((v) => (
                <div key={v.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 text-white font-black text-sm flex items-center justify-center shadow-sm shrink-0">
                        {v.businessName?.charAt(0) || 'V'}
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-900 block text-xs">
                          {v.businessName}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-500 block">
                          ID: SA-P-{v.id.replace(/-/g, '').slice(0, 10).toUpperCase()}
                        </span>
                        <span className="text-[10px] text-slate-500 block truncate max-w-[210px]">
                          {v.address}
                        </span>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                      v.isOnline
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {v.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Owner</span>
                      <span className="font-bold text-slate-800 truncate block">{v.user?.name || 'Owner'}</span>
                      {v.user?.phone && (
                        <a
                          href={`tel:${v.user.phone}`}
                          className="text-sky-600 font-bold flex items-center gap-1 text-[11px] mt-0.5 hover:underline"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{v.user.phone}</span>
                        </a>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Coverage & Pricing</span>
                      <span className="font-bold text-slate-800 block">Radius: {v.serviceRadiusKm} km</span>
                      <span className="text-[10px] text-slate-500 font-mono block">Day: ₹{v.dayRunnerFee} • Night: ₹{v.nightRunnerFee}</span>
                    </div>
                  </div>

                  {/* Vendor Social Channels */}
                  {(v.instagramUrl || v.youtubeUrl || v.facebookUrl || v.websiteUrl) && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-slate-400 font-bold mr-0.5">Channels:</span>
                      {v.instagramUrl && (
                        <a
                          href={v.instagramUrl.startsWith('http') ? v.instagramUrl : `https://instagram.com/${v.instagramUrl.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-pink-50 text-pink-700 hover:bg-pink-100"
                        >
                          <InstagramIcon className="w-2.5 h-2.5" /> IG
                        </a>
                      )}
                      {v.youtubeUrl && (
                        <a
                          href={v.youtubeUrl.startsWith('http') ? v.youtubeUrl : `https://youtube.com/@${v.youtubeUrl.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 hover:bg-red-100"
                        >
                          <YoutubeIcon className="w-2.5 h-2.5" /> YT
                        </a>
                      )}
                      {v.facebookUrl && (
                        <a
                          href={v.facebookUrl.startsWith('http') ? v.facebookUrl : `https://facebook.com/${v.facebookUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 hover:bg-blue-100"
                        >
                          <FacebookIcon className="w-2.5 h-2.5" /> FB
                        </a>
                      )}
                      {v.websiteUrl && (
                        <a
                          href={v.websiteUrl.startsWith('http') ? v.websiteUrl : `https://${v.websiteUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        >
                          <Globe className="w-2.5 h-2.5" /> Web
                        </a>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        v.kycStatus === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : v.kycStatus === 'PENDING'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        KYC: {v.kycStatus}
                      </span>
                      {v.is24x7Emergency && (
                        <span className="text-[9px] font-black text-blue-600 uppercase bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">
                          Express
                        </span>
                      )}
                      {v.idProofNumber && (
                        <span className="text-[10px] text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                          ID: {v.idProofNumber}
                        </span>
                      )}
                    </div>

                    {v.kycStatus !== 'APPROVED' ? (
                      <button
                        onClick={() => handleUpdateKyc(v.id, 'APPROVED')}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] transition-colors flex items-center gap-1 shadow-xs"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verify & Approve</span>
                      </button>
                    ) : (
                      <span className="text-emerald-700 font-bold text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (hidden sm:block) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Business / Shop</th>
                    <th className="px-5 py-3.5">Owner Contact</th>
                    <th className="px-5 py-3.5">Coverage & Pricing</th>
                    <th className="px-5 py-3.5 text-center">Status</th>
                    <th className="px-5 py-3.5 text-right">KYC Compliance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredVendors.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 text-white font-black text-sm flex items-center justify-center shadow-sm">
                            {v.businessName?.charAt(0) || 'V'}
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-900 block text-xs">
                              {v.businessName}
                            </span>
                            <span className="text-[10px] text-slate-500 block truncate max-w-[200px]">
                              {v.address}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 block text-xs">
                            {v.user?.name || 'Owner'}
                          </span>
                          <span className="text-[11px] text-slate-600 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-sky-600" />
                            <span>{v.user?.phone}</span>
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-1 text-[11px]">
                          <span className="text-slate-800 font-semibold block">
                            📍 Radius: <strong>{v.serviceRadiusKm} km</strong>
                          </span>
                          <span className="text-slate-500 block font-mono text-[10px]">
                            Day: ₹{v.dayRunnerFee} • Night: ₹{v.nightRunnerFee}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            v.isOnline
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {v.isOnline ? 'Online' : 'Offline'}
                          </span>
                          {v.is24x7Emergency && (
                            <span className="text-[9px] font-black text-blue-600 uppercase">
                              Express
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            v.kycStatus === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : v.kycStatus === 'PENDING'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {v.kycStatus}
                          </span>

                          {v.kycStatus !== 'APPROVED' && (
                            <button
                              onClick={() => handleUpdateKyc(v.id, 'APPROVED')}
                              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] transition-colors"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
