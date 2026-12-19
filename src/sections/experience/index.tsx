'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExperienceItem } from '@/types';
import GsapTextReveal from '@/shared/animations/GsapTextReveal';
import { Briefcase, Award, Users, Plus, Minus } from 'lucide-react';
import { sound } from '@/utils/audio';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceSectionProps {
  items: ExperienceItem[];
}

export default function ExperienceSection({ items }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<'all' | 'work' | 'achievement' | 'club'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);

  const sortedItems = useMemo(() => {
    const priority: Record<ExperienceItem['type'], number> = {
      work: 0,
      achievement: 1,
      club: 2,
    };
    const filtered = filter === 'all' ? items : items.filter((item) => item.type === filter);
    return [...filtered].sort((a, b) => priority[a.type] - priority[b.type]);
  }, [items, filter]);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rows = gsap.utils.toArray<HTMLElement>('[data-ledger-row]', root);
        const rules = gsap.utils.toArray<HTMLElement>('[data-ledger-rule]', root);

        if (rules.length > 0) {
          gsap.fromTo(
            rules,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 0.65,
              stagger: 0.06,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: root,
                start: 'top 97%',
                end: 'bottom 3%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        }

        if (rows.length > 0) {
          gsap.fromTo(
            rows,
            { x: -24, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.07,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: root,
                start: 'top 96%',
                end: 'bottom 3%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        }
      });

      return () => mm.revert();
  }, [filter]);

  const typeMeta = {
    work: { label: 'Work', icon: Briefcase, accentClass: 'text-sky-700' },
    achievement: {
      label: 'Selection & Build',
      icon: Award,
      accentClass: 'text-emerald-800',
    },
    club: { label: 'Campus', icon: Users, accentClass: 'text-indigo-700' },
  };

  return (
    <section
      id="act-4"
      ref={sectionRef}
      className="space-y-8 scroll-mt-28 border-t border-slate-300 pt-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 text-sky-700 text-xs font-mono font-semibold">
            <Briefcase size={14} aria-hidden="true" />
            <span>Deployments, Selections &amp; Leadership</span>
          </div>
          <GsapTextReveal
            variant="split-chars"
            className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight"
          >
            Experience &amp; Leadership.
          </GsapTextReveal>
          <p className="text-sm text-slate-600 max-w-2xl">
            Production factory deployments, internal SIH top-team selection, and robotics leadership at VIT Vellore.
          </p>
        </div>

        {/* Minimal Underline Category Filter Tabs (Cardless) */}
        <div className="flex flex-wrap gap-4 font-mono text-xs border-b border-slate-300 pb-1" role="tablist" aria-label="Filter experience">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'work', label: 'Work' },
              { id: 'achievement', label: 'Selections & Builds' },
              { id: 'club', label: 'Clubs' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  sound.playClick();
                  setFilter(tab.id);
                }}
                className={`min-h-[40px] pb-1.5 border-b-2 -mb-[5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  active
                    ? 'border-slate-950 text-slate-950 font-bold'
                    : 'border-transparent text-slate-600 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Cardless Archive Ledger */}
      {sortedItems.length === 0 ? (
        <div className="py-10 border-y border-slate-300 text-sm text-slate-600">
          No entries match this filter yet. Select &ldquo;All&rdquo; to view all roles and honors.
        </div>
      ) : (
        <div className="border-t border-slate-950">
          {sortedItems.map((item) => {
            const meta = typeMeta[item.type];
            const Icon = meta.icon;
            const isExpanded = expandedId === item.id;

            return (
              <div key={item.id} data-ledger-row className="relative will-change-transform">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => {
                    sound.playClick();
                    setExpandedId(isExpanded ? null : item.id);
                  }}
                  className="w-full text-left py-6 px-2 sm:px-3 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center hover:bg-slate-100/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  <div className="lg:col-span-3 flex items-center gap-3 font-mono text-xs">
                    <span className={`inline-flex items-center gap-1.5 font-bold ${meta.accentClass}`}>
                      <Icon size={13} aria-hidden="true" />
                      <span>{item.badge || meta.label}</span>
                    </span>
                    <span className="text-slate-400" aria-hidden="true">&middot;</span>
                    <span className="text-slate-600 font-medium">{item.period}</span>
                  </div>

                  <div className="lg:col-span-5 min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold text-slate-950 truncate">
                      {item.role}
                    </h3>
                  </div>

                  <div className="lg:col-span-3 min-w-0 font-mono text-xs text-slate-600 truncate">
                    {item.organization}
                  </div>

                  <div className="lg:col-span-1 flex lg:justify-end">
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 inline-flex items-center justify-center text-slate-700 border border-slate-300"
                    >
                      {isExpanded ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </div>
                </button>

                {/* Expanded Inline Ledger Drawer */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pb-7 pt-1 px-2 sm:px-3 grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-dashed border-slate-200">
                      <div className="lg:col-span-3 font-mono text-xs text-slate-600 pt-3">
                        Location: <span className="text-slate-900 font-semibold">{item.location}</span>
                      </div>

                      <div className="lg:col-span-5 pt-3 space-y-2 min-w-0">
                        <p className="text-sm text-slate-700 leading-relaxed">{item.summary}</p>
                      </div>

                      <div className="lg:col-span-4 pt-3 min-w-0">
                        {item.highlights.length > 0 && (
                          <ul className="space-y-2 text-xs text-slate-700">
                            {item.highlights.map((h, i) => (
                              <li key={i} className="flex items-start gap-2 leading-relaxed">
                                <span className="text-sky-700 font-bold mt-0.5" aria-hidden="true">
                                  +
                                </span>
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div data-ledger-rule className="h-px w-full bg-slate-300" />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
