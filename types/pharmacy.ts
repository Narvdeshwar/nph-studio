export type PharmacyType = 'retail' | 'hospital';

export type MedicineCategory =
  | 'Tablet'
  | 'Capsule'
  | 'Syrup'
  | 'Injection'
  | 'Ointment'
  | 'Drops'
  | 'Inhaler'
  | 'Other';

export interface Pharmacist {
  id: string;
  name: string;
  registrationNumber: string; // e.g., UPPC-48291
  councilName: string; // Uttar Pradesh Pharmacy Council
  shiftTiming: string;
  photoUrl: string;
  isOnDuty: boolean;
}

export interface MedicineStockItem {
  id: string;
  brandName: string;
  genericName: string;
  medicineType?: MedicineCategory;
  imageUrl?: string;
  manufacturer: string;
  packSize: string;
  batchNo?: string;
  expiryDate?: string;
  quantity: number;
  ptr?: number; // Price to Retailer (Mandatory for Hospital Pharmacies)
  ptc?: number; // Price to Consumer (Mandatory for Hospital Pharmacies)
  mrp: number;
}

export interface PharmacyProfile {
  id: string;
  slug: string;
  type: PharmacyType;
  pharmacyName: string;
  licenceHolderName: string;
  form20Number: string;
  form21Number: string;
  licenceValidUntil: string;
  premisesAddress: string;
  district: string;
  phone: string;
  timings: string;
  websiteUrl: string;
  stockLastUpdated: string; // ISO date string
  pharmacists: Pharmacist[];
  stock: MedicineStockItem[];
}

export interface ComplianceCheckItem {
  id: string;
  label: string;
  passed: boolean;
  mandatoryFor: 'both' | 'hospital';
  detail: string;
}
