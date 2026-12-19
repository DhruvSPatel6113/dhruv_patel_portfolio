'use client';

import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ContactContent } from '@/types';
import GsapTextReveal from '@/shared/animations/GsapTextReveal';
import { Send, CheckCircle2, AlertCircle, Loader2, Copy, Check } from 'lucide-react';
import { sound } from '@/utils/audio';

gsap.registerPlugin(ScrollTrigger);

interface ContactSectionProps {
  content: ContactContent;
  onSecretTrigger: () => void;
}

export default function ContactSection({ content, onSecretTrigger }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [contactMsg, setContactMsg] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const trigger: ScrollTrigger.Vars = {
          trigger: root,
          start: 'top 97%',
          end: 'bottom 3%',
          toggleActions: 'play reverse play reverse',
        };

        const fields = gsap.utils.toArray<HTMLElement>('[data-contact-field]', root);
        if (fields.length > 0) {
          gsap.fromTo(
            fields,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out', scrollTrigger: trigger }
          );
        }

        const rules = gsap.utils.toArray<HTMLElement>('[data-contact-rule]', root);
        if (rules.length > 0) {
          gsap.fromTo(
            rules,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.7, stagger: 0.1, ease: 'expo.out', scrollTrigger: trigger }
          );
        }
      });

      return () => mm.revert();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(content.email);
      sound.playSuccess();
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {}
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      contactForm.message.trim().toLowerCase() === 'sudo dhruv' ||
      contactForm.message.trim().toLowerCase() === 'access --admin' ||
      contactForm.message.trim().toLowerCase() === 'admin'
    ) {
      sound.playSuccess();
      onSecretTrigger();
      setContactForm({ name: '', email: '', subject: '', message: '' });
      return;
    }

    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      setContactStatus('error');
      setContactMsg('Enter your name, email address, and message before sending.');
      return;
    }

    setContactStatus('sending');
    setContactMsg(`Sending message to ${content.email}...`);
    sound.playClick();

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (res.ok) {
        setContactStatus('success');
        setContactMsg('Message sent. Thanks for reaching out.');
        sound.playSuccess();
        setContactForm({ name: '', email: '', subject: '', message: '' });
      } else {
        setContactStatus('error');
        setContactMsg(data.error || 'Could not send message. Try copying the email address directly.');
      }
    } catch {
      setContactStatus('error');
      setContactMsg('Network error while sending. Try copying the email address directly.');
    }
  };

  return (
    <>
      <section
        id="act-7"
        ref={sectionRef}
        className="space-y-10 scroll-mt-28 border-t border-slate-300 pt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Open Editorial Pipeline Details */}
          <div className="lg:col-span-5 lg:border-r lg:border-slate-300 lg:pr-10 space-y-6">
            <div className="space-y-3">
              <span className="inline-block font-mono text-xs font-semibold text-sky-700">
                {content.badge}
              </span>
              <GsapTextReveal
                variant="3d-flip"
                className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight leading-tight"
              >
                {content.heading}
              </GsapTextReveal>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {content.description}
              </p>
            </div>

            <div className="space-y-0 font-mono text-xs">
              <div data-contact-rule className="h-px bg-slate-300" />
              <div className="py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-slate-600 text-[11px]">Direct Email</span>
                  <span className="text-slate-950 font-semibold truncate block">
                    {content.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="min-h-[40px] px-3.5 py-1.5 border border-slate-300 hover:border-slate-950 text-slate-800 inline-flex items-center gap-1.5 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={13} className="text-emerald-700" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div data-contact-rule className="h-px bg-slate-300" />
              <div className="py-4">
                <span className="block text-slate-600 text-[11px]">Base</span>
                <span className="text-slate-950 font-semibold">{content.location}</span>
              </div>
              <div data-contact-rule className="h-px bg-slate-300" />
            </div>
          </div>

          {/* Right: Cardless Underline Dispatch Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleContactSubmit} className="space-y-6 font-sans text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div data-contact-field className="space-y-1.5 will-change-transform">
                  <label htmlFor="contact-name" className="block font-mono text-xs font-semibold text-slate-700">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Ada Lovelace"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full min-h-[44px] bg-transparent border-b-2 border-slate-300 focus:border-slate-950 px-0 py-2.5 text-slate-950 placeholder:text-slate-500 focus-visible:outline-none transition-colors"
                  />
                </div>

                <div data-contact-field className="space-y-1.5 will-change-transform">
                  <label htmlFor="contact-email" className="block font-mono text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@domain.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full min-h-[44px] bg-transparent border-b-2 border-slate-300 focus:border-slate-950 px-0 py-2.5 text-slate-950 placeholder:text-slate-500 focus-visible:outline-none transition-colors"
                  />
                </div>
              </div>

              <div data-contact-field className="space-y-1.5 will-change-transform">
                <label htmlFor="contact-subject" className="block font-mono text-xs font-semibold text-slate-700">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="Internship, robotics build, or research collaboration"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  className="w-full min-h-[44px] bg-transparent border-b-2 border-slate-300 focus:border-slate-950 px-0 py-2.5 text-slate-950 placeholder:text-slate-500 focus-visible:outline-none transition-colors"
                />
              </div>

              <div data-contact-field className="space-y-1.5 will-change-transform">
                <label htmlFor="contact-message" className="block font-mono text-xs font-semibold text-slate-700">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Share project details, timeline, or how we can work together..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full min-h-[44px] bg-transparent border-b-2 border-slate-300 focus:border-slate-950 px-0 py-2.5 text-slate-950 placeholder:text-slate-500 focus-visible:outline-none resize-none transition-colors"
                />
              </div>

              {contactStatus !== 'idle' && (
                <div
                  role={contactStatus === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                  className={`py-3 px-4 border-l-4 flex items-center gap-2.5 text-xs font-mono ${
                    contactStatus === 'error'
                      ? 'bg-red-50 text-red-800 border-red-600'
                      : contactStatus === 'success'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-700'
                      : 'bg-sky-50 text-sky-900 border-sky-700'
                  }`}
                >
                  {contactStatus === 'sending' && <Loader2 size={14} className="animate-spin shrink-0" aria-hidden="true" />}
                  {contactStatus === 'success' && <CheckCircle2 size={14} className="shrink-0" aria-hidden="true" />}
                  {contactStatus === 'error' && <AlertCircle size={14} className="shrink-0" aria-hidden="true" />}
                  <span>{contactMsg}</span>
                </div>
              )}

              <div data-contact-field className="pt-2 will-change-transform">
                <button
                  type="submit"
                  disabled={contactStatus === 'sending'}
                  className="w-full sm:w-auto min-h-[48px] px-8 py-3 bg-slate-950 hover:bg-slate-800 text-white font-mono text-xs font-bold tracking-wider uppercase inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  <Send size={14} aria-hidden="true" />
                  <span>{contactStatus === 'sending' ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Minimal Architectural Footer */}
      <footer className="mt-16 pt-8 border-t border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-slate-600">
        <p>&copy; {new Date().getFullYear()} Dhruv Patel &middot; VIT Vellore</p>
        <div className="flex items-center gap-6">
          <a
            href={content.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            GitHub
          </a>
          <a
            href={content.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            LinkedIn
          </a>
        </div>
      </footer>
    </>
  );
}
