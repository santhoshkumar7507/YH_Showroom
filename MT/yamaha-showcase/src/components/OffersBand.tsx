'use client';

import React, { useEffect, useRef } from 'react';
import { OFFERS } from '@/data/bikes';
import { getScrollVelocity } from '@/lib/scroll';
import './OffersBand.css';

export function OffersBand() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const setRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const setEl = setRef.current;
    if (!track || !setEl) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let x = 0;
    let speed = 70;
    let dir = 1;
    let lean = 0;
    let last = performance.now();
    let inView = true;

    const obs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: '20% 0px' }
    );
    obs.observe(track);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const v = getScrollVelocity();
      if (Math.abs(v) > 0.5) dir = v > 0 ? 1 : -1;

      const targetSpeed = dir * (70 + Math.min(Math.abs(v) * 26, 1500));
      speed += (targetSpeed - speed) * 0.08;

      const width = setEl.offsetWidth || 1200;
      x -= speed * dt;
      if (x <= -width) x += width;
      if (x > 0) x -= width;

      const targetLean = Math.max(-16, Math.min(16, -v * 0.4));
      lean += (targetLean - lean) * 0.1;

      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${lean.toFixed(2)}deg)`;
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, []);

  const renderSet = (keyPrefix: string, ref?: React.RefObject<HTMLDivElement | null>) => (
    <div ref={ref} style={{ display: 'flex', alignItems: 'center' }}>
      {OFFERS.map((offer, i) => (
        <React.Fragment key={`${keyPrefix}-${i}`}>
          <span className="offers-item">{offer}</span>
          <span className="offers-bars" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="offers-wrap on-blue" aria-label="Current Yamaha offers">
      <div className="offers-band">
        <div ref={trackRef} className="offers-track">
          {renderSet('a', setRef)}
          {renderSet('b')}
        </div>
      </div>
    </div>
  );
}
