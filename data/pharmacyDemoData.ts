import { ComplianceCheckItem, PharmacyProfile } from '@/types/pharmacy';

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export const DEMO_RETAIL_PHARMACY: PharmacyProfile = {
  id: 'retail-lucknow-01',
  slug: 'shree-ganesh-medical-lucknow',
  type: 'retail',
  pharmacyName: 'Shree Ganesh Medical Store',
  licenceHolderName: 'Rajesh Kumar Verma',
  form20Number: 'UP-LKO-20-2024-01842',
  form21Number: 'UP-LKO-21-2024-01843',
  licenceValidUntil: '2029-03-31',
  premisesAddress: 'Shop No. 14, Ground Floor, Sapru Marg, Hazratganj, Lucknow, Uttar Pradesh - 226001',
  district: 'Lucknow',
  phone: '+91 98390 45120',
  timings: '08:30 AM – 10:30 PM (Open All Days)',
  websiteUrl: 'https://compliance.uppharma.in/p/shree-ganesh-medical-lucknow',
  stockLastUpdated: daysAgoIso(2),
  pharmacists: [
    {
      id: 'ph-1',
      name: 'Amitabh Tiwari (B.Pharm)',
      registrationNumber: 'UPPC-49281',
      councilName: 'Uttar Pradesh Pharmacy Council',
      shiftTiming: '08:30 AM – 10:30 PM',
      photoUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=240&h=240&fit=crop&crop=face',
      isOnDuty: true,
    },
  ],
  stock: [
    {
      id: 'm-1',
      brandName: 'Dolo 650',
      genericName: 'Paracetamol 650 mg',
      manufacturer: 'Micro Labs Ltd',
      packSize: '15 Tablets',
      batchNo: 'DL6524A',
      expiryDate: '2028-04',
      quantity: 140,
      mrp: 33.76,
    },
    {
      id: 'm-2',
      brandName: 'Augmentin 625 Duo',
      genericName: 'Amoxycillin 500mg + Clavulanic Acid 125mg',
      manufacturer: 'GlaxoSmithKline',
      packSize: '10 Tablets',
      batchNo: 'AG6259B',
      expiryDate: '2027-11',
      quantity: 48,
      mrp: 201.71,
    },
    {
      id: 'm-3',
      brandName: 'Pan-D',
      genericName: 'Pantoprazole 40mg + Domperidone 30mg SR',
      manufacturer: 'Alkem Laboratories',
      packSize: '15 Capsules',
      batchNo: 'PD4012K',
      expiryDate: '2028-01',
      quantity: 95,
      mrp: 199.0,
    },
    {
      id: 'm-4',
      brandName: 'Telma 40',
      genericName: 'Telmisartan 40 mg',
      manufacturer: 'Glenmark Pharmaceuticals',
      packSize: '15 Tablets',
      batchNo: 'TM4088X',
      expiryDate: '2028-06',
      quantity: 62,
      mrp: 215.4,
    },
    {
      id: 'm-5',
      brandName: 'Azithral 500',
      genericName: 'Azithromycin 500 mg',
      manufacturer: 'Alembic Pharmaceuticals',
      packSize: '5 Tablets',
      batchNo: 'AZ5019M',
      expiryDate: '2027-09',
      quantity: 74,
      mrp: 119.8,
    },
    {
      id: 'm-6',
      brandName: 'Glycomet-GP 1',
      genericName: 'Glimepiride 1mg + Metformin 500mg SR',
      manufacturer: 'USV Pvt Ltd',
      packSize: '15 Tablets',
      batchNo: 'GG1092C',
      expiryDate: '2028-02',
      quantity: 55,
      mrp: 162.5,
    },
  ],
};

export const DEMO_HOSPITAL_PHARMACY: PharmacyProfile = {
  id: 'hospital-lucknow-01',
  slug: 'arogya-hospital-pharmacy-lucknow',
  type: 'hospital',
  pharmacyName: 'Arogya Multispecialty Hospital Pharmacy',
  licenceHolderName: 'Arogya Healthcare Trust (Dir. Dr. S.K. Mishra)',
  form20Number: 'UP-LKO-20-2023-00914',
  form21Number: 'UP-LKO-21-2023-00915',
  licenceValidUntil: '2028-12-31',
  premisesAddress: 'Ground Floor, Wing A, Arogya Hospital Campus, Vibhuti Khand, Gomti Nagar, Lucknow, UP - 226010',
  district: 'Lucknow',
  phone: '+91 522 401 8899',
  timings: '24 × 7 (In-Patient & OPD Emergency)',
  websiteUrl: 'https://compliance.uppharma.in/p/arogya-hospital-pharmacy-lucknow',
  stockLastUpdated: daysAgoIso(1),
  pharmacists: [
    {
      id: 'ph-h1',
      name: 'Priya Singh (M.Pharm)',
      registrationNumber: 'UPPC-52104',
      councilName: 'Uttar Pradesh Pharmacy Council',
      shiftTiming: '08:00 AM – 04:00 PM (Day Shift)',
      photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=240&h=240&fit=crop&crop=face',
      isOnDuty: true,
    },
    {
      id: 'ph-h2',
      name: 'Mohd. Faizan Khan (D.Pharm)',
      registrationNumber: 'UPPC-58932',
      councilName: 'Uttar Pradesh Pharmacy Council',
      shiftTiming: '04:00 PM – 12:00 AM (Evening Shift)',
      photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=240&h=240&fit=crop&crop=face',
      isOnDuty: false,
    },
  ],
  stock: [
    {
      id: 'hm-1',
      brandName: 'Monocef 1g Injection',
      genericName: 'Ceftriaxone 1000 mg',
      manufacturer: 'Aristo Pharmaceuticals',
      packSize: '1 Vial + WFI',
      batchNo: 'MC1024P',
      expiryDate: '2027-10',
      quantity: 210,
      ptr: 42.5,
      ptc: 58.0,
      mrp: 68.18,
    },
    {
      id: 'hm-2',
      brandName: 'Tazact 4.5g Injection',
      genericName: 'Piperacillin 4g + Tazobactam 0.5g',
      manufacturer: 'Cipla Ltd',
      packSize: '1 Vial',
      batchNo: 'TZ4501L',
      expiryDate: '2028-03',
      quantity: 85,
      ptr: 165.0,
      ptc: 295.0,
      mrp: 486.0,
    },
    {
      id: 'hm-3',
      brandName: 'Pan 40 IV Injection',
      genericName: 'Pantoprazole 40 mg IV',
      manufacturer: 'Alkem Laboratories',
      packSize: '1 Vial',
      batchNo: 'PN4077R',
      expiryDate: '2028-05',
      quantity: 320,
      ptr: 26.8,
      ptc: 44.0,
      mrp: 54.9,
    },
    {
      id: 'hm-4',
      brandName: 'Clexane 40mg Syringe',
      genericName: 'Enoxaparin Sodium 40mg/0.4ml',
      manufacturer: 'Sanofi India',
      packSize: '1 Pre-filled Syringe',
      batchNo: 'CX4099S',
      expiryDate: '2027-08',
      quantity: 42,
      ptr: 310.0,
      ptc: 390.0,
      mrp: 452.5,
    },
    {
      id: 'hm-5',
      brandName: 'Dolo 650',
      genericName: 'Paracetamol 650 mg',
      manufacturer: 'Micro Labs Ltd',
      packSize: '15 Tablets',
      batchNo: 'DL6524A',
      expiryDate: '2028-04',
      quantity: 450,
      ptr: 22.4,
      ptc: 30.0,
      mrp: 33.76,
    },
  ],
};

export function getDaysSinceUpdate(isoDate: string): number {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function evaluateCompliance(profile: PharmacyProfile): ComplianceCheckItem[] {
  const daysSince = getDaysSinceUpdate(profile.stockLastUpdated);
  const hasPharmacistWithPhoto =
    profile.pharmacists.length > 0 &&
    profile.pharmacists.every((p) => p.name.trim() && p.registrationNumber.trim() && p.photoUrl.trim());

  const hasHospitalPricing =
    profile.type === 'retail' ||
    (profile.stock.length > 0 &&
      profile.stock.every(
        (item) =>
          item.manufacturer.trim().length > 0 &&
          typeof item.ptr === 'number' &&
          item.ptr > 0 &&
          typeof item.ptc === 'number' &&
          item.ptc > 0
      ));

  const checks: ComplianceCheckItem[] = [
    {
      id: 'licence',
      label: 'Form 20 & Form 21 Drug Licence + Holder + Address',
      passed: Boolean(
        profile.pharmacyName.trim() &&
          profile.licenceHolderName.trim() &&
          profile.form20Number.trim() &&
          profile.form21Number.trim() &&
          profile.premisesAddress.trim()
      ),
      mandatoryFor: 'both',
      detail: 'Required on login-free public page per UP FSDA Circular FSDA/OC/2026-27/3208.',
    },
    {
      id: 'pharmacist',
      label: 'Registered Pharmacist Name, UPPC No. & Photo',
      passed: hasPharmacistWithPhoto,
      mandatoryFor: 'both',
      detail: 'Clear photograph and active State Pharmacy Council registration number.',
    },
    {
      id: 'weekly-stock',
      label: 'Weekly Medicine Stock Updated (<= 7 Days)',
      passed: profile.stock.length > 0 && daysSince <= 7,
      mandatoryFor: 'both',
      detail: `Last updated ${daysSince} day(s) ago (${profile.stock.length} SKUs listed).`,
    },
    {
      id: 'qr-url',
      label: 'Public Website URL & Counter QR Code Ready',
      passed: Boolean(profile.websiteUrl.trim()),
      mandatoryFor: 'both',
      detail: 'Printable standee generated for billing counter display.',
    },
  ];

  if (profile.type === 'hospital') {
    checks.push({
      id: 'ptr-ptc',
      label: 'Hospital Pricing Disclosure (Manufacturer, PTR, PTC & MRP)',
      passed: hasHospitalPricing,
      mandatoryFor: 'hospital',
      detail: 'Mandatory for hospital / in-patient pharmacies to prevent overcharging.',
    });
  }

  return checks;
}
