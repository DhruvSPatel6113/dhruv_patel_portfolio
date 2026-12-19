'use client';

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChapterStory } from '@/types';
import GsapTextReveal, { HeadingAnimationVariant } from '@/shared/animations/GsapTextReveal';
import { Play } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface StorySectionProps {
  chapters: ChapterStory[];
  onTriggerActuator: () => void;
}

const CHAPTER_VARIANTS: HeadingAnimationVariant[] = [
  'mask-up',
  'skew-glide',
  'clip-wipe',
  '3d-flip',
];

const CONTRAST_SAFE_ACCENTS: Record<number, string> = {
  0: '#b45309', // amber-700
  1: '#0369a1', // sky-700
  2: '#047857', // emerald-700
  3: '#4338ca', // indigo-700
};

export default function StorySection({ chapters, onTriggerActuator }: StorySectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const spineTrackRef = useRef<HTMLDivElement>(null);
  const spineFillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (spineTrackRef.current && spineFillRef.current) {
          gsap.fromTo(
            spineFillRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: spineTrackRef.current,
                start: 'top 65%',
                end: 'bottom 55%',
                scrub: 0.35,
              },
            }
          );
        }

        const sections = gsap.utils.toArray<HTMLElement>('[data-story-chapter]', root);

        sections.forEach((sec, index) => {
          const bgNumeral = sec.querySelector<HTMLElement>('[data-parallax-bg]');
          const leftCol = sec.querySelector<HTMLElement>('[data-parallax-left]');
          const rightPlane = sec.querySelector<HTMLElement>('[data-depth-plane]');
          const nodeEl = sec.querySelector<HTMLElement>('[data-timeline-node]');
          const milestones = sec.querySelectorAll<HTMLElement>('[data-story-milestone]');

          // Deep background layer: slow scrubbed parallax + subtle depth scale
          if (bgNumeral) {
            gsap.fromTo(
              bgNumeral,
              { yPercent: -26, scale: 0.9, opacity: 0.35 },
              {
                yPercent: 28,
                scale: 1.08,
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: sec,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.5,
                },
              }
            );
          }

          // Midground anchor node pulse on enter/leave
          if (nodeEl) {
            gsap.fromTo(
              nodeEl,
              { scale: 0.65, opacity: 0.45 },
              {
                scale: 1.15,
                opacity: 1,
                duration: 0.45,
                ease: 'back.out(2)',
                scrollTrigger: {
                  trigger: sec,
                  start: 'top 78%',
                  end: 'bottom 22%',
                  toggleActions: 'play reverse play reverse',
                },
              }
            );
          }

          // Differential subtle parallax shift on left column (marker moves faster than deep numeral)
          if (leftCol) {
            gsap.fromTo(
              leftCol,
              { y: 24 },
              {
                y: -18,
                ease: 'none',
                scrollTrigger: {
                  trigger: sec,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.4,
                },
              }
            );
          }

          // Foreground narrative plane: bidirectional 3D perspective entrance & exit
          if (rightPlane) {
            gsap.fromTo(
              rightPlane,
              {
                y: 38,
                rotateX: index % 2 === 0 ? -7 : 7,
                scale: 0.975,
                opacity: 0,
                transformOrigin: '50% 40%',
              },
              {
                y: 0,
                rotateX: 0,
                scale: 1,
                opacity: 1,
                duration: 0.72,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: sec,
                  start: 'top 96%',
                  end: 'bottom 4%',
                  toggleActions: 'play reverse play reverse',
                },
              }
            );
          }

          if (milestones.length > 0) {
            gsap.fromTo(
              milestones,
              { x: -16, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                duration: 0.5,
                stagger: 0.08,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: sec,
                  start: 'top 94%',
                  end: 'bottom 4%',
                  toggleActions: 'play reverse play reverse',
                },
              }
            );
          }
        });
      });

      return () => mm.revert();
  }, []);

  return (
    <div id="act-1" ref={containerRef} className="scroll-mt-28 pt-6 sm:pt-10 pb-8">
      <div
        ref={spineTrackRef}
        className="relative pl-6 sm:pl-12 border-l border-slate-200 space-y-24 sm:space-y-32"
      >
        {/* Scroll-Scrubbed Active Spine Progress Overlay */}
        <div
          ref={spineFillRef}
          aria-hidden="true"
          className="absolute -left-[1.5px] top-0 bottom-0 w-[2px] bg-gradient-to-b from-amber-600 via-sky-600 to-indigo-600 origin-top will-change-transform pointer-events-none"
          style={{ transform: 'scaleY(0)' }}
        />

        {chapters.map((chapter, idx) => {
          const accent = CONTRAST_SAFE_ACCENTS[chapter.id] || '#0369a1';
          const rawAccent = chapter.themeColor || '#0284c7';
          const actDigits = String(idx).padStart(2, '0');

          return (
            <section
              key={chapter.id}
              id={idx === 2 ? 'act-2' : undefined}
              data-story-chapter
              style={{ perspective: '1200px' }}
              className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start py-2"
            >
              {/* Deep Parallax Background Numeral Layer */}
              <div
                data-parallax-bg
                aria-hidden="true"
                className="pointer-events-none select-none absolute -top-6 right-0 lg:right-6 font-black text-[7.5rem] sm:text-[11rem] lg:text-[14rem] leading-none tracking-tighter text-slate-900/[0.045] will-change-transform z-0"
              >
                {actDigits}
              </div>

              {/* Timeline Anchor Node */}
              <span
                data-timeline-node
                aria-hidden="true"
                className="absolute -left-[31px] sm:-left-[55px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#f8fafc] border-[3px] shadow-sm will-change-transform z-10"
                style={{ borderColor: accent }}
              />

              {/* Left Column: Chronological Marker & Heading (Parallax Midground) */}
              <div data-parallax-left className="relative z-10 lg:col-span-5 space-y-3 will-change-transform">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                  <span
                    className="font-bold tracking-wider uppercase"
                    style={{ color: accent }}
                  >
                    {chapter.actTitle}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">/</span>
                  <span className="text-slate-600 font-medium">{chapter.timeframe}</span>
                </div>

                <GsapTextReveal
                  variant={CHAPTER_VARIANTS[idx % CHAPTER_VARIANTS.length]}
                  className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight leading-[1.08]"
                >
                  {chapter.heading}
                </GsapTextReveal>

                <p className="text-sm font-medium text-slate-700 max-w-md pt-1 leading-relaxed">
                  {chapter.tagline}
                </p>
                <p className="text-xs font-mono text-slate-600">
                  {chapter.location}
                </p>
              </div>

              {/* Right Column: Cardless 3D Depth Narrative Plane */}
              <div
                data-depth-plane
                className="relative z-10 lg:col-span-7 pl-5 sm:pl-8 border-l-2 space-y-6 will-change-transform"
                style={{ borderColor: `${rawAccent}4d` }}
              >
                <div className="space-y-4 text-slate-700 text-base sm:text-lg leading-relaxed max-w-2xl">
                  {chapter.narrativeText.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                </div>

                <div className="pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <ul className="space-y-2 text-xs font-mono">
                    {chapter.milestones.map((m, mIdx) => (
                      <li
                        key={mIdx}
                        data-story-milestone
                        className="pl-3 border-l-2 text-slate-800 font-semibold leading-snug"
                        style={{ borderColor: accent }}
                      >
                        {m}
                      </li>
                    ))}
                  </ul>

                  {chapter.id === 2 && (
                    <button
                      type="button"
                      onClick={onTriggerActuator}
                      className="min-h-[44px] self-start sm:self-center inline-flex items-center gap-2 px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 shrink-0"
                    >
                      <Play size={12} aria-hidden="true" />
                      <span>Test Pneumatic Gripper</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
