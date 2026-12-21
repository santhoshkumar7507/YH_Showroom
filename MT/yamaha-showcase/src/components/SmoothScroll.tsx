'use client';

import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setLenis, setScrollVelocity } from '@/lib/scroll';
import { registerOpenBikeHandler } from '@/lib/openBike';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll() {
  const [slatPhase, setSlatPhase] = useState<'idle' | 'entering' | 'leaving'>('idle');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    let lenis: Lenis | null = null;
    let rafCb: ((time: number) => void) | null = null;

    if (!prefersReduced && !isTouch) {
      lenis = new Lenis({
        lerp: 0.11,
        smoothWheel: true,
        wheelMultiplier: 1.0,
      });
      setLenis(lenis);

      lenis.on('scroll', (e: Lenis) => {
        ScrollTrigger.update();
        setScrollVelocity(e.velocity || 0);
      });

      gsap.ticker.lagSmoothing(0);
      rafCb = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCb);
    } else {
      let lastY = window.scrollY;
      let lastT = performance.now();
      const onScroll = () => {
        const now = performance.now();
        const dt = Math.max(16, now - lastT);
        setScrollVelocity(((window.scrollY - lastY) / dt) * 16);
        lastY = window.scrollY;
        lastT = now;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const sections = document.querySelectorAll<HTMLElement>('section, footer');
    const sleepObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('asleep');
          } else {
            entry.target.classList.add('asleep');
          }
        }
      },
      { rootMargin: '10% 0px 10% 0px' }
    );
    sections.forEach((sec) => sleepObserver.observe(sec));

    return () => {
      sleepObserver.disconnect();
      if (rafCb) gsap.ticker.remove(rafCb);
      if (lenis) {
        lenis.destroy();
        setLenis(null);
      }
    };
  }, []);

  useEffect(() => {
    return registerOpenBikeHandler(() => {
      setSlatPhase('entering');
      window.setTimeout(() => {
        setSlatPhase('leaving');
        window.setTimeout(() => {
          setSlatPhase('idle');
        }, 560);
      }, 480);
    });
  }, []);

  if (slatPhase === 'idle') return null;

  return (
    <div
      className={`slat-transition ${slatPhase === 'entering' ? 'is-entering' : 'is-leaving'}`}
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="slat-transition__bar"
          style={{ transitionDelay: `${i * 45}ms` }}
        />
      ))}
    </div>
  );
}
