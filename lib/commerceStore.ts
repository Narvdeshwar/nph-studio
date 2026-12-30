'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CartItem,
  CommerceState,
  Order,
  OrderStatus,
  ProductCategory,
  ProductSKU,
  PurchaseOrder,
  StockMovement,
} from '@/types/commerce';
import { getAvailableStock, INITIAL_COMMERCE_STATE } from '@/data/commerceDemoData';

const STORAGE_KEY = 'nph_commerce_wms_v1';
const CART_STORAGE_KEY = 'nph_commerce_cart_v1';
const SYNC_EVENT = 'nph-commerce-sync';

interface FakeStoreItem {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: { rate: number; count: number };
}

function mapFakeStoreCategory(raw: string): {
  category: ProductCategory;
  zone: 'A' | 'B' | 'C' | 'D';
  prefix: string;
  accentColor: string;
} {
  const lower = raw.toLowerCase();
  if (lower.includes('electronic')) {
    return { category: 'Electronics', zone: 'A', prefix: 'ELC', accentColor: '#2563EB' };
  }
  if (lower.includes('clothing')) {
    return { category: 'Apparel', zone: 'C', prefix: 'APP', accentColor: '#7C3AED' };
  }
  if (lower.includes('jewel')) {
    return { category: 'Accessories', zone: 'D', prefix: 'ACC', accentColor: '#D97706' };
  }
  return { category: 'Workspace', zone: 'B', prefix: 'WKS', accentColor: '#059669' };
}

function readState(): CommerceState {
  if (typeof window === 'undefined') return INITIAL_COMMERCE_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_COMMERCE_STATE;
    const parsed = JSON.parse(raw) as CommerceState;
    if (
      parsed &&
      Array.isArray(parsed.products) &&
      Array.isArray(parsed.orders) &&
      Array.isArray(parsed.movements) &&
      Array.isArray(parsed.purchaseOrders)
    ) {
      const hydratedProducts = parsed.products.map((p) => {
        if (p.imageUrl) return p;
        const fallback = INITIAL_COMMERCE_STATE.products.find((d) => d.id === p.id);
        return fallback?.imageUrl ? { ...p, imageUrl: fallback.imageUrl } : p;
      });
      return { ...parsed, products: hydratedProducts };
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_COMMERCE_STATE;
}

function writeState(next: CommerceState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function readCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export interface PlaceOrderInput {
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  shippingMethod: 'standard' | 'express';
  promoCode?: string;
  items: CartItem[];
}

export function useCommerceStore() {
  const [state, setState] = useState<CommerceState>(INITIAL_COMMERCE_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [syncingFakeStore, setSyncingFakeStore] = useState(false);
  const [fakeStoreError, setFakeStoreError] = useState<string | null>(null);

  const syncFromFakeStore = useCallback(async (replaceCatalog = true) => {
    setSyncingFakeStore(true);
    setFakeStoreError(null);
    try {
      const res = await fetch('https://fakestoreapi.com/products');
      if (!res.ok) throw new Error(`FakeStore API returned ${res.status}`);
      const items = (await res.json()) as FakeStoreItem[];
      if (!Array.isArray(items) || items.length === 0) {
        throw new Error('FakeStore API returned an empty catalog.');
      }

      const current = readState();
      const mapped: ProductSKU[] = items.map((item, idx) => {
        const meta = mapFakeStoreCategory(item.category);
        const id = `fs-${item.id}`;
        const existing = current.products.find((p) => p.id === id);
        const shelf = String(Math.floor(idx / 4) + 1).padStart(2, '0');
        const slot = String((idx % 4) + 1).padStart(2, '0');
        const defaultOnHand = idx % 7 === 0 ? 4 : idx % 9 === 0 ? 0 : 18 + ((item.id * 7) % 35);

        return {
          id,
          sku: `FS-${meta.prefix}-${String(item.id).padStart(3, '0')}`,
          name: item.title,
          subtitle: `${item.category} • ★ ${item.rating?.rate ?? 4.5} (${item.rating?.count ?? 42})`,
          description: item.description,
          category: meta.category,
          price: Number(item.price.toFixed(2)),
          cost: Number((item.price * 0.45).toFixed(2)),
          binLocation: existing?.binLocation || `${meta.zone}-${shelf}-${slot}`,
          zone: meta.zone,
          onHand: existing ? existing.onHand : defaultOnHand,
          reserved: existing ? existing.reserved : 0,
          reorderPoint: 8,
          weightKg: Number((0.3 + (item.id % 5) * 0.25).toFixed(2)),
          accentColor: meta.accentColor,
          imageUrl: item.image,
          badge: item.rating && item.rating.rate >= 4.5 ? 'Top Rated' : undefined,
          specs: [item.category, `Zone ${meta.zone}`, 'FakeStore Verified'],
          published: existing ? existing.published : true,
        };
      });

      const customAdded = replaceCatalog
        ? current.products.filter((p) => !p.id.startsWith('prod-') && !p.id.startsWith('fs-'))
        : current.products.filter((p) => !p.id.startsWith('fs-'));

      const nextProducts = [...customAdded, ...mapped];
      const now = new Date().toISOString();
      const syncMovement: StockMovement = {
        id: `mov-fs-${Date.now()}`,
        timestamp: now,
        sku: 'CATALOG-SYNC',
        productName: `FakeStore API (${mapped.length} SKUs)`,
        type: 'RECEIVE',
        deltaOnHand: 0,
        deltaReserved: 0,
        reference: 'FAKESTORE-API',
        actor: 'Catalog Sync',
        note: `Synced ${mapped.length} products & images from fakestoreapi.com`,
      };

      const nextState: CommerceState = {
        ...current,
        products: nextProducts,
        movements: [syncMovement, ...current.movements],
      };
      writeState(nextState);
      setState(nextState);
      return { ok: true as const, count: mapped.length };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch FakeStore API';
      setFakeStoreError(msg);
      return { ok: false as const, error: msg };
    } finally {
      setSyncingFakeStore(false);
    }
  }, []);

  useEffect(() => {
    const load = () => {
      const hasSaved = typeof window !== 'undefined' && Boolean(localStorage.getItem(STORAGE_KEY));
      setState(readState());
      setHydrated(true);
      if (!hasSaved) {
        void syncFromFakeStore(true);
      }
    };
    const timer = window.setTimeout(load, 0);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setState(readState());
      }
    };
    const handleSync = () => {
      setState(readState());
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SYNC_EVENT, handleSync);
    };
  }, [syncFromFakeStore]);

  const commit = useCallback((updater: (prev: CommerceState) => CommerceState) => {
    const current = readState();
    const next = updater(current);
    writeState(next);
    setState(next);
    return next;
  }, []);

  const placeOrder = useCallback(
    (input: PlaceOrderInput): { ok: true; order: Order } | { ok: false; error: string } => {
      const current = readState();
      if (input.items.length === 0) {
        return { ok: false, error: 'Cart is empty.' };
      }

      // Validate live warehouse stock
      for (const item of input.items) {
        const product = current.products.find((p) => p.id === item.productId);
        if (!product) {
          return { ok: false, error: 'One or more products no longer exist.' };
        }
        const avail = getAvailableStock(product);
        if (item.quantity <= 0 || item.quantity > avail) {
          return {
            ok: false,
            error: `Insufficient warehouse stock for "${product.name}". Available: ${avail}.`,
          };
        }
      }

      const now = new Date().toISOString();
      const orderNum = `ORD-2026-${Math.floor(1042 + Math.random() * 8900)}`;
      const orderItems = input.items.map((ci) => {
        const p = current.products.find((x) => x.id === ci.productId)!;
        return {
          productId: p.id,
          sku: p.sku,
          name: p.name,
          binLocation: p.binLocation,
          quantity: ci.quantity,
          unitPrice: p.price,
        };
      });

      const subtotal = orderItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      const promoNormalized = input.promoCode?.trim().toUpperCase();
      const discountAmount =
        promoNormalized === 'WELCOME10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
      const shippingCost =
        input.shippingMethod === 'express' ? 18 : subtotal - discountAmount >= 150 ? 0 : 9;
      const total = Number((subtotal - discountAmount + shippingCost).toFixed(2));

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        createdAt: now,
        updatedAt: now,
        customerName: input.customerName.trim(),
        customerEmail: input.customerEmail.trim(),
        shippingAddress: input.shippingAddress.trim(),
        shippingMethod: input.shippingMethod,
        shippingCost,
        promoCode: discountAmount > 0 ? promoNormalized : undefined,
        discountAmount,
        subtotal,
        total,
        status: 'pending',
        items: orderItems,
      };

      const newMovements: StockMovement[] = orderItems.map((item, idx) => ({
        id: `mov-${Date.now()}-${idx}`,
        timestamp: now,
        sku: item.sku,
        productName: item.name,
        type: 'RESERVE',
        deltaOnHand: 0,
        deltaReserved: item.quantity,
        reference: orderNum,
        actor: 'Ecommerce Checkout',
        note: `Reserved for ${newOrder.customerName}`,
      }));

      const nextProducts = current.products.map((p) => {
        const ordered = orderItems.find((i) => i.productId === p.id);
        if (!ordered) return p;
        return { ...p, reserved: p.reserved + ordered.quantity };
      });

      const nextState: CommerceState = {
        ...current,
        products: nextProducts,
        orders: [newOrder, ...current.orders],
        movements: [...newMovements, ...current.movements],
      };

      writeState(nextState);
      setState(nextState);
      return { ok: true, order: newOrder };
    },
    []
  );

  const advanceOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      commit((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target || target.status === nextStatus) return prev;

        const now = new Date().toISOString();
        const wasShippedOrDelivered =
          target.status === 'shipped' || target.status === 'delivered';
        const wasCancelled = target.status === 'cancelled';

        let nextProducts = prev.products;
        const addedMovements: StockMovement[] = [];

        const trackingNumber =
          target.trackingNumber ||
          (nextStatus === 'packed' || nextStatus === 'shipped'
            ? `NPH-TRK-${Math.floor(100000 + Math.random() * 899999)}`
            : undefined);

        if (nextStatus === 'shipped' && !wasShippedOrDelivered && !wasCancelled) {
          nextProducts = prev.products.map((p) => {
            const item = target.items.find((i) => i.productId === p.id);
            if (!item) return p;
            return {
              ...p,
              onHand: Math.max(0, p.onHand - item.quantity),
              reserved: Math.max(0, p.reserved - item.quantity),
            };
          });
          target.items.forEach((item, idx) => {
            addedMovements.push({
              id: `mov-${Date.now()}-${idx}`,
              timestamp: now,
              sku: item.sku,
              productName: item.name,
              type: 'SHIP_OUT',
              deltaOnHand: -item.quantity,
              deltaReserved: -item.quantity,
              reference: target.orderNumber,
              actor: 'WMS Dispatch',
              note: `Shipped via ${trackingNumber}`,
            });
          });
        } else if (nextStatus === 'cancelled' && !wasShippedOrDelivered && !wasCancelled) {
          nextProducts = prev.products.map((p) => {
            const item = target.items.find((i) => i.productId === p.id);
            if (!item) return p;
            return {
              ...p,
              reserved: Math.max(0, p.reserved - item.quantity),
            };
          });
          target.items.forEach((item, idx) => {
            addedMovements.push({
              id: `mov-${Date.now()}-${idx}`,
              timestamp: now,
              sku: item.sku,
              productName: item.name,
              type: 'RELEASE',
              deltaOnHand: 0,
              deltaReserved: -item.quantity,
              reference: target.orderNumber,
              actor: 'WMS Fulfillment',
              note: 'Order cancelled — stock released to storefront',
            });
          });
        }

        return {
          ...prev,
          products: nextProducts,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? { ...o, status: nextStatus, updatedAt: now, trackingNumber }
              : o
          ),
          movements: [...addedMovements, ...prev.movements],
        };
      });
    },
    [commit]
  );

  const adjustStock = useCallback(
    (productId: string, delta: number, note: string) => {
      if (delta === 0) return;
      commit((prev) => {
        const product = prev.products.find((p) => p.id === productId);
        if (!product) return prev;
        const nextOnHand = Math.max(product.reserved, product.onHand + delta);
        const actualDelta = nextOnHand - product.onHand;
        if (actualDelta === 0) return prev;

        const now = new Date().toISOString();
        const movement: StockMovement = {
          id: `mov-${Date.now()}`,
          timestamp: now,
          sku: product.sku,
          productName: product.name,
          type: actualDelta > 0 ? 'RECEIVE' : 'ADJUSTMENT',
          deltaOnHand: actualDelta,
          deltaReserved: 0,
          reference: `ADJ-${Math.floor(1000 + Math.random() * 9000)}`,
          actor: 'Warehouse Operator',
          note: note.trim() || (actualDelta > 0 ? 'Manual stock receipt' : 'Cycle count adjustment'),
        };

        return {
          ...prev,
          products: prev.products.map((p) =>
            p.id === productId ? { ...p, onHand: nextOnHand } : p
          ),
          movements: [movement, ...prev.movements],
        };
      });
    },
    [commit]
  );

  const createProduct = useCallback(
    (input: Omit<ProductSKU, 'id' | 'reserved'>) => {
      commit((prev) => {
        const newProd: ProductSKU = {
          ...input,
          id: `prod-${Date.now()}`,
          reserved: 0,
        };
        const now = new Date().toISOString();
        const movement: StockMovement | null =
          newProd.onHand > 0
            ? {
                id: `mov-${Date.now()}`,
                timestamp: now,
                sku: newProd.sku,
                productName: newProd.name,
                type: 'RECEIVE',
                deltaOnHand: newProd.onHand,
                deltaReserved: 0,
                reference: 'INIT-PUTAWAY',
                actor: 'WMS Catalog',
                note: `Initial putaway to bin ${newProd.binLocation}`,
              }
            : null;
        return {
          ...prev,
          products: [newProd, ...prev.products],
          movements: movement ? [movement, ...prev.movements] : prev.movements,
        };
      });
    },
    [commit]
  );

  const updateProduct = useCallback(
    (productId: string, patch: Partial<ProductSKU>) => {
      commit((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
      }));
    },
    [commit]
  );

  const createPurchaseOrder = useCallback(
    (supplier: string, expectedDate: string, productId: string, quantity: number) => {
      commit((prev) => {
        const product = prev.products.find((p) => p.id === productId);
        if (!product || quantity <= 0) return prev;
        const po: PurchaseOrder = {
          id: `po-${Date.now()}`,
          poNumber: `PO-2026-${Math.floor(100 + Math.random() * 899)}`,
          supplier: supplier.trim() || 'Primary Studio Supplier',
          createdAt: new Date().toISOString(),
          expectedDate,
          status: 'ordered',
          items: [
            {
              productId: product.id,
              sku: product.sku,
              name: product.name,
              quantity,
              unitCost: product.cost,
            },
          ],
        };
        return {
          ...prev,
          purchaseOrders: [po, ...prev.purchaseOrders],
        };
      });
    },
    [commit]
  );

  const receivePurchaseOrder = useCallback(
    (poId: string) => {
      commit((prev) => {
        const po = prev.purchaseOrders.find((x) => x.id === poId);
        if (!po || po.status === 'received') return prev;
        const now = new Date().toISOString();

        const nextProducts = prev.products.map((p) => {
          const item = po.items.find((i) => i.productId === p.id);
          if (!item) return p;
          return { ...p, onHand: p.onHand + item.quantity };
        });

        const addedMovements: StockMovement[] = po.items.map((item, idx) => ({
          id: `mov-${Date.now()}-${idx}`,
          timestamp: now,
          sku: item.sku,
          productName: item.name,
          type: 'RECEIVE',
          deltaOnHand: item.quantity,
          deltaReserved: 0,
          reference: po.poNumber,
          actor: 'Inbound Dock #1',
          note: `Received from ${po.supplier}`,
        }));

        return {
          ...prev,
          products: nextProducts,
          purchaseOrders: prev.purchaseOrders.map((x) =>
            x.id === poId ? { ...x, status: 'received' } : x
          ),
          movements: [...addedMovements, ...prev.movements],
        };
      });
    },
    [commit]
  );

  const resetDemoData = useCallback(() => {
    writeState(INITIAL_COMMERCE_STATE);
    writeCart([]);
    setState(INITIAL_COMMERCE_STATE);
  }, []);

  return {
    state,
    hydrated,
    syncingFakeStore,
    fakeStoreError,
    syncFromFakeStore,
    placeOrder,
    advanceOrderStatus,
    adjustStock,
    createProduct,
    updateProduct,
    createPurchaseOrder,
    receivePurchaseOrder,
    resetDemoData,
  };
}
