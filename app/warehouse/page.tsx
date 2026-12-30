import type { Metadata } from 'next';
import { WarehouseClient } from '@/components/commerce/WarehouseClient';

export const metadata: Metadata = {
  title: 'NPH Warehouse WMS | Inventory, Bins & Fulfillment',
  description:
    'Real-time Warehouse Management System synced with NPH Supply Co. ecommerce storefront.',
};

export default function WarehousePage() {
  return <WarehouseClient />;
}
