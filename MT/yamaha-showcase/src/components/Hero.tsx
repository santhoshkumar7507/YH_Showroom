'use client';

import React, { useEffect, useRef, useState } from 'react';
import { HERO_MESSAGES } from '@/data/bikes';
import { Headline, Odometer, Paragraph } from './MovingText';
import './Hero.css';

export function Hero() {
  const trackRef = useRef<HTMLElement | null>(null);
  const extImgRef = useRef<HTMLImageElement | null>(null);
  const intImgRef = useRef<HTMLImageElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const [activeMsg, setActiveMsg] = useState(0);
  const [showCue, setShowCue] = useState(true);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    let currentP = 0;
    let targetP = 0;
    const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateTarget = () => {
      const rect = track.getBoundingClientRect();
      const max = Math.max(1, rect.height - window.innerHeight);
      targetP = Math.max(0, Math.min(1, -rect.top / max));
    };

    const applyVisuals = (p: number) => {
      if (extImgRef.current) {
        const zoom = 1 + p * 0.42;
        const fade = p < 0.35 ? 1 : Math.max(0, 1 - (p - 0.35) / 0.38);
        extImgRef.current.style.transform = `scale(${zoom.toFixed(4)}) translate3d(0, ${(-p * 2.5).toFixed(2)}%, 0)`;
        extImgRef.current.style.opacity = fade.toFixed(3);
      }
      if (intImgRef.current) {
        const zoomIn = 1.02 + Math.max(0, p - 0.25) * 0.3;
        const fadeIn = p < 0.28 ? 0 : Math.min(1, (p - 0.28) / 0.32);
        const panX = Math.sin(p * Math.PI) * 1.8;
        intImgRef.current.style.transform = `scale(${zoomIn.toFixed(4)}) translate3d(${panX.toFixed(2)}%, ${((0.5 - p) * 2).toFixed(2)}%, 0)`;
        intImgRef.current.style.opacity = fadeIn.toFixed(3);
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      let idx = 0;
      for (let i = 0; i < HERO_MESSAGES.length; i++) {
        const [a, b] = HERO_MESSAGES[i].range;
        if (p >= a && p <= b) {
          idx = i;
          break;
        }
        if (p > b) idx = i;
      }
      setActiveMsg(idx);
      setShowCue(p < 0.08);
    };

    updateTarget();
    if (prefersReduced) {
      applyVisuals(0);
      return;
    }

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (isTouch) {
        currentP += (targetP - currentP) * 0.14;
      } else {
        currentP = targetP;
      }
      applyVisuals(currentP);
    };

    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', updateTarget, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', updateTarget);
    };
  }, []);

  return (
    <section id="home" ref={trackRef} className="hero-track" aria-label="Yamaha Blue Square Showroom Walk">
      <div className="hero-pin">
        <div className="hero-stage">
          <img
            ref={intImgRef}
            src="/images/hero-interior.jpg"
            alt="Inside Yamaha Blue Square showroom"
            className="hero-img"
            style={{ opacity: 0 }}
          />
          <img
            ref={extImgRef}
            src="/images/hero-showroom.jpg"
            alt="Yamaha Blue Square flagship showroom at night"
            className="hero-img"
            fetchPriority="high"
          />
          <div className="hero-vignette" aria-hidden="true" />
        </div>

        <div className="hero-messages">
          {HERO_MESSAGES.map((msg, i) => {
            const isActive = activeMsg === i;
            return (
              <div
                key={msg.headline}
                className={`hero-msg hero-msg--${msg.align} ${isActive ? 'is-active' : ''}`}
              >
                {msg.kicker && <div className="hero-kicker">{msg.kicker}</div>}
                <Headline
                  text={msg.headline}
                  as={i === 0 ? 'h1' : 'h2'}
                  active={isActive}
                  sweepOnEnter={i === 0}
                  className={i === 0 ? 'hero-headline' : 'hero-headline hero-headline--sub'}
                />
                <Paragraph text={msg.body} active={isActive} className="hero-body" />
              </div>
            );
          })}
        </div>

        <div className="hero-progress" aria-hidden="true">
          <span>Enter Blue Square</span>
          <div className="hero-progress__dot">
            <span ref={barRef} />
          </div>
        </div>

        <div className="hero-bottom">
          <div
            className="hero-scroll-cue"
            style={{ opacity: showCue ? 1 : 0 }}
            aria-hidden="true"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <svg className="hero-stat__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z" />
              </svg>
              <div>
                <div className="hero-stat__val"><Odometer value="70+" /></div>
                <div className="hero-stat__label">Years heritage</div>
              </div>
            </div>
            <div className="hero-stat">
              <svg className="hero-stat__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 14l4-4M3.34 19a10 10 0 1 1 17.32 0" strokeLinecap="round" />
              </svg>
              <div>
                <div className="hero-stat__val"><Odometer value="7" /></div>
                <div className="hero-stat__label">Flagship models</div>
              </div>
            </div>
            <div className="hero-stat">
              <svg className="hero-stat__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <div>
                <div className="hero-stat__val"><Odometer value="400+" /></div>
                <div className="hero-stat__label">Blue Square dealers</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
