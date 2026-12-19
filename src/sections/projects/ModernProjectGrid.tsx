'use client';

import React, { useMemo, useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProjectItem } from '@/types';
import { Github, ArrowUpRight, CheckCircle2, Terminal } from 'lucide-react';
import { sound } from '@/utils/audio';

gsap.registerPlugin(ScrollTrigger);

interface ModernProjectGridProps {
  projects: ProjectItem[];
}

export default function ModernProjectGrid({ projects }: ModernProjectGridProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const specimenBodyRef = useRef<HTMLDivElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);

  const { featured, secondary } = useMemo(() => {
    const feat = projects.filter((p) => p.featured);
    const sec = projects.filter((p) => !p.featured);
    return {
      featured: feat.length > 0 ? feat : projects,
      secondary: sec,
    };
  }, [projects]);

  const [selectedId, setSelectedId] = useState<string>(featured[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'overview' | 'arch' | 'metrics'>('overview');

  const activeProject = useMemo(
    () => featured.find((p) => p.id === selectedId) || featured[0],
    [featured, selectedId]
  );

  // Bidirectional ScrollTrigger enter & exit animations for selector rail + secondary catalog
  useEffect(() => {
    const root = wrapperRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const railRows = gsap.utils.toArray<HTMLElement>('[data-project-rail]', root);
        if (railRows.length > 0) {
          gsap.fromTo(
            railRows,
            { x: -22, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.06,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: root,
                start: 'top 97%',
                end: 'bottom 3%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        }

        const secRows = gsap.utils.toArray<HTMLElement>('[data-secondary-row]', root);
        if (secRows.length > 0) {
          gsap.fromTo(
            secRows,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: secRows[0],
                start: 'top 98%',
                end: 'bottom 3%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        }
      });

      return () => mm.revert();
  }, []);

  // Kinetic crossfade when switching selected project
  useEffect(() => {
    if (!specimenBodyRef.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        specimenBodyRef.current,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }
      );
    });
    return () => mm.revert();
  }, [activeProject?.id]);

  // Tab swap transition
  useEffect(() => {
    if (!tabContentRef.current) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        tabContentRef.current,
        { x: 10, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.28, ease: 'power2.out' }
      );
    });
    return () => mm.revert();
  }, [activeTab]);

  if (!activeProject) return null;

  const activeIdx = featured.findIndex((p) => p.id === activeProject.id);

  return (
    <div ref={wrapperRef} className="space-y-12 font-sans">
      {/* Split Specimen Index + Sticky Architectural Console (Zero Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Flat Unboxed Selector Index */}
        <div
          className="lg:col-span-5 border-t border-slate-950 divide-y divide-slate-300"
          role="listbox"
          aria-label="Flagship projects"
        >
          {featured.map((proj, idx) => {
            const isSelected = proj.id === activeProject.id;
            return (
              <button
                key={proj.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                data-project-rail
                onClick={() => {
                  sound.playClick();
                  setSelectedId(proj.id);
                }}
                className={`w-full text-left py-4 px-3 border-l-4 transition-colors flex items-start justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 will-change-transform ${
                  isSelected
                    ? 'border-l-slate-950 bg-slate-200/60 text-slate-950'
                    : 'border-l-transparent bg-transparent hover:bg-slate-100/70 text-slate-800'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className={isSelected ? 'text-sky-700 font-bold' : 'text-slate-600'}>
                      0{idx + 1}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">/</span>
                    <span className="uppercase tracking-wider text-slate-600 font-semibold">
                      {proj.category}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold truncate">{proj.title}</h3>
                  <p className="text-xs truncate text-slate-600">{proj.subtitle}</p>
                </div>
                <span
                  aria-hidden="true"
                  className={`font-mono text-sm mt-1 shrink-0 transition-transform ${
                    isSelected ? 'text-slate-950 translate-x-0.5' : 'text-slate-400'
                  }`}
                >
                  &rarr;
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Sticky Architectural Specimen Console (Sharp Corner Brackets, No Card Shell) */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 bg-slate-950 text-slate-100 p-6 sm:p-9 relative border-t-4 border-sky-500">
          {/* Corner Calibration Marks */}
          <span aria-hidden="true" className="absolute top-3 right-3 w-3 h-3 border-t border-r border-slate-600" />
          <span aria-hidden="true" className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-slate-600" />

          <div ref={specimenBodyRef} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-sky-400">
                <Terminal size={14} aria-hidden="true" />
                <span className="uppercase">
                  SPECIMEN 0{activeIdx + 1} // {activeProject.category}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {activeProject.githubUrl && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Source — ${activeProject.title} on GitHub`}
                    className="min-h-[40px] px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-mono text-xs inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <Github size={14} aria-hidden="true" />
                    <span>Source</span>
                  </a>
                )}
                {activeProject.demoUrl && (
                  <a
                    href={activeProject.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Live Demo — ${activeProject.title}`}
                    className="min-h-[40px] px-3.5 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-1.5 border-b border-slate-800 pb-5">
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {activeProject.title}
              </h3>
              <p className="font-mono text-xs text-slate-300">{activeProject.subtitle}</p>
            </div>

            {/* Underline Inspection Tabs */}
            <div
              className="flex items-center gap-6 border-b border-slate-800 font-mono text-xs"
              role="tablist"
              aria-label="Project details"
            >
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'arch', label: 'Engineering' },
                  { id: 'metrics', label: 'Benchmarks' },
                ] as const
              ).map((tab) => {
                const isTab = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isTab}
                    onClick={() => {
                      sound.playClick();
                      setActiveTab(tab.id);
                    }}
                    className={`pb-2.5 -mb-px border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      isTab
                        ? 'border-sky-400 text-white font-bold'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Animated Tab Body */}
            <div ref={tabContentRef} className="min-h-[112px] text-sm sm:text-base text-slate-300 leading-relaxed">
              {activeTab === 'overview' && <p>{activeProject.summary}</p>}
              {activeTab === 'arch' && <p>{activeProject.story}</p>}
              {activeTab === 'metrics' && (
                <ul className="space-y-2.5 font-mono text-xs sm:text-sm text-emerald-300">
                  {activeProject.metrics.map((m, i) => (
                    <li key={i} className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Inline Tech Stack Slash Enumeration */}
            <div className="pt-5 border-t border-slate-800 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[11px] text-slate-300">
              {activeProject.tags.map((tag, i) => (
                <span key={i} className="inline-flex items-center gap-1.5">
                  <span className="text-sky-400" aria-hidden="true">/</span>
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ruled Secondary Systems Catalog (Zero Card Boxes) */}
      {secondary.length > 0 && (
        <div className="space-y-4 pt-4">
          <h3 className="font-mono text-xs font-bold text-slate-600 uppercase tracking-wider">
            Additional Simulations &amp; Field Apps
          </h3>
          <div className="border-y border-slate-300 divide-y divide-slate-300">
            {secondary.map((proj, idx) => (
              <div
                key={proj.id}
                data-secondary-row
                className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center will-change-transform"
              >
                <div className="lg:col-span-4 min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600">
                    <span>0{featured.length + idx + 1}</span>
                    <span aria-hidden="true">/</span>
                    <span className="uppercase">{proj.category}</span>
                  </div>
                  <h4 className="text-lg font-bold text-slate-950 truncate">{proj.title}</h4>
                </div>

                <p className="lg:col-span-5 text-xs sm:text-sm text-slate-700 leading-relaxed min-w-0">
                  {proj.summary}
                </p>

                <div className="lg:col-span-3 flex flex-wrap lg:justify-end items-center gap-3 font-mono text-xs">
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Source — ${proj.title} on GitHub`}
                      className="min-h-[38px] px-3 py-1.5 border border-slate-300 text-slate-800 hover:border-slate-950 hover:text-slate-950 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                    >
                      <Github size={14} aria-hidden="true" />
                      <span>Source</span>
                    </a>
                  )}
                  {proj.demoUrl && (
                    <a
                      href={proj.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Live Demo — ${proj.title}`}
                      className="min-h-[38px] px-3 py-1.5 bg-slate-950 text-white hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
