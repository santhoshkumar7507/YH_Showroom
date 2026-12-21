'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onPreloaderDone } from '@/lib/openBike';
import './MovingText.css';

interface HeadlineProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  active?: boolean;
  interactive?: boolean;
  sweepOnEnter?: boolean;
  style?: React.CSSProperties;
}

function useEntrance(ref: React.RefObject<HTMLElement | null>, active?: boolean) {
  const [entered, setEntered] = useState(false);
  const [seen, setSeen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    return onPreloaderDone(() => setReady(true));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSeen(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          if (active === undefined) obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, active]);

  useEffect(() => {
    const isDue = active === undefined ? true : active;
    if (ready && seen && isDue) {
      setEntered(true);
    } else if (active === false) {
      setEntered(false);
    }
  }, [ready, seen, active]);

  return entered;
}

export function Headline({
  text,
  as: Tag = 'h2',
  className = '',
  active,
  interactive = true,
  sweepOnEnter = false,
  style,
}: HeadlineProps) {
  const ref = useRef<HTMLElement | null>(null);
  const entered = useEntrance(ref, active);
  const [isTouch, setIsTouch] = useState(false);
  const [isInteractiveReady, setIsInteractiveReady] = useState(false);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const opensRef = useRef<number[]>([]);
  const sweepRef = useRef<number>(-1);
  const lastScrollRef = useRef<number>(0);

  useEffect(() => {
    setIsTouch(window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  }, []);

  const words = useMemo(() => text.split(' '), [text]);

  useEffect(() => {
    if (!entered) {
      setIsInteractiveReady(false);
      return;
    }
    const totalChars = text.replace(/\s/g, '').length;
    const t = window.setTimeout(() => {
      setIsInteractiveReady(true);
      if (sweepOnEnter) sweepRef.current = 0;
    }, Math.min(1150, totalChars * 26 + 400));
    return () => window.clearTimeout(t);
  }, [entered, text, sweepOnEnter]);

  useEffect(() => {
    if (!interactive || isTouch || !isInteractiveReady) return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const chars = charRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (opensRef.current.length !== chars.length) {
      opensRef.current = chars.map(() => 0);
    }

    const onMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };
    const onScroll = () => {
      lastScrollRef.current = performance.now();
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const hasOpen = opensRef.current.some((v) => v > 0.01);
      const hasSweep = sweepRef.current >= 0 && sweepRef.current <= 1.15;
      if (!pointerRef.current.active && !hasOpen && !hasSweep) return;
      if (now - lastScrollRef.current < 120 && !hasOpen && !hasSweep) return;

      if (hasSweep) {
        sweepRef.current += dt;
        if (sweepRef.current > 1.15) sweepRef.current = -1;
      }

      const hostRect = el.getBoundingClientRect();
      if (hostRect.bottom < 0 || hostRect.top > window.innerHeight) return;

      const rects = chars.map((c) => c.getBoundingClientRect());
      const sweepX = hasSweep
        ? hostRect.left + (sweepRef.current / 1.15) * hostRect.width
        : -9999;

      for (let i = 0; i < chars.length; i++) {
        const r = rects[i];
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const reach = Math.max(48, r.height * 1.15);

        let a = 0;
        if (pointerRef.current.active) {
          const dist = Math.hypot(pointerRef.current.x - cx, pointerRef.current.y - cy);
          if (dist < reach) {
            const t = 1 - dist / reach;
            a = t * t * (3 - 2 * t);
          }
        }
        let b = 0;
        if (hasSweep) {
          const dSweep = Math.abs(sweepX - cx);
          const sReach = hostRect.width * 0.14;
          if (dSweep < sReach) {
            const t = 1 - dSweep / sReach;
            b = t * t * (3 - 2 * t);
          }
        }
        const goal = Math.max(a, b);
        const rate = goal > opensRef.current[i] ? 15 : 4.5;
        const ease = 1 - Math.exp(-rate * dt);
        opensRef.current[i] += (goal - opensRef.current[i]) * ease;
      }

      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        const open = opensRef.current[i];
        const baseW = Number(c.dataset.baseW || '62');
        const targetW = baseW + open * (125 - baseW);
        const rounded = Math.round(targetW * 2) / 2;
        c.style.setProperty('--w', String(rounded));
        c.style.setProperty('--lean', `${(-open * 4).toFixed(2)}deg`);
        if (open > 0.18) {
          c.style.color = 'var(--hot)';
        } else {
          c.style.color = '';
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [interactive, isTouch, isInteractiveReady]);

  let globalCharIdx = 0;
  charRefs.current = [];

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={`mv-headline ${entered ? 'is-in' : ''} ${isInteractiveReady ? 'is-interactive' : ''} ${className}`}
      style={style}
      aria-label={text}
    >
      {words.map((word, wIdx) => {
        const isLast = wIdx === words.length - 1;
        if (isTouch) {
          return (
            <span
              key={wIdx}
              className="mv-word mv-word--touch"
              aria-hidden="true"
              style={{ '--delay': `${wIdx * 55}ms` } as React.CSSProperties}
            >
              {word}
            </span>
          );
        }
        const chars = Array.from(word);
        return (
          <span key={wIdx} className="mv-word" aria-hidden="true">
            {chars.map((ch, cIdx) => {
              const lastIdx = Math.max(1, chars.length - 1);
              const baseW = isLast
                ? Math.round((50 + 75 * Math.pow(cIdx / lastIdx, 1.5)) * 2) / 2
                : 62;
              const idx = globalCharIdx++;
              return (
                <span
                  key={cIdx}
                  ref={(node) => {
                    charRefs.current[idx] = node;
                  }}
                  data-base-w={baseW}
                  className="mv-char"
                  style={
                    {
                      '--w': baseW,
                      '--delay': `${idx * 26}ms`,
                    } as React.CSSProperties
                  }
                >
                  {ch}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}

interface ParagraphProps {
  text: string;
  className?: string;
  active?: boolean;
  style?: React.CSSProperties;
}

export function Paragraph({ text, className = '', active, style }: ParagraphProps) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const entered = useEntrance(ref, active);
  const words = useMemo(() => text.split(' '), [text]);

  return (
    <p
      ref={ref}
      className={`mv-paragraph ${entered ? 'is-in' : ''} ${className}`}
      style={style}
    >
      {words.map((word, i) => (
        <span
          key={i}
          className="mv-p-word"
          style={{ '--delay': `${Math.min(i * 24, 520)}ms` } as React.CSSProperties}
        >
          {word}
        </span>
      ))}
    </p>
  );
}

interface RollingLabelProps {
  text: string;
  className?: string;
}

export function RollingLabel({ text, className = '' }: RollingLabelProps) {
  return (
    <span className={`mv-roll ${className}`} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          className="mv-roll__char"
          aria-hidden="true"
          style={{ '--delay': `${i * 12}ms` } as React.CSSProperties}
        >
          <span>{ch === ' ' ? '\u00A0' : ch}</span>
          <span className="mv-roll__clone">{ch === ' ' ? '\u00A0' : ch}</span>
        </span>
      ))}
    </span>
  );
}

interface OdometerProps {
  value: string;
  className?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function Odometer({ value, className = '' }: OdometerProps) {
  return (
    <span className={`mv-odo ${className}`} aria-label={value}>
      {Array.from(value).map((ch, i) => {
        if (ch >= '0' && ch <= '9') {
          const num = parseInt(ch, 10);
          return (
            <span key={i} className="mv-odo__digit" aria-hidden="true">
              <span
                className="mv-odo__strip"
                style={{ transform: `translateY(-${num * 10}%)` }}
              >
                {DIGITS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          );
        }
        return (
          <span key={i} className="mv-odo__static" aria-hidden="true">
            {ch}
          </span>
        );
      })}
    </span>
  );
}
