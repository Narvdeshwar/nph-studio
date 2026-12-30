'use client';

import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  FileBadge,
  Globe,
  Image as ImageIcon,
  Layers,
  MapPin,
  Phone,
  Pill,
  QrCode,
  Search,
  ShieldCheck,
  Syringe,
  UserCheck,
  X,
} from 'lucide-react';
import { MedicineCategory, PharmacyProfile } from '@/types/pharmacy';
import {
  getDaysSinceUpdate,
  getMedicineImageUrl,
  inferMedicineCategory,
} from '@/data/pharmacyDemoData';

interface PublicCompliancePortalProps {
  profile: PharmacyProfile;
}

export function PublicCompliancePortal({ profile }: PublicCompliancePortalProps) {
  const [activeTab, setActiveTab] = useState<'medicines' | 'products' | 'info'>('medicines');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | MedicineCategory>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [galleryPageSize, setGalleryPageSize] = useState(4);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const computeLayout = () => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;

      // Estimate available height for table rows:
      // Top search bar (~64px) + KPI grid (~145px on lg, ~210px on md) + table header & pagination (~135px) + paddings (~48px)
      const kpiHeight = vw >= 1024 ? 145 : 215;
      const reservedForTable = 64 + kpiHeight + 135 + 48;
      const availableForRows = Math.max(180, vh - reservedForTable);
      const calculatedRows = Math.max(3, Math.min(15, Math.floor(availableForRows / 68)));
      setRowsPerPage(calculatedRows);

      // Estimate gallery items per page based on grid columns and viewport height
      const cols = vw >= 1280 ? 4 : vw >= 1024 ? 3 : vw >= 640 ? 2 : 1;
      const cardRowHeight = vw >= 640 ? 370 : 340;
      const galleryRows = Math.max(1, Math.floor((vh - 210) / cardRowHeight));
      setGalleryPageSize(Math.max(cols, galleryRows * cols));
    };

    computeLayout();
    window.addEventListener('resize', computeLayout);
    return () => window.removeEventListener('resize', computeLayout);
  }, []);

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

  const categorySummary = useMemo(() => {
    const categories: MedicineCategory[] = [
      'Tablet',
      'Capsule',
      'Syrup',
      'Injection',
      'Ointment',
      'Drops',
      'Inhaler',
      'Other',
    ];
    const counts: Record<MedicineCategory, { skus: number; units: number }> = {
      Tablet: { skus: 0, units: 0 },
      Capsule: { skus: 0, units: 0 },
      Syrup: { skus: 0, units: 0 },
      Injection: { skus: 0, units: 0 },
      Ointment: { skus: 0, units: 0 },
      Drops: { skus: 0, units: 0 },
      Inhaler: { skus: 0, units: 0 },
      Other: { skus: 0, units: 0 },
    };

    for (const item of profile.stock) {
      const cat = inferMedicineCategory(item);
      counts[cat].skus += 1;
      counts[cat].units += item.quantity;
    }

    const totalUnits = profile.stock.reduce((sum, item) => sum + item.quantity, 0);

    return {
      totalSkus: profile.stock.length,
      totalUnits,
      categories: categories.map((cat) => ({
        id: cat,
        label: cat === 'Other' || cat === 'Drops' ? cat : `${cat}s`,
        skus: counts[cat].skus,
        units: counts[cat].units,
      })),
    };
  }, [profile.stock]);

  const filteredStock = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return profile.stock.filter((item) => {
      const cat = inferMedicineCategory(item);
      if (selectedCategory !== 'All' && cat !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.brandName.toLowerCase().includes(q) ||
        item.genericName.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [profile.stock, searchQuery, selectedCategory]);

  const totalTablePages = Math.max(1, Math.ceil(filteredStock.length / rowsPerPage));
  const safeTablePage = Math.min(currentPage, totalTablePages);
  const paginatedTableStock = useMemo(() => {
    const start = (safeTablePage - 1) * rowsPerPage;
    return filteredStock.slice(start, start + rowsPerPage);
  }, [filteredStock, safeTablePage, rowsPerPage]);

  const totalGalleryPages = Math.max(1, Math.ceil(filteredStock.length / galleryPageSize));
  const safeGalleryPage = Math.min(currentPage, totalGalleryPages);
  const paginatedGalleryStock = useMemo(() => {
    const start = (safeGalleryPage - 1) * galleryPageSize;
    return filteredStock.slice(start, start + galleryPageSize);
  }, [filteredStock, safeGalleryPage, galleryPageSize]);

  const formattedDate = new Date(profile.stockLastUpdated).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const navTabs = [
    {
      id: 'medicines' as const,
      label: 'Medicines & KPIs',
      count: profile.stock.length,
      icon: Pill,
    },
    {
      id: 'products' as const,
      label: 'Products Gallery',
      count: profile.stock.length,
      icon: ImageIcon,
    },
    {
      id: 'info' as const,
      label: 'Licence, Pharmacist & QR',
      count: null,
      icon: UserCheck,
    },
  ];

  return (
    <div className="w-full md:h-screen md:overflow-hidden">
      <div className="flex flex-col md:flex-row gap-0 items-start md:h-full">
        {/* Left Detailed Sidebar — Flush to Left Window Edge, Full Height, Hidden Scrollbar */}
        <aside className="w-full md:w-72 lg:w-80 shrink-0 md:h-screen md:flex md:flex-col md:overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] border-b md:border-b-0 md:border-r border-slate-200/90 bg-white p-3 space-y-2">
          {/* 1. Top Name of Sidebar */}
          <div className="space-y-1 pb-2 border-b border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#EFF6FB] px-2 py-0.5 text-[10px] font-semibold text-[#005EA2]">
                <ShieldCheck className="h-3 w-3" />
                UP FSDA Verified
              </span>
              <span className="rounded-xl bg-[#005EA2] px-2 py-0.5 text-[10px] font-semibold text-white">
                {profile.type === 'hospital' ? 'Hospital Pharmacy' : 'Retail Store'}
              </span>
            </div>
            <h1 className="text-base font-bold text-[#1B1B1B] leading-snug">
              {profile.pharmacyName}
            </h1>
          </div>

          {/* 2. Navigation Tabs */}
          <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto pb-2 border-b border-slate-100">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition cursor-pointer md:w-full ${
                    isActive
                      ? 'bg-[#005EA2] text-white'
                      : 'text-slate-700 hover:bg-[#EFF6FB] hover:text-[#005EA2]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.count !== null && (
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* 3. Attached Counter QR (98% Sidebar Width) */}
          <div className="hidden md:block pt-2 pb-2 space-y-2 mt-auto">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <QrCode className="h-3.5 w-3.5 text-[#005EA2]" />
                Counter QR Access
              </span>
              <span className="text-[10px] font-medium text-[#005EA2]">Scan to verify</span>
            </div>
            <div className="w-[98%] mx-auto rounded-xl border border-[#BFD9EE] bg-[#F8FAFC] p-2">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`QR Code for ${profile.pharmacyName}`}
                  className="w-full aspect-square rounded-xl bg-white p-2 border border-slate-200/80 object-contain"
                />
              ) : (
                <div className="flex w-full aspect-square items-center justify-center rounded-xl bg-white border border-slate-200/80">
                  <QrCode className="h-8 w-8 text-slate-400" />
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2 w-[98%] mx-auto">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-[#1B1B1B] hover:bg-[#EFF6FB] hover:border-[#BFD9EE] transition cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#00833D]" /> : <Copy className="h-3.5 w-3.5 text-[#005EA2]" />}
                {copied ? 'Copied' : 'Copy URL'}
              </button>
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#005EA2] px-2.5 py-2 text-[11px] font-semibold text-white hover:bg-[#004C84] transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                QR PNG
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area (Flush Top & Attached to Left Sidebar, Fits Viewport Height) */}
        <div className="flex-1 min-w-0 w-full md:h-screen md:flex md:flex-col md:overflow-hidden">
          {/* Top Search & Active View Bar (Attached to Left Sidebar & Flush Top) */}
          <div className="shrink-0 border-b border-slate-200/90 bg-white p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#1B1B1B] flex items-center gap-2">
                {activeTab === 'medicines' && (
                  <>
                    <Building2 className="h-4 w-4 text-[#005EA2]" />
                    <span>
                      Weekly Medicine Stock {profile.type === 'hospital' ? '& PTR / PTC Matrix' : ''}
                    </span>
                  </>
                )}
                {activeTab === 'products' && (
                  <>
                    <ImageIcon className="h-4 w-4 text-[#005EA2]" />
                    <span>Medicine Products Gallery</span>
                  </>
                )}
                {activeTab === 'info' && (
                  <>
                    <UserCheck className="h-4 w-4 text-[#005EA2]" />
                    <span>Drug Licence, Pharmacist &amp; Counter QR Info</span>
                  </>
                )}
              </h2>
              <p className="text-xs text-slate-500">
                {activeTab === 'medicines' && 'Click any dosage KPI below to drill down by medicine type.'}
                {activeTab === 'products' && 'Visual catalog with pack size, stock availability, and pricing.'}
                {activeTab === 'info' && 'Statutory UP FSDA disclosures and scannable counter QR code.'}
              </p>
            </div>

            {activeTab !== 'info' && (
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search brand, generic, type..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs sm:text-sm text-[#1B1B1B] placeholder:text-slate-400 focus:border-[#005EA2] focus:bg-white focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Inner Workspace Padding */}
          <div className="flex-1 min-h-0 flex flex-col p-3 space-y-3">
          {/* TAB 3: Store, Licence, Pharmacist & QR Info */}
          {activeTab === 'info' && (
            <div className="space-y-3">
              {/* Store Address, Timings & Weekly Stock Status */}
              <div className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#005EA2]" />
                    <span className="font-medium text-[#1B1B1B]">{profile.premisesAddress}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-0.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#005EA2]" />
                      {profile.phone}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#005EA2]" />
                      {profile.timings}
                    </span>
                  </div>
                </div>

                <div
                  className={`shrink-0 rounded-xl border px-3 py-2 text-xs ${
                    isFresh
                      ? 'border-[#BFD9EE] bg-[#EFF6FB] text-[#005EA2]'
                      : 'border-[#E6D294] bg-[#FEF9E7] text-[#936F00]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    {isFresh ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{isFresh ? 'Weekly Stock Current' : 'Update Overdue'}</span>
                  </div>
                  <div className="text-[11px] opacity-85 mt-0.5">
                    {formattedDate} • {daysSinceUpdate === 0 ? 'Updated today' : `${daysSinceUpdate}d ago`}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {/* Drug Licence Card */}
                <div className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                  <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <FileBadge className="h-4 w-4 text-[#005EA2]" />
                    <h3 className="text-sm font-bold text-[#1B1B1B]">
                      Drug Licence &amp; Ownership
                    </h3>
                  </div>
                  <dl className="space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Licence Holder</dt>
                      <dd className="font-semibold text-[#1B1B1B] text-right">
                        {profile.licenceHolderName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Form 20 (Retail)</dt>
                      <dd className="font-mono text-xs font-semibold text-[#1B1B1B] bg-slate-100 px-2 py-0.5 rounded-lg">
                        {profile.form20Number}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Form 21 (Sch. C &amp; C1)</dt>
                      <dd className="font-mono text-xs font-semibold text-[#1B1B1B] bg-slate-100 px-2 py-0.5 rounded-lg">
                        {profile.form21Number}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Valid Until</dt>
                      <dd className="font-medium text-[#1B1B1B]">{profile.licenceValidUntil}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Authority</dt>
                      <dd className="font-medium text-[#1B1B1B]">{profile.district}, UP FSDA</dd>
                    </div>
                  </dl>
                </div>

                {/* Registered Pharmacist Card */}
                <div className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-[#005EA2]" />
                      <h3 className="text-sm font-bold text-[#1B1B1B]">Registered Pharmacist(s)</h3>
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {profile.pharmacists.length} Verified
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {profile.pharmacists.map((ph) => (
                      <div
                        key={ph.id}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ph.photoUrl}
                          alt={ph.name}
                          className="h-14 w-14 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-sm text-[#1B1B1B] truncate">{ph.name}</p>
                            {ph.isOnDuty && (
                              <span className="rounded-xl bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-semibold text-[#00833D]">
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
              <div className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-[#005EA2]" />
                      <h3 className="text-sm font-bold text-[#1B1B1B]">
                        Public Website URL &amp; Counter QR Access
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500">
                      Login-free compliance link displayed at the billing counter for customers and UP FSDA Drug Inspectors.
                    </p>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-800 break-all">
                      {publicUrl}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1B1B1B] hover:bg-slate-50 cursor-pointer"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-[#00833D]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copied ? 'URL Copied' : 'Copy Public URL'}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadQr}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#005EA2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#004C84] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Counter QR
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3 shrink-0">
                    {qrDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={qrDataUrl}
                        alt={`QR Code for ${profile.pharmacyName}`}
                        className="h-32 w-32 rounded-xl bg-white p-1.5 border border-slate-200"
                      />
                    ) : (
                      <div className="flex h-32 w-32 items-center justify-center rounded-xl bg-white border border-slate-200 text-xs text-slate-400">
                        <QrCode className="h-6 w-6" />
                      </div>
                    )}
                    <span className="mt-2 text-[11px] font-semibold text-slate-600">
                      Scan for Live Verification
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Products with Image Gallery */}
          {activeTab === 'products' && (
            <div className="flex-1 min-h-0 flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-1.5 shrink-0">
                {(
                  ['All', 'Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Inhaler', 'Other'] as const
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setCurrentPage(1);
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#005EA2] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-[#EFF6FB] hover:text-[#005EA2]'
                    }`}
                  >
                    {cat === 'All' ? 'All Types' : cat === 'Other' || cat === 'Drops' ? cat : `${cat}s`}
                  </button>
                ))}
              </div>

              {paginatedGalleryStock.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500">
                  No products match the current filter.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 flex-1 content-start">
                  {paginatedGalleryStock.map((item) => {
                    const category = inferMedicineCategory(item);
                    const imgSrc = getMedicineImageUrl(item);
                    return (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-xl border border-slate-200/90 bg-white flex flex-col justify-between transition hover:border-[#BFD9EE]"
                      >
                        <div>
                          <div className="relative border-b border-slate-100 bg-[#F8FAFC]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt={item.brandName}
                              className="h-44 sm:h-48 w-full object-contain p-3"
                            />
                            <span className="absolute top-2.5 left-2.5 rounded-xl bg-white/95 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                              {category}
                            </span>
                            <span
                              className={`absolute top-2.5 right-2.5 rounded-xl px-2.5 py-0.5 text-[11px] font-semibold ${
                                item.quantity > 20
                                  ? 'bg-[#00833D] text-white'
                                  : item.quantity > 0
                                    ? 'bg-[#936F00] text-white'
                                    : 'bg-[#B50909] text-white'
                              }`}
                            >
                              {item.quantity > 0 ? `${item.quantity} in stock` : 'Out of stock'}
                            </span>
                          </div>
                          <div className="p-3 space-y-1">
                            <h3 className="font-bold text-sm text-[#1B1B1B]">{item.brandName}</h3>
                            <p className="text-xs text-slate-500">{item.genericName}</p>
                            <p className="text-xs text-slate-500">
                              {item.manufacturer} • {item.packSize}
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-slate-100 bg-slate-50/70 px-3 py-2 flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#1B1B1B] font-mono">
                            MRP: ₹{item.mrp.toFixed(2)}
                          </span>
                          {profile.type === 'hospital' && (
                            <span className="text-[11px] font-mono text-[#005EA2] font-semibold">
                              PTR ₹{(item.ptr ?? 0).toFixed(2)} • PTC ₹{(item.ptc ?? item.mrp).toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Gallery Pagination */}
              <div className="shrink-0 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                <span>
                  Showing {filteredStock.length === 0 ? 0 : (safeGalleryPage - 1) * galleryPageSize + 1}–
                  {Math.min(safeGalleryPage * galleryPageSize, filteredStock.length)} of {filteredStock.length} products
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeGalleryPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1B1B1B] hover:bg-[#EFF6FB] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <span className="px-2 font-semibold text-[#1B1B1B]">
                    Page {safeGalleryPage} / {totalGalleryPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeGalleryPage >= totalGalleryPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalGalleryPages, p + 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1B1B1B] hover:bg-[#EFF6FB] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: Medicines & Stock KPIs */}
          {activeTab === 'medicines' && (
            <div className="flex-1 min-h-0 flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
              {/* Calm Compact Medicine Type KPIs */}
              <div className="shrink-0 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setCurrentPage(1);
                  }}
                  className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    selectedCategory === 'All'
                      ? 'border-[#005EA2] bg-[#EFF6FB] ring-1 ring-[#005EA2]'
                      : 'border-slate-200 bg-slate-50/60 hover:bg-[#EFF6FB]/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span>All Types</span>
                    <Layers className="h-3.5 w-3.5 text-[#005EA2]" />
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-base font-bold text-[#1B1B1B]">{categorySummary.totalSkus} SKUs</span>
                    <span className="text-[11px] text-slate-500">{categorySummary.totalUnits} units</span>
                  </div>
                </button>

                {categorySummary.categories.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(isActive ? 'All' : cat.id);
                        setCurrentPage(1);
                      }}
                      className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                        isActive
                          ? 'border-[#005EA2] bg-[#EFF6FB] ring-1 ring-[#005EA2]'
                          : 'border-slate-200 bg-white hover:bg-[#EFF6FB]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>{cat.label}</span>
                        {cat.id === 'Injection' ? (
                          <Syringe className="h-3.5 w-3.5 text-[#005EA2]" />
                        ) : (
                          <Pill className="h-3.5 w-3.5 text-[#005EA2]" />
                        )}
                      </div>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="text-base font-bold text-[#1B1B1B]">{cat.skus} SKUs</span>
                        <span className="text-[11px] text-slate-500">{cat.units} units</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Drill-Down Indicator */}
              {selectedCategory !== 'All' && (
                <div className="flex items-center justify-between rounded-xl border border-[#BFD9EE] bg-[#EFF6FB] px-3 py-2 text-xs text-[#005EA2]">
                  <span>
                    Filtered by <strong>{selectedCategory}</strong> ({filteredStock.length} item
                    {filteredStock.length === 1 ? '' : 's'})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setCurrentPage(1);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#005EA2] hover:underline cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    Show All
                  </button>
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-x-auto rounded-xl border border-slate-200/90">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5 font-semibold">Brand &amp; Generic</th>
                      <th className="px-3 py-2.5 font-semibold">Type</th>
                      {profile.type === 'hospital' && (
                        <th className="px-3 py-2.5 font-semibold">Manufacturer</th>
                      )}
                      <th className="px-3 py-2.5 font-semibold">Pack</th>
                      <th className="px-3 py-2.5 font-semibold text-right">Stock Qty</th>
                      {profile.type === 'hospital' && (
                        <>
                          <th className="px-3 py-2.5 font-semibold text-right">PTR (₹)</th>
                          <th className="px-3 py-2.5 font-semibold text-right">PTC (₹)</th>
                        </>
                      )}
                      <th className="px-3 py-2.5 font-semibold text-right">MRP (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedTableStock.length === 0 ? (
                      <tr>
                        <td
                          colSpan={profile.type === 'hospital' ? 8 : 5}
                          className="px-3 py-6 text-center text-xs text-slate-500"
                        >
                          No medicines found for the current filter.
                        </td>
                      </tr>
                    ) : (
                      paginatedTableStock.map((item) => {
                        const category = inferMedicineCategory(item);
                        const imgSrc = getMedicineImageUrl(item);
                        return (
                          <tr key={item.id} className="hover:bg-[#EFF6FB]/40 transition-colors">
                            <td className="px-3 py-2.5">
                              <div className="flex items-center gap-3">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={imgSrc}
                                  alt={item.brandName}
                                  className="h-12 w-16 rounded-xl object-contain p-1 border border-slate-200 bg-[#F8FAFC] shrink-0"
                                />
                                <div>
                                  <div className="font-semibold text-[#1B1B1B]">{item.brandName}</div>
                                  <div className="text-xs text-slate-500">{item.genericName}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-2.5 whitespace-nowrap">
                              <span className="rounded-xl bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                                {category}
                              </span>
                            </td>
                            {profile.type === 'hospital' && (
                              <td className="px-3 py-2.5 text-slate-700 text-xs sm:text-sm">
                                {item.manufacturer}
                              </td>
                            )}
                            <td className="px-3 py-2.5 text-slate-600 text-xs sm:text-sm whitespace-nowrap">
                              {item.packSize}
                            </td>
                            <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                              <span
                                className={`inline-block rounded-xl px-2 py-0.5 text-xs ${
                                  item.quantity > 20
                                    ? 'bg-[#ECFDF3] text-[#00833D]'
                                    : item.quantity > 0
                                      ? 'bg-[#FEF9E7] text-[#936F00]'
                                      : 'bg-[#FEF2F2] text-[#B50909]'
                                }`}
                              >
                                {item.quantity > 0 ? `${item.quantity} units` : 'Out of Stock'}
                              </span>
                            </td>
                            {profile.type === 'hospital' && (
                              <>
                                <td className="px-3 py-2.5 text-right font-mono text-slate-700 tabular-nums">
                                  ₹{(item.ptr ?? 0).toFixed(2)}
                                </td>
                                <td className="px-3 py-2.5 text-right font-mono font-semibold text-[#005EA2] tabular-nums">
                                  ₹{(item.ptc ?? item.mrp).toFixed(2)}
                                </td>
                              </>
                            )}
                            <td className="px-3 py-2.5 text-right font-mono font-semibold text-[#1B1B1B] tabular-nums">
                              ₹{item.mrp.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Auto-Height Table Pagination Footer */}
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                <span>
                  Showing {filteredStock.length === 0 ? 0 : (safeTablePage - 1) * rowsPerPage + 1}–
                  {Math.min(safeTablePage * rowsPerPage, filteredStock.length)} of {filteredStock.length} items
                  <span className="hidden sm:inline text-slate-400"> ({rowsPerPage} rows/page auto-fit)</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeTablePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1B1B1B] hover:bg-[#EFF6FB] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <span className="px-2 font-semibold text-[#1B1B1B]">
                    Page {safeTablePage} / {totalTablePages}
                  </span>
                  <button
                    type="button"
                    disabled={safeTablePage >= totalTablePages}
                    onClick={() => setCurrentPage((p) => Math.min(totalTablePages, p + 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1B1B1B] hover:bg-[#EFF6FB] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="shrink-0 text-[11px] text-slate-400 text-center">
                Statutory Public Disclosure Portal • UP FSDA Circular FSDA/OC/2026-27/3208 • No online medicine sale or promotional ads.
              </p>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
