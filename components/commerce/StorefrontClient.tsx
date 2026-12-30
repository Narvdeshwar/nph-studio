'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Tag,
  Truck,
  Warehouse,
  X,
} from 'lucide-react';
import { getAvailableStock, getStockStatus } from '@/data/commerceDemoData';
import { readCart, useCommerceStore, writeCart } from '@/lib/commerceStore';
import { CartItem, Order, ProductCategory, ProductSKU } from '@/types/commerce';
import { ProductVisual } from '@/components/commerce/ProductVisual';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Electronics',
  'Workspace',
  'Apparel',
  'Accessories',
];

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'in_stock';

const ORDER_STAGES: { key: Order['status']; label: string }[] = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'picking', label: 'Picking in Warehouse' },
  { key: 'packed', label: 'Packed & Labeled' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export function StorefrontClient() {
  const { state, hydrated, syncingFakeStore, syncFromFakeStore, placeOrder } = useCommerceStore();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [sort, setSort] = useState<SortOption>('featured');

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductSKU | null>(null);

  // Checkout form state
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Order tracker state
  const [trackQuery, setTrackQuery] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCart(readCart());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const updateCart = (next: CartItem[]) => {
    setCart(next);
    writeCart(next);
  };

  const publishedProducts = useMemo(
    () => state.products.filter((p) => p.published),
    [state.products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = publishedProducts.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    if (sort === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'in_stock') {
      return [...list].sort((a, b) => getAvailableStock(b) - getAvailableStock(a));
    }
    return list;
  }, [publishedProducts, category, search, sort]);

  const cartDetails = useMemo(() => {
    return cart
      .map((ci) => {
        const product = state.products.find((p) => p.id === ci.productId);
        if (!product) return null;
        return { ...ci, product, available: getAvailableStock(product) };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, state.products]);

  const totalCartItems = cartDetails.reduce((s, i) => s + i.quantity, 0);
  const subtotal = cartDetails.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const discountAmount =
    appliedPromo === 'WELCOME10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const shippingCost =
    cartDetails.length === 0
      ? 0
      : shippingMethod === 'express'
      ? 18
      : subtotal - discountAmount >= 150
      ? 0
      : 9;
  const grandTotal = Number((subtotal - discountAmount + shippingCost).toFixed(2));

  const addToCart = (product: ProductSKU, qty = 1) => {
    const avail = getAvailableStock(product);
    if (avail <= 0) return;
    const existing = cart.find((c) => c.productId === product.id);
    const nextQty = Math.min(avail, (existing?.quantity || 0) + qty);
    if (existing) {
      updateCart(
        cart.map((c) => (c.productId === product.id ? { ...c, quantity: nextQty } : c))
      );
    } else {
      updateCart([...cart, { productId: product.id, quantity: nextQty }]);
    }
  };

  const setCartQty = (productId: string, nextQty: number) => {
    const product = state.products.find((p) => p.id === productId);
    const maxAvail = product ? getAvailableStock(product) : 0;
    if (nextQty <= 0) {
      updateCart(cart.filter((c) => c.productId !== productId));
      return;
    }
    updateCart(
      cart.map((c) =>
        c.productId === productId ? { ...c, quantity: Math.min(maxAvail, nextQty) } : c
      )
    );
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'WELCOME10') {
      setAppliedPromo('WELCOME10');
    } else {
      setAppliedPromo('');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    if (!customerName.trim() || !customerEmail.trim() || !shippingAddress.trim()) {
      setCheckoutError('Please complete your name, email, and shipping address.');
      return;
    }

    const res = placeOrder({
      customerName,
      customerEmail,
      shippingAddress,
      shippingMethod,
      promoCode: appliedPromo || undefined,
      items: cart,
    });

    if (!res.ok) {
      setCheckoutError(res.error);
      return;
    }

    setConfirmedOrder(res.order);
    updateCart([]);
    setAppliedPromo('');
    setPromoInput('');
    setCustomerName('');
    setCustomerEmail('');
    setShippingAddress('');
  };

  const totalUnitsAvailable = publishedProducts.reduce(
    (sum, p) => sum + getAvailableStock(p),
    0
  );

  const trackedOrders = useMemo(() => {
    const q = trackQuery.trim().toLowerCase();
    if (!q) return state.orders.slice(0, 6);
    return state.orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
    );
  }, [state.orders, trackQuery]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900">
      {/* Top Announcement Bar */}
      <div className="bg-neutral-950 text-white text-xs py-2 px-4 text-center flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Live Warehouse Sync Active ({totalUnitsAvailable} units ready to ship)
        </span>
        <span className="text-neutral-400 hidden sm:inline">•</span>
        <span className="text-neutral-300">
          Free standard shipping over $150 • Use code{' '}
          <strong className="text-amber-300 font-mono">WELCOME10</strong> for 10% off
        </span>
      </div>

      {/* Storefront Header */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-black/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/shop" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-bold tracking-tight group-hover:bg-[#D93815] transition-colors">
                N
              </div>
              <div>
                <div className="font-bold text-sm tracking-tight leading-none">
                  NPH SUPPLY CO.
                </div>
                <div className="text-[11px] text-neutral-500 font-mono mt-0.5">
                  DIRECT-FROM-WAREHOUSE
                </div>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keyboards, desk gear, SKUs..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-white border border-black/10 focus:outline-none focus:ring-2 focus:ring-neutral-900/15"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => void syncFromFakeStore(true)}
              disabled={syncingFakeStore}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white border border-black/10 hover:bg-neutral-100 disabled:opacity-50 transition-colors cursor-pointer"
              title="Load live products & images from FakeStore API"
            >
              <Package className="w-4 h-4 text-neutral-600" />
              <span className="hidden lg:inline">
                {syncingFakeStore ? 'Syncing...' : 'Sync FakeStore'}
              </span>
            </button>

            <button
              onClick={() => setTrackerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white border border-black/10 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <Truck className="w-4 h-4 text-neutral-600" />
              <span className="hidden sm:inline">Track Orders</span>
            </button>

            <Link
              href="/warehouse"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
            >
              <Warehouse className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Warehouse WMS</span>
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold bg-[#D93815] text-white hover:bg-[#b82e10] transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Cart</span>
              {totalCartItems > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-white text-[#D93815] font-bold leading-none">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero Banner */}
        <section className="rounded-2xl bg-white border border-neutral-200 p-6 sm:p-10 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-neutral-100 border border-neutral-200 text-xs font-mono text-neutral-700 mb-4">
                <Boxes className="w-3.5 h-3.5 text-[#D93815]" />
                REAL-TIME INVENTORY &amp; FULFILLMENT ENGINE
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-900 leading-[1.08]">
                Engineered Studio Goods,{' '}
                <span className="text-neutral-500">Shipped Direct from Our Floor.</span>
              </h1>
              <p className="text-neutral-600 text-sm sm:text-base mt-3 max-w-xl">
                Every item below reflects live warehouse availability across Zones A–D. Placing an
                order immediately reserves bin stock and dispatches a pick ticket to{' '}
                <Link href="/warehouse" className="underline font-medium text-neutral-900 hover:text-[#D93815]">
                  Warehouse WMS
                </Link>
                .
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              <div className="rounded-xl bg-neutral-50 border border-neutral-200 px-4 py-3">
                <div className="text-xs text-neutral-500">Active SKUs</div>
                <div className="text-2xl font-bold text-neutral-900 mt-0.5">{publishedProducts.length}</div>
              </div>
              <div className="rounded-xl bg-neutral-50 border border-neutral-200 px-4 py-3">
                <div className="text-xs text-neutral-500">In-Stock Units</div>
                <div className="text-2xl font-bold mt-0.5 text-emerald-600">
                  {totalUnitsAvailable}
                </div>
              </div>
              <div className="rounded-xl bg-neutral-50 border border-neutral-200 px-4 py-3">
                <div className="text-xs text-neutral-500">Live Orders</div>
                <div className="text-2xl font-bold text-neutral-900 mt-0.5">{state.orders.length}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Filter & Sort Controls */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-neutral-900 text-white'
                      : 'bg-white text-neutral-700 border border-black/10 hover:bg-neutral-100'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="md:hidden flex-1 relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-white border border-black/10"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="px-3.5 py-2 rounded-xl text-sm bg-white border border-black/10 font-medium focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="in_stock">Sort: In-Stock First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </section>

        {/* Product Grid */}
        {!hydrated ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 rounded-3xl bg-white border border-black/8 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-3xl bg-white border border-black/8 p-12 text-center">
            <Package className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold">No matching products</h3>
            <p className="text-sm text-neutral-500 mt-1">
              Try clearing your search or selecting another category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const avail = getAvailableStock(product);
              const status = getStockStatus(product);
              const inCart = cart.find((c) => c.productId === product.id)?.quantity || 0;

              return (
                <div
                  key={product.id}
                  className="group rounded-3xl bg-white border border-black/8 p-4 flex flex-col justify-between hover:shadow-lg hover:border-black/15 transition-all"
                >
                  <div>
                    <div
                      onClick={() => setSelectedProduct(product)}
                      className="cursor-pointer"
                    >
                      <ProductVisual product={product} />
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        {product.category}
                      </span>
                      {status === 'in_stock' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          In Stock ({avail})
                        </span>
                      )}
                      {status === 'low_stock' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3 h-3" />
                          Only {avail} left
                        </span>
                      )}
                      {status === 'out_of_stock' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="text-left mt-2 block w-full cursor-pointer"
                    >
                      <h2 className="text-lg font-bold text-neutral-900 group-hover:text-[#D93815] transition-colors line-clamp-2">
                        {product.name}
                      </h2>
                      <p className="text-sm text-neutral-500 mt-0.5 line-clamp-1">{product.subtitle}</p>
                    </button>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {product.specs.slice(0, 3).map((spec) => (
                        <span
                          key={spec}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-black/6 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xl font-bold">${product.price}</div>
                      {product.reserved > 0 && (
                        <div className="text-[11px] text-neutral-400">
                          {product.reserved} reserved in orders
                        </div>
                      )}
                    </div>

                    {inCart > 0 ? (
                      <div className="flex items-center gap-2 bg-neutral-100 rounded-xl p-1">
                        <button
                          onClick={() => setCartQty(product.id, inCart - 1)}
                          className="w-8 h-8 rounded-lg bg-white flex items-center justify-center hover:bg-neutral-200 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold">{inCart}</span>
                        <button
                          onClick={() => setCartQty(product.id, inCart + 1)}
                          disabled={inCart >= avail}
                          className="w-8 h-8 rounded-lg bg-white flex items-center justify-center hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(product, 1)}
                        disabled={avail <= 0}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-neutral-900 text-white hover:bg-[#D93815] disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        {avail <= 0 ? 'Sold Out' : 'Add to Cart'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Product Quick View Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
              <ProductVisual product={selectedProduct} />
              <div>
                <span className="text-xs font-mono text-neutral-500">
                  SKU: {selectedProduct.sku} • ZONE {selectedProduct.zone}
                </span>
                <h2 className="text-2xl font-bold mt-1">{selectedProduct.name}</h2>
                <p className="text-sm text-neutral-500 mt-1">{selectedProduct.subtitle}</p>
                <div className="text-2xl font-bold mt-3">${selectedProduct.price}</div>

                <p className="text-sm text-neutral-600 mt-4 leading-relaxed">
                  {selectedProduct.description}
                </p>

                <div className="mt-4 p-3 rounded-2xl bg-neutral-50 border border-black/8 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[11px] text-neutral-500">On Hand</div>
                    <div className="font-bold text-sm">{selectedProduct.onHand}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-neutral-500">Reserved</div>
                    <div className="font-bold text-sm text-amber-600">
                      {selectedProduct.reserved}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-neutral-500">Available</div>
                    <div className="font-bold text-sm text-emerald-600">
                      {getAvailableStock(selectedProduct)}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    addToCart(selectedProduct, 1);
                    setSelectedProduct(null);
                    setCartOpen(true);
                  }}
                  disabled={getAvailableStock(selectedProduct) <= 0}
                  className="mt-5 w-full py-3 rounded-xl font-semibold bg-neutral-900 text-white hover:bg-[#D93815] disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors cursor-pointer"
                >
                  {getAvailableStock(selectedProduct) <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-black/8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                <h2 className="font-bold text-lg">Your Cart ({totalCartItems})</h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-neutral-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartDetails.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingBag className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
                  <p className="font-medium text-neutral-700">Your cart is empty</p>
                  <p className="text-sm text-neutral-500 mt-1">
                    Add products from the storefront to test live warehouse allocation.
                  </p>
                </div>
              ) : (
                cartDetails.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-black/8 bg-neutral-50/70"
                  >
                    <ProductVisual product={item.product} compact />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{item.product.name}</div>
                      <div className="text-xs text-neutral-500 font-mono">
                        ${item.product.price} • Bin {item.product.binLocation}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => setCartQty(item.productId, item.quantity - 1)}
                          className="w-6 h-6 rounded-md bg-white border border-black/10 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                        <button
                          onClick={() => setCartQty(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.available}
                          className="w-6 h-6 rounded-md bg-white border border-black/10 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <span className="text-[11px] text-neutral-400 ml-1">
                          ({item.available} avail)
                        </span>
                      </div>
                    </div>
                    <div className="font-bold text-sm">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartDetails.length > 0 && (
              <div className="p-6 border-t border-black/8 bg-neutral-50 space-y-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (try WELCOME10)"
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white border border-black/10"
                    />
                  </div>
                  <button
                    onClick={handleApplyPromo}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
                  >
                    Apply
                  </button>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Promo (WELCOME10)</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-600">
                    <span>Estimated Shipping</span>
                    <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t border-black/8">
                    <span>Total</span>
                    <span>${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCartOpen(false);
                    setConfirmedOrder(null);
                    setCheckoutOpen(true);
                  }}
                  className="w-full py-3.5 rounded-xl font-semibold bg-[#D93815] text-white hover:bg-[#b82e10] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout & Order Confirmation Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 relative shadow-2xl max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setCheckoutOpen(false)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {confirmedOrder ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold">Order Confirmed &amp; Reserved!</h2>
                <p className="text-sm text-neutral-600 mt-1">
                  Order <strong className="font-mono">{confirmedOrder.orderNumber}</strong> has been
                  sent to the warehouse floor for picking.
                </p>

                <div className="mt-5 p-4 rounded-2xl bg-neutral-50 border border-black/8 text-left space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Reserved Warehouse Bins
                  </div>
                  {confirmedOrder.items.map((item) => (
                    <div key={item.sku} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}× {item.name}
                      </span>
                      <span className="font-mono text-xs bg-neutral-200 px-2 py-0.5 rounded">
                        BIN {item.binLocation}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-black/8 flex justify-between font-bold text-sm">
                    <span>Total Paid</span>
                    <span>${confirmedOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setCheckoutOpen(false);
                      setTrackQuery(confirmedOrder.orderNumber);
                      setTrackerOpen(true);
                    }}
                    className="flex-1 py-3 rounded-xl font-semibold border border-black/15 hover:bg-neutral-100 cursor-pointer"
                  >
                    Track Live Status
                  </button>
                  <Link
                    href="/warehouse"
                    className="flex-1 py-3 rounded-xl font-semibold bg-neutral-900 text-white hover:bg-neutral-800 inline-flex items-center justify-center gap-2"
                  >
                    <Warehouse className="w-4 h-4 text-amber-300" />
                    Fulfill in Warehouse WMS
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold">Checkout</h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Stock is reserved in real time from our warehouse bins upon order confirmation.
                  </p>
                </div>

                {checkoutError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Rohan Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="rohan@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    Shipping Address
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="221B Residency Road, Bengaluru 560025"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                    Fulfillment Speed
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setShippingMethod('standard')}
                      className={`p-3 rounded-xl border text-left cursor-pointer ${
                        shippingMethod === 'standard'
                          ? 'border-neutral-900 bg-neutral-50'
                          : 'border-black/10'
                      }`}
                    >
                      <div className="text-sm font-semibold">Standard Ground</div>
                      <div className="text-xs text-neutral-500">
                        {subtotal - discountAmount >= 150 ? 'FREE' : '$9.00'} • 3–5 days
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShippingMethod('express')}
                      className={`p-3 rounded-xl border text-left cursor-pointer ${
                        shippingMethod === 'express'
                          ? 'border-neutral-900 bg-neutral-50'
                          : 'border-black/10'
                      }`}
                    >
                      <div className="text-sm font-semibold">Express Air</div>
                      <div className="text-xs text-neutral-500">$18.00 • Next-day dispatch</div>
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-neutral-50 border border-black/8 space-y-1.5 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>Items ({totalCartItems})</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount ({appliedPromo})</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-600">
                    <span>Shipping</span>
                    <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t border-black/8">
                    <span>Order Total</span>
                    <span>${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-semibold bg-[#D93815] text-white hover:bg-[#b82e10] transition-colors cursor-pointer"
                >
                  Place Order • ${grandTotal.toFixed(2)}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Live Order Tracker Modal */}
      {trackerOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setTrackerOpen(false)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D93815]" />
              Live Warehouse Order Tracker
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Updates in real time as warehouse operators pick, pack, and ship orders in{' '}
              <Link href="/warehouse" className="underline font-medium">
                /warehouse
              </Link>
              .
            </p>

            <div className="mt-4 relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={trackQuery}
                onChange={(e) => setTrackQuery(e.target.value)}
                placeholder="Search by Order # (e.g. ORD-2026-1041), name, or email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/15 text-sm"
              />
            </div>

            <div className="mt-5 space-y-4">
              {trackedOrders.map((order) => {
                const currentIdx = ORDER_STAGES.findIndex((s) => s.key === order.status);
                return (
                  <div
                    key={order.id}
                    className="p-4 rounded-2xl border border-black/10 bg-neutral-50/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-bold text-sm">{order.orderNumber}</span>
                        <span className="text-xs text-neutral-500 ml-2">
                          • {order.customerName}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase ${
                          order.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-700'
                            : order.status === 'shipped' || order.status === 'delivered'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    {order.status !== 'cancelled' && (
                      <div className="mt-3 grid grid-cols-5 gap-1.5">
                        {ORDER_STAGES.map((stage, idx) => {
                          const done = idx <= currentIdx;
                          return (
                            <div key={stage.key} className="text-center">
                              <div
                                className={`h-1.5 rounded-full ${
                                  done ? 'bg-emerald-500' : 'bg-neutral-200'
                                }`}
                              />
                              <div
                                className={`text-[10px] mt-1 leading-tight ${
                                  done ? 'text-neutral-900 font-semibold' : 'text-neutral-400'
                                }`}
                              >
                                {stage.label}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                      <span>
                        {order.items.map((i) => `${i.quantity}× ${i.sku}`).join(', ')}
                      </span>
                      {order.trackingNumber && (
                        <span className="font-mono text-neutral-800">
                          Tracking: {order.trackingNumber}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
