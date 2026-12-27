'use client';
import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/i18n';

export function Testimonials() {
  const { t, lang } = useLanguage();
  const testimonials = t.testimonials.items;

  return (
    <section className="py-32 relative z-10 bg-background border-t border-border">
      <div className="max-w-[1400px] mx-auto px-8 sm:px-20">
        <div className="mb-16">
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-4">{t.testimonials.eyebrow}</h2>
          <p className={`text-4xl sm:text-5xl font-black uppercase text-foreground ${lang === 'hi' ? 'leading-[1.22] tracking-normal' : 'leading-[0.9] tracking-tighter'}`}>
            {t.testimonials.heading1} <br /> {t.testimonials.heading2}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-3xl bg-surface border border-border flex flex-col justify-between group hover:border-primary/50 transition-colors"
            >
              <p className="text-lg text-foreground/80 font-medium leading-relaxed mb-12">
                &quot;{testimonial.quote}&quot;
              </p>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-lg text-white">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{testimonial.name}</h3>
                  <p className="text-xs text-primary font-medium tracking-wide">{testimonial.company}</p>
                  <p className="text-xs text-muted">{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
