'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';
import { SaasKpiStrip } from './SaasKpiStrip';
import { SaasStoreTable } from './SaasStoreTable';
import { AddPharmacyModal } from './AddPharmacyModal';
import { SaasNavTab } from './SaasSidebar';

interface SaasOverviewProps {
  stores: PharmacyProfile[];
  selectedStoreId: string;
  onSelectStore: (id: string) => void;
  onNavigate: (tab: SaasNavTab) => void;
  onAddStore: (newStore: PharmacyProfile) => void;
}

export function SaasOverview({ stores, selectedStoreId, onSelectStore, onNavigate, onAddStore }: SaasOverviewProps) {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#1B1B1B]">Compliance Overview</h2>
          <p className="text-xs text-slate-500">
            Monitor UP FSDA readiness, weekly stock freshness, and counter QR status across all pharmacies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#005EA2] px-3 py-2 text-xs font-semibold text-white hover:bg-[#004C84] cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add New Pharmacy
        </button>
      </div>

      <SaasKpiStrip stores={stores} />
      <SaasStoreTable
        stores={stores}
        selectedStoreId={selectedStoreId}
        onSelectStore={onSelectStore}
        onNavigate={onNavigate}
      />

      {showAddModal && (
        <AddPharmacyModal onClose={() => setShowAddModal(false)} onAdd={onAddStore} />
      )}
    </div>
  );
}
