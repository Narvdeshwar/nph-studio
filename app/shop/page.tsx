import type { Metadata } from 'next';
import { StorefrontClient } from '@/components/commerce/StorefrontClient';

export const metadata: Metadata = {
  title: 'NPH Supply Co. | Direct-from-Warehouse Ecommerce',
  description:
    'Live warehouse-synced ecommerce storefront with real-time bin availability, cart reservation, and order fulfillment tracking.',
};

export default function ShopPage() {
  return <StorefrontClient />;
}
