'use client';

import React, { useEffect, useState } from 'react';
import { lockScroll, unlockScroll } from '@/lib/scroll';
import { markPreloaderDone } from '@/lib/openBike';
import './Preloader.css';

export function Preloader() {
  const [fading, setFading] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      markPreloaderDone();
      setRemoved(true);
      return;
    }

    lockScroll();
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      setFading(true);
      unlockScroll();
      markPreloaderDone();
      window.setTimeout(() => setRemoved(true), 620);
    };

    const tMain = window.setTimeout(finish, 1450);
    const tMax = window.setTimeout(finish, 2600);

    return () => {
      window.clearTimeout(tMain);
      window.clearTimeout(tMax);
      if (!done) {
        unlockScroll();
        markPreloaderDone();
      }
    };
  }, []);

  if (removed) return null;

  return (
    <div className={`preloader ${fading ? 'is-fading' : ''}`} aria-hidden="true">
      <div className="preloader__inner">
        <div className="preloader__mark">
          <span className="preloader__ktm">YAMAHA</span>
          <span className="preloader__word">Revs Your Heart</span>
        </div>
        <div className="preloader__bar">
          <div className="preloader__fill" />
        </div>
      </div>
    </div>
  );
}
