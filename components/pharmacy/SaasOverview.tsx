'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Plus,
  QrCode,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import { PharmacyProfile, PharmacyType } from '@/types/pharmacy';
import { evaluateCompliance, getDaysSinceUpdate } from '@/data/pharmacyDemoData';

interface SaasOverviewProps {
  stores: PharmacyProfile[];
  selectedStoreId: string;
  onSelectStore: (id: string) => void;
  onNavigate: (tab: 'overview' | 'public' | 'profile' | 'stock' | 'qr' | 'billing') => void;
  onAddStore: (newStore: PharmacyProfile) => void;
}

export function SaasOverview({
  stores,
  selectedStoreId,
  onSelectStore,
  onNavigate,
  onAddStore,
}: SaasOverviewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    pharmacyName: '',
    type: 'retail' as PharmacyType,
    licenceHolderName: '',
    form20Number: '',
    form21Number: '',
    premisesAddress: '',
    district: 'Lucknow',
    phone: '',
    pharmacistName: '',
    pharmacistReg: '',
  });

  const compliantCount = stores.filter((s) =>
    evaluateCompliance(s).every((c) => c.passed)
  ).length;
  const dueSoonCount = stores.filter((s) => getDaysSinceUpdate(s.stockLastUpdated) >= 6).length;
  const totalSkus = stores.reduce((acc, s) => acc + s.stock.length, 0);

  const handleCreateStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pharmacyName.trim()) return;

    const slug = form.pharmacyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const created: PharmacyProfile = {
      id: `store-${Date.now()}`,
      slug: slug || `store-${Date.now()}`,
      type: form.type,
      pharmacyName: form.pharmacyName.trim(),
      licenceHolderName: form.licenceHolderName.trim() || 'Registered Owner',
      form20Number: form.form20Number.trim() || 'UP-20-PENDING',
      form21Number: form.form21Number.trim() || 'UP-21-PENDING',
      licenceValidUntil: '2029-12-31',
      premisesAddress: form.premisesAddress.trim() || `${form.district}, Uttar Pradesh`,
      district: form.district.trim() || 'Lucknow',
      phone: form.phone.trim() || '+91 98000 00000',
      timings: form.type === 'hospital' ? '24 × 7' : '09:00 AM – 10:00 PM',
      websiteUrl: `https://compliance.uppharma.in/p/${slug || 'store'}`,
      stockLastUpdated: new Date().toISOString(),
      pharmacists: [
        {
          id: `ph-${Date.now()}`,
          name: form.pharmacistName.trim() || 'Registered Pharmacist',
          registrationNumber: form.pharmacistReg.trim() || 'UPPC-00000',
          councilName: 'Uttar Pradesh Pharmacy Council',
          shiftTiming: form.type === 'hospital' ? '24 × 7 Shift' : '09:00 AM – 10:00 PM',
          photoUrl:
            'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=240&h=240&fit=crop&crop=face',
          isOnDuty: true,
        },
      ],
      stock: [],
    };

    onAddStore(created);
    setShowAddModal(false);
    setForm({
      pharmacyName: '',
      type: 'retail',
      licenceHolderName: '',
      form20Number: '',
      form21Number: '',
      premisesAddress: '',
      district: 'Lucknow',
      phone: '',
      pharmacistName: '',
      pharmacistReg: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Compliance Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor UP FSDA readiness, weekly stock freshness, and counter QR status across all pharmacies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add New Pharmacy
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold text-slate-500">Managed Pharmacies</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{stores.length}</div>
          <div className="mt-1 text-xs text-slate-500">Retail &amp; Hospital outlets</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold text-slate-500">100% Compliant</div>
          <div className="mt-2 text-2xl font-bold text-emerald-600">
            {compliantCount} / {stores.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Ready for DI inspection</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold text-slate-500">Weekly Update Due</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{dueSoonCount}</div>
          <div className="mt-1 text-xs text-slate-500">Stores at &ge; 6 days old</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold text-slate-500">Published Stock SKUs</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalSkus}</div>
          <div className="mt-1 text-xs text-slate-500">Across active portals</div>
        </div>
      </div>

      {/* Managed Stores Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Your Registered Pharmacies
          </h3>
          <span className="text-xs text-slate-500">Click a store to manage it</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 font-semibold">Pharmacy</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Drug Licence</th>
                <th className="px-5 py-3 font-semibold">Stock Freshness</th>
                <th className="px-5 py-3 font-semibold">Readiness</th>
                <th className="px-5 py-3 font-semibold text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stores.map((store) => {
                const checks = evaluateCompliance(store);
                const passed = checks.filter((c) => c.passed).length;
                const score = Math.round((passed / checks.length) * 100);
                const days = getDaysSinceUpdate(store.stockLastUpdated);
                const isSelected = store.id === selectedStoreId;

                return (
                  <tr
                    key={store.id}
                    onClick={() => onSelectStore(store.id)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 flex items-center gap-2">
                        {store.pharmacyName}
                        {isSelected && (
                          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">{store.district}, UP</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {store.type === 'hospital' ? (
                          <Building2 className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Store className="h-3 w-3 text-emerald-600" />
                        )}
                        {store.type === 'hospital' ? 'Hospital' : 'Retail'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                      {store.form20Number}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          days <= 7 ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {days === 0 ? 'Today' : `${days}d ago`} ({store.stock.length} SKUs)
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          score === 100
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {score === 100 ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <AlertTriangle className="h-3 w-3" />
                        )}
                        {score}%
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                      <a
                        href={`/pharmacy-compliance/p/${store.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Portal
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectStore(store.id);
                          onNavigate('qr');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <QrCode className="h-3 w-3" />
                        QR
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Pharmacy Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900">Add New Pharmacy Outlet</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStore} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Pharmacy Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['retail', 'hospital'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, type: t })}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                        form.type === t
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {t === 'retail' ? 'Retail Medical Store' : 'Hospital Pharmacy (PTR/PTC)'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Pharmacy Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.pharmacyName}
                    onChange={(e) => setForm({ ...form, pharmacyName: e.target.value })}
                    placeholder="e.g. Lifeline Medicos"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Licence Holder Name
                  </label>
                  <input
                    type="text"
                    value={form.licenceHolderName}
                    onChange={(e) => setForm({ ...form, licenceHolderName: e.target.value })}
                    placeholder="Owner / Director"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Form 20 Licence No.
                  </label>
                  <input
                    type="text"
                    value={form.form20Number}
                    onChange={(e) => setForm({ ...form, form20Number: e.target.value })}
                    placeholder="UP-LKO-20-..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Form 21 Licence No.
                  </label>
                  <input
                    type="text"
                    value={form.form21Number}
                    onChange={(e) => setForm({ ...form, form21Number: e.target.value })}
                    placeholder="UP-LKO-21-..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Pharmacist Name
                  </label>
                  <input
                    type="text"
                    value={form.pharmacistName}
                    onChange={(e) => setForm({ ...form, pharmacistName: e.target.value })}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    UPPC Reg. No.
                  </label>
                  <input
                    type="text"
                    value={form.pharmacistReg}
                    onChange={(e) => setForm({ ...form, pharmacistReg: e.target.value })}
                    placeholder="UPPC-XXXXX"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Licensed Premises Address
                </label>
                <input
                  type="text"
                  value={form.premisesAddress}
                  onChange={(e) => setForm({ ...form, premisesAddress: e.target.value })}
                  placeholder="Shop / Hospital Wing, Street, District, UP"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Create Pharmacy Portal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
