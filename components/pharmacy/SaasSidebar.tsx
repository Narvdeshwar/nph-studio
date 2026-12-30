'use client';

import {
  Building2, CreditCard, Eye, FileBadge, FileSpreadsheet,
  LayoutDashboard, QrCode, ShieldCheck, Store, X,
} from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';
import { evaluateCompliance } from '@/data/pharmacyDemoData';

export type SaasNavTab = 'overview' | 'public' | 'profile' | 'stock' | 'qr' | 'billing';

interface SaasSidebarProps {
  stores: PharmacyProfile[];
  currentProfile: PharmacyProfile;
  activeTab: SaasNavTab;
  onSelectStore: (id: string) => void;
  onSelectTab: (tab: SaasNavTab) => void;
  onCloseMobile?: () => void;
}

export function SaasSidebar({
  stores, currentProfile, activeTab, onSelectStore, onSelectTab, onCloseMobile,
}: SaasSidebarProps) {
  const checks = evaluateCompliance(currentProfile);
  const score = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100);
  const navItems: { id: SaasNavTab; label: string; icon: React.ComponentType<{ className?: string }>; href?: string }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'public', label: 'Public Store Page', icon: Eye, href: `/pharmacy-compliance/p/${currentProfile.slug}` },
    { id: 'profile', label: 'Store & Licence', icon: FileBadge },
    { id: 'stock', label: 'Weekly Stock', icon: FileSpreadsheet },
    { id: 'qr', label: 'Counter QR Standee', icon: QrCode },
    { id: 'billing', label: 'Plan & Alerts', icon: CreditCard },
  ];

  return (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/90 p-3">
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#005EA2] text-white"><ShieldCheck className="h-5 w-5" /></div>
            <div><div className="text-sm font-bold text-[#1B1B1B] leading-tight">AushadhiComply</div><div className="text-[11px] text-slate-500">UP FSDA SaaS Portal</div></div>
          </div>
          {onCloseMobile && <button type="button" onClick={onCloseMobile} className="md:hidden text-slate-400 hover:text-slate-600 cursor-pointer"><X className="h-5 w-5" /></button>}
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2.5 space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Pharmacy</label>
          <select
            value={currentProfile.id}
            onChange={(e) => onSelectStore(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#1B1B1B] focus:border-[#005EA2] focus:outline-none cursor-pointer"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>{s.pharmacyName} ({s.type === 'hospital' ? 'Hospital' : 'Retail'})</option>
            ))}
          </select>
          <div className="flex items-center justify-between text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1">
              {currentProfile.type === 'hospital' ? <Building2 className="h-3 w-3 text-[#005EA2]" /> : <Store className="h-3 w-3 text-[#005EA2]" />}
              {currentProfile.type === 'hospital' ? 'Hospital Mode' : 'Retail Mode'}
            </span>
            <span className="font-semibold text-[#00833D]">{score}% Ready</span>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const cls = `flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === item.id ? 'bg-[#005EA2] text-white' : 'text-slate-600 hover:bg-[#EFF6FB] hover:text-[#005EA2]'
            }`;
            return item.href ? (
              <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" onClick={onCloseMobile} className={cls}>
                <span className="flex items-center gap-2.5"><Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span></span>
                <span className="text-[10px] opacity-60">↗</span>
              </a>
            ) : (
              <button key={item.id} type="button" onClick={() => { onSelectTab(item.id); onCloseMobile?.(); }} className={cls}>
                <span className="flex items-center gap-2.5"><Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span></span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-2.5 text-[11px] text-slate-500">
        <div className="flex items-center justify-between font-semibold text-[#1B1B1B]">
          <span>Hospital &amp; Multi-Store</span>
          <span className="rounded-lg bg-[#ECFDF3] px-2 py-0.5 text-[10px] font-semibold text-[#00833D]">Active</span>
        </div>
        <p className="mt-1">{stores.length} of 5 outlets • FSDA/OC/2026-27/3208</p>
      </div>
    </div>
  );
}
