'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';

const CURTAIN_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MIN_DISPLAY_MS = 640;
const FALLBACK_TIMEOUT_MS = 8000;
const BLADE_INDICES = [0, 1, 2, 3, 4];

export function Curtain() {
  const [isVisible, setIsVisible] = useState(false);
  const pathname = usePathname();

  const isVisibleRef = useRef(false);
  const startPathRef = useRef<string | null>(null);
  const startTimeRef = useRef<number>(0);
  const hideTimerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleStart = () => {
      clearTimers();
      startPathRef.current = window.location.pathname;
      startTimeRef.current = Date.now();
      isVisibleRef.current = true;
      setIsVisible(true);

      fallbackTimerRef.current = window.setTimeout(() => {
        isVisibleRef.current = false;
        setIsVisible(false);
        startPathRef.current = null;
      }, FALLBACK_TIMEOUT_MS);
    };

    window.addEventListener('route-change-start', handleStart);
    return () => {
      window.removeEventListener('route-change-start', handleStart);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (!isVisibleRef.current || startPathRef.current === null) return;
    if (pathname === startPathRef.current) return;

    const elapsed = Date.now() - startTimeRef.current;
    const remaining = Math.max(180, MIN_DISPLAY_MS - elapsed);

    clearTimers();

    hideTimerRef.current = window.setTimeout(() => {
      window.requestAnimationFrame(() => {
        isVisibleRef.current = false;
        setIsVisible(false);
        startPathRef.current = null;
      });
    }, remaining);

    return () => {
      clearTimers();
    };
  }, [pathname]);

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key="page-transition-curtain-3d"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1 }}
          transition={{ duration: 0.72 }}
          style={{ perspective: 1600, transformStyle: 'preserve-3d' }}
          className="fixed inset-0 z-[999999] flex items-center justify-center pointer-events-auto select-none overflow-hidden"
          aria-hidden="true"
        >
          {/* 5 Staggered 3D Architectural Blades */}
          <div
            className="absolute inset-0 grid grid-cols-5"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {BLADE_INDICES.map((i) => {
              const enterDelay = i * 0.025;
              const exitDelay = (BLADE_INDICES.length - 1 - i) * 0.025;
              return (
                <motion.div
                  key={i}
                  initial={{
                    y: '102%',
                    rotateX: -14,
                    rotateY: 10,
                    scale: 0.97,
                  }}
                  animate={{
                    y: '0%',
                    rotateX: 0,
                    rotateY: 0,
                    scale: 1,
                    transition: {
                      duration: 0.52,
                      delay: enterDelay,
                      ease: CURTAIN_EASE,
                    },
                  }}
                  exit={{
                    y: '-102%',
                    rotateX: 14,
                    rotateY: -10,
                    scale: 0.97,
                    transition: {
                      duration: 0.52,
                      delay: exitDelay,
                      ease: CURTAIN_EASE,
                    },
                  }}
                  style={{
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                  }}
                  className="relative h-full w-full bg-[#0A0A0D] border-r border-white/[0.04] last:border-r-0"
                >
                  {/* Subtle metallic edge highlight */}
                  <div
                    className="absolute inset-0 opacity-25 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,90,54,0.08) 0%, transparent 35%, transparent 65%, rgba(255,255,255,0.03) 100%)',
                    }}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* 3D Floating Center Emblem & Orbital Ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotateX: 14, z: -50 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateX: 0,
              z: 40,
              transition: { duration: 0.48, delay: 0.12, ease: CURTAIN_EASE },
            }}
            exit={{
              opacity: 0,
              scale: 1.04,
              rotateX: -12,
              z: 80,
              transition: { duration: 0.34, ease: CURTAIN_EASE },
            }}
            style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
            className="relative z-20 flex flex-col items-center justify-center"
          >
            {/* Lightweight Radial Glow (no expensive CSS blur filter) */}
            <div
              className="absolute w-[380px] h-[380px] rounded-full opacity-35 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,90,54,0.45) 0%, rgba(255,90,54,0.12) 40%, transparent 70%)',
              }}
            />

            {/* 3D Tilted Orbital Ring */}
            <div
              className="relative flex items-center justify-center w-52 h-52 sm:w-64 sm:h-64"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <motion.div
                animate={{ rotateZ: 360 }}
                transition={{ repeat: Infinity, duration: 3.2, ease: 'linear' }}
                style={{ transform: 'rotateX(68deg) rotateY(-12deg)' }}
                className="absolute inset-0 rounded-full border border-[#FF5A36]/55 shadow-[0_0_30px_rgba(255,90,54,0.35)] pointer-events-none"
              >
                <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FFCA3A] shadow-[0_0_12px_#FFCA3A]" />
              </motion.div>

              <motion.div
                animate={{ rotateZ: -360 }}
                transition={{ repeat: Infinity, duration: 4.8, ease: 'linear' }}
                style={{ transform: 'rotateX(-62deg) rotateY(18deg)' }}
                className="absolute inset-4 rounded-full border border-white/20 pointer-events-none"
              />

              {/* Crisp White NPH Logo */}
              <div className="relative z-10 text-white flex flex-col items-center gap-4">
                <Logo className="text-4xl sm:text-5xl text-white drop-shadow-[0_8px_30px_rgba(255,90,54,0.4)]" />
              </div>
            </div>

            {/* Smooth Shimmer Progress Bar */}
            <div className="w-40 h-[2px] rounded-full bg-white/15 overflow-hidden mt-2">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{
                  repeat: Infinity,
                  duration: 1.0,
                  ease: 'easeInOut',
                }}
                className="w-1/2 h-full rounded-full bg-gradient-to-r from-transparent via-[#FF5A36] to-transparent"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
