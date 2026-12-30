'use client';
import { motion } from 'framer-motion';
import { IconBuildingSkyscraper, IconSchool, IconLayoutDashboard, IconBrain } from '@tabler/icons-react';
import { useLanguage } from '@/lib/i18n';

const clientIcons = [IconBuildingSkyscraper, IconSchool, IconLayoutDashboard, IconBrain];

export function ProofStrip() {
  const { t } = useLanguage();
  const clients = t.proof.clients;
  return (
    <section className="w-full pt-8 sm:pt-10 pb-14 sm:pb-16 border-b border-border relative z-10 bg-background">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-20 relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-bold uppercase tracking-widest text-neutral-600"
          >
            {t.proof.heading}
          </motion.p>
          <span className="text-xs text-neutral-600 font-mono hidden sm:block">{t.proof.subheading}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {clients.map((client, i) => {
            const IconComp = clientIcons[i] || IconBuildingSkyscraper;
            return (
              <motion.div
                key={client.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group flex items-center justify-between p-5 sm:p-6 rounded-2xl bg-surface/50 border border-border hover:border-primary/50 hover:bg-surface transition-all duration-300"
              >
                <div>
                  <span className="text-lg sm:text-xl font-black uppercase tracking-tight text-foreground group-hover:text-primary transition-colors block">
                    {client.name}
                  </span>
                  <span className="text-xs text-muted font-medium uppercase tracking-wider block mt-0.5">
                    {client.category}
                  </span>
                  <span className="inline-block mt-2 text-[11px] font-mono font-semibold text-primary/90 bg-primary/10 px-2 py-0.5 rounded">
                    {client.metric}
                  </span>
                </div>
                <IconComp className="text-muted/40 group-hover:text-primary transition-colors shrink-0 ml-3" size={28} />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
