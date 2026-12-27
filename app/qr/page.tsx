'use client';

import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  IconDownload,
  IconCopy,
  IconCheck,
  IconQrcode,
  IconSparkles,
  IconLink,
} from '@tabler/icons-react';
import { Footer } from '@/components/premium/Footer';
import { useLanguage } from '@/lib/i18n';

type ThemeKey = 'classic' | 'orange' | 'obsidian';

const QR_THEMES: Record<
  ThemeKey,
  { labelEn: string; labelHi: string; dark: string; light: string; badgeBorder: string }
> = {
  classic: {
    labelEn: 'Classic Black',
    labelHi: 'क्लासिक ब्लैक',
    dark: '#111111',
    light: '#FFFFFF',
    badgeBorder: '#E5E7EB',
  },
  orange: {
    labelEn: 'Burning Orange',
    labelHi: 'बर्निंग ऑरेंज',
    dark: '#EA4A0A',
    light: '#FFFDF9',
    badgeBorder: '#FED7AA',
  },
  obsidian: {
    labelEn: 'Deep Charcoal',
    labelHi: 'डीप चारकोल',
    dark: '#18181B',
    light: '#FAF7F2',
    badgeBorder: '#E4E4E7',
  },
};

const PRESET_URLS = [
  { labelEn: 'Main Website', labelHi: 'मुख्य वेबसाइट', value: 'https://www.nph-studio.in' },
  { labelEn: 'Selected Works', labelHi: 'चयनित प्रोजेक्ट्स', value: 'https://www.nph-studio.in/work' },
  { labelEn: 'Services & Pricing', labelHi: 'सेवाएं और मूल्य', value: 'https://www.nph-studio.in/services' },
  { labelEn: 'Start A Project', labelHi: 'प्रोजेक्ट शुरू करें', value: 'https://www.nph-studio.in/contact' },
  { labelEn: '3D Lab', labelHi: '3D लैब', value: 'https://www.nph-studio.in/lab' },
];

export default function QrPage() {
  const { lang } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [url, setUrl] = useState('https://www.nph-studio.in');
  const [theme, setTheme] = useState<ThemeKey>('classic');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const targetUrl = url.trim() || 'https://www.nph-studio.in';
    const activeTheme = QR_THEMES[theme];
    const size = 1024;
    let cancelled = false;

    const renderQrWithLogo = async () => {
      try {
        await QRCode.toCanvas(canvas, targetUrl, {
          width: size,
          margin: 2,
          errorCorrectionLevel: 'H',
          color: {
            dark: activeTheme.dark,
            light: activeTheme.light,
          },
        });

        if (cancelled) return;
        // QRCode.toCanvas sets inline px width/height; override so it fits its responsive container
        canvas.style.width = '100%';
        canvas.style.height = '100%';

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const logo = new Image();
        logo.crossOrigin = 'anonymous';
        logo.src = '/nph-logo.jpg';

        logo.onload = () => {
          if (cancelled) return;
          // Center badge ~23% of QR width (safe with Level H 30% error correction)
          const boxSize = Math.round(size * 0.24);
          const boxX = Math.round((size - boxSize) / 2);
          const boxY = Math.round((size - boxSize) / 2);
          const radius = Math.round(boxSize * 0.18);

          // Draw rounded white container behind logo
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(boxX + radius, boxY);
          ctx.lineTo(boxX + boxSize - radius, boxY);
          ctx.quadraticCurveTo(boxX + boxSize, boxY, boxX + boxSize, boxY + radius);
          ctx.lineTo(boxX + boxSize, boxY + boxSize - radius);
          ctx.quadraticCurveTo(
            boxX + boxSize,
            boxY + boxSize,
            boxX + boxSize - radius,
            boxY + boxSize
          );
          ctx.lineTo(boxX + radius, boxY + boxSize);
          ctx.quadraticCurveTo(boxX, boxY + boxSize, boxX, boxY + boxSize - radius);
          ctx.lineTo(boxX, boxY + radius);
          ctx.quadraticCurveTo(boxX, boxY, boxX + radius, boxY);
          ctx.closePath();

          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.lineWidth = 6;
          ctx.strokeStyle = activeTheme.badgeBorder;
          ctx.stroke();
          ctx.clip();

          // Draw NPH isometric logo centered with aspect ratio preserved
          const pad = Math.round(boxSize * 0.1);
          const avail = boxSize - pad * 2;
          const aspect = logo.width / logo.height;
          let drawW = avail;
          let drawH = avail / aspect;
          if (drawH > avail) {
            drawH = avail;
            drawW = avail * aspect;
          }
          const drawX = boxX + (boxSize - drawW) / 2;
          const drawY = boxY + (boxSize - drawH) / 2;
          ctx.drawImage(logo, drawX, drawY, drawW, drawH);
          ctx.restore();
        };
      } catch (err) {
        console.error('QR generation failed:', err);
      }
    };

    renderQrWithLogo();

    return () => {
      cancelled = true;
    };
  }, [url, theme]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'nph-studio-qr.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url.trim() || 'https://www.nph-studio.in');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  return (
    <div className="relative bg-background text-foreground min-h-screen font-sans">
      <section className="relative pt-32 sm:pt-40 pb-24 px-6 sm:px-12 lg:px-20 max-w-6xl mx-auto z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-4">
            <IconQrcode size={15} />
            <span>{lang === 'hi' ? 'आधिकारिक ब्रांड QR' : 'Official Brand QR'}</span>
          </div>
          <h1
            className={`text-4xl sm:text-6xl font-black uppercase text-foreground mb-4 ${
              lang === 'hi' ? 'leading-[1.22] tracking-normal' : 'leading-[0.95] tracking-tighter'
            }`}
          >
            {lang === 'hi' ? 'NPH Studio QR कोड' : 'NPH Studio QR Code'}
          </h1>
          <p className="text-muted text-sm sm:text-base leading-relaxed">
            {lang === 'hi'
              ? 'हमारे आधिकारिक लोगो के साथ उच्च-रिज़ॉल्यूशन QR कोड स्कैन करें या डाउनलोड करें।'
              : 'Scan to visit NPH Studio or customize the target URL and download a print-ready PNG with our centered NPH logo.'}
          </p>
        </div>

        {/* Main Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-surface border border-border rounded-[32px] p-6 sm:p-10 shadow-xl">
          {/* Left: QR Preview */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center">
            <div className="relative p-4 sm:p-6 rounded-3xl bg-white border border-border shadow-[0_20px_60px_-15px_rgba(0,0,0,0.12)] w-full max-w-[340px] aspect-square flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                style={{ width: '100%', height: '100%' }}
                className="w-full h-full rounded-2xl block"
                aria-label="NPH Studio QR Code"
              />
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-mono text-muted">
              <IconSparkles size={14} className="text-primary" />
              <span>
                {lang === 'hi'
                  ? 'लेवल H (30%) एरर करेक्शन • 1024×1024 PNG'
                  : 'Level H (30%) Error Correction • 1024×1024 PNG'}
              </span>
            </span>
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div>
              <label
                htmlFor="qr-url-input"
                className="text-xs font-bold uppercase tracking-widest text-muted block mb-2"
              >
                {lang === 'hi' ? 'टारगेट URL' : 'Target URL'}
              </label>
              <div className="flex items-center gap-2 bg-background border border-border rounded-2xl px-4 py-3 focus-within:border-primary transition-colors">
                <IconLink size={18} className="text-muted shrink-0" />
                <input
                  id="qr-url-input"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.nph-studio.in"
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Quick Presets */}
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-muted block mb-2.5">
                {lang === 'hi' ? 'त्वरित लिंक' : 'Quick Links'}
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESET_URLS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setUrl(preset.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      url === preset.value
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-background border-border text-muted hover:text-foreground'
                    }`}
                  >
                    {lang === 'hi' ? preset.labelHi : preset.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Theme */}
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-muted block mb-2.5">
                {lang === 'hi' ? 'QR रंग थीम' : 'QR Color Theme'}
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {(Object.keys(QR_THEMES) as ThemeKey[]).map((key) => {
                  const item = QR_THEMES[key];
                  const active = theme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTheme(key)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-background border-primary ring-2 ring-primary/20'
                          : 'bg-background border-border hover:border-foreground/30'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                        style={{ backgroundColor: item.dark }}
                      />
                      <span className="text-xs font-bold text-foreground truncate">
                        {lang === 'hi' ? item.labelHi : item.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-primary hover:bg-[#E04D2D] text-white text-xs font-bold uppercase tracking-widest transition-all shadow-lg cursor-pointer active:scale-95"
              >
                <IconDownload size={18} />
                <span>{lang === 'hi' ? 'PNG डाउनलोड करें' : 'Download PNG'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-background hover:bg-foreground hover:text-background border border-border text-foreground text-xs font-bold uppercase tracking-widest transition-all cursor-pointer active:scale-95"
              >
                {copied ? <IconCheck size={18} className="text-emerald-500" /> : <IconCopy size={18} />}
                <span>
                  {copied
                    ? lang === 'hi'
                      ? 'कॉपी हो गया'
                      : 'Copied'
                    : lang === 'hi'
                      ? 'लिंक कॉपी करें'
                      : 'Copy URL'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
