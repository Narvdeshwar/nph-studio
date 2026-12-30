'use client';

import { AlertTriangle, Building2, CheckCircle2, ExternalLink, QrCode, ShieldCheck, Store } from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';
import { evaluateCompliance, getDaysSinceUpdate } from '@/data/pharmacyDemoData';
import { SaasNavTab } from './SaasSidebar';

interface SaasStoreTableProps {
  stores: PharmacyProfile[];
  selectedStoreId: string;
  onSelectStore: (id: string) => void;
  onNavigate: (tab: SaasNavTab) => void;
}

export function SaasStoreTable({ stores, selectedStoreId, onSelectStore, onNavigate }: SaasStoreTableProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <div className="border-b border-slate-200/80 px-3 py-2.5 flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#1B1B1B] flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#005EA2]" />
          Registered Pharmacies
        </h3>
        <span className="text-[11px] text-slate-500">Click a row to manage</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Pharmacy</th>
              <th className="px-3 py-2.5 font-semibold">Type</th>
              <th className="px-3 py-2.5 font-semibold">Drug Licence</th>
              <th className="px-3 py-2.5 font-semibold">Stock Freshness</th>
              <th className="px-3 py-2.5 font-semibold">Readiness</th>
              <th className="px-3 py-2.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {stores.map((store) => {
              const checks = evaluateCompliance(store);
              const score = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100);
              const days = getDaysSinceUpdate(store.stockLastUpdated);
              const isSelected = store.id === selectedStoreId;

              return (
                <tr key={store.id} onClick={() => onSelectStore(store.id)} className={`cursor-pointer transition ${isSelected ? 'bg-[#EFF6FB]' : 'hover:bg-[#EFF6FB]/40'}`}>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold text-[#1B1B1B] flex items-center gap-2">
                      {store.pharmacyName}
                      {isSelected && <span className="rounded-lg bg-[#005EA2] px-2 py-0.5 text-[10px] font-semibold text-white">Active</span>}
                    </div>
                    <div className="text-xs text-slate-500">{store.district}, UP</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {store.type === 'hospital' ? <Building2 className="h-3 w-3 text-[#005EA2]" /> : <Store className="h-3 w-3 text-[#005EA2]" />}
                      {store.type === 'hospital' ? 'Hospital' : 'Retail'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-700">{store.form20Number}</td>
                  <td className="px-3 py-2.5 text-xs">
                    <span className={`font-medium ${days <= 7 ? 'text-[#00833D]' : 'text-[#936F00]'}`}>
                      {days === 0 ? 'Today' : `${days}d ago`} ({store.stock.length} SKUs)
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center gap-1 rounded-xl px-2 py-0.5 text-xs font-semibold ${score === 100 ? 'bg-[#ECFDF3] text-[#00833D]' : 'bg-[#FEF9E7] text-[#936F00]'}`}>
                      {score === 100 ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                      {score}%
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right space-x-1.5 whitespace-nowrap">
                    <a href={`/pharmacy-compliance/p/${store.slug}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#1B1B1B] hover:bg-slate-50">
                      <ExternalLink className="h-3 w-3" />Portal
                    </a>
                    <button type="button" onClick={(e) => { e.stopPropagation(); onSelectStore(store.id); onNavigate('qr'); }} className="inline-flex items-center gap-1 rounded-xl bg-[#005EA2] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#004C84] cursor-pointer">
                      <QrCode className="h-3 w-3" />QR
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
