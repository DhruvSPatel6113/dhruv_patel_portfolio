'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HeroSkillItem } from '@/types';

interface SkillShowcaseProps {
  skills: HeroSkillItem[];
  isVisible: boolean;
  variant?: 'light' | 'wood' | 'lcd';
}

function LcdCornerScrew({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute w-2 h-2 rounded-full bg-gradient-to-b from-slate-300 to-slate-600 ring-1 ring-black/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1px_1px_rgba(0,0,0,0.8)] flex items-center justify-center ${className}`}
    >
      <span className="w-1.5 h-[1px] rotate-[-32deg] bg-slate-900/85 rounded-full" />
    </span>
  );
}

const CYCLE_INTERVAL_MS = 2000;
const STEP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Crisp full-color brand/domain vector marks for each engineering skill
 * rendered on clean white iOS-style squircle cards for maximum light-mode contrast.
 */
function SkillLogoMark({ id }: { id: string }) {
  switch (id) {
    case 'cpp':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9 sm:w-10 sm:h-10" fill="none" aria-hidden="true">
          <path d="M18 3.5L30.5 10.75V25.25L18 32.5L5.5 25.25V10.75L18 3.5Z" fill="#00599C" />
          <path d="M18 3.5L30.5 10.75V25.25L18 18V3.5Z" fill="#004482" />
          <path d="M5.5 25.25L18 18L30.5 25.25L18 32.5L5.5 25.25Z" fill="#659AD2" fillOpacity="0.45" />
          <path
            d="M16.8 14.3C14.7 13.1 11.8 14.2 11.4 17C11 19.8 13.3 22.1 15.9 21.7C16.6 21.6 17.2 21.2 17.6 20.6"
            stroke="#FFFFFF"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path d="M19.8 18H23.4M21.6 16.2V19.8M25 18H28.6M26.8 16.2V19.8" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'python':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9 sm:w-10 sm:h-10" fill="none" aria-hidden="true">
          <path
            d="M17.8 5C12.8 5 13.1 7.2 13.1 7.2V10.6H18.1V11.8H10.9C10.9 11.8 6.5 11.3 6.5 17.5C6.5 23.7 10.3 23.4 10.3 23.4H12.7V20.1C12.7 20.1 12.6 16.3 16.4 16.3H21.2C21.2 16.3 24 16.3 24 13.6V8.6C24 8.6 24.4 5 17.8 5Z"
            fill="#3776AB"
          />
          <path
            d="M18.2 31C23.2 31 22.9 28.8 22.9 28.8V25.4H17.9V24.2H25.1C25.1 24.2 29.5 24.7 29.5 18.5C29.5 12.3 25.7 12.6 25.7 12.6H23.3V15.9C23.3 15.9 23.4 19.7 19.6 19.7H14.8C14.8 19.7 12 19.7 12 22.4V27.4C12 27.4 11.6 31 18.2 31Z"
            fill="#FFD43B"
          />
          <circle cx="15.4" cy="8.2" r="1.2" fill="#FFFFFF" />
          <circle cx="20.6" cy="27.8" r="1.2" fill="#FFFFFF" />
        </svg>
      );
    case 'vision':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9 sm:w-10 sm:h-10" fill="none" aria-hidden="true">
          <path d="M18 6A5.5 5.5 0 1 0 22.7 14.3L18 11.5V6Z" fill="#EF4444" />
          <path d="M18 6A5.5 5.5 0 0 1 22.7 14.3L18 11.5V6Z" fill="#DC2626" />
          <circle cx="18" cy="11.5" r="2.2" fill="#FFFFFF" />
          <path d="M10.5 19.5A5.5 5.5 0 1 0 15.2 27.8L10.5 25V19.5Z" fill="#16A34A" />
          <circle cx="10.5" cy="24.8" r="2.2" fill="#FFFFFF" />
          <path d="M25.5 19.5A5.5 5.5 0 1 0 30.2 27.8L25.5 25V19.5Z" fill="#2563EB" />
          <circle cx="25.5" cy="24.8" r="2.2" fill="#FFFFFF" />
          <path d="M7 6.5H10M7 6.5V9.5M29 6.5H26M29 6.5V9.5" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'esp32':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9 sm:w-10 sm:h-10" fill="none" aria-hidden="true">
          <path
            d="M13 5V9M18 5V9M23 5V9M13 27V31M18 27V31M23 27V31M5 13H9M5 18H9M5 23H9M27 13H31M27 18H31M27 23H31"
            stroke="#F59E0B"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect x="9" y="9" width="18" height="18" rx="3" fill="#1E293B" />
          <rect x="13" y="13" width="10" height="10" rx="1.5" fill="#E7352C" />
          <circle cx="18" cy="18" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'pcb':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9 sm:w-10 sm:h-10" fill="none" aria-hidden="true">
          <rect x="5" y="6.5" width="26" height="23" rx="4" fill="#15803D" />
          <path d="M11 12.5H18V21.5M25 12.5H18" stroke="#FCD34D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 23.5H15.5M20.5 23.5H27" stroke="#FCD34D" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="11" cy="12.5" r="2.3" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
          <circle cx="25" cy="12.5" r="2.3" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
          <circle cx="18" cy="23.5" r="2.6" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
        </svg>
      );
    case 'robotics':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9 sm:w-10 sm:h-10" fill="none" aria-hidden="true">
          <path d="M8 29.5H28" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M12.5 29.5V24L20.5 17L15 10.5L23.5 7.5" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20.5" cy="17" r="2.6" fill="#F97316" stroke="#FFFFFF" strokeWidth="1" />
          <circle cx="15" cy="10.5" r="2.6" fill="#F97316" stroke="#FFFFFF" strokeWidth="1" />
          <path d="M23.5 7.5L28 5.5M23.5 7.5L26.5 11.5" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'scada':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9 sm:w-10 sm:h-10" fill="none" aria-hidden="true">
          <rect x="5" y="7" width="26" height="18" rx="3" fill="#0F172A" />
          <path d="M9 18L13.5 13.5L17.5 17L22.5 11.5L27 15" stroke="#F97316" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="22.5" cy="11.5" r="1.8" fill="#38BDF8" />
          <path d="M13 29H23M18 25V29" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9 sm:w-10 sm:h-10" fill="none" aria-hidden="true">
          <path d="M18 4.5L29.5 11V25L18 31.5L6.5 25V11L18 4.5Z" fill="#0F172A" />
          <path d="M18 4.5V18M18 18L29.5 11M18 18L6.5 11M18 18V31.5" stroke="#38BDF8" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
      );
  }
}

export default function SkillShowcase({ skills, isVisible, variant = 'light' }: SkillShowcaseProps) {
  const isWood = variant === 'wood';
  const isDarkTextSurface = isWood || variant === 'lcd';
  const isLcd = variant === 'lcd';
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isVisible || prefersReducedMotion || skills.length <= 1) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setActiveIndex((prev) => (prev + 1) % skills.length);
      }
    }, CYCLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isVisible, prefersReducedMotion, skills.length]);

  if (skills.length === 0) return null;

  const activeSkill = skills[activeIndex];

  // Build 3-card iOS stack (index 0 = front, 1 = back 1, 2 = back 2)
  const stackCards = [2, 1, 0].map((offset) => {
    const idx = (activeIndex - offset + skills.length) % skills.length;
    return {
      offset,
      skill: skills[idx],
    };
  });

  // Build 5-slot radial drum window (d = -2, -1, 0, +1, +2)
  const scrollerSlots = [-2, -1, 0, 1, 2].map((d) => {
    const idx = (activeIndex + d + skills.length) % skills.length;
    return {
      d,
      skill: skills[idx],
    };
  });

  const showcaseContent = (
    <motion.div
      initial={{ opacity: 0, y: isLcd ? 0 : 12 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: isLcd ? 0 : 12 }}
      transition={{ duration: 0.45, ease: STEP_EASE }}
      className={`flex items-center gap-4 sm:gap-6 ${isLcd ? 'py-1' : 'py-2'}`}
      role="region"
      aria-label={`Core engineering skills: ${skills.map((s) => s.name).join(', ')}`}
    >
      {/* Screen-reader friendly static summary */}
      <span className="sr-only">
        Core skills: {skills.map((s) => `${s.name} (${s.subtitle})`).join(', ')}
      </span>

      {/* LEFT: iOS-Style Blur Logo Stack (inspired by blur-news-stack-ios) */}
      <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 mt-2" aria-hidden="true">
        {/* Ambient color-matched glow behind the stack */}
        <motion.div
          key={`glow-${activeSkill.id}`}
          initial={{ opacity: 0.2, scale: 1.1 }}
          animate={{ opacity: isLcd ? 0.52 : 0.4, scale: 1.28 }}
          transition={{ duration: 0.65, ease: STEP_EASE }}
          className="absolute inset-0 rounded-2xl pointer-events-none translate-y-2.5"
          style={{
            background: activeSkill.accentColor,
            filter: 'blur(22px)',
          }}
        />

        <AnimatePresence initial={false} mode="popLayout">
          {stackCards.map(({ offset, skill }) => {
            const isFront = offset === 0;
            const targetY = offset === 0 ? 0 : offset === 1 ? -8 : -15;
            const targetScale = offset === 0 ? 1 : offset === 1 ? 0.9 : 0.8;
            const targetBlur = prefersReducedMotion
              ? 'blur(0px)'
              : offset === 0
                ? 'blur(0px)'
                : offset === 1
                  ? 'blur(2.5px)'
                  : 'blur(5.5px)';
            const targetOpacity = offset === 0 ? 1 : offset === 1 ? 0.88 : 0.65;

            return (
              <motion.div
                key={skill.id}
                initial={
                  isFront && !prefersReducedMotion
                    ? {
                        y: 6,
                        scale: 1.14,
                        opacity: 0,
                        filter: 'blur(18px)',
                      }
                    : {
                        y: targetY,
                        scale: targetScale,
                        opacity: targetOpacity,
                        filter: targetBlur,
                      }
                }
                animate={{
                  y: targetY,
                  scale: targetScale,
                  opacity: targetOpacity,
                  filter: targetBlur,
                }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        y: -22,
                        scale: 0.72,
                        opacity: 0,
                        filter: 'blur(10px)',
                      }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.62,
                  delay: isFront ? 0.04 : 0,
                  ease: STEP_EASE,
                }}
                style={{ zIndex: 30 - offset * 10 }}
                className="absolute inset-0 rounded-2xl border-[2.5px] border-white ring-1 ring-slate-200/90 bg-white shadow-[0_10px_24px_-6px_rgba(15,23,42,0.18)] flex items-center justify-center will-change-transform"
              >
                <SkillLogoMark id={skill.id} />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* RIGHT: Radial Blur Text Scroller (inspired by blur-text-scroller) */}
      <div className="relative flex items-center gap-3 min-w-0 flex-1 h-[96px] sm:h-[108px] overflow-hidden" aria-hidden="true">
        {/* Fixed sharp focal arrow */}
        <span
          className={`font-bold text-base sm:text-lg leading-none select-none shrink-0 z-10 ${
            isDarkTextSurface ? 'text-white' : 'text-slate-900'
          }`}
        >
          →
        </span>

        {/* Radial drum list */}
        <div className="relative flex-1 h-full flex items-center min-w-0">
          <AnimatePresence initial={false}>
            {scrollerSlots.map(({ d, skill }) => {
              const absD = Math.abs(d);
              const targetY = d * 24;
              const targetRotate = prefersReducedMotion ? 0 : d * 4;
              const targetBlur = prefersReducedMotion
                ? 'blur(0px)'
                : absD === 0
                  ? 'blur(0px)'
                  : absD === 1
                    ? 'blur(2.4px)'
                    : 'blur(5.2px)';
              const targetOpacity = absD === 0 ? 1 : absD === 1 ? 0.55 : 0.22;
              const targetScale = absD === 0 ? 1 : absD === 1 ? 0.96 : 0.92;

              return (
                <motion.div
                  key={skill.id}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          y: 72,
                          rotateZ: 12,
                          scale: 0.88,
                          opacity: 0,
                          filter: 'blur(9px)',
                        }
                  }
                  animate={{
                    y: targetY,
                    rotateZ: targetRotate,
                    scale: targetScale,
                    opacity: targetOpacity,
                    filter: targetBlur,
                  }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          y: -72,
                          rotateZ: -12,
                          scale: 0.88,
                          opacity: 0,
                          filter: 'blur(9px)',
                        }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.15 : 0.52,
                    ease: STEP_EASE,
                  }}
                  style={{ transformOrigin: '-240px 50%' }}
                  className="absolute left-0 flex items-baseline gap-2.5 whitespace-nowrap will-change-transform"
                >
                  <span
                    className={`text-lg sm:text-2xl tracking-tight ${
                      d === 0
                        ? isDarkTextSurface
                          ? 'font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]'
                          : 'font-bold text-slate-950'
                        : isDarkTextSurface
                          ? 'font-semibold text-stone-300/80'
                          : 'font-semibold text-slate-700'
                    }`}
                  >
                    {skill.name}
                  </span>
                  {d === 0 && (
                    <span
                      className={`hidden sm:inline-block font-mono text-[11px] font-medium ${
                        isLcd
                          ? 'text-sky-200/90 bg-white/10 border border-sky-300/20 px-2 py-0.5 rounded'
                          : isWood
                            ? 'text-stone-200 bg-black/25 border border-white/15 px-2 py-0.5 rounded'
                            : 'text-slate-500'
                      }`}
                    >
                      {skill.subtitle}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );

  if (!isLcd) return showcaseContent;

  return (
    <div className="relative w-full">
      {/* Machined Anodized Aluminum LCD Bezel Bolted to Walnut Plaque */}
      <div
        className="relative rounded-xl p-2.5 sm:p-3 border border-slate-400/35 shadow-[0_6px_0_#070a0f,0_16px_30px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.28)]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 3px), linear-gradient(180deg, #334155 0%, #1e293b 48%, #0f172a 100%)',
        }}
      >
        <LcdCornerScrew className="top-1.5 left-1.5" />
        <LcdCornerScrew className="top-1.5 right-1.5" />
        <LcdCornerScrew className="bottom-1.5 left-1.5" />
        <LcdCornerScrew className="bottom-1.5 right-1.5" />

        {/* Recessed IPS/OLED Glass Cavity */}
        <div className="relative rounded-lg bg-[#060a10] px-3.5 py-1.5 sm:px-4 sm:py-2 overflow-hidden shadow-[inset_0_3px_12px_rgba(0,0,0,0.96),inset_0_0_0_1px_rgba(255,255,255,0.07)]">
          {/* Dynamic Skill-Tinted IPS Backlight Wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: isVisible ? 0.22 : 0,
              background: `radial-gradient(ellipse 75% 90% at 22% 50%, ${activeSkill.accentColor} 0%, transparent 72%)`,
            }}
          />

          {/* Subtle LCD Micro-Scanline Texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, transparent 1px, transparent 3px)',
            }}
          />

          {/* Protective Cover-Glass Diagonal Reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                'linear-gradient(122deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.018) 28%, transparent 48%)',
            }}
          />

          <div className="relative z-10">{showcaseContent}</div>
        </div>

        {/* Bottom-Right Bezel Power / Telemetry LED */}
        <span
          aria-hidden="true"
          className={`absolute bottom-1 right-5 w-1.5 h-1.5 rounded-full transition-all duration-500 ${
            isVisible
              ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
              : 'bg-slate-700'
          }`}
        />
      </div>
    </div>
  );
}
