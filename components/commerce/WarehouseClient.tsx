'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  History,
  LayoutDashboard,
  MapPin,
  PackageCheck,
  PackagePlus,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Store,
  Truck,
  Warehouse,
  X,
} from 'lucide-react';
import { getAvailableStock, getStockStatus } from '@/data/commerceDemoData';
import { useCommerceStore } from '@/lib/commerceStore';
import { OrderStatus, ProductCategory, ProductSKU } from '@/types/commerce';

type WmsTab = 'overview' | 'inventory' | 'fulfillment' | 'map' | 'inbound';

const ZONES: { id: 'A' | 'B' | 'C' | 'D'; label: string; focus: string }[] = [
  { id: 'A', label: 'Zone A', focus: 'Electronics & High-Value' },
  { id: 'B', label: 'Zone B', focus: 'Workspace & Ergonomics' },
  { id: 'C', label: 'Zone C', focus: 'Apparel & Soft Goods' },
  { id: 'D', label: 'Zone D', focus: 'Accessories & Fast-Pick' },
];

export function WarehouseClient() {
  const {
    state,
    hydrated,
    syncingFakeStore,
    syncFromFakeStore,
    advanceOrderStatus,
    adjustStock,
    createProduct,
    updateProduct,
    createPurchaseOrder,
    receivePurchaseOrder,
    resetDemoData,
  } = useCommerceStore();

  const [activeTab, setActiveTab] = useState<WmsTab>('overview');
  const [skuSearch, setSkuSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState<'ALL' | 'A' | 'B' | 'C' | 'D'>('ALL');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');

  // Adjust Stock Modal
  const [adjustTarget, setAdjustTarget] = useState<ProductSKU | null>(null);
  const [adjustDelta, setAdjustDelta] = useState<number>(10);
  const [adjustNote, setAdjustNote] = useState('');

  // New SKU Modal
  const [newSkuOpen, setNewSkuOpen] = useState(false);
  const [newSkuForm, setNewSkuForm] = useState({
    sku: '',
    name: '',
    subtitle: '',
    description: '',
    category: 'Electronics' as ProductCategory,
    price: 99,
    cost: 42,
    zone: 'A' as 'A' | 'B' | 'C' | 'D',
    binLocation: 'A-04-01',
    onHand: 25,
    reorderPoint: 8,
    weightKg: 0.8,
  });

  // New PO Modal
  const [newPoOpen, setNewPoOpen] = useState(false);
  const [poSupplier, setPoSupplier] = useState('Shenzhen Precision Peripherals Ltd.');
  const [poProductId, setPoProductId] = useState(state.products[0]?.id || 'prod-01');
  const [poQty, setPoQty] = useState(25);
  const [poDate, setPoDate] = useState('2027-01-05');

  const kpis = useMemo(() => {
    const totalOnHand = state.products.reduce((s, p) => s + p.onHand, 0);
    const totalReserved = state.products.reduce((s, p) => s + p.reserved, 0);
    const lowOrOut = state.products.filter((p) => getStockStatus(p) !== 'in_stock');
    const pendingFulfillment = state.orders.filter((o) =>
      ['pending', 'picking', 'packed'].includes(o.status)
    ).length;
    const costValue = state.products.reduce((s, p) => s + p.onHand * p.cost, 0);
    const retailValue = state.products.reduce((s, p) => s + p.onHand * p.price, 0);

    return {
      totalSkus: state.products.length,
      totalOnHand,
      totalReserved,
      totalAvailable: totalOnHand - totalReserved,
      lowOrOutCount: lowOrOut.length,
      lowOrOutItems: lowOrOut,
      pendingFulfillment,
      costValue,
      retailValue,
    };
  }, [state.products, state.orders]);

  const filteredProducts = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    return state.products.filter((p) => {
      if (zoneFilter !== 'ALL' && p.zone !== zoneFilter) return false;
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.binLocation.toLowerCase().includes(q)
      );
    });
  }, [state.products, skuSearch, zoneFilter]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return state.orders;
    return state.orders.filter((o) => o.status === orderFilter);
  }, [state.orders, orderFilter]);

  const handleExportXlsx = () => {
    const rows = state.products.map((p) => ({
      SKU: p.sku,
      Name: p.name,
      Category: p.category,
      Zone: p.zone,
      Bin: p.binLocation,
      OnHand: p.onHand,
      Reserved: p.reserved,
      Available: getAvailableStock(p),
      ReorderPoint: p.reorderPoint,
      UnitCost: p.cost,
      RetailPrice: p.price,
      Status: getStockStatus(p),
      PublishedOnStore: p.published ? 'Yes' : 'No',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
    XLSX.writeFile(wb, `nph-warehouse-inventory-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    adjustStock(adjustTarget.id, adjustDelta, adjustNote);
    setAdjustTarget(null);
    setAdjustNote('');
  };

  const handleCreateSku = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkuForm.sku.trim() || !newSkuForm.name.trim()) return;
    createProduct({
      sku: newSkuForm.sku.trim().toUpperCase(),
      name: newSkuForm.name.trim(),
      subtitle: newSkuForm.subtitle.trim() || 'Standard Studio Edition',
      description:
        newSkuForm.description.trim() ||
        'Added via Warehouse Management System and published directly to the storefront.',
      category: newSkuForm.category,
      price: Number(newSkuForm.price) || 0,
      cost: Number(newSkuForm.cost) || 0,
      zone: newSkuForm.zone,
      binLocation: newSkuForm.binLocation.trim().toUpperCase() || `${newSkuForm.zone}-01-01`,
      onHand: Math.max(0, Number(newSkuForm.onHand) || 0),
      reorderPoint: Math.max(0, Number(newSkuForm.reorderPoint) || 5),
      weightKg: Number(newSkuForm.weightKg) || 0.5,
      accentColor: '#D93815',
      badge: 'New',
      specs: ['Warehouse Verified', `Zone ${newSkuForm.zone}`],
      published: true,
    });
    setNewSkuOpen(false);
    setNewSkuForm({
      ...newSkuForm,
      sku: '',
      name: '',
      subtitle: '',
      description: '',
    });
  };

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    createPurchaseOrder(poSupplier, poDate, poProductId, poQty);
    setNewPoOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900">
      {/* Top WMS Operational Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm tracking-tight flex items-center gap-2 text-neutral-900">
                NPH WAREHOUSE WMS
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  SYNCED WITH /SHOP
                </span>
              </div>
              <div className="text-[11px] text-neutral-500 font-mono">
                INVENTORY • BIN LOCATIONS • PICK / PACK / SHIP
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => void syncFromFakeStore(true)}
              disabled={syncingFakeStore}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 disabled:opacity-50 cursor-pointer"
              title="Import live products & images from fakestoreapi.com"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingFakeStore ? 'animate-spin' : ''}`} />
              <span className="hidden lg:inline">
                {syncingFakeStore ? 'Syncing API...' : 'Sync FakeStore API'}
              </span>
            </button>

            <button
              onClick={handleExportXlsx}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export XLSX
            </button>

            <button
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 cursor-pointer"
              title="Reset demo inventory & orders"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset Demo</span>
            </button>

            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#D93815] text-white hover:bg-[#b82e10] transition-colors"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Open Storefront</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto border-t border-neutral-100 bg-white">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'inventory', label: 'Inventory & SKUs', icon: Boxes },
            {
              id: 'fulfillment',
              label: `Fulfillment (${kpis.pendingFulfillment})`,
              icon: ClipboardList,
            },
            { id: 'map', label: 'Warehouse Map', icon: MapPin },
            { id: 'inbound', label: 'Inbound & Ledger', icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as WmsTab)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'border-neutral-900 text-neutral-900'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Units On Hand</div>
            <div className="text-2xl font-bold mt-1 text-neutral-900">
              {hydrated ? kpis.totalOnHand : '—'}
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">{kpis.totalSkus} active SKUs</div>
          </div>

          <div className="rounded-2xl bg-white border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Available for Sale</div>
            <div className="text-2xl font-bold mt-1 text-emerald-600">
              {hydrated ? kpis.totalAvailable : '—'}
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">
              {kpis.totalReserved} reserved in orders
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Pending Picks</div>
            <div className="text-2xl font-bold mt-1 text-amber-600">
              {kpis.pendingFulfillment}
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">Orders awaiting dispatch</div>
          </div>

          <div className="rounded-2xl bg-white border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Stock Alerts</div>
            <div
              className={`text-2xl font-bold mt-1 ${
                kpis.lowOrOutCount > 0 ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {kpis.lowOrOutCount}
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">Low or out-of-stock SKUs</div>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded-2xl bg-white border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Inventory Valuation</div>
            <div className="text-2xl font-bold mt-1 text-neutral-900">
              ${kpis.retailValue.toLocaleString()}
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">
              Cost basis: ${kpis.costValue.toLocaleString()}
            </div>
          </div>
        </section>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Low Stock & Reorder Queue */}
            <div className="lg:col-span-2 rounded-2xl bg-white border border-neutral-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-base flex items-center gap-2 text-neutral-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Low Stock &amp; Reorder Alerts
                </h2>
                <button
                  onClick={() => setActiveTab('inventory')}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:underline cursor-pointer"
                >
                  View all SKUs →
                </button>
              </div>

              {kpis.lowOrOutItems.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-neutral-50 border border-neutral-200">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-neutral-800">
                    All SKUs are above reorder thresholds.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {kpis.lowOrOutItems.map((p) => {
                    const avail = getAvailableStock(p);
                    return (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs px-2 py-0.5 rounded bg-white border border-neutral-200 text-neutral-700">
                              {p.sku}
                            </span>
                            <span className="font-semibold text-sm text-neutral-900">{p.name}</span>
                          </div>
                          <div className="text-xs text-neutral-500 mt-1">
                            Bin <span className="font-mono">{p.binLocation}</span> • Available:{' '}
                            <strong className={avail === 0 ? 'text-rose-600' : 'text-amber-600'}>
                              {avail}
                            </strong>{' '}
                            / Reorder Point: {p.reorderPoint}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setAdjustTarget(p);
                              setAdjustDelta(20);
                              setAdjustNote('Emergency restock');
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                          >
                            + Quick Receive
                          </button>
                          <button
                            onClick={() => {
                              setPoProductId(p.id);
                              setPoQty(25);
                              setNewPoOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-800 cursor-pointer"
                          >
                            Create PO
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Active Orders Snapshot */}
              <div className="mt-6 pt-5 border-t border-neutral-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-sm flex items-center gap-2 text-neutral-900">
                    <Truck className="w-4 h-4 text-neutral-700" />
                    Active Fulfillment Queue
                  </h3>
                  <button
                    onClick={() => setActiveTab('fulfillment')}
                    className="text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:underline cursor-pointer"
                  >
                    Open Pick &amp; Pack →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {state.orders.slice(0, 4).map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-mono text-xs font-bold text-neutral-900">
                          {o.orderNumber}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {o.customerName} • {o.items.length} line(s)
                        </div>
                      </div>
                      <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-white border border-neutral-200 text-neutral-700">
                        {o.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Stock Movements */}
            <div className="rounded-2xl bg-white border border-neutral-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-base flex items-center gap-2 text-neutral-900">
                  <History className="w-4 h-4 text-neutral-700" />
                  Recent Ledger
                </h2>
                <button
                  onClick={() => setActiveTab('inbound')}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:underline cursor-pointer"
                >
                  Full Audit →
                </button>
              </div>
              <div className="space-y-3">
                {state.movements.slice(0, 7).map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-neutral-900">{m.sku}</span>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-medium ${
                          m.type === 'RECEIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : m.type === 'SHIP_OUT'
                            ? 'bg-sky-50 text-sky-700 border border-sky-200'
                            : m.type === 'RESERVE'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-white text-neutral-700 border border-neutral-200'
                        }`}
                      >
                        {m.type}
                      </span>
                    </div>
                    <div className="text-neutral-600 mt-1">{m.note}</div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1.5 font-mono">
                      <span>{m.reference}</span>
                      <span>
                        OH: {m.deltaOnHand >= 0 ? `+${m.deltaOnHand}` : m.deltaOnHand} | RES:{' '}
                        {m.deltaReserved >= 0 ? `+${m.deltaReserved}` : m.deltaReserved}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INVENTORY & SKUS */}
        {activeTab === 'inventory' && (
          <div className="rounded-2xl bg-white border border-neutral-200 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-1 items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={skuSearch}
                    onChange={(e) => setSkuSearch(e.target.value)}
                    placeholder="Search SKU, name, or bin..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-900"
                  />
                </div>
                <select
                  value={zoneFilter}
                  onChange={(e) =>
                    setZoneFilter(e.target.value as 'ALL' | 'A' | 'B' | 'C' | 'D')
                  }
                  className="px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm text-neutral-800"
                >
                  <option value="ALL">All Zones</option>
                  <option value="A">Zone A</option>
                  <option value="B">Zone B</option>
                  <option value="C">Zone C</option>
                  <option value="D">Zone D</option>
                </select>
              </div>

              <button
                onClick={() => setNewSkuOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add New SKU
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs text-neutral-500 uppercase">
                    <th className="py-3 px-3">SKU &amp; Product</th>
                    <th className="py-3 px-3">Bin</th>
                    <th className="py-3 px-3 text-right">On Hand</th>
                    <th className="py-3 px-3 text-right">Reserved</th>
                    <th className="py-3 px-3 text-right">Available</th>
                    <th className="py-3 px-3 text-right">Price</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Storefront</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredProducts.map((p) => {
                    const avail = getAvailableStock(p);
                    const status = getStockStatus(p);
                    return (
                      <tr key={p.id} className="hover:bg-neutral-50">
                        <td className="py-3 px-3">
                          <div className="font-mono text-xs text-neutral-500">{p.sku}</div>
                          <div className="font-medium text-neutral-900">{p.name}</div>
                          <div className="text-xs text-neutral-500">{p.category}</div>
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-neutral-700">
                          {p.binLocation}
                        </td>
                        <td className="py-3 px-3 text-right font-mono">{p.onHand}</td>
                        <td className="py-3 px-3 text-right font-mono text-amber-600">
                          {p.reserved}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-600">
                          {avail}
                        </td>
                        <td className="py-3 px-3 text-right font-mono">${p.price}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                              status === 'in_stock'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : status === 'low_stock'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => updateProduct(p.id, { published: !p.published })}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                              p.published
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-neutral-100 text-neutral-500 border border-neutral-200'
                            }`}
                          >
                            {p.published ? 'Live' : 'Hidden'}
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => {
                              setAdjustTarget(p);
                              setAdjustDelta(10);
                              setAdjustNote('');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-800 cursor-pointer"
                          >
                            <SlidersHorizontal className="w-3 h-3" />
                            Adjust
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: FULFILLMENT (PICK, PACK, SHIP) */}
        {activeTab === 'fulfillment' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'pending', 'picking', 'packed', 'shipped', 'delivered', 'cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    onClick={() => setOrderFilter(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase cursor-pointer ${
                      orderFilter === st
                        ? 'bg-neutral-900 text-white'
                        : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-white border border-neutral-200 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono font-bold text-base text-neutral-900">
                          {order.orderNumber}
                        </div>
                        <div className="text-xs text-neutral-600 mt-0.5">
                          {order.customerName} ({order.customerEmail})
                        </div>
                        <div className="text-xs text-neutral-500 mt-0.5">{order.shippingAddress}</div>
                      </div>
                      <div className="text-right">
                        <span className="px-2.5 py-1 rounded-full text-xs font-mono uppercase bg-neutral-100 border border-neutral-200 text-neutral-800">
                          {order.status}
                        </span>
                        <div className="text-sm font-bold mt-1.5">${order.total.toFixed(2)}</div>
                      </div>
                    </div>

                    {/* Pick List with Bin Locations */}
                    <div className="mt-4 p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                      <div className="text-[11px] font-mono uppercase text-neutral-500">
                        Warehouse Pick List ({order.shippingMethod} shipping)
                      </div>
                      {order.items.map((item) => (
                        <div
                          key={item.sku}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-neutral-800">
                            <strong className="text-neutral-900">{item.quantity}×</strong> {item.name}{' '}
                            <span className="text-neutral-500 font-mono">({item.sku})</span>
                          </span>
                          <span className="font-mono px-2 py-0.5 rounded bg-white border border-neutral-200 text-neutral-800">
                            BIN {item.binLocation}
                          </span>
                        </div>
                      ))}
                      {order.trackingNumber && (
                        <div className="pt-2 border-t border-neutral-200 text-xs font-mono text-emerald-700">
                          Tracking: {order.trackingNumber}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Workflow Action Buttons */}
                  <div className="mt-4 pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      {order.status === 'pending' && (
                        <button
                          onClick={() => advanceOrderStatus(order.id, 'picking')}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
                        >
                          Start Picking
                        </button>
                      )}
                      {order.status === 'picking' && (
                        <button
                          onClick={() => advanceOrderStatus(order.id, 'packed')}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
                        >
                          Mark Packed
                        </button>
                      )}
                      {order.status === 'packed' && (
                        <button
                          onClick={() => advanceOrderStatus(order.id, 'shipped')}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Ship Order (Deduct Stock)
                        </button>
                      )}
                      {order.status === 'shipped' && (
                        <button
                          onClick={() => advanceOrderStatus(order.id, 'delivered')}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>

                    {['pending', 'picking', 'packed'].includes(order.status) && (
                      <button
                        onClick={() => advanceOrderStatus(order.id, 'cancelled')}
                        className="px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        Cancel &amp; Release Stock
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: WAREHOUSE MAP */}
        {activeTab === 'map' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ZONES.map((zone) => {
              const zoneProducts = state.products.filter((p) => p.zone === zone.id);
              const zoneUnits = zoneProducts.reduce((s, p) => s + p.onHand, 0);
              return (
                <div
                  key={zone.id}
                  className="rounded-2xl bg-white border border-neutral-200 p-5"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-base flex items-center gap-2 text-neutral-900">
                        <span className="w-7 h-7 rounded-lg bg-neutral-900 text-white font-mono text-sm flex items-center justify-center">
                          {zone.id}
                        </span>
                        {zone.label}
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">{zone.focus}</p>
                    </div>
                    <div className="text-right font-mono text-xs text-neutral-600">
                      <div>{zoneProducts.length} Bins</div>
                      <div className="text-emerald-600 font-semibold">{zoneUnits} Units</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {zoneProducts.map((p) => {
                      const avail = getAvailableStock(p);
                      const status = getStockStatus(p);
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            setAdjustTarget(p);
                            setAdjustDelta(10);
                            setAdjustNote(`Bin ${p.binLocation} cycle adjustment`);
                          }}
                          className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 hover:border-neutral-900 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-neutral-900">
                              {p.binLocation}
                            </span>
                            <span
                              className={`w-2 h-2 rounded-full ${
                                status === 'in_stock'
                                  ? 'bg-emerald-500'
                                  : status === 'low_stock'
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                            />
                          </div>
                          <div className="text-xs font-semibold text-neutral-800 mt-1 truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 mt-1">
                            OH: {p.onHand} • RES: {p.reserved} • AVAIL: {avail}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 5: INBOUND & LEDGER */}
        {activeTab === 'inbound' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Inbound Purchase Orders */}
            <div className="rounded-2xl bg-white border border-neutral-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base flex items-center gap-2 text-neutral-900">
                  <PackagePlus className="w-4 h-4 text-emerald-600" />
                  Inbound Purchase Orders
                </h2>
                <button
                  onClick={() => setNewPoOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New PO
                </button>
              </div>

              <div className="space-y-3">
                {state.purchaseOrders.map((po) => (
                  <div
                    key={po.id}
                    className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-neutral-900">
                        {po.poNumber}
                      </span>
                      <span
                        className={`text-[11px] font-mono uppercase px-2 py-0.5 rounded ${
                          po.status === 'received'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-sky-50 text-sky-700 border border-sky-200'
                        }`}
                      >
                        {po.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-neutral-500">
                      Supplier: {po.supplier} • ETA: {po.expectedDate}
                    </div>
                    {po.items.map((item) => (
                      <div key={item.sku} className="text-xs text-neutral-800 font-mono">
                        +{item.quantity}× {item.sku} ({item.name})
                      </div>
                    ))}
                    {po.status !== 'received' && (
                      <button
                        onClick={() => receivePurchaseOrder(po.id)}
                        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        Receive Shipment to Bin
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Full Audit Ledger */}
            <div className="rounded-2xl bg-white border border-neutral-200 p-5 space-y-4">
              <h2 className="font-bold text-base flex items-center gap-2 text-neutral-900">
                <History className="w-4 h-4 text-neutral-700" />
                Inventory Audit Ledger
              </h2>
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {state.movements.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {m.deltaOnHand > 0 ? (
                          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5 text-amber-600" />
                        )}
                        <span className="font-mono font-bold text-neutral-900">{m.sku}</span>
                        <span className="text-neutral-500">• {m.type}</span>
                      </div>
                      <span className="font-mono text-neutral-500">{m.reference}</span>
                    </div>
                    <div className="text-neutral-700 mt-1">{m.note}</div>
                    <div className="flex justify-between text-[11px] text-neutral-500 mt-1 font-mono">
                      <span>{m.actor}</span>
                      <span>
                        OnHand {m.deltaOnHand >= 0 ? `+${m.deltaOnHand}` : m.deltaOnHand} | Reserved{' '}
                        {m.deltaReserved >= 0 ? `+${m.deltaReserved}` : m.deltaReserved}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Adjust Stock Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="bg-white border border-neutral-200 rounded-2xl max-w-md w-full p-6 space-y-4 relative shadow-xl"
          >
            <button
              type="button"
              onClick={() => setAdjustTarget(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <div className="font-mono text-xs text-neutral-500">{adjustTarget.sku}</div>
              <h3 className="font-bold text-lg text-neutral-900">{adjustTarget.name}</h3>
              <p className="text-xs text-neutral-500">
                Current On Hand: {adjustTarget.onHand} • Reserved: {adjustTarget.reserved}
              </p>
            </div>

            <div>
              <label className="block text-xs text-neutral-600 font-medium mb-1">
                Quantity Delta (+ to receive, - to deduct)
              </label>
              <input
                type="number"
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-neutral-600 font-medium mb-1">
                Reason / Audit Note
              </label>
              <input
                type="text"
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                placeholder="e.g. Cycle count correction or dock receipt"
                className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-semibold bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
            >
              Commit Stock Adjustment
            </button>
          </form>
        </div>
      )}

      {/* Add New SKU Modal */}
      {newSkuOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSku}
            className="bg-white border border-neutral-200 rounded-2xl max-w-lg w-full p-6 space-y-3 relative max-h-[90vh] overflow-y-auto shadow-xl"
          >
            <button
              type="button"
              onClick={() => setNewSkuOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-bold text-lg text-neutral-900">
              Add New SKU (Auto-Publishes to /shop)
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-neutral-600 font-medium mb-1">SKU Code</label>
                <input
                  required
                  value={newSkuForm.sku}
                  onChange={(e) => setNewSkuForm({ ...newSkuForm, sku: e.target.value })}
                  placeholder="NPH-MOU-PRO"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 font-medium mb-1">Category</label>
                <select
                  value={newSkuForm.category}
                  onChange={(e) =>
                    setNewSkuForm({
                      ...newSkuForm,
                      category: e.target.value as ProductCategory,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Workspace">Workspace</option>
                  <option value="Apparel">Apparel</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-neutral-600 font-medium mb-1">Product Name</label>
              <input
                required
                value={newSkuForm.name}
                onChange={(e) => setNewSkuForm({ ...newSkuForm, name: e.target.value })}
                placeholder="Aero Precision Wireless Mouse"
                className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-neutral-600 font-medium mb-1">
                  Retail Price ($)
                </label>
                <input
                  type="number"
                  value={newSkuForm.price}
                  onChange={(e) => setNewSkuForm({ ...newSkuForm, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 font-medium mb-1">
                  Initial On Hand
                </label>
                <input
                  type="number"
                  value={newSkuForm.onHand}
                  onChange={(e) =>
                    setNewSkuForm({ ...newSkuForm, onHand: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 font-medium mb-1">
                  Bin Location
                </label>
                <input
                  value={newSkuForm.binLocation}
                  onChange={(e) => setNewSkuForm({ ...newSkuForm, binLocation: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-semibold bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
            >
              Create SKU &amp; Publish to Storefront
            </button>
          </form>
        </div>
      )}

      {/* Create PO Modal */}
      {newPoOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePo}
            className="bg-white border border-neutral-200 rounded-2xl max-w-md w-full p-6 space-y-4 relative shadow-xl"
          >
            <button
              type="button"
              onClick={() => setNewPoOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-bold text-lg text-neutral-900">Create Inbound Purchase Order</h3>

            <div>
              <label className="block text-xs text-neutral-600 font-medium mb-1">Supplier</label>
              <input
                required
                value={poSupplier}
                onChange={(e) => setPoSupplier(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-neutral-600 font-medium mb-1">SKU</label>
              <select
                value={poProductId}
                onChange={(e) => setPoProductId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
              >
                {state.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-neutral-600 font-medium mb-1">Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={poQty}
                  onChange={(e) => setPoQty(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 font-medium mb-1">
                  Expected ETA
                </label>
                <input
                  type="date"
                  value={poDate}
                  onChange={(e) => setPoDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-semibold bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
            >
              Issue Purchase Order
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
