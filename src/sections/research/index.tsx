'use client';

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ResearchItem } from '@/types';
import GsapTextReveal from '@/shared/animations/GsapTextReveal';
import ScrollRevealBand from '@/shared/animations/ScrollRevealBand';
import { BookOpen, Cpu, ExternalLink, Code2, CheckCircle2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface ResearchSectionProps {
  items: ResearchItem[];
}

export default function ResearchSection({ items }: ResearchSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const metrics = gsap.utils.toArray<HTMLElement>('[data-research-metric]', root);
        if (metrics.length > 0) {
          gsap.fromTo(
            metrics,
            { y: 24, opacity: 0, filter: 'blur(5px)' },
            {
              y: 0,
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.65,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: metrics[0],
                start: 'top 97%',
                end: 'bottom 3%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        }

        const stackRows = gsap.utils.toArray<HTMLElement>('[data-research-stack]', root);
        if (stackRows.length > 0) {
          gsap.fromTo(
            stackRows,
            { x: -18, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: stackRows[0],
                start: 'top 97%',
                end: 'bottom 3%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        }
      });

      return () => mm.revert();
  }, []);

  return (
    <section
      id="act-3"
      ref={sectionRef}
      className="space-y-10 scroll-mt-28 border-t border-slate-300 pt-20"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-emerald-800 text-xs font-mono font-semibold">
            <BookOpen size={14} aria-hidden="true" />
            <span>Peer-Reviewed &amp; Conference Publications</span>
          </div>
          <GsapTextReveal
            variant="blur-focus"
            className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight"
          >
            Research &amp; Edge Vision.
          </GsapTextReveal>
        </div>
        <p className="text-sm text-slate-600 max-w-md leading-relaxed">
          Applied computer vision and embedded AI validated offline on physical edge hardware.
        </p>
      </div>

      <div className="space-y-14">
        {items.map((paper) => (
          <article key={paper.id} className="space-y-8">
            {/* Top Sweeping Structural Rule */}
            <div data-sweep-rule className="h-[2px] w-full bg-slate-950" />

            {/* Optical Focus-In Editorial Monograph Header */}
            <ScrollRevealBand mode="blur-settle" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>
                    {paper.status} &mdash; {paper.venue}
                  </span>
                </div>
                <span className="font-mono text-xs text-slate-600">{paper.date}</span>
              </div>

              <h3 className="text-2xl sm:text-4xl font-black text-slate-950 leading-[1.15] tracking-tight max-w-5xl">
                {paper.title}
              </h3>

              <p className="font-mono text-xs text-slate-600">
                Authors: {paper.authors.join(' · ')}
              </p>

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-4xl">
                {paper.abstract}
              </p>
            </ScrollRevealBand>

            {/* Unboxed Quantitative Telemetry Strip */}
            <div className="border-y border-slate-300 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-300">
              {paper.metrics.map((metric, idx) => (
                <div
                  key={idx}
                  data-research-metric
                  className="py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0 space-y-1.5 will-change-transform"
                >
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-600">
                    Telemetry 0{idx + 1}
                  </span>
                  <span className="block font-mono text-sm sm:text-base font-bold text-slate-950">
                    {metric}
                  </span>
                </div>
              ))}
            </div>

            {/* Inline Spec Sheet (Hardware & Software — Zero Box Pills) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-1">
              <div data-research-stack className="space-y-3 will-change-transform">
                <span className="font-mono text-xs text-slate-700 font-bold uppercase tracking-wider flex items-center gap-2">
                  <Cpu size={14} className="text-sky-700" aria-hidden="true" />
                  <span>Hardware Bench</span>
                </span>
                <ol className="divide-y divide-slate-200 border-t border-slate-200 font-mono text-xs text-slate-800">
                  {paper.hardwareStack.map((hw, i) => (
                    <li key={i} className="py-2 flex items-center justify-between gap-4">
                      <span className="font-semibold text-slate-950">{hw}</span>
                      <span className="text-slate-500">HW-0{i + 1}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div data-research-stack className="space-y-3 will-change-transform">
                <span className="font-mono text-xs text-slate-700 font-bold uppercase tracking-wider flex items-center gap-2">
                  <Code2 size={14} className="text-indigo-700" aria-hidden="true" />
                  <span>AI &amp; Vision Stack</span>
                </span>
                <div className="border-t border-slate-200 pt-3 flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs text-slate-800">
                  {paper.softwareStack.map((sw, i) => (
                    <span key={i} className="inline-flex items-center gap-2 font-semibold text-slate-900">
                      <span className="text-indigo-700" aria-hidden="true">/</span>
                      <span>{sw}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {(paper.paperUrl || paper.codeUrl) && (
              <div className="pt-2 flex flex-wrap items-center gap-4">
                {paper.paperUrl && (
                  <a
                    href={paper.paperUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-5 py-2.5 bg-slate-950 text-white font-mono text-xs font-semibold inline-flex items-center gap-2 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                  >
                    <ExternalLink size={13} aria-hidden="true" />
                    <span>Read Paper</span>
                  </a>
                )}
                {paper.codeUrl && (
                  <a
                    href={paper.codeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2 border-b-2 border-slate-950 text-slate-950 font-mono text-xs font-semibold inline-flex items-center gap-2 hover:text-sky-700 hover:border-sky-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                  >
                    <Code2 size={13} aria-hidden="true" />
                    <span>View Repository</span>
                  </a>
                )}
              </div>
            )}

            <div className="h-[2px] w-full bg-slate-950" />
          </article>
        ))}
      </div>
    </section>
  );
}
