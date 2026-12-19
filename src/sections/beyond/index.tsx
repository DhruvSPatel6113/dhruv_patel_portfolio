'use client';

import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BeyondItem } from '@/types';
import GsapTextReveal from '@/shared/animations/GsapTextReveal';
import { Trophy, Activity, Music, Compass, Sparkles, LucideIcon } from 'lucide-react';
import { sound } from '@/utils/audio';

gsap.registerPlugin(ScrollTrigger);

interface BeyondSectionProps {
  items: BeyondItem[];
}

const iconMap: Record<string, LucideIcon> = {
  Trophy,
  Activity,
  Music,
  Compass,
  Sparkles,
};

function DisciplineGraphic({ category }: { category: string }) {
  if (category === 'music') {
    const heights = [18, 34, 24, 46, 28, 42, 20, 38, 30, 16, 40, 26];
    return (
      <svg viewBox="0 0 180 56" className="w-40 h-14 text-slate-900" aria-hidden="true">
        {heights.map((h, i) => (
          <rect
            key={i}
            x={i * 15 + 2}
            y={(56 - h) / 2}
            width="6"
            height={h}
            rx="1"
            fill="currentColor"
            fillOpacity={0.18 + (i % 3) * 0.25}
          />
        ))}
      </svg>
    );
  }
  if (category === 'travel') {
    return (
      <svg viewBox="0 0 180 56" className="w-40 h-14 text-sky-700" aria-hidden="true">
        <line x1="6" y1="28" x2="174" y2="28" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 4" />
        <circle cx="90" cy="28" r="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.4" />
        <polygon points="90,10 96,28 90,46 84,28" fill="currentColor" fillOpacity="0.75" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 56" className="w-40 h-14 text-emerald-800" aria-hidden="true">
      <line x1="6" y1="48" x2="174" y2="48" stroke="currentColor" strokeOpacity="0.3" />
      <path
        d="M 10 48 Q 90 -8 170 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <circle cx="90" cy="20" r="4.5" fill="currentColor" />
    </svg>
  );
}

export default function BeyondSection({ items }: BeyondSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const activeItem = items[activeIdx] || items[0];

  // Bidirectional ScrollTrigger + subtle alternating horizontal drift per band
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const bands = gsap.utils.toArray<HTMLElement>('[data-beyond-band]', root);
        bands.forEach((band, idx) => {
          const dir = idx % 2 === 0 ? -1 : 1;
          gsap.fromTo(
            band,
            { x: dir * 28, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: band,
                start: 'top 97%',
                end: 'bottom 3%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        });
      });

      return () => mm.revert();
  }, []);

  // Smooth spotlight swap
  useEffect(() => {
    if (!spotlightRef.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        spotlightRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }
      );
    });
    return () => mm.revert();
  }, [activeIdx]);

  if (!activeItem) return null;

  const ActiveIcon = iconMap[activeItem.icon] || Sparkles;

  return (
    <section
      id="act-6"
      ref={sectionRef}
      className="space-y-10 scroll-mt-28 border-t border-slate-300 pt-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 text-amber-800 text-xs font-mono font-semibold">
            <Sparkles size={14} aria-hidden="true" />
            <span>Off the Workbench</span>
          </div>
          <GsapTextReveal
            variant="stagger-scale"
            className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight"
          >
            Sports, Music &amp; Horizons.
          </GsapTextReveal>
        </div>
        <p className="text-sm text-slate-600 max-w-md leading-relaxed">
          Court discipline, polyrhythms on drums and synth, and miles on unfamiliar roads.
        </p>
      </div>

      {/* Cardless Interactive Typographic Band Index + Editorial Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 border-t border-slate-950 divide-y divide-slate-300">
          {items.map((item, idx) => {
            const Icon = iconMap[item.icon] || Sparkles;
            const isSelected = idx === activeIdx;

            return (
              <button
                key={item.id}
                type="button"
                data-beyond-band
                onClick={() => {
                  sound.playClick();
                  setActiveIdx(idx);
                }}
                onMouseEnter={() => setActiveIdx(idx)}
                aria-pressed={isSelected}
                className={`w-full text-left py-6 px-2 sm:px-4 flex items-center justify-between gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 will-change-transform ${
                  isSelected ? 'bg-slate-200/60' : 'hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                  <span
                    className={`font-mono text-xs font-bold shrink-0 ${
                      isSelected ? 'text-sky-700' : 'text-slate-500'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <h3
                      className={`text-xl sm:text-2xl font-black tracking-tight transition-transform duration-300 ${
                        isSelected ? 'text-slate-950 translate-x-1' : 'text-slate-700'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <span className="block font-mono text-xs text-slate-600">
                      {item.badge}
                    </span>
                  </div>
                </div>

                <Icon
                  size={20}
                  aria-hidden="true"
                  className={`shrink-0 transition-colors ${
                    isSelected ? 'text-slate-950' : 'text-slate-400'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Unboxed Border-Left Editorial Spotlight Column */}
        <div className="lg:col-span-5 lg:border-l-2 lg:border-slate-950 lg:pl-8 pt-2 space-y-6">
          <div ref={spotlightRef} className="space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-slate-300 pb-4">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-slate-700">
                <ActiveIcon size={15} className="text-sky-700" aria-hidden="true" />
                <span>{activeItem.badge}</span>
              </div>
              <span className="font-mono text-xs text-slate-500">0{activeIdx + 1} / 0{items.length}</span>
            </div>

            <DisciplineGraphic category={activeItem.category} />

            <div className="space-y-3">
              <h4 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                {activeItem.title}
              </h4>
              <p className="text-sm sm:text-base font-semibold text-slate-800 leading-relaxed">
                {activeItem.tagline}
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                {activeItem.details}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
