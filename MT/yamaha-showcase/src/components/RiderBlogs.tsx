'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { REELS, getBikeById } from '@/data/bikes';
import { requestOpenBike } from '@/lib/openBike';
import { lockScroll, unlockScroll } from '@/lib/scroll';
import { IconButton } from './Button';
import { Headline } from './MovingText';
import './RiderBlogs.css';

const RING_SIZE = REELS.length * 3;

export function RiderBlogs() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const posRef = useRef(1);
  const goalRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);

  const [paused, setPaused] = useState(false);
  const [centerIdx, setCenterIdx] = useState(1);
  const [viewerIdx, setViewerIdx] = useState<number | null>(null);

  const ringItems = useMemo(() => {
    return Array.from({ length: RING_SIZE }, (_, i) => ({
      ...REELS[i % REELS.length],
      ringIndex: i,
      reelIndex: i % REELS.length,
    }));
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    let rafId = 0;
    let last = performance.now();
    let restUntil = 0;
    let inView = true;

    const obs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: '15% 0px' }
    );
    obs.observe(wrap);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView || viewerIdx !== null) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!draggingRef.current) {
        if (goalRef.current !== null) {
          const diff = goalRef.current - posRef.current;
          posRef.current += diff * (1 - Math.exp(-7 * dt));
          if (Math.abs(diff) < 0.004) {
            posRef.current = goalRef.current;
            goalRef.current = null;
            restUntil = now + 2500;
          }
        } else if (!pausedRef.current && !hoverRef.current && now > restUntil) {
          posRef.current = (posRef.current + dt * 0.13) % RING_SIZE;
        }
      }

      const normPos = ((posRef.current % RING_SIZE) + RING_SIZE) % RING_SIZE;
      const nearest = Math.round(normPos) % RING_SIZE;
      setCenterIdx((prev) => (prev !== nearest ? nearest : prev));

      const cardW = wrap.clientWidth < 640 ? 200 : Math.min(255, wrap.clientWidth * 0.175);

      for (let i = 0; i < RING_SIZE; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let o = i - normPos;
        if (o > RING_SIZE / 2) o -= RING_SIZE;
        if (o < -RING_SIZE / 2) o += RING_SIZE;

        const absO = Math.abs(o);
        if (absO > 4.6) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const x = Math.sign(o) * cardW * 1.08 * Math.pow(absO, 1.04);
        const z = -110 * Math.pow(absO, 1.35);
        const rotY = -Math.sign(o) * Math.min(absO * 9, 42);
        const scale = Math.max(0.76, 1 - absO * 0.06);

        el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(Math.round(50 - absO * 10));
        el.style.opacity = absO > 4 ? String(Math.max(0, 1 - (absO - 4) * 1.8)) : '1';
        el.style.pointerEvents = 'auto';
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, [viewerIdx]);

  const dragStartRef = useRef({ x: 0, pos: 0 });
  const onPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    dragMovedRef.current = false;
    dragStartRef.current = { x: e.clientX, pos: posRef.current };
    goalRef.current = null;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 6) dragMovedRef.current = true;
    posRef.current = dragStartRef.current.pos - dx / 220;
  };
  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    goalRef.current = Math.round(posRef.current);
  };

  const step = (delta: number) => {
    goalRef.current = Math.round(posRef.current) + delta;
  };

  const openViewer = (reelIdx: number) => {
    if (dragMovedRef.current) return;
    setViewerIdx(reelIdx);
    lockScroll();
  };

  const closeViewer = () => {
    setViewerIdx(null);
    unlockScroll();
  };

  useEffect(() => {
    if (viewerIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeViewer();
      if (e.key === 'ArrowRight') setViewerIdx((v) => ((v ?? 0) + 1) % REELS.length);
      if (e.key === 'ArrowLeft') setViewerIdx((v) => ((v ?? 0) - 1 + REELS.length) % REELS.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewerIdx]);

  const activeReel = viewerIdx !== null ? REELS[viewerIdx] : null;
  const activeReelBike = activeReel ? getBikeById(activeReel.bikeId) : null;

  return (
    <section id="blogs" className="blogs-section" aria-label="Yamaha rider reels">
      <div className="blogs-head">
        <Headline text="Rider stories" className="blogs-title" />
        <p className="blogs-sub">
          Track sessions, midnight runs, and twin-cylinder screams from the Yamaha community.
        </p>
        <div className="blogs-controls">
          <IconButton aria-label="Previous reel" onClick={() => step(-1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </IconButton>
          <IconButton
            variant="solid"
            aria-label={paused ? 'Play drift' : 'Pause drift'}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.5 2.5L13 8L4.5 13.5V2.5Z" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <rect x="3.5" y="3" width="3.2" height="10" rx="1" />
                <rect x="9.3" y="3" width="3.2" height="10" rx="1" />
              </svg>
            )}
          </IconButton>
          <IconButton aria-label="Next reel" onClick={() => step(1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </IconButton>
        </div>
      </div>

      <div
        ref={wrapRef}
        className="blogs-wheel-wrap"
        onMouseEnter={() => {
          hoverRef.current = true;
        }}
        onMouseLeave={() => {
          hoverRef.current = false;
          onPointerUp();
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {ringItems.map((item) => {
          const isCenter = centerIdx === item.ringIndex;
          const b = getBikeById(item.bikeId);
          return (
            <button
              key={item.ringIndex}
              ref={(node) => {
                cardRefs.current[item.ringIndex] = node;
              }}
              type="button"
              className={`blogs-card ${isCenter ? 'is-center' : ''}`}
              onClick={() => openViewer(item.reelIndex)}
              aria-label={`Watch reel: ${item.title}`}
            >
              <img
                src={item.image}
                alt={item.title}
                draggable={false}
                onError={(e) => {
                  e.currentTarget.src = b.fallbackImage;
                }}
              />
              <div className="blogs-card__top">
                <span className="blogs-tag">{item.tag}</span>
                <span className="blogs-dur">{item.duration}</span>
              </div>
              <span className="blogs-play" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M6 4L16 10L6 16V4Z" />
                </svg>
              </span>
              <div className="blogs-card__bottom">
                <div className="blogs-card__title">{item.title}</div>
                <div className="blogs-card__loc">{item.location}</div>
                <div className="blogs-card__bar" aria-hidden="true">
                  <span />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activeReel && activeReelBike && (
        <div
          className="reel-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={activeReel.title}
          onClick={closeViewer}
        >
          <div className="reel-viewer-card" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeReel.image}
              alt={activeReel.title}
              onError={(e) => {
                e.currentTarget.src = activeReelBike.fallbackImage;
              }}
            />

            <div className="reel-bars" aria-hidden="true">
              {REELS.map((r, i) => (
                <div
                  key={r.id}
                  className={`reel-bar ${
                    i < (viewerIdx ?? 0) ? 'is-done' : i === viewerIdx ? 'is-active' : ''
                  }`}
                >
                  <span />
                </div>
              ))}
            </div>

            <button
              type="button"
              className="reel-close"
              aria-label="Close reel viewer"
              onClick={closeViewer}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>

            <button
              type="button"
              className="reel-nav-zone reel-nav-zone--prev"
              aria-label="Previous reel"
              onClick={() => setViewerIdx((v) => ((v ?? 0) - 1 + REELS.length) % REELS.length)}
            />
            <button
              type="button"
              className="reel-nav-zone reel-nav-zone--next"
              aria-label="Next reel"
              onClick={() => setViewerIdx((v) => ((v ?? 0) + 1) % REELS.length)}
            />

            <div className="reel-info">
              <h3>{activeReel.title}</h3>
              <p>{activeReel.story}</p>

              <div className="reel-bike-card">
                <img
                  src={activeReelBike.image}
                  alt={activeReelBike.name}
                  onError={(e) => {
                    e.currentTarget.src = activeReelBike.fallbackImage;
                  }}
                />
                <div className="reel-bike-card__meta">
                  <div className="reel-bike-card__tag">{activeReel.matchLabel}</div>
                  <div className="reel-bike-card__name">{activeReelBike.name}</div>
                  <div className="reel-bike-card__price">{activeReelBike.priceFormatted}</div>
                </div>
                <button
                  type="button"
                  className="reel-see-btn"
                  onClick={() => {
                    const id = activeReelBike.id;
                    closeViewer();
                    window.setTimeout(() => requestOpenBike(id), 120);
                  }}
                >
                  See in 3D
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
