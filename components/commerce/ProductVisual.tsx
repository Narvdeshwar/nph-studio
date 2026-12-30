'use client';

import {
  Cpu,
  Headphones,
  Keyboard,
  LampDesk,
  Layers,
  Monitor,
  Package,
  Shirt,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { ProductSKU } from '@/types/commerce';

export function ProductVisual({
  product,
  compact = false,
}: {
  product: ProductSKU;
  compact?: boolean;
}) {
  const renderIcon = () => {
    const sku = product.sku.toUpperCase();
    const cls = compact ? 'w-6 h-6' : 'w-11 h-11';
    if (sku.includes('KEY')) return <Keyboard className={cls} />;
    if (sku.includes('MON')) return <Monitor className={cls} />;
    if (sku.includes('LAM')) return <LampDesk className={cls} />;
    if (sku.includes('MAT')) return <Layers className={cls} />;
    if (sku.includes('HDY') || sku.includes('CAP')) return <Shirt className={cls} />;
    if (sku.includes('HUB')) return <Cpu className={cls} />;
    if (sku.includes('SLG')) return <ShoppingBag className={cls} />;
    if (sku.includes('TMB')) return <Sparkles className={cls} />;
    if (product.category === 'Electronics') return <Headphones className={cls} />;
    return <Package className={cls} />;
  };

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center select-none border border-neutral-200 ${
        product.imageUrl?.startsWith('http') ? 'bg-white' : 'bg-[#F5F5F4]'
      } ${
        compact ? 'w-14 h-14 rounded-xl shrink-0' : 'w-full aspect-[4/3] rounded-2xl'
      }`}
    >
      {product.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.imageUrl}
          alt={product.name}
          className={
            product.imageUrl.startsWith('http')
              ? `w-full h-full object-contain ${compact ? 'p-1.5' : 'p-6'}`
              : 'w-full h-full object-cover'
          }
        />
      ) : (
        <div
          className={`relative z-10 flex items-center justify-center rounded-2xl bg-white border border-neutral-200/80 shadow-xs ${
            compact ? 'w-10 h-10' : 'w-20 h-20'
          }`}
          style={{ color: product.accentColor }}
        >
          {renderIcon()}
        </div>
      )}

      {!compact && (
        <>
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-white/95 text-neutral-700 border border-neutral-200">
            {product.sku}
          </span>
          <span className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-neutral-900 text-white">
            BIN {product.binLocation}
          </span>
        </>
      )}
    </div>
  );
}
