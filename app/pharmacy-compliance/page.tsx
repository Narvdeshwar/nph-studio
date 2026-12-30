'use client';

import { useEffect, useState } from 'react';
import { PharmacyProfile } from '@/types/pharmacy';
import { DEMO_HOSPITAL_PHARMACY, DEMO_RETAIL_PHARMACY } from '@/data/pharmacyDemoData';
import { PublicCompliancePortal } from '@/components/pharmacy/PublicCompliancePortal';
import { AdminComplianceDashboard } from '@/components/pharmacy/AdminComplianceDashboard';
import { CounterQrStandee } from '@/components/pharmacy/CounterQrStandee';
import { SaasOverview } from '@/components/pharmacy/SaasOverview';
import { SaasBillingPlan } from '@/components/pharmacy/SaasBillingPlan';
import { SaasNavTab, SaasSidebar } from '@/components/pharmacy/SaasSidebar';
import { SaasTopBar } from '@/components/pharmacy/SaasTopBar';

const STORAGE_KEY_STORES = 'up_fsda_saas_stores_v3';
const DEFAULT_STORES: PharmacyProfile[] = [DEMO_RETAIL_PHARMACY, DEMO_HOSPITAL_PHARMACY];

export default function PharmacyComplianceSaasPage() {
  const [stores, setStores] = useState<PharmacyProfile[]>(DEFAULT_STORES);
  const [selectedStoreId, setSelectedStoreId] = useState<string>(DEMO_RETAIL_PHARMACY.id);
  const [activeTab, setActiveTab] = useState<SaasNavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_STORES);
        const loaded = saved ? (JSON.parse(saved) as PharmacyProfile[]) : DEFAULT_STORES;
        if (Array.isArray(loaded) && loaded.length > 0) setStores(loaded);

        const storeParam = new URLSearchParams(window.location.search).get('store');
        const match = storeParam ? loaded.find((s) => s.type === storeParam) : undefined;
        if (match) {
          setSelectedStoreId(match.id);
          setActiveTab('public');
        }
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistStores = (next: PharmacyProfile[]) => {
    setStores(next);
    try { localStorage.setItem(STORAGE_KEY_STORES, JSON.stringify(next)); } catch {}
  };

  const currentProfile = stores.find((s) => s.id === selectedStoreId) ?? stores[0];
  const handleUpdateStore = (u: PharmacyProfile) => persistStores(stores.map((s) => (s.id === u.id ? u : s)));
  const handleAddStore = (n: PharmacyProfile) => { persistStores([...stores, n]); setSelectedStoreId(n.id); setActiveTab('profile'); };
  const handleResetDemo = () => { persistStores(DEFAULT_STORES); setSelectedStoreId(DEMO_RETAIL_PHARMACY.id); };

  return (
    <div className="min-h-screen bg-slate-50 text-[#1B1B1B] flex">
      <aside className="print:hidden hidden md:block w-64 lg:w-72 shrink-0 sticky top-0 h-screen">
        <SaasSidebar stores={stores} currentProfile={currentProfile} activeTab={activeTab} onSelectStore={setSelectedStoreId} onSelectTab={setActiveTab} />
      </aside>

      {mobileMenuOpen && (
        <div className="print:hidden fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">
            <SaasSidebar stores={stores} currentProfile={currentProfile} activeTab={activeTab} onSelectStore={setSelectedStoreId} onSelectTab={setActiveTab} onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <SaasTopBar profile={currentProfile} onOpenMobileMenu={() => setMobileMenuOpen(true)} onOpenQr={() => setActiveTab('qr')} />
        <main className="flex-1 p-3 w-full">
          {activeTab === 'overview' && <SaasOverview stores={stores} selectedStoreId={currentProfile.id} onSelectStore={setSelectedStoreId} onNavigate={setActiveTab} onAddStore={handleAddStore} />}
          {activeTab === 'public' && <PublicCompliancePortal profile={currentProfile} />}
          {activeTab === 'profile' && <AdminComplianceDashboard profile={currentProfile} section="profile" onChange={handleUpdateStore} onResetDemo={handleResetDemo} />}
          {activeTab === 'stock' && <AdminComplianceDashboard profile={currentProfile} section="stock" onChange={handleUpdateStore} onResetDemo={handleResetDemo} />}
          {activeTab === 'qr' && <CounterQrStandee profile={currentProfile} onOpenPublicTab={() => setActiveTab('public')} />}
          {activeTab === 'billing' && <SaasBillingPlan storeCount={stores.length} />}
        </main>
      </div>
    </div>
  );
}
