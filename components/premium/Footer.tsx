'use client';
import { motion, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Magnetic } from '@/components/premium/Magnetic';
import { TextMask } from '@/components/premium/TextMask';
import {
  IconBrandWhatsapp,
  IconBrandX,
  IconBrandLinkedin,
  IconBrandGithub,
  IconMail,
  IconCalendarEvent,
  IconArrowUpRight,
} from '@tabler/icons-react';
import { useLanguage } from '@/lib/i18n';

export function Footer() {
  const { t, lang } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const fireCanvasRef = useRef<HTMLCanvasElement>(null);
  const [timeStr, setTimeStr] = useState<string>('');

  // Mouse tracking for typography
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 100, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 100, damping: 30 });

  const trailX = useTransform(springX, [-1, 1], [-10, 10]);
  const trailY = useTransform(springY, [-1, 1], [-6, 6]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse coordinates to -1 to 1
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    const updateTime = () => {
      setTimeStr(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = fireCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;

    interface Ember {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
      hue: number;
      life: number;
      maxLife: number;
    }

    const embers: Ember[] = [];
    const EMBER_COUNT = 55;

    const resetEmber = (e: Ember, spawnAtBottom: boolean) => {
      e.x = Math.random() * width;
      e.y = spawnAtBottom ? height + Math.random() * 20 : Math.random() * height;
      e.vx = (Math.random() - 0.5) * 0.7;
      e.vy = -(0.8 + Math.random() * 1.9);
      e.radius = 1.2 + Math.random() * 2.8;
      e.alpha = 0.4 + Math.random() * 0.6;
      e.hue = 14 + Math.random() * 34; // deep burning red-orange to gold
      e.life = 0;
      e.maxLife = 70 + Math.random() * 90;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 140);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (embers.length === 0) {
        for (let i = 0; i < EMBER_COUNT; i++) {
          const e: Ember = { x: 0, y: 0, vx: 0, vy: 0, radius: 2, alpha: 1, hue: 25, life: 0, maxLife: 100 };
          resetEmber(e, false);
          embers.push(e);
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);

    let tick = 0;
    const render = () => {
      tick += 0.035;
      ctx.clearRect(0, 0, width, height);

      // Base dark heat bed along bottom
      ctx.globalCompositeOperation = 'lighter';
      const plumeCount = 9;
      for (let i = 0; i < plumeCount; i++) {
        const norm = (i + 0.5) / plumeCount;
        const cx = norm * width + Math.sin(tick * 1.3 + i * 1.7) * 28;
        const cy = height * (0.88 + Math.sin(tick * 1.9 + i) * 0.08);
        const rx = width * 0.16;
        const ry = height * (0.68 + Math.cos(tick * 1.5 + i * 2.1) * 0.16);

        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
        grad.addColorStop(0, 'rgba(255, 200, 55, 0.34)');
        grad.addColorStop(0.35, 'rgba(255, 90, 15, 0.24)');
        grad.addColorStop(0.7, 'rgba(210, 35, 0, 0.10)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }

      // Rising animated embers & sparks
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.life += 1;
        e.x += e.vx + Math.sin(tick * 2 + i) * 0.35;
        e.y += e.vy;

        const progress = e.life / e.maxLife;
        const fade = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);

        if (e.life >= e.maxLife || e.y < -10) {
          resetEmber(e, true);
          continue;
        }

        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.radius * 3.5);
        glow.addColorStop(0, `hsla(${e.hue + 18}, 100%, 75%, ${e.alpha * fade})`);
        glow.addColorStop(0.45, `hsla(${e.hue}, 100%, 52%, ${e.alpha * fade * 0.65})`);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);


  return (
    <footer
      id="site-footer"
      ref={containerRef}
      className="relative w-full bg-[#0A0A0A] text-white min-h-screen lg:h-screen flex flex-col justify-between pt-16 sm:pt-20 pb-8 sm:pb-10 px-6 sm:px-12 md:px-20 z-10 overflow-hidden"
    >
      <div className="flex flex-col md:flex-row justify-between items-start w-full max-w-[1400px] mx-auto gap-8 sm:gap-12 md:gap-16">

        <div className="flex-1 w-full">
          <h2 key={lang} className={`text-4xl sm:text-6xl md:text-7xl font-black uppercase mb-6 sm:mb-8 ${lang === 'hi' ? 'leading-[1.18] tracking-normal' : 'leading-[0.88] tracking-tighter'}`}>
            <TextMask>{t.footer.heading1}</TextMask><br />
            <TextMask delay={0.1}>{t.footer.heading2}</TextMask><br />
            <TextMask delay={0.2}>{t.footer.heading3}</TextMask>
          </h2>

          <Magnetic>
            <a
              href="https://wa.me/919670301838"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with NPH Studio on WhatsApp"
              className="group relative flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 bg-[#15803D] hover:bg-[#166534] rounded-full text-white font-bold uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-[0_0_35px_rgba(21,128,61,0.35)] cursor-pointer"
            >
              <div className="flex flex-col items-center gap-1.5">
                <span className="transition-all duration-300 group-hover:-translate-y-2 group-hover:opacity-0">WhatsApp</span>
                <div className="absolute opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-1.5">
                  <IconBrandWhatsapp size={22} />
                </div>
              </div>
            </a>
          </Magnetic>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-row gap-8 sm:gap-10 lg:gap-12 text-xs sm:text-sm uppercase tracking-widest font-medium text-zinc-400 w-full md:w-auto">
          <div className="flex flex-col gap-3 sm:gap-3.5">
            <span className="text-white mb-1 text-xs font-bold tracking-widest">{t.footer.navTitle}</span>
            {[
              { label: t.nav.work, href: '/work' },
              { label: t.nav.services, href: '/services' },
              { label: t.nav.team, href: '/team' },
              { label: t.nav.process, href: '/process' },
              { label: t.footer.labLabel, href: '/lab' },
              { label: t.nav.contact, href: '/contact' },
              { label: lang === 'hi' ? 'ब्रांड QR' : 'Brand QR', href: '/qr' },
            ].map((item) => (
              <Magnetic key={item.href}>
                <Link href={item.href} className="hover:text-primary transition-colors block w-fit text-xs font-semibold">
                  {item.label}
                </Link>
              </Magnetic>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:gap-3.5">
            <span className="text-white mb-1 text-xs font-bold tracking-widest">
              {lang === 'hi' ? 'प्रमुख प्रोजेक्ट्स' : 'Featured Works'}
            </span>
            {[
              { name: 'JSpark AI', url: 'https://jspark.ai/' },
              { name: 'JSpark Prime', url: 'https://jsparkprime.com/' },
              { name: 'AIBulletin', url: 'https://aibulletin.in/' },
              { name: 'Care Well Health', url: 'https://care-well-hospital-six.vercel.app/' },
              { name: 'SSS Academy', url: 'https://courses.sachinnssharma.com/' },
              { name: 'SSSLux 3D', url: 'https://ssslux.vercel.app/' },
            ].map((proj) => (
              <Magnetic key={proj.url}>
                {proj.url.startsWith('http') ? (
                  <a
                    href={proj.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors inline-flex items-center gap-1.5 w-fit text-xs font-semibold"
                  >
                    <span>{proj.name}</span>
                    <IconArrowUpRight size={13} className="shrink-0 opacity-70" />
                  </a>
                ) : (
                  <Link
                    href={proj.url}
                    className="hover:text-primary transition-colors inline-flex items-center gap-1.5 w-fit text-xs font-semibold"
                  >
                    <span>{proj.name}</span>
                    <IconArrowUpRight size={13} className="shrink-0 opacity-70" />
                  </Link>
                )}
              </Magnetic>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:gap-3.5 col-span-2 sm:col-span-1">
            <span className="text-white mb-1 text-xs font-bold tracking-widest">{t.footer.socialTitle}</span>
            {[
              { name: t.footer.emailUs, url: 'mailto:nphstudioo@gmail.com', Icon: IconMail },
              { name: t.footer.twitter, url: 'https://x.com/Eternal_Dev_IO', Icon: IconBrandX },
              { name: t.footer.linkedin, url: 'https://www.linkedin.com/company/nph-studio', Icon: IconBrandLinkedin },
              { name: t.footer.github, url: 'https://github.com/Narvdeshwar/nph-open-source', Icon: IconBrandGithub },
              { name: lang === 'hi' ? 'कॉल बुक करें' : 'Book a Call', url: 'https://cal.com/nph-studio', Icon: IconCalendarEvent },
              { name: lang === 'hi' ? 'व्हाट्सएप' : 'WhatsApp', url: 'https://wa.me/919670301838', Icon: IconBrandWhatsapp },
            ].map((social) => {
              const Icon = social.Icon;
              return (
                <Magnetic key={social.url}>
                  <a
                    href={social.url}
                    target={social.url.startsWith('http') ? "_blank" : "_self"}
                    rel={social.url.startsWith('http') ? "noopener noreferrer" : ""}
                    aria-label={`Visit our ${social.name}`}
                    className="hover:text-primary transition-colors inline-flex items-center gap-2 w-fit text-xs font-semibold"
                  >
                    <Icon size={15} className="shrink-0 opacity-80" />
                    <span>{social.name}</span>
                  </a>
                </Magnetic>
              );
            })}
          </div>
        </div>

      </div>

      {/* Animated Burning Flame & Ember Scene */}
      <div className="w-full max-w-[1400px] mx-auto mt-auto pt-6 sm:pt-8" aria-hidden="true">
        <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden px-6 sm:px-12 py-8 sm:py-12 flex items-center justify-center bg-[#0A0A0A] select-none">
          {/* Live Burning Fire & Embers Canvas */}
          <canvas
            ref={fireCanvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Top subtle dark vignette so text pops cleanly */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,10,10,0.65) 0%, rgba(10,10,10,0.15) 55%, rgba(10,10,10,0.4) 100%)',
            }}
          />

          <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-7">
            {/* Layered Golden-Amber Motion Trail Echoes */}
            {[6, 5, 4, 3, 2, 1].map((step) => {
              const opacity = 0.06 + (7 - step) * 0.03;
              const blurPx = step * 1.2;
              return (
                <motion.div
                  key={step}
                  style={{
                    x: trailX,
                    y: trailY,
                    translateX: `${-step * 6}px`,
                    translateY: `${-step * 4}px`,
                    opacity,
                    filter: `blur(${blurPx}px)`,
                  }}
                  className="absolute inset-0 flex items-center justify-center gap-4 sm:gap-7 pointer-events-none"
                >
                  <div className="w-12 h-12 sm:w-20 sm:h-20 md:w-24 md:h-24 shrink-0 rounded-2xl bg-[#FF8A00]" />
                  <span className="text-[11vw] sm:text-[7.2vw] lg:text-[5.5rem] font-semibold tracking-tight leading-none text-[#FF8A00] whitespace-nowrap">
                    nph-studio
                  </span>
                </motion.div>
              );
            })}

            {/* Crisp Foreground NPH Logo & Wordmark */}
            <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-7">
              <div className="relative w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 shrink-0 rounded-2xl bg-white p-1.5 sm:p-2 shadow-[0_0_30px_rgba(255,115,0,0.45)] overflow-hidden">
                <Image
                  src="/nph-logo.jpg"
                  alt="NPH Studio Logo"
                  fill
                  sizes="(max-width: 640px) 56px, 96px"
                  className="object-contain p-1"
                />
              </div>
              <span className="text-[11vw] sm:text-[7.2vw] lg:text-[5.5rem] font-semibold tracking-tight leading-none text-white whitespace-nowrap drop-shadow-[0_0_28px_rgba(255,115,0,0.4)]">
                nph-studio
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-[10px] sm:text-xs text-zinc-400 font-bold uppercase tracking-widest max-w-[1400px] w-full mx-auto mt-4 sm:mt-6 border-t border-zinc-800/80 pt-4 sm:pt-6 text-center sm:text-left">
        <span>© {new Date().getFullYear()} NPH Studio</span>
        <span suppressHydrationWarning>{timeStr ? `${t.footer.localTime}: ${timeStr}` : 'New Delhi, India (IST)'}</span>
      </div>

    </footer>
  );
}
