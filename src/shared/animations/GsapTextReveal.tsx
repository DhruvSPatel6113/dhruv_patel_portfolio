'use client';

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export type HeadingAnimationVariant =
  | 'mask-up'
  | 'blur-focus'
  | 'split-chars'
  | 'clip-wipe'
  | 'skew-glide'
  | 'stagger-scale'
  | '3d-flip';

interface GsapTextRevealProps {
  children: string;
  className?: string;
  delay?: number;
  variant?: HeadingAnimationVariant;
  bidirectional?: boolean;
}

export default function GsapTextReveal({
  children,
  className = '',
  delay = 0,
  variant = 'mask-up',
  bidirectional = true,
}: GsapTextRevealProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const el = containerRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const triggerConfig: ScrollTrigger.Vars = {
        trigger: el,
        start: 'top 97%',
        end: 'bottom 3%',
        toggleActions: bidirectional ? 'play reverse play reverse' : 'play none none none',
        once: !bidirectional,
      };

      if (variant === 'clip-wipe') {
        const line = el.querySelector('.gsap-clip-line');
        if (!line) return;
        gsap.fromTo(
          line,
          { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 },
          {
            clipPath: 'inset(0 0% 0 0)',
            opacity: 1,
            duration: 0.95,
            delay,
            ease: 'power3.inOut',
            scrollTrigger: triggerConfig,
          }
        );
        return;
      }

      if (variant === 'split-chars') {
        const chars = el.querySelectorAll('.gsap-char');
        gsap.fromTo(
          chars,
          { y: '105%', opacity: 0 },
          {
            y: '0%',
            opacity: 1,
            duration: 0.55,
            stagger: 0.018,
            delay,
            ease: 'power3.out',
            scrollTrigger: triggerConfig,
          }
        );
        return;
      }

      const words = el.querySelectorAll('.gsap-word');

      if (variant === 'blur-focus') {
        gsap.fromTo(
          words,
          { filter: 'blur(10px)', opacity: 0, y: 14 },
          {
            filter: 'blur(0px)',
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.06,
            delay,
            ease: 'power2.out',
            scrollTrigger: triggerConfig,
          }
        );
      } else if (variant === 'skew-glide') {
        gsap.fromTo(
          words,
          { x: -28, skewX: 8, opacity: 0 },
          {
            x: 0,
            skewX: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.05,
            delay,
            ease: 'expo.out',
            scrollTrigger: triggerConfig,
          }
        );
      } else if (variant === 'stagger-scale') {
        gsap.fromTo(
          words,
          { scale: 0.82, opacity: 0, y: 12 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.055,
            delay,
            ease: 'back.out(1.6)',
            scrollTrigger: triggerConfig,
          }
        );
      } else if (variant === '3d-flip') {
        gsap.fromTo(
          words,
          { rotateX: -75, opacity: 0, transformOrigin: '50% 100%' },
          {
            rotateX: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.05,
            delay,
            ease: 'power3.out',
            scrollTrigger: triggerConfig,
          }
        );
      } else {
        // 'mask-up'
        gsap.fromTo(
          words,
          { y: '105%', opacity: 0, rotateZ: 2 },
          {
            y: '0%',
            opacity: 1,
            rotateZ: 0,
            duration: 0.8,
            stagger: 0.045,
            delay,
            ease: 'power4.out',
            scrollTrigger: triggerConfig,
          }
        );
      }
    });

    return () => mm.revert();
  }, [delay, children, variant, bidirectional]);

  const words = children.split(' ');

  return (
    <h2
      ref={containerRef}
      style={variant === '3d-flip' ? { perspective: '700px' } : undefined}
      className={`${
        variant === 'clip-wipe' ? 'block' : 'overflow-hidden flex flex-wrap gap-x-[0.28em]'
      } ${className}`}
    >
      <span className="sr-only">{children}</span>

      {variant === 'clip-wipe' ? (
        <span aria-hidden="true" className="gsap-clip-line inline-block will-change-[clip-path,opacity]">
          {children}
        </span>
      ) : variant === 'split-chars' ? (
        words.map((word, wIdx) => (
          <span key={wIdx} aria-hidden="true" className="inline-flex overflow-hidden py-1">
            {word.split('').map((ch, cIdx) => (
              <span key={cIdx} className="gsap-char inline-block will-change-transform">
                {ch}
              </span>
            ))}
          </span>
        ))
      ) : (
        words.map((word, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className={`inline-block py-1 ${variant === 'mask-up' ? 'overflow-hidden' : ''}`}
          >
            <span className="gsap-word inline-block will-change-transform">{word}</span>
          </span>
        ))
      )}
    </h2>
  );
}
