'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import { ProjectItem } from '@/types';
import GsapTextReveal from '@/shared/animations/GsapTextReveal';
import ModernProjectGrid from './ModernProjectGrid';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section id="act-5" className="space-y-10 scroll-mt-28 border-t border-slate-300 pt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 text-indigo-800 text-xs font-mono font-bold tracking-wider uppercase">
            <Layers size={14} aria-hidden="true" />
            <span>Flagship Portfolio</span>
          </div>
          <GsapTextReveal
            variant="clip-wipe"
            className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight"
          >
            Featured Software &amp; Systems.
          </GsapTextReveal>
          <p className="text-sm text-slate-600 max-w-2xl">
            Dynamic visual debuggers, physics engines, production robotics, and cryptographic firmware infrastructure authored by Dhruv Patel.
          </p>
        </div>

        <span className="font-mono text-xs font-semibold text-slate-600">
          {projects.length} PRODUCTION DEPLOYMENTS
        </span>
      </div>

      <ModernProjectGrid projects={projects} />
    </section>
  );
}
