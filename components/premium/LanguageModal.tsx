'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconLanguage, IconCheck, IconX } from '@tabler/icons-react';
import { useLanguage, type Language } from '@/lib/i18n';

export function LanguageModal() {
  const { lang, setLang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/admin')) return;

    const saved = localStorage.getItem('nph_lang');
    if (saved === 'en' || saved === 'hi') return;

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSelect = (selected: Language) => {
    setLang(selected);
    setIsOpen(false);
  };

  const handleDismiss = () => {
    setLang(lang);
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[220] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleDismiss}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="language-modal-title"
            className="relative w-full max-w-lg z-10 bg-surface border border-border rounded-[28px] p-6 sm:p-8 shadow-2xl overflow-hidden"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close language selector"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full bg-foreground/5 hover:bg-foreground/10 text-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <IconX size={18} />
            </button>

            {/* Header */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-widest mb-4">
              <IconLanguage size={14} />
              <span>Language • भाषा</span>
            </div>

            <h2
              id="language-modal-title"
              className="text-2xl sm:text-3xl font-black text-foreground leading-[1.25] mb-2"
            >
              Choose Your Language
              <span className="block text-lg sm:text-xl font-bold text-primary mt-1">
                अपनी भाषा चुनें
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-muted leading-relaxed mb-6">
              Select your preferred language to explore NPH Studio. You can switch anytime from the top bar.
            </p>

            {/* Language Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => handleSelect('en')}
                className={`group relative text-left p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[124px] ${
                  lang === 'en'
                    ? 'bg-background border-primary ring-2 ring-primary/20 shadow-md'
                    : 'bg-background border-border hover:border-foreground/40'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-foreground text-background text-xs font-black tracking-wider">
                    EN
                  </span>
                  {lang === 'en' && (
                    <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">
                      <IconCheck size={14} />
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-lg font-black text-foreground group-hover:text-primary transition-colors">
                    English
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    Continue in English
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('hi')}
                className={`group relative text-left p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[124px] ${
                  lang === 'hi'
                    ? 'bg-background border-primary ring-2 ring-primary/20 shadow-md'
                    : 'bg-background border-border hover:border-foreground/40'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary text-white text-xs font-black">
                    हिं
                  </span>
                  {lang === 'hi' && (
                    <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">
                      <IconCheck size={14} />
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-lg font-black text-foreground group-hover:text-primary transition-colors">
                    हिन्दी (Hindi)
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    हिन्दी में वेबसाइट देखें
                  </div>
                </div>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
