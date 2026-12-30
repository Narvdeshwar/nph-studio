'use client';

import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { MedicineCategory, MedicineStockItem, PharmacyProfile } from '@/types/pharmacy';
import { evaluateCompliance, getDaysSinceUpdate, inferMedicineCategory } from '@/data/pharmacyDemoData';

interface AdminComplianceDashboardProps {
  profile: PharmacyProfile;
  section?: 'all' | 'profile' | 'stock';
  onChange: (updated: PharmacyProfile) => void;
  onResetDemo: () => void;
}

export function AdminComplianceDashboard({
  profile,
  section = 'all',
  onChange,
  onResetDemo,
}: AdminComplianceDashboardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [newMedicine, setNewMedicine] = useState({
    brandName: '',
    genericName: '',
    medicineType: 'Tablet' as MedicineCategory,
    imageUrl: '',
    manufacturer: '',
    packSize: '10 Tablets',
    quantity: '25',
    ptr: '',
    ptc: '',
    mrp: '',
  });

  const checks = evaluateCompliance(profile);
  const passedCount = checks.filter((c) => c.passed).length;
  const complianceScore = Math.round((passedCount / checks.length) * 100);
  const daysSince = getDaysSinceUpdate(profile.stockLastUpdated);

  const updateField = <K extends keyof PharmacyProfile>(key: K, value: PharmacyProfile[K]) => {
    onChange({ ...profile, [key]: value });
  };

  const handleDownloadTemplate = () => {
    const rows =
      profile.type === 'hospital'
        ? [
            {
              'Brand Name': 'Monocef 1g Injection',
              'Generic Name': 'Ceftriaxone 1000 mg',
              'Medicine Type': 'Injection',
              Manufacturer: 'Aristo Pharmaceuticals',
              'Pack Size': '1 Vial',
              Quantity: 120,
              PTR: 42.5,
              PTC: 58.0,
              MRP: 68.18,
            },
          ]
        : [
            {
              'Brand Name': 'Dolo 650',
              'Generic Name': 'Paracetamol 650 mg',
              'Medicine Type': 'Tablet',
              Manufacturer: 'Micro Labs Ltd',
              'Pack Size': '15 Tablets',
              Quantity: 140,
              MRP: 33.76,
            },
          ];

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'WeeklyStock');
    XLSX.writeFile(wb, `up-fsda-${profile.type}-stock-template.xlsx`);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

      if (rawRows.length === 0) {
        setUploadStatus('The uploaded sheet is empty.');
        return;
      }

      const parsed: MedicineStockItem[] = rawRows.map((row, idx) => {
        const brandName = String(
          row['Brand Name'] ?? row['brandName'] ?? row['Medicine'] ?? row['Name'] ?? `Medicine ${idx + 1}`
        );
        const genericName = String(row['Generic Name'] ?? row['genericName'] ?? row['Salt'] ?? 'N/A');
        const manufacturer = String(row['Manufacturer'] ?? row['manufacturer'] ?? row['Company'] ?? 'N/A');
        const packSize = String(row['Pack Size'] ?? row['packSize'] ?? row['Pack'] ?? '1 Unit');
        const rawType = String(row['Medicine Type'] ?? row['Type'] ?? row['Category'] ?? '').trim();
        const normalizedType = (
          ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Inhaler', 'Other'] as MedicineCategory[]
        ).find(
          (t) => t.toLowerCase() === rawType.toLowerCase()
        );
        const medicineType = normalizedType ?? inferMedicineCategory({ packSize, brandName });
        const quantity = Number(row['Quantity'] ?? row['Qty'] ?? row['Stock'] ?? 0) || 0;
        const mrp = Number(row['MRP'] ?? row['mrp'] ?? 0) || 0;
        const ptrRaw = row['PTR'] ?? row['ptr'];
        const ptcRaw = row['PTC'] ?? row['ptc'];

        const rawImg = row['Image URL'] ?? row['imageUrl'] ?? row['Image'];
        const imageUrl = rawImg ? String(rawImg).trim() : undefined;

        return {
          id: `imp-${Date.now()}-${idx}`,
          brandName,
          genericName,
          medicineType,
          imageUrl,
          manufacturer,
          packSize,
          quantity,
          mrp,
          ptr: ptrRaw !== undefined ? Number(ptrRaw) || 0 : undefined,
          ptc: ptcRaw !== undefined ? Number(ptcRaw) || 0 : undefined,
        };
      });

      onChange({
        ...profile,
        stock: parsed,
        stockLastUpdated: new Date().toISOString(),
      });
      setUploadStatus(`Imported ${parsed.length} medicines from "${file.name}" and refreshed weekly timestamp.`);
    } catch {
      setUploadStatus('Could not parse file. Please upload a valid .xlsx or .csv file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedicine.brandName.trim() || !newMedicine.mrp) return;

    const item: MedicineStockItem = {
      id: `manual-${Date.now()}`,
      brandName: newMedicine.brandName.trim(),
      genericName: newMedicine.genericName.trim() || 'Standard Formulation',
      medicineType: newMedicine.medicineType,
      imageUrl: newMedicine.imageUrl.trim() || undefined,
      manufacturer: newMedicine.manufacturer.trim() || 'Registered Manufacturer',
      packSize: newMedicine.packSize.trim() || '1 Unit',
      quantity: Number(newMedicine.quantity) || 0,
      mrp: Number(newMedicine.mrp) || 0,
      ptr: profile.type === 'hospital' ? Number(newMedicine.ptr) || 0 : undefined,
      ptc: profile.type === 'hospital' ? Number(newMedicine.ptc) || Number(newMedicine.mrp) || 0 : undefined,
    };

    onChange({
      ...profile,
      stock: [item, ...profile.stock],
      stockLastUpdated: new Date().toISOString(),
    });

    setNewMedicine({
      brandName: '',
      genericName: '',
      medicineType: 'Tablet',
      imageUrl: '',
      manufacturer: '',
      packSize: '10 Tablets',
      quantity: '25',
      ptr: '',
      ptc: '',
      mrp: '',
    });
  };

  const handleDeleteStock = (id: string) => {
    onChange({
      ...profile,
      stock: profile.stock.filter((s) => s.id !== id),
    });
  };

  const handleMarkUpdatedToday = () => {
    updateField('stockLastUpdated', new Date().toISOString());
    setUploadStatus('Weekly stock timestamp refreshed to today.');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-3">
      {/* Compliance Health Meter */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              {complianceScore === 100 ? (
                <CheckCircle2 className="h-5 w-5 text-[#00833D]" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-[#936F00]" />
              )}
              <h2 className="text-lg font-bold text-slate-900">
                UP FSDA Inspection Readiness: {complianceScore}%
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Stock last updated {daysSince} day(s) ago. UP FSDA mandates weekly updates (every 7 days).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleMarkUpdatedToday}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#005EA2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#004C84] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Confirm Weekly Stock Today
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Restore Sample Data
            </button>
          </div>
        </div>

        <div className="gap-3 grid gap-2.5 sm:grid-cols-2">
          {checks.map((c) => (
            <div
              key={c.id}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                c.passed
                  ? 'border-[#B7E1C7] bg-[#ECFDF3] text-[#00833D]'
                  : 'border-[#E6D294] bg-[#FEF9E7] text-[#936F00]'
              }`}
            >
              {c.passed ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00833D]" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#936F00]" />
              )}
              <div>
                <div className="font-semibold">{c.label}</div>
                <div className="opacity-80 mt-0.5">{c.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Store & Licence Details Form */}
      {(section === 'all' || section === 'profile') && (
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mt-3">1. Store & Drug Licence Profile</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Pharmacy Name</label>
            <input
              type="text"
              value={profile.pharmacyName}
              onChange={(e) => updateField('pharmacyName', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#1B1B1B] focus:border-[#005EA2] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Licence Holder Name</label>
            <input
              type="text"
              value={profile.licenceHolderName}
              onChange={(e) => updateField('licenceHolderName', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#1B1B1B] focus:border-[#005EA2] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Form 20 Drug Licence No.</label>
            <input
              type="text"
              value={profile.form20Number}
              onChange={(e) => updateField('form20Number', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono text-[#1B1B1B] focus:border-[#005EA2] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Form 21 Drug Licence No.</label>
            <input
              type="text"
              value={profile.form21Number}
              onChange={(e) => updateField('form21Number', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono text-[#1B1B1B] focus:border-[#005EA2] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Licensed Premises Address</label>
            <input
              type="text"
              value={profile.premisesAddress}
              onChange={(e) => updateField('premisesAddress', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#1B1B1B] focus:border-[#005EA2] focus:outline-none"
            />
          </div>
        </div>
      </div>
      )}

      {/* Weekly Stock Excel / CSV Uploader */}
      {(section === 'all' || section === 'stock') && (
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm p-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[#005EA2]" />
              2. Weekly Medicine Stock Upload (.xlsx / .csv)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Export from Marg, Vyapar, or Tally and upload here.{' '}
              {profile.type === 'hospital'
                ? 'Hospital mode requires Manufacturer, PTR, PTC, and MRP columns.'
                : 'Retail mode requires Brand, Generic, Pack, Quantity, and MRP.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Download className="h-3.5 w-3.5" />
              Sample .XLSX Template
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#005EA2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#004C84] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Stock File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>

        {uploadStatus && (
          <div className="rounded-xl border border-[#B7E1C7] bg-[#ECFDF3] px-3.5 py-2 text-xs font-medium text-[#00833D]">
            {uploadStatus}
          </div>
        )}

        {/* Quick Add Single Medicine */}
        <form onSubmit={handleAddMedicine} className="grid gap-2.5 sm:grid-cols-7 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
          <input
            type="text"
            placeholder="Brand Name *"
            value={newMedicine.brandName}
            onChange={(e) => setNewMedicine({ ...newMedicine, brandName: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            required
          />
          <input
            type="text"
            placeholder="Generic / Salt"
            value={newMedicine.genericName}
            onChange={(e) => setNewMedicine({ ...newMedicine, genericName: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
          />
          <select
            value={newMedicine.medicineType}
            onChange={(e) =>
              setNewMedicine({ ...newMedicine, medicineType: e.target.value as MedicineCategory })
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="Tablet">Tablet</option>
            <option value="Capsule">Capsule</option>
            <option value="Syrup">Syrup</option>
            <option value="Injection">Injection</option>
            <option value="Ointment">Ointment</option>
            <option value="Drops">Drops</option>
            <option value="Inhaler">Inhaler</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="text"
            placeholder="Manufacturer"
            value={newMedicine.manufacturer}
            onChange={(e) => setNewMedicine({ ...newMedicine, manufacturer: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
          />
          <input
            type="url"
            placeholder="Product Image URL (optional)"
            value={newMedicine.imageUrl}
            onChange={(e) => setNewMedicine({ ...newMedicine, imageUrl: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
          />
          <input
            type="number"
            placeholder="Qty *"
            value={newMedicine.quantity}
            onChange={(e) => setNewMedicine({ ...newMedicine, quantity: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            required
          />
          {profile.type === 'hospital' && (
            <>
              <input
                type="number"
                step="0.01"
                placeholder="PTR ₹ *"
                value={newMedicine.ptr}
                onChange={(e) => setNewMedicine({ ...newMedicine, ptr: e.target.value })}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                required
              />
              <input
                type="number"
                step="0.01"
                placeholder="PTC ₹ *"
                value={newMedicine.ptc}
                onChange={(e) => setNewMedicine({ ...newMedicine, ptc: e.target.value })}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                required
              />
            </>
          )}
          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              placeholder="MRP ₹ *"
              value={newMedicine.mrp}
              onChange={(e) => setNewMedicine({ ...newMedicine, mrp: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              required
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#005EA2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#004C84] shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </form>

        {/* Current Stock List (Editable Delete) */}
        <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Brand</th>
                <th className="px-3 py-2.5 font-semibold">Type</th>
                <th className="px-3 py-2.5 font-semibold">Generic</th>
                <th className="px-3 py-2.5 font-semibold text-right">Qty</th>
                {profile.type === 'hospital' && (
                  <>
                    <th className="px-3 py-2.5 font-semibold text-right">PTR</th>
                    <th className="px-3 py-2.5 font-semibold text-right">PTC</th>
                  </>
                )}
                <th className="px-3 py-2.5 font-semibold text-right">MRP</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profile.stock.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-semibold text-slate-900">{item.brandName}</td>
                  <td className="px-3 py-2 text-slate-600">{inferMedicineCategory(item)}</td>
                  <td className="px-3 py-2 text-slate-500">{item.genericName}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{item.quantity}</td>
                  {profile.type === 'hospital' && (
                    <>
                      <td className="px-3 py-2 text-right font-mono">₹{(item.ptr ?? 0).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right font-mono">₹{(item.ptc ?? item.mrp).toFixed(2)}</td>
                    </>
                  )}
                  <td className="px-3 py-2 text-right font-mono">₹{item.mrp.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteStock(item.id)}
                      className="text-slate-400 hover:text-red-600"
                      title="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
}
