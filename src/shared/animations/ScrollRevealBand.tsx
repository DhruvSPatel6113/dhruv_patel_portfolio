'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export type RevealBandMode =
  | 'depth-plane'
  | 'rule-sweep'
  | 'blur-settle'
  | 'lateral-glide'
  | 'curtain-rise';

interface ScrollRevealBandProps {
  children: React.ReactNode;
  mode?: RevealBandMode;
  direction?: 1 | -1;
  delay?: number;
  className?: string;
}

/**
 * Bidirectional viewport entrance/exit wrapper driven by GSAP ScrollTrigger.
 * Elements animate smoothly when entering the reading zone and gracefully reverse
 * as they scroll past the top or bottom viewport boundaries.
 */
export default function ScrollRevealBand({
  children,
  mode = 'depth-plane',
  direction = 1,
  delay = 0,
  className = '',
}: ScrollRevealBandProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trigger: ScrollTrigger.Vars = {
        trigger: outer,
        start: 'top 97%',
        end: 'bottom 3%',
        toggleActions: 'play reverse play reverse',
      };

      const ruleEls = outer.querySelectorAll('[data-sweep-rule]');
      if (ruleEls.length > 0) {
        gsap.fromTo(
          ruleEls,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'expo.out',
            scrollTrigger: trigger,
          }
        );
      }

      if (mode === 'rule-sweep') {
        gsap.fromTo(
          inner,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, delay, ease: 'power3.out', scrollTrigger: trigger }
        );
      } else if (mode === 'blur-settle') {
        gsap.fromTo(
          inner,
          { filter: 'blur(8px)', y: 22, opacity: 0.05 },
          {
            filter: 'blur(0px)',
            y: 0,
            opacity: 1,
            duration: 0.75,
            delay,
            ease: 'power2.out',
            scrollTrigger: trigger,
          }
        );
      } else if (mode === 'lateral-glide') {
        gsap.fromTo(
          inner,
          { x: direction * 34, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.7, delay, ease: 'power3.out', scrollTrigger: trigger }
        );
      } else if (mode === 'curtain-rise') {
        gsap.fromTo(
          inner,
          { clipPath: 'inset(10% 0% 0% 0%)', y: 26, opacity: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            opacity: 1,
            duration: 0.75,
            delay,
            ease: 'power3.inOut',
            scrollTrigger: trigger,
          }
        );
      } else {
        // 'depth-plane'
        gsap.fromTo(
          inner,
          { y: 34, rotateX: -6, scale: 0.985, opacity: 0, transformOrigin: '50% 0%' },
          {
            y: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            duration: 0.72,
            delay,
            ease: 'power3.out',
            scrollTrigger: trigger,
          }
        );
      }
    });

    return () => mm.revert();
  }, [mode, direction, delay]);

  return (
    <div
      ref={outerRef}
      style={mode === 'depth-plane' ? { perspective: '1200px' } : undefined}
      className={className}
    >
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
