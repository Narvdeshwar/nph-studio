export type ProductCategory =
  | 'Electronics'
  | 'Workspace'
  | 'Apparel'
  | 'Accessories';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type OrderStatus =
  | 'pending'
  | 'picking'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type MovementType =
  | 'RECEIVE'
  | 'RESERVE'
  | 'RELEASE'
  | 'SHIP_OUT'
  | 'ADJUSTMENT';

export type PurchaseOrderStatus = 'ordered' | 'in_transit' | 'received';

export interface ProductSKU {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  price: number; // retail price in USD
  cost: number; // unit cost in USD
  binLocation: string; // e.g. "A-01-02"
  zone: 'A' | 'B' | 'C' | 'D';
  onHand: number;
  reserved: number;
  reorderPoint: number;
  weightKg: number;
  accentColor: string;
  imageUrl?: string;
  badge?: string;
  specs: string[];
  published: boolean;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  binLocation: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  shippingMethod: 'standard' | 'express';
  shippingCost: number;
  promoCode?: string;
  discountAmount: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  trackingNumber?: string;
  items: OrderItem[];
}

export interface StockMovement {
  id: string;
  timestamp: string;
  sku: string;
  productName: string;
  type: MovementType;
  deltaOnHand: number;
  deltaReserved: number;
  reference: string;
  actor: string;
  note: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  createdAt: string;
  expectedDate: string;
  status: PurchaseOrderStatus;
  items: {
    productId: string;
    sku: string;
    name: string;
    quantity: number;
    unitCost: number;
  }[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CommerceState {
  products: ProductSKU[];
  orders: Order[];
  movements: StockMovement[];
  purchaseOrders: PurchaseOrder[];
}
