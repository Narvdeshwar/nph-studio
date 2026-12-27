'use client';
import { Magnetic } from '@/components/premium/Magnetic';
import { TextMask } from '@/components/premium/TextMask';
import { IconArrowUpRight } from '@tabler/icons-react';
import { useLanguage } from '@/lib/i18n';

const SERVICE_META = [
  { color: '#FF5A36', available: true, serviceKey: 'High-Impact Web Presence' },
  { color: '#7C3AED', available: true, serviceKey: 'Full-Stack MVP Sprint' },
  { color: '#161616', available: true, serviceKey: 'AI / RAG Integration' },
  { color: '#059669', available: true, serviceKey: 'Dedicated Engineering Squad' },
];

interface ServiceData {
  title: string;
  subtitle: string;
  timeline: string;
  startingAt: string;
  description: string;
  features: string[];
  color: string;
  popular: boolean;
  available: boolean;
  serviceKey: string;
}

function ServiceCard({ service, index }: { service: ServiceData, index: number }) {
  const { lang, t } = useLanguage();

  return (
    <div className="border border-border rounded-3xl p-8 sm:p-12 bg-surface mb-8 last:mb-0 relative overflow-hidden group">
      {/* Decorative gradient */}
      <div 
        className="absolute top-0 right-0 w-[500px] h-[500px] opacity-0 group-hover:opacity-5 transition-opacity duration-1000 pointer-events-none rounded-full blur-[100px]"
        style={{ backgroundColor: service.color }}
      />
      
      <div className="flex flex-col lg:flex-row gap-12 relative z-10">
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-4">
            <span className="text-muted font-mono text-sm">0{index + 1}</span>
            {service.popular && (
              <span className="bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest py-1.5 px-3 rounded-full">
                {t.servicesPage.popularBadge}
              </span>
            )}
          </div>
          
          <h3
            className={`text-4xl sm:text-5xl font-black uppercase mb-2 text-foreground ${
              lang === 'hi' ? 'leading-[1.22] tracking-normal' : 'tracking-tighter'
            }`}
          >
            {service.title}
          </h3>
          <h4 className="text-primary font-bold uppercase tracking-widest text-sm mb-8">
            {service.subtitle}
          </h4>
          
          <p className="text-xl text-muted leading-relaxed mb-8 max-w-2xl">
            {service.description}
          </p>
          
          <div className="flex flex-wrap items-center gap-8 mb-10 p-6 bg-background rounded-2xl border border-border inline-flex">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-muted mb-1">{t.servicesPage.timelineLabel}</div>
              <div className="font-medium text-lg">{service.timeline}</div>
            </div>
            <div className="w-px h-10 bg-border hidden sm:block"></div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-muted mb-1">{t.servicesPage.startingAtLabel}</div>
              <div className="font-medium text-lg">{service.startingAt}</div>
            </div>
          </div>
          
          <div>
            <Magnetic>
              {service.available ? (
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('open-inquiry-modal', { detail: { service: service.serviceKey } }))}
                  className="px-8 py-4 rounded-full text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 w-full sm:w-fit bg-foreground text-background hover:bg-primary hover:text-white cursor-pointer"
                >
                  {t.servicesPage.ctaBtn}
                  <IconArrowUpRight size={18} />
                </button>
              ) : (
                <button
                  className="px-8 py-4 rounded-full text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 w-full sm:w-fit bg-zinc-100 text-muted cursor-not-allowed"
                  disabled
                >
                  Coming Soon
                </button>
              )}
            </Magnetic>
          </div>
        </div>

        <div className="w-full lg:w-1/3 bg-background rounded-3xl p-8 border border-border flex flex-col justify-center">
          <h4 className="text-sm font-bold uppercase tracking-widest text-foreground mb-6">{t.servicesPage.whatsIncluded}</h4>
          <ul className="flex flex-col gap-4">
            {service.features.map((feature: string, i: number) => (
              <li key={i} className="flex items-center gap-4 text-sm font-medium text-muted">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: service.color }} />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ServicesList() {
  const { lang, t } = useLanguage();

  const mergedServices: ServiceData[] = t.servicesPage.items.map((item, idx) => ({
    ...item,
    popular: Boolean(item.popular),
    color: SERVICE_META[idx]?.color ?? '#FF5A36',
    available: SERVICE_META[idx]?.available ?? true,
    serviceKey: SERVICE_META[idx]?.serviceKey ?? item.title,
  }));

  return (
    <>
      {/* Services Page Header */}
      <section className="relative pt-[25vh] pb-[5vh] px-8 sm:px-20 text-center bg-background z-20">
        <h1
          key={lang}
          className={`text-[12vw] sm:text-[8vw] font-bold uppercase mb-6 flex flex-col items-center ${
            lang === 'hi'
              ? 'leading-[1.22] tracking-normal'
              : 'leading-[0.85] tracking-tighter'
          }`}
        >
          <TextMask>{t.servicesPage.headerTitle1}</TextMask>
          <TextMask delay={0.1}>{t.servicesPage.headerTitle2}</TextMask>
        </h1>
        <p className="text-muted text-xl max-w-2xl mx-auto uppercase tracking-widest font-medium">
          {t.servicesPage.headerSubtitle}
        </p>
      </section>

      <section className="w-full relative z-10 py-32">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col lg:flex-row gap-16">

            <div className="lg:w-1/3 relative">
              <div className="sticky top-40">
                <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-4">{t.servicesPage.stickyEyebrow}</h2>
                <p
                  className={`text-5xl sm:text-7xl font-black uppercase text-foreground mb-8 ${
                    lang === 'hi' ? 'leading-[1.22] tracking-normal' : 'leading-[0.9] tracking-tighter'
                  }`}
                >
                  {t.servicesPage.stickyTitle1}<br />{t.servicesPage.stickyTitle2}
                </p>
                <p className="text-muted text-lg max-w-sm">
                  {t.servicesPage.stickySubtitle}
                </p>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex flex-col">
                {mergedServices.map((service, i) => (
                  <ServiceCard
                    key={service.serviceKey}
                    service={service}
                    index={i}
                  />
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
