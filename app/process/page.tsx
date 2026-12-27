'use client';

import { Footer } from '@/components/premium/Footer';
import { Process } from '@/components/premium/Process';
import { TextMask } from '@/components/premium/TextMask';
import { useLanguage } from '@/lib/i18n';

export default function ProcessPage() {
  const { lang, t } = useLanguage();

  return (
    <div className="relative bg-background text-foreground min-h-screen font-sans">
      

      {/* Process Page Header */}
      <section className="relative pt-[25vh] pb-[5vh] px-8 sm:px-20 text-center bg-background z-20">
        <h1
          key={lang}
          className={`text-[12vw] sm:text-[8vw] font-bold uppercase mb-6 flex flex-col items-center ${
            lang === 'hi'
              ? 'leading-[1.22] tracking-normal'
              : 'leading-[0.85] tracking-tighter'
          }`}
        >
          <TextMask>{t.processPage.title1}</TextMask>
          <TextMask delay={0.1}>{t.processPage.title2}</TextMask>
        </h1>
        <p className="text-muted text-xl max-w-2xl mx-auto uppercase tracking-widest font-medium">
          {t.processPage.subtitle}
        </p>
      </section>

      {/* Reusing the highly-polished Process component from the homepage */}
      <Process />

      <Footer />
    </div>
  );
}
