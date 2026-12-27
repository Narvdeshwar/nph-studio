'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, QrCode, ExternalLink, Copy, Check } from 'lucide-react';
import { PharmacyProfile } from '@/types/pharmacy';

interface CounterQrStandeeProps {
  profile: PharmacyProfile;
  onOpenPublicTab: () => void;
}

export function CounterQrStandee({ profile, onOpenPublicTab }: CounterQrStandeeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [useLiveOrigin, setUseLiveOrigin] = useState(false);

  const targetUrl =
    useLiveOrigin && typeof window !== 'undefined'
      ? `${window.location.origin}/pharmacy-compliance/p/${profile.slug}`
      : profile.websiteUrl;

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(targetUrl, {
      width: 360,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [targetUrl]);

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${profile.slug}-counter-qr.png`;
    link.click();
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Controls Bar (hidden when printing) */}
      <div className="print:hidden flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <QrCode className="h-5 w-5 text-emerald-600" />
            Billing Counter QR Standee Generator
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Print and place on an acrylic standee at your billing counter (minimum 8 cm × 8 cm QR size recommended).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setUseLiveOrigin((v) => !v)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {useLiveOrigin ? 'Use Default Store URL' : 'Use Current Browser URL'}
          </button>
          <button
            type="button"
            onClick={handleDownloadQr}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Download QR PNG
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm"
          >
            <Printer className="h-4 w-4" />
            Print Counter Standee
          </button>
        </div>
      </div>

      {/* Printable Counter Standee Card */}
      <div className="mx-auto max-w-md rounded-3xl border-4 border-emerald-700 bg-white p-7 text-center shadow-lg print:shadow-none print:border-2">
        <div className="inline-block rounded-full bg-emerald-700 px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          UP FSDA Statutory Compliance Display
        </div>

        <h3 className="mt-4 text-2xl font-extrabold text-slate-900 leading-tight">
          {profile.pharmacyName}
        </h3>
        <p className="mt-1 text-xs font-medium text-slate-500">
          {profile.type === 'hospital' ? 'Hospital Pharmacy' : 'Retail Medical Store'} • {profile.district}
        </p>

        <div className="my-5 flex justify-center">
          <div className="rounded-2xl border-2 border-slate-200 bg-white p-3 shadow-inner">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR Code for ${profile.pharmacyName}`}
                className="h-52 w-52 sm:h-56 sm:w-56"
              />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center text-xs text-slate-400">
                Generating QR...
              </div>
            )}
          </div>
        </div>

        <p className="text-sm font-bold text-slate-900">
          Scan to Verify Drug Licence, Pharmacist & Weekly Stock
          {profile.type === 'hospital' ? ' (with PTR/PTC Pricing)' : ''}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          No login or app required • Works with any smartphone camera
        </p>

        <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] font-mono text-slate-700 break-all">
          {targetUrl}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600 text-left">
          <div>
            <span className="font-semibold text-slate-800">Form 20:</span> {profile.form20Number}
          </div>
          <div>
            <span className="font-semibold text-slate-800">Form 21:</span> {profile.form21Number}
          </div>
        </div>
      </div>

      {/* Quick Actions below standee (hidden on print) */}
      <div className="print:hidden flex flex-wrap items-center justify-center gap-3 text-xs">
        <button
          type="button"
          onClick={handleCopyUrl}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'URL Copied' : 'Copy Counter URL'}
        </button>
        <a
          href={`/pharmacy-compliance/p/${profile.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-medium text-emerald-800 hover:bg-emerald-100"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open Public Page in New Tab
        </a>
      </div>
    </div>
  );
}
