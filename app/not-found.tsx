'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { IconArrowLeft, IconSparkles, IconRocket } from '@tabler/icons-react';
import { Magnetic } from '@/components/premium/Magnetic';
import { useLanguage } from '@/lib/i18n';

export default function NotFound() {
  const { lang } = useLanguage();

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground flex flex-col items-center justify-center px-6 sm:px-12 py-24 overflow-hidden font-sans">
      {/* Subtle Engineering Grid */}
      <div
        className="absolute inset-0 z-0 opacity-20 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Ambient Burning-Orange Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full opacity-15 pointer-events-none z-0"
        style={{
          background: 'radial-gradient(circle, #FF5A36 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-2xl w-full text-center flex flex-col items-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-6">
          <IconSparkles size={14} />
          <span>{lang === 'hi' ? 'त्रुटि 404 • रूट नहीं मिला' : 'Error 404 • Route Not Found'}</span>
        </div>

        <h1 className="text-[24vw] sm:text-[140px] font-black leading-none tracking-tighter text-foreground select-none mb-2">
          4<span className="text-primary">0</span>4
        </h1>

        <h2
          className={`text-2xl sm:text-4xl font-black uppercase text-foreground mb-4 ${
            lang === 'hi' ? 'leading-[1.25] tracking-normal' : 'tracking-tight'
          }`}
        >
          {lang === 'hi' ? 'यह पेज उपलब्ध नहीं है।' : 'This Page Does Not Exist.'}
        </h2>

        <p className="text-muted text-sm sm:text-base max-w-md leading-relaxed mb-10">
          {lang === 'hi'
            ? 'आप जिस लिंक पर जाना चाहते हैं वह हटा दिया गया है, बदल दिया गया है, या अस्थायी रूप से अनुपलब्ध है।'
            : 'The route you requested has moved, does not exist, or is no longer available. Jump back into our main studio experience below.'}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
          <Magnetic>
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-primary hover:bg-[#E04D2D] text-white text-xs font-bold uppercase tracking-widest transition-all shadow-[0_0_30px_rgba(255,90,54,0.3)]"
            >
              <IconArrowLeft size={16} />
              <span>{lang === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}</span>
            </Link>
          </Magnetic>

          <Magnetic>
            <Link
              href="/work"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-surface hover:bg-foreground hover:text-background border border-border text-foreground text-xs font-bold uppercase tracking-widest transition-all"
            >
              <IconRocket size={16} />
              <span>{lang === 'hi' ? 'प्रोजेक्ट्स देखें' : 'Explore Works'}</span>
            </Link>
          </Magnetic>
        </div>
      </motion.div>
    </div>
  );
}
