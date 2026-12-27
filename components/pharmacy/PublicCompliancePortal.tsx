'use client';

import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileBadge,
  Globe,
  MapPin,
  Phone,
  QrCode,
  Search,
  ShieldCheck,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';
import { getDaysSinceUpdate } from '@/data/pharmacyDemoData';

interface PublicCompliancePortalProps {
  profile: PharmacyProfile;
}

export function PublicCompliancePortal({ profile }: PublicCompliancePortalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/pharmacy-compliance/p/${profile.slug}`
      : profile.websiteUrl;

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(publicUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [publicUrl]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${profile.slug}-qr.png`;
    link.click();
  };

  const daysSinceUpdate = getDaysSinceUpdate(profile.stockLastUpdated);
  const isFresh = daysSinceUpdate <= 7;

  const filteredStock = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return profile.stock;
    return profile.stock.filter(
      (item) =>
        item.brandName.toLowerCase().includes(q) ||
        item.genericName.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q)
    );
  }, [profile.stock, searchQuery]);

  const formattedDate = new Date(profile.stockLastUpdated).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Statutory Header Card (Solid Single-Color Accent, No Gradient) */}
      <div className="rounded-2xl border border-slate-200 border-t-4 border-t-emerald-600 bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified UP FSDA Public Disclosure
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {profile.pharmacyName}
              </h2>
              <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-semibold text-white">
                {profile.type === 'hospital' ? 'Hospital Pharmacy' : 'Retail Medical Store'}
              </span>
            </div>
            <p className="flex items-start gap-2 text-sm text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>{profile.premisesAddress}</span>
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {profile.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {profile.timings}
              </span>
            </div>
          </div>

          <div
            className={`shrink-0 rounded-xl border px-4 py-3 text-left sm:text-right ${
              isFresh
                ? 'border-emerald-200 bg-white text-emerald-800'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold sm:justify-end">
              {isFresh ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              )}
              {isFresh ? 'Weekly Stock Up to Date' : 'Weekly Update Overdue'}
            </div>
            <div className="mt-1 text-sm font-bold">{formattedDate}</div>
            <div className="text-xs opacity-75">
              {daysSinceUpdate === 0 ? 'Updated today' : `${daysSinceUpdate} day(s) ago`}
            </div>
          </div>
        </div>
      </div>

      {/* Licence + Registered Pharmacist Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Drug Licence Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileBadge className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Drug Licence & Ownership Details</h2>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Licence Holder</dt>
              <dd className="font-semibold text-slate-900 text-right">{profile.licenceHolderName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Form 20 (Retail)</dt>
              <dd className="font-mono text-xs sm:text-sm font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                {profile.form20Number}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Form 21 (Sch. C & C1)</dt>
              <dd className="font-mono text-xs sm:text-sm font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                {profile.form21Number}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Valid Until</dt>
              <dd className="font-medium text-slate-900">{profile.licenceValidUntil}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">District / Authority</dt>
              <dd className="font-medium text-slate-900">{profile.district}, UP FSDA</dd>
            </div>
          </dl>
        </div>

        {/* Registered Pharmacist Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">Registered Pharmacist(s)</h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {profile.pharmacists.length} Verified
            </span>
          </div>
          <div className="space-y-3">
            {profile.pharmacists.map((ph) => (
              <div
                key={ph.id}
                className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ph.photoUrl}
                  alt={ph.name}
                  className="h-14 w-14 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-sm text-slate-900 truncate">{ph.name}</p>
                    {ph.isOnDuty && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        On Duty
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono font-medium text-slate-700 mt-0.5">
                    Reg No: {ph.registrationNumber} ({ph.councilName})
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Shift: {ph.shiftTiming}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Public Website URL & Counter QR Code Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                Public Website URL &amp; Counter QR Access
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Official login-free compliance link displayed at the pharmacy billing counter for customers and UP FSDA Drug Inspectors.
            </p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-mono text-slate-800 break-all">
              {publicUrl}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'URL Copied' : 'Copy Public URL'}
              </button>
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download Counter QR
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-3.5 shrink-0">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR Code for ${profile.pharmacyName}`}
                className="h-32 w-32 rounded-lg bg-white p-1.5 border border-slate-200"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-lg bg-white border border-slate-200 text-xs text-slate-400">
                <QrCode className="h-6 w-6" />
              </div>
            )}
            <span className="mt-2 text-[11px] font-semibold text-slate-600">
              Scan for Live Verification
            </span>
          </div>
        </div>
      </div>

      {/* Weekly Medicine Stock & Pricing Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                Weekly Medicine Stock {profile.type === 'hospital' ? '& PTR / PTC Price Matrix' : ''}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {profile.type === 'hospital'
                ? 'Displaying Manufacturer, Generic Composition, PTR (Purchase Price), PTC (Patient Price) & MRP per UP FSDA Hospital Pharmacy norms.'
                : 'Showing current weekly stock availability and MRP. Updated at least once every 7 days.'}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brand, generic, or mfr..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Brand & Generic</th>
                {profile.type === 'hospital' && <th className="px-4 py-3 font-semibold">Manufacturer</th>}
                <th className="px-4 py-3 font-semibold">Pack</th>
                <th className="px-4 py-3 font-semibold text-right">Stock Qty</th>
                {profile.type === 'hospital' && (
                  <>
                    <th className="px-4 py-3 font-semibold text-right">PTR (₹)</th>
                    <th className="px-4 py-3 font-semibold text-right">PTC (₹)</th>
                  </>
                )}
                <th className="px-4 py-3 font-semibold text-right">MRP (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStock.length === 0 ? (
                <tr>
                  <td
                    colSpan={profile.type === 'hospital' ? 7 : 4}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No medicines match &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              ) : (
                filteredStock.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{item.brandName}</div>
                      <div className="text-xs text-slate-500">{item.genericName}</div>
                    </td>
                    {profile.type === 'hospital' && (
                      <td className="px-4 py-3 text-slate-700 text-xs sm:text-sm">{item.manufacturer}</td>
                    )}
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{item.packSize}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs ${
                          item.quantity > 20
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.quantity > 0
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {item.quantity > 0 ? `${item.quantity} units` : 'Out of Stock'}
                      </span>
                    </td>
                    {profile.type === 'hospital' && (
                      <>
                        <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums">
                          ₹{(item.ptr ?? 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                          ₹{(item.ptc ?? item.mrp).toFixed(2)}
                        </td>
                      </>
                    )}
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      ₹{item.mrp.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] text-slate-400 text-center">
          Statutory Public Disclosure Portal • Strictly for transparency under UP FSDA Circular FSDA/OC/2026-27/3208 • No online medicine sale or promotional ads.
        </p>
      </div>
    </div>
  );
}
