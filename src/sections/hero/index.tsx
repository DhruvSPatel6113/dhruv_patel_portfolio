'use client';

import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { HeroContent } from '@/types';
import { sound } from '@/utils/audio';
import { Github, ArrowRight } from 'lucide-react';
import type { ArmPoseState, LaserEngraveTarget } from './RoboticArmStage';
import { getGlyphStrokes } from './glyphPaths';
import SkillShowcase from './SkillShowcase';
import { heroSkills } from '@/data/portfolioData';

gsap.registerPlugin(SplitText, DrawSVGPlugin);

const RoboticArmStage = dynamic(() => import('./RoboticArmStage'), {
  ssr: false,
  loading: () => null,
});

interface HeroSectionProps {
  content: HeroContent;
  isActive: boolean;
  onEngravingComplete?: () => void;
  onEngravingThemeChange?: (isDark: boolean) => void;
  onNavigateSection: (sectionId: string) => void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function PlateBolt({ dark = false }: { dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative w-2.5 h-2.5 rounded-full shrink-0 flex items-center justify-center ring-1 ${
        dark
          ? 'bg-gradient-to-b from-slate-400 to-slate-700 ring-black/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_1px_1px_rgba(0,0,0,0.65)]'
          : 'bg-gradient-to-b from-slate-200 to-slate-500 ring-black/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_1px_2px_rgba(0,0,0,0.75)]'
      }`}
    >
      <span
        className={`w-1.5 h-[1.2px] rotate-[-28deg] rounded-full ${
          dark ? 'bg-slate-900/80' : 'bg-slate-800/80'
        }`}
      />
    </span>
  );
}

export default function HeroSection({
  content,
  isActive,
  onEngravingComplete,
  onEngravingThemeChange,
  onNavigateSection,
}: HeroSectionProps) {
  const onEngravingCompleteRef = useRef(onEngravingComplete);
  onEngravingCompleteRef.current = onEngravingComplete;
  const onEngravingThemeChangeRef = useRef(onEngravingThemeChange);
  onEngravingThemeChangeRef.current = onEngravingThemeChange;
  const sectionRef = useRef<HTMLElement>(null);
  const contentZoomRef = useRef<HTMLDivElement>(null);
  const spotlightOverlayRef = useRef<HTMLDivElement>(null);
  const topCinemaBarRef = useRef<HTMLDivElement>(null);
  const bottomCinemaBarRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const metalTitleRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const hasPlayedEngraveRef = useRef(false);
  const [mounted, setMounted] = useState(false);
  const [isIdleTracking, setIsIdleTracking] = useState(false);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const armPoseRef = useRef<ArmPoseState>({
    turretYaw: 0,
    shoulderPitch: -0.15,
    elbowPitch: 1.05,
    wristPitch: -0.35,
    gripperOpen: 0.35,
  });

  const laserTargetRef = useRef<LaserEngraveTarget>({
    active: false,
    fireLaser: false,
    screenX: 0,
    screenY: 0,
    baseBiasX: 0,
  });

  useEffect(() => {
    if (!isActive || !mounted) {
      hasPlayedEngraveRef.current = false;
      setIsIdleTracking(false);
      onEngravingThemeChangeRef.current?.(false);
      laserTargetRef.current.active = false;
      laserTargetRef.current.fireLaser = false;

      if (spotlightOverlayRef.current) gsap.set(spotlightOverlayRef.current, { opacity: 0 });
      if (topCinemaBarRef.current) gsap.set(topCinemaBarRef.current, { yPercent: -100 });
      if (bottomCinemaBarRef.current) gsap.set(bottomCinemaBarRef.current, { yPercent: 100 });
      if (contentZoomRef.current) gsap.set(contentZoomRef.current, { scale: 1 });
      if (titleRef.current) gsap.set(titleRef.current, { opacity: 0 });
      if (metalTitleRef.current) gsap.set(metalTitleRef.current, { opacity: 0, scale: 1 });
      if (ctaRef.current) gsap.set(ctaRef.current, { opacity: 0, y: 12 });

      armPoseRef.current = {
        turretYaw: 0,
        shoulderPitch: -0.15,
        elbowPitch: 1.05,
        wristPitch: -0.35,
        gripperOpen: 0.35,
      };
      return;
    }

    if (hasPlayedEngraveRef.current) return;
    hasPlayedEngraveRef.current = true;

    const secEl = sectionRef.current;
    const titleEl = titleRef.current;
    const overlayEl = spotlightOverlayRef.current;
    if (!secEl || !titleEl || !overlayEl) return;

    gsap.set(titleEl, { opacity: 1 });
    if (metalTitleRef.current) gsap.set(metalTitleRef.current, { opacity: 0, scale: 1 });
    gsap.set(overlayEl, { opacity: 0 });

    const splitTitle = SplitText.create(titleEl, {
      type: 'words, chars',
      tag: 'span',
    });

    const secRect = secEl.getBoundingClientRect();
    const createdSvgs: SVGSVGElement[] = [];

    const charJobs: Array<{
      charEl: HTMLElement;
      svgEl: SVGSVGElement;
      paths: SVGPathElement[];
      startX: number;
      startY: number;
    }> = [];

    splitTitle.chars.forEach((node) => {
      const charEl = node as HTMLElement;
      const ch = (charEl.textContent || '').trim();
      charEl.style.position = 'relative';
      charEl.style.display = 'inline-block';
      charEl.style.color = 'transparent';

      if (!ch) return;

      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.style.position = 'absolute';
      svg.style.inset = '0';
      svg.style.width = '100%';
      svg.style.height = '100%';
      svg.style.overflow = 'visible';
      svg.style.pointerEvents = 'none';
      svg.style.opacity = '0';

      const strokes = getGlyphStrokes(ch);
      const paths: SVGPathElement[] = strokes.map((d) => {
        const p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', '#ef4444');
        p.setAttribute('stroke-width', '8');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(p);
        return p;
      });

      charEl.appendChild(svg);
      createdSvgs.push(svg);
      gsap.set(paths, { drawSVG: '0%' });

      const cRect = charEl.getBoundingClientRect();
      charJobs.push({
        charEl,
        svgEl: svg,
        paths,
        startX: cRect.left + cRect.width * 0.25,
        startY: cRect.top + cRect.height * 0.25,
      });
    });

    // Pre-cache zoom parameters once to avoid layout thrashing during engraving
    const isNarrow = window.innerWidth < 640;
    const zoomScale = isNarrow ? 1.04 : 1.12;

    const setSpotlight = (cx: number, cy: number) => {
      if (!overlayEl) return;
      overlayEl.style.setProperty('--lx', `${cx}px`);
      overlayEl.style.setProperty('--ly', `${cy}px`);
    };

    const tl = gsap.timeline();

    // 1. Slide in cinema letterbox bars, invert site background, fade in dark diffusion layer & zoom in onto characters
    if (charJobs.length > 0) {
      setSpotlight(charJobs[0].startX, charJobs[0].startY);
      tl.call(() => {
        onEngravingThemeChangeRef.current?.(true);
        laserTargetRef.current = {
          active: true,
          fireLaser: true,
          screenX: charJobs[0].startX,
          screenY: charJobs[0].startY,
          baseBiasX: -0.25,
        };
        sound.playPneumatic();
      })
        .to(overlayEl, { opacity: 1, duration: 0.45, ease: 'power2.out' })
        .to(topCinemaBarRef.current, { yPercent: 0, duration: 0.45, ease: 'power3.out' }, '<')
        .to(bottomCinemaBarRef.current, { yPercent: 0, duration: 0.45, ease: 'power3.out' }, '<')
        .to(
          contentZoomRef.current,
          { scale: zoomScale, duration: 0.6, ease: 'power2.out', transformOrigin: '20% 42%' },
          '<'
        );
    }

    // 2. Trace each title character stroke-by-stroke with blood-red laser & sparks
    charJobs.forEach((job) => {
      job.paths.forEach((pathEl, strokeIdx) => {
        const totalLen = Math.max(1, pathEl.getTotalLength());
        const strokeDuration = Math.min(0.15, Math.max(0.075, totalLen / 980));

        tl.fromTo(
          pathEl,
          { drawSVG: '0%' },
          {
            drawSVG: '100%',
            duration: strokeDuration,
            ease: 'none',
            onStart: () => {
              if (strokeIdx === 0) job.svgEl.style.opacity = '1';
            },
            onUpdate: function () {
              const prog = this.progress();
              const pt = pathEl.getPointAtLength(totalLen * prog);
              const ctm = pathEl.getScreenCTM();
              if (ctm) {
                const cx = pt.x * ctm.a + pt.y * ctm.c + ctm.e;
                const cy = pt.x * ctm.b + pt.y * ctm.d + ctm.f;
                laserTargetRef.current.screenX = cx;
                laserTargetRef.current.screenY = cy;
                setSpotlight(cx, cy);
              }
            },
          }
        );
      });

      // Molten white-hot contact -> stays glowing hot red-orange until arm finishes and cools
      tl.to(job.svgEl, { opacity: 0, duration: 0.14, ease: 'power1.out' })
        .fromTo(
          job.charEl,
          {
            color: '#fef08a',
            textShadow: '0 0 22px rgba(254, 240, 138, 0.95), 0 0 10px rgba(249, 115, 22, 0.9)',
          },
          {
            color: '#ef4444',
            textShadow: '0 0 14px rgba(239, 68, 68, 0.85), 0 0 6px rgba(249, 115, 22, 0.7)',
            duration: 0.16,
            ease: 'power1.out',
            immediateRender: false,
          },
          '<'
        );
    });

    // 3. Laser off, restore light background, return arm to final resting position, then cool over >= 3 seconds
    tl.call(() => {
      laserTargetRef.current.active = false;
      laserTargetRef.current.fireLaser = false;
      onEngravingThemeChangeRef.current?.(false);
      sound.playSuccess();
    })
      .to(overlayEl, { opacity: 0, duration: 0.55, ease: 'power2.inOut' })
      .to(topCinemaBarRef.current, { yPercent: -100, duration: 0.45, ease: 'power2.in' }, '<')
      .to(bottomCinemaBarRef.current, { yPercent: 100, duration: 0.45, ease: 'power2.in' }, '<')
      .to(contentZoomRef.current, { scale: 1, duration: 0.55, ease: 'power2.inOut' }, '<')
      .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '-=0.25')
      .to({}, { duration: 0.45 }) // Allow robotic arm to settle at its final resting position
      .call(() => {
        setIsIdleTracking(true);
        onEngravingCompleteRef.current?.();

        // 3s realistic thermal cooling directly into brushed metallic inlay
        const titleCool = gsap.timeline();
        titleCool
          .to(
            metalTitleRef.current,
            {
              opacity: 1,
              duration: 2.6,
              ease: 'power2.inOut',
            },
            0
          )
          .to(
            splitTitle.chars,
            {
              color: '#b91c1c',
              textShadow: '0 0 10px rgba(220, 38, 38, 0.6)',
              duration: 0.9,
              stagger: { amount: 0.4, from: 'start' },
              ease: 'power1.inOut',
              overwrite: 'auto',
            },
            0
          )
          .to(splitTitle.chars, {
            color: '#450a0a',
            textShadow: '0 0 4px rgba(185, 28, 28, 0.25)',
            duration: 0.9,
            stagger: { amount: 0.4, from: 'start' },
            ease: 'power1.inOut',
          })
          .to(splitTitle.chars, {
            color: '#120a05',
            textShadow:
              '0 2px 3px rgba(0, 0, 0, 0.95), 0 -1px 1px rgba(255, 214, 170, 0.14), 0 0 8px rgba(0, 0, 0, 0.75)',
            duration: 0.9,
            stagger: { amount: 0.4, from: 'start' },
            ease: 'power2.out',
          });
      });

    return () => {
      onEngravingThemeChangeRef.current?.(false);
      gsap.killTweensOf(splitTitle.chars);
      tl.kill();
      createdSvgs.forEach((s) => s.remove());
      splitTitle.revert();
    };
  }, [isActive, mounted]);

  const cinematicOverlays = (
    <>
      {/* 2.39:1 Cinematic Letterbox Bars */}
      <div
        ref={topCinemaBarRef}
        className="fixed top-0 inset-x-0 h-7 sm:h-12 bg-black z-50 pointer-events-none will-change-transform"
        style={{ transform: 'translateY(-100%)' }}
      />
      <div
        ref={bottomCinemaBarRef}
        className="fixed bottom-0 inset-x-0 h-7 sm:h-12 bg-black z-50 pointer-events-none will-change-transform"
        style={{ transform: 'translateY(100%)' }}
      />

      {/* Pure Black (#000000) Optical Surround + Focused Laser Spotlight */}
      <div
        ref={spotlightOverlayRef}
        className="fixed inset-0 z-40 pointer-events-none opacity-0 will-change-[opacity]"
        style={{
          background:
            'radial-gradient(circle clamp(105px, 26vw, 200px) at var(--lx, 30%) var(--ly, 45%), rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.25) 35%, rgba(0, 0, 0, 0.78) 65%, #000000 88%, #000000 100%)',
        }}
      >
        {/* Blood-red optical scatter halo */}
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            background:
              'radial-gradient(circle 145px at var(--lx, 30%) var(--ly, 45%), rgba(239, 68, 68, 0.28) 0%, rgba(185, 28, 28, 0.12) 45%, transparent 100%)',
          }}
        />
        {/* Anamorphic horizontal crimson refractive streak */}
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            background:
              'radial-gradient(ellipse 320px 16px at var(--lx, 30%) var(--ly, 45%), rgba(248, 113, 113, 0.32) 0%, rgba(220, 38, 38, 0.1) 50%, transparent 100%)',
          }}
        />
      </div>
    </>
  );

  return (
    <section
      id="act-0"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col justify-start pt-20 pb-56 sm:justify-center sm:pt-0 sm:pb-0 overflow-visible touch-pan-y"
    >
      {/* Full-Bleed Industrial Workshop Wall + Pegboard Backdrop */}
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-screen z-0 pointer-events-none overflow-hidden bg-[#141920]">
        <img
          src="/images/workshop-wall-bg.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-[78%_center] sm:object-center opacity-95"
        />
        {/* Soft workshop directional overhead key-light + room vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 52% 12%, rgba(255,255,255,0.06) 0%, transparent 65%), radial-gradient(circle at 30% 42%, rgba(0,0,0,0.06) 0%, rgba(8,12,18,0.58) 100%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#0f141a]/80" />
      </div>

      {/* Full-Width Open-Stage Faceted Industrial Arm + Blood-Red Laser + Sparks + Cinematic Post */}
      <RoboticArmStage
        armPoseRef={armPoseRef}
        laserTargetRef={laserTargetRef}
        isIdleTracking={isIdleTracking}
        isInView={isInView}
      />

      {mounted && createPortal(cinematicOverlays, document.body)}

      {/* Wall-Mounted Dark Walnut Nameplate (Behind RoboticArmStage z-30) */}
      <div
        ref={contentZoomRef}
        className={`relative z-20 w-full max-w-[580px] sm:max-w-[630px] will-change-transform ${
          isIdleTracking ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Left & Right Hanging Steel Chains */}
        <div
          aria-hidden="true"
          className="absolute left-6 sm:left-8 bottom-[calc(100%-20px)] w-3.5 h-[42vh] pointer-events-none z-0 opacity-90"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='22' viewBox='0 0 14 22'%3E%3Crect x='3.5' y='1' width='7' height='12' rx='3.5' fill='none' stroke='%2394a3b8' stroke-width='2.2'/%3E%3Crect x='5.5' y='10' width='3' height='11' rx='1.5' fill='%2364748b'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'center bottom',
            filter: 'drop-shadow(2px 4px 4px rgba(0,0,0,0.7))',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute right-6 sm:right-8 bottom-[calc(100%-20px)] w-3.5 h-[42vh] pointer-events-none z-0 opacity-90"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='22' viewBox='0 0 14 22'%3E%3Crect x='3.5' y='1' width='7' height='12' rx='3.5' fill='none' stroke='%2394a3b8' stroke-width='2.2'/%3E%3Crect x='5.5' y='10' width='3' height='11' rx='1.5' fill='%2364748b'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'center bottom',
            filter: 'drop-shadow(2px 4px 4px rgba(0,0,0,0.7))',
          }}
        />

        {/* Ambient Wall Cast Shadow Behind Hanging Plaque */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 translate-y-4 -translate-x-2 rounded-2xl bg-black/65 blur-2xl z-0"
        />

        {/* Natural Polished Walnut Wood Plaque */}
        <div
          className="relative z-10 rounded-lg px-5 py-7 sm:px-8 sm:py-9 border border-[#8b5a36]/50 overflow-hidden"
          style={{
            backgroundColor: '#3d2312',
            backgroundImage: `
              linear-gradient(128deg, rgba(255, 236, 212, 0.14) 0%, rgba(255, 236, 212, 0.03) 26%, transparent 48%, rgba(0, 0, 0, 0.24) 100%),
              radial-gradient(ellipse at 28% 22%, rgba(132, 82, 46, 0.52) 0%, rgba(58, 32, 16, 0.88) 72%, rgba(28, 15, 7, 0.96) 100%)
            `,
            boxShadow:
              '0 28px 60px -10px rgba(0, 0, 0, 0.85), 0 12px 24px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 222, 184, 0.28), inset 0 -3px 8px rgba(0, 0, 0, 0.72)',
          }}
        >
          {/* Organic Natural Walnut Wood Grain Texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='260' viewBox='0 0 420 260'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.014 0.15' numOctaves='4' seed='7'/%3E%3CfeColorMatrix type='matrix' values='0.35 0 0 0 0.08  0.22 0 0 0 0.04  0.12 0 0 0 0.02  0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='420' height='260' filter='url(%23w)'/%3E%3C/svg%3E")`,
              backgroundSize: 'cover',
            }}
          />
          {/* Satin Lacquer Polish Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(115deg, rgba(255,245,230,0.11) 0%, rgba(255,245,230,0.03) 34%, transparent 56%)',
            }}
          />

          {/* Top-Left & Top-Right Steel Grommets */}
          <span
            aria-hidden="true"
            className="absolute top-3.5 left-6 sm:left-8 w-3.5 h-3.5 rounded-full bg-gradient-to-b from-slate-300 to-slate-700 ring-2 ring-black/70 shadow-inner"
          />
          <span
            aria-hidden="true"
            className="absolute top-3.5 right-6 sm:right-8 w-3.5 h-3.5 rounded-full bg-gradient-to-b from-slate-300 to-slate-700 ring-2 ring-black/70 shadow-inner"
          />

          <div className="mx-auto w-fit max-w-full space-y-5">
            <div className="relative inline-block">
              {/* Base Laser-Engraved Wood Groove */}
              <h1
                ref={titleRef}
                style={{
                  fontKerning: 'none',
                  textRendering: 'optimizeSpeed',
                  WebkitTextStroke: '1.5px rgba(10, 5, 2, 0.85)',
                }}
                className="pt-2 text-[2.1rem] sm:text-[3.65rem] lg:text-[3.95rem] font-black tracking-[0.04em] text-[#120a05] leading-none whitespace-nowrap"
              >
                {content.name}
              </h1>

              {/* Mounted Brushed-Metal Letters Cooled Directly Into Engraved Groove */}
              <div
                ref={metalTitleRef}
                aria-hidden="true"
                style={{
                  fontKerning: 'none',
                  textRendering: 'optimizeSpeed',
                  backgroundImage:
                    'linear-gradient(172deg, #ffffff 0%, #dbe4ee 24%, #64748b 47%, #f8fafc 66%, #94a3b8 84%, #334155 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter:
                    'drop-shadow(0 1px 0 rgba(255,255,255,0.45)) drop-shadow(0 3px 4px rgba(0,0,0,0.88))',
                  opacity: 0,
                }}
                className="pointer-events-none select-none absolute inset-0 pt-2 text-[2.1rem] sm:text-[3.65rem] lg:text-[3.95rem] font-black tracking-[0.04em] leading-none whitespace-nowrap will-change-transform"
              >
                {content.name}
              </div>
            </div>

            <SkillShowcase skills={heroSkills} isVisible={isIdleTracking} variant="lcd" />

            <div ref={ctaRef} className="flex flex-wrap items-center gap-3.5 pt-1">
              {/* Bolted Gunmetal Steel Plate Button */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onNavigateSection(content.secondaryCtaTarget);
                }}
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px), linear-gradient(180deg, #475569 0%, #1e293b 48%, #0f172a 100%)',
                }}
                className="group relative overflow-hidden px-3.5 py-2.5 rounded-md text-white border border-slate-400/50 font-semibold text-sm flex items-center gap-3 shadow-[0_4px_0_#090d14,0_8px_18px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.38)] hover:-translate-y-[1px] hover:brightness-110 active:translate-y-[2.5px] active:shadow-[0_1px_0_#090d14,0_3px_6px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all duration-150 select-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-22deg] group-hover:translate-x-[450%] transition-transform duration-700 ease-out"
                />
                <PlateBolt />
                <span className="flex items-center gap-2 tracking-wide">
                  <span>{content.secondaryCtaLabel}</span>
                  <ArrowRight size={15} className="text-sky-300 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
                <PlateBolt />
              </button>

              {/* Bolted Brushed Aluminum/Chrome Plate Button */}
              <a
                href={content.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(0,0,0,0.025) 0px, rgba(0,0,0,0.025) 1px, transparent 1px, transparent 3px), linear-gradient(180deg, #f8fafc 0%, #cbd5e1 48%, #94a3b8 100%)',
                }}
                className="group relative overflow-hidden px-3.5 py-2.5 rounded-md text-slate-900 border border-white/80 font-semibold text-sm flex items-center gap-3 shadow-[0_4px_0_#475569,0_8px_18px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.92)] hover:-translate-y-[1px] hover:brightness-105 active:translate-y-[2.5px] active:shadow-[0_1px_0_#475569,0_3px_6px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.7)] transition-all duration-150 select-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent skew-x-[-22deg] group-hover:translate-x-[450%] transition-transform duration-700 ease-out"
                />
                <PlateBolt dark />
                <span className="flex items-center gap-2 tracking-wide">
                  <Github size={16} />
                  <span>GitHub</span>
                </span>
                <PlateBolt dark />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
