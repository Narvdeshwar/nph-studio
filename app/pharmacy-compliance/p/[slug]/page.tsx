'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';
import { DEMO_HOSPITAL_PHARMACY, DEMO_RETAIL_PHARMACY } from '@/data/pharmacyDemoData';
import { PublicCompliancePortal } from '@/components/pharmacy/PublicCompliancePortal';

const STORAGE_KEY_STORES = 'up_fsda_saas_stores_v1';
const DEFAULT_STORES: PharmacyProfile[] = [DEMO_RETAIL_PHARMACY, DEMO_HOSPITAL_PHARMACY];

export default function SingleStorePublicPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [store, setStore] = useState<PharmacyProfile | null>(() => {
    return DEFAULT_STORES.find((s) => s.slug === slug) ?? null;
  });
  const [checkedStorage, setCheckedStorage] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_STORES);
        if (saved) {
          const parsed = JSON.parse(saved) as PharmacyProfile[];
          if (Array.isArray(parsed)) {
            const matched = parsed.find((s) => s.slug === slug);
            if (matched) {
              setStore(matched);
            }
          }
        }
      } catch {
        // ignore storage errors
      } finally {
        setCheckedStorage(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [slug]);

  if (!store && checkedStorage) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <AlertCircle className="h-10 w-10 text-slate-400 mx-auto" />
          <h1 className="mt-3 text-lg font-bold text-slate-900">Pharmacy Portal Not Found</h1>
          <p className="mt-1 text-xs text-slate-500">
            No registered pharmacy matches &ldquo;{slug}&rdquo;. Please verify the QR code or URL.
          </p>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-xs text-slate-500">
        Loading pharmacy compliance details...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:py-10">
      <PublicCompliancePortal profile={store} />
    </div>
  );
}
