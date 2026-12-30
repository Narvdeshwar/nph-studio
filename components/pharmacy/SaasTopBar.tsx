'use client';

import { Eye, Menu, QrCode } from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';

interface SaasTopBarProps {
  profile: PharmacyProfile;
  onOpenMobileMenu: () => void;
  onOpenQr: () => void;
}

export function SaasTopBar({ profile, onOpenMobileMenu, onOpenQr }: SaasTopBarProps) {
  return (
    <header className="print:hidden shrink-0 flex items-center justify-between border-b border-slate-200/90 bg-white p-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="md:hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <div className="text-sm font-bold text-[#1B1B1B] truncate">{profile.pharmacyName}</div>
          <div className="text-xs text-slate-500 truncate">
            {profile.district}, UP • Form 20: <span className="font-mono">{profile.form20Number}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <a
          href={`/pharmacy-compliance/p/${profile.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1B1B1B] hover:bg-[#EFF6FB] hover:border-[#BFD9EE]"
        >
          <Eye className="h-3.5 w-3.5 text-[#005EA2]" />
          View Public Page ↗
        </a>
        <button
          type="button"
          onClick={onOpenQr}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#005EA2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#004C84] cursor-pointer"
        >
          <QrCode className="h-3.5 w-3.5" />
          Counter QR
        </button>
      </div>
    </header>
  );
}
