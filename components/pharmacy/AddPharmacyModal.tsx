'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { PharmacyProfile, PharmacyType } from '@/types/pharmacy';

interface AddPharmacyModalProps {
  onClose: () => void;
  onAdd: (store: PharmacyProfile) => void;
}

export function AddPharmacyModal({ onClose, onAdd }: AddPharmacyModalProps) {
  const [form, setForm] = useState({
    pharmacyName: '', type: 'retail' as PharmacyType, licenceHolderName: '',
    form20Number: '', form21Number: '', premisesAddress: '',
    district: 'Lucknow', phone: '', pharmacistName: '', pharmacistReg: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pharmacyName.trim()) return;
    const slug = form.pharmacyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `store-${Date.now()}`;

    onAdd({
      id: `store-${Date.now()}`, slug, type: form.type, pharmacyName: form.pharmacyName.trim(),
      licenceHolderName: form.licenceHolderName.trim() || 'Registered Owner',
      form20Number: form.form20Number.trim() || 'UP-20-PENDING',
      form21Number: form.form21Number.trim() || 'UP-21-PENDING',
      licenceValidUntil: '2029-12-31',
      premisesAddress: form.premisesAddress.trim() || `${form.district}, Uttar Pradesh`,
      district: form.district.trim() || 'Lucknow', phone: form.phone.trim() || '+91 98000 00000',
      timings: form.type === 'hospital' ? '24 × 7' : '09:00 AM – 10:00 PM',
      websiteUrl: `https://compliance.uppharma.in/p/${slug}`,
      stockLastUpdated: new Date().toISOString(),
      pharmacists: [{
        id: `ph-${Date.now()}`, name: form.pharmacistName.trim() || 'Registered Pharmacist',
        registrationNumber: form.pharmacistReg.trim() || 'UPPC-00000',
        councilName: 'Uttar Pradesh Pharmacy Council',
        shiftTiming: form.type === 'hospital' ? '24 × 7 Shift' : '09:00 AM – 10:00 PM',
        photoUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=240&h=240&fit=crop&crop=face',
        isOnDuty: true,
      }],
      stock: [],
    });
    onClose();
  };

  const inputCls = 'w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#005EA2] focus:outline-none';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
          <h3 className="text-sm font-bold text-[#1B1B1B]">Add New Pharmacy Outlet</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            {(['retail', 'hospital'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setForm({ ...form, type: t })} className={`rounded-xl border px-3 py-2 font-semibold cursor-pointer ${form.type === t ? 'border-[#005EA2] bg-[#EFF6FB] text-[#005EA2]' : 'border-slate-200 text-slate-600'}`}>
                {t === 'retail' ? 'Retail Medical Store' : 'Hospital Pharmacy (PTR/PTC)'}
              </button>
            ))}
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input type="text" required placeholder="Pharmacy Name *" value={form.pharmacyName} onChange={(e) => setForm({ ...form, pharmacyName: e.target.value })} className={inputCls} />
            <input type="text" placeholder="Licence Holder Name" value={form.licenceHolderName} onChange={(e) => setForm({ ...form, licenceHolderName: e.target.value })} className={inputCls} />
            <input type="text" placeholder="Form 20 Licence No." value={form.form20Number} onChange={(e) => setForm({ ...form, form20Number: e.target.value })} className={`${inputCls} font-mono`} />
            <input type="text" placeholder="Form 21 Licence No." value={form.form21Number} onChange={(e) => setForm({ ...form, form21Number: e.target.value })} className={`${inputCls} font-mono`} />
            <input type="text" placeholder="Pharmacist Name" value={form.pharmacistName} onChange={(e) => setForm({ ...form, pharmacistName: e.target.value })} className={inputCls} />
            <input type="text" placeholder="UPPC Reg. No." value={form.pharmacistReg} onChange={(e) => setForm({ ...form, pharmacistReg: e.target.value })} className={`${inputCls} font-mono`} />
          </div>
          <input type="text" placeholder="Licensed Premises Address" value={form.premisesAddress} onChange={(e) => setForm({ ...form, premisesAddress: e.target.value })} className={inputCls} />
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-3 py-2 font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#005EA2] px-3 py-2 font-semibold text-white hover:bg-[#004C84] cursor-pointer">Create Portal</button>
          </div>
        </form>
      </div>
    </div>
  );
}
