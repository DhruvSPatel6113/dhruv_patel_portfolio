'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface HeroToStoryTransitionProps {
  children: React.ReactNode;
}

/**
 * Coordinates the rising light-studio sheet entrance and top progress hairline
 * as it stacks over the stationary sticky Hero section.
 */
export default function HeroToStoryTransition({ children }: HeroToStoryTransitionProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        content,
        { y: 36, opacity: 0.72 },
        {
          y: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 96%',
            end: 'top 30%',
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <div ref={contentRef} className="relative z-10 will-change-transform">
        {children}
      </div>
    </div>
  );
}
