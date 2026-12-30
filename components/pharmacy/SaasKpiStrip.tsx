'use client';

import { AlertTriangle, Building2, CheckCircle2, Layers } from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';
import { evaluateCompliance, getDaysSinceUpdate } from '@/data/pharmacyDemoData';

export function SaasKpiStrip({ stores }: { stores: PharmacyProfile[] }) {
  const compliantCount = stores.filter((s) => evaluateCompliance(s).every((c) => c.passed)).length;
  const dueSoonCount = stores.filter((s) => getDaysSinceUpdate(s.stockLastUpdated) >= 6).length;
  const totalSkus = stores.reduce((acc, s) => acc + s.stock.length, 0);

  const cards = [
    { label: 'Managed Pharmacies', value: String(stores.length), sub: 'Retail & Hospital outlets', icon: Building2, tone: 'text-[#005EA2]' },
    { label: '100% Compliant', value: `${compliantCount} / ${stores.length}`, sub: 'Ready for DI inspection', icon: CheckCircle2, tone: 'text-[#00833D]' },
    { label: 'Weekly Update Due', value: String(dueSoonCount), sub: 'Stores at ≥ 6 days old', icon: AlertTriangle, tone: dueSoonCount > 0 ? 'text-[#936F00]' : 'text-[#1B1B1B]' },
    { label: 'Published Stock SKUs', value: String(totalSkus), sub: 'Across active portals', icon: Layers, tone: 'text-[#005EA2]' },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div key={c.label} className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{c.label}</span>
              <span className="rounded-lg bg-[#EFF6FB] p-1.5 text-[#005EA2]"><Icon className="h-3.5 w-3.5" /></span>
            </div>
            <div className={`mt-1.5 text-2xl font-bold ${c.tone}`}>{c.value}</div>
            <div className="mt-0.5 text-[11px] text-slate-500">{c.sub}</div>
          </div>
        );
      })}
    </div>
  );
}
