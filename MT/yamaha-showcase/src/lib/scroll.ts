'use client';

import type Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
let scrollVelocity = 0;

export function setLenis(instance: Lenis | null) {
  lenisInstance = instance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function setScrollVelocity(v: number) {
  scrollVelocity = v;
}

export function getScrollVelocity(): number {
  return scrollVelocity;
}

export function scrollToTarget(target: string | number | HTMLElement, duration = 1.4) {
  if (typeof window === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (lenisInstance && !prefersReduced) {
    lenisInstance.scrollTo(target, {
      duration,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: prefersReduced ? 'auto' : 'smooth' });
  } else if (typeof target === 'string') {
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  } else if (target instanceof HTMLElement) {
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }
}

export function lockScroll() {
  if (typeof document === 'undefined') return;
  document.documentElement.style.overflow = 'hidden';
  if (lenisInstance) lenisInstance.stop();
}

export function unlockScroll() {
  if (typeof document === 'undefined') return;
  document.documentElement.style.overflow = '';
  if (lenisInstance) lenisInstance.start();
}
