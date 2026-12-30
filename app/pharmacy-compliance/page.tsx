'use client';

import { useEffect, useState } from 'react';
import {
  Building2,
  CreditCard,
  Eye,
  FileBadge,
  FileSpreadsheet,
  LayoutDashboard,
  Menu,
  QrCode,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';
import {
  DEMO_HOSPITAL_PHARMACY,
  DEMO_RETAIL_PHARMACY,
  evaluateCompliance,
} from '@/data/pharmacyDemoData';
import { PublicCompliancePortal } from '@/components/pharmacy/PublicCompliancePortal';
import { AdminComplianceDashboard } from '@/components/pharmacy/AdminComplianceDashboard';
import { CounterQrStandee } from '@/components/pharmacy/CounterQrStandee';
import { SaasOverview } from '@/components/pharmacy/SaasOverview';
import { SaasBillingPlan } from '@/components/pharmacy/SaasBillingPlan';

type NavTab = 'overview' | 'public' | 'profile' | 'stock' | 'qr' | 'billing';

const STORAGE_KEY_STORES = 'up_fsda_saas_stores_v3';
const DEFAULT_STORES: PharmacyProfile[] = [DEMO_RETAIL_PHARMACY, DEMO_HOSPITAL_PHARMACY];

export default function PharmacyComplianceSaasPage() {
  const [stores, setStores] = useState<PharmacyProfile[]>(DEFAULT_STORES);
  const [selectedStoreId, setSelectedStoreId] = useState<string>(DEMO_RETAIL_PHARMACY.id);
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_STORES);
        let loadedStores = DEFAULT_STORES;
        if (saved) {
          const parsed = JSON.parse(saved) as PharmacyProfile[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            loadedStores = parsed;
            setStores(parsed);
          }
        }

        const params = new URLSearchParams(window.location.search);
        const storeParam = params.get('store');
        if (storeParam === 'hospital') {
          const hosp = loadedStores.find((s) => s.type === 'hospital');
          if (hosp) {
            setSelectedStoreId(hosp.id);
            setActiveTab('public');
          }
        } else if (storeParam === 'retail') {
          const ret = loadedStores.find((s) => s.type === 'retail');
          if (ret) {
            setSelectedStoreId(ret.id);
            setActiveTab('public');
          }
        }
      } catch {
        // ignore storage errors
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const persistStores = (next: PharmacyProfile[]) => {
    setStores(next);
    try {
      localStorage.setItem(STORAGE_KEY_STORES, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const currentProfile = stores.find((s) => s.id === selectedStoreId) ?? stores[0];

  const handleUpdateCurrentStore = (updated: PharmacyProfile) => {
    persistStores(stores.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleAddStore = (newStore: PharmacyProfile) => {
    const next = [...stores, newStore];
    persistStores(next);
    setSelectedStoreId(newStore.id);
    setActiveTab('profile');
  };

  const handleResetDemo = () => {
    persistStores(DEFAULT_STORES);
    setSelectedStoreId(DEMO_RETAIL_PHARMACY.id);
  };

  const checks = evaluateCompliance(currentProfile);
  const score = Math.round(
    (checks.filter((c) => c.passed).length / checks.length) * 100
  );

  const publicStoreHref = `/pharmacy-compliance/p/${currentProfile.slug}`;

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    externalHref?: string;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'public', label: 'Public Store Page', icon: Eye, externalHref: publicStoreHref },
    { id: 'profile', label: 'Store & Licence', icon: FileBadge },
    { id: 'stock', label: 'Weekly Stock', icon: FileSpreadsheet },
    { id: 'qr', label: 'Counter QR Standee', icon: QrCode },
    { id: 'billing', label: 'Plan & Alerts', icon: CreditCard },
  ];

  const handleNavClick = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div className="p-3 space-y-3">
        {/* SaaS Brand */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#005EA2] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#1B1B1B] leading-tight">AushadhiComply</div>
              <div className="text-[11px] text-slate-600">UP FSDA SaaS Portal</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tenant / Store Switcher */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Active Pharmacy
          </label>
          <select
            value={currentProfile.id}
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#1B1B1B] focus:border-[#005EA2] focus:outline-none cursor-pointer"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.pharmacyName} ({s.type === 'hospital' ? 'Hospital' : 'Retail'})
              </option>
            ))}
          </select>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 px-0.5">
            <span className="inline-flex items-center gap-1">
              {currentProfile.type === 'hospital' ? (
                <Building2 className="h-3 w-3 text-[#005EA2]" />
              ) : (
                <Store className="h-3 w-3 text-[#005EA2]" />
              )}
              {currentProfile.type === 'hospital' ? 'Hospital Mode' : 'Retail Mode'}
            </span>
            <span className="font-semibold text-[#00833D]">{score}% Ready</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            if (item.externalHref) {
              return (
                <a
                  key={item.id}
                  href={item.externalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  <span className="text-[10px] text-slate-400">↗</span>
                </a>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#005EA2] text-white'
                    : 'text-slate-600 hover:bg-[#EFF6FB] hover:text-[#005EA2]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* SaaS Footer */}
      <div className="border-t border-slate-200 mt-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#1B1B1B]">
            <span>Hospital &amp; Multi-Store</span>
            <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[10px] font-semibold text-[#00833D]">
              Active
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {stores.length} of 5 outlets used • FSDA/OC/2026-27/3208
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop/Tablet Fixed Sidebar (hidden on print) */}
      <aside className="print:hidden hidden md:block w-60 lg:w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="print:hidden fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar (hidden on print) */}
        <header className="print:hidden sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-3 py-3 px-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="text-sm font-bold text-slate-900">
                {currentProfile.pharmacyName}
              </div>
              <div className="text-xs text-slate-500">
                {currentProfile.district}, Uttar Pradesh • Form 20: {currentProfile.form20Number}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={publicStoreHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1B1B1B] hover:bg-[#EFF6FB] hover:border-[#005EA2]"
            >
              <Eye className="h-3.5 w-3.5 text-[#005EA2]" />
              View Public Page ↗
            </a>
            <button
              type="button"
              onClick={() => setActiveTab('qr')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#005EA2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#004C84] cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" />
              Counter QR
            </button>
          </div>
        </header>

        {/* Workspace Content */}
        <main className="flex-1 p-3 w-[98%] mx-auto">
          {activeTab === 'overview' && (
            <SaasOverview
              stores={stores}
              selectedStoreId={currentProfile.id}
              onSelectStore={setSelectedStoreId}
              onNavigate={setActiveTab}
              onAddStore={handleAddStore}
            />
          )}
          {activeTab === 'public' && <PublicCompliancePortal profile={currentProfile} />}
          {activeTab === 'profile' && (
            <AdminComplianceDashboard
              profile={currentProfile}
              section="profile"
              onChange={handleUpdateCurrentStore}
              onResetDemo={handleResetDemo}
            />
          )}
          {activeTab === 'stock' && (
            <AdminComplianceDashboard
              profile={currentProfile}
              section="stock"
              onChange={handleUpdateCurrentStore}
              onResetDemo={handleResetDemo}
            />
          )}
          {activeTab === 'qr' && (
            <CounterQrStandee
              profile={currentProfile}
              onOpenPublicTab={() => setActiveTab('public')}
            />
          )}
          {activeTab === 'billing' && <SaasBillingPlan storeCount={stores.length} />}
        </main>
      </div>
    </div>
  );
}
