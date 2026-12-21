'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BIKES, MENU_LINKS } from '@/data/bikes';
import { subscribeCart, openCart } from '@/lib/cart';
import { openBooking } from '@/lib/booking';
import { scrollToTarget, lockScroll, unlockScroll } from '@/lib/scroll';
import { requestOpenBike } from '@/lib/openBike';
import { Button } from './Button';
import './Header.css';

function YamahaTuningForks({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" stroke="currentColor" strokeWidth="2.2" />
      <g stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
        <line x1="16" y1="6.5" x2="16" y2="25.5" />
        <line x1="7.8" y1="20.7" x2="24.2" y2="11.3" />
        <line x1="7.8" y1="11.3" x2="24.2" y2="20.7" />
      </g>
      <circle cx="16" cy="16" r="2.1" fill="#E60023" />
    </svg>
  );
}

export function Header() {
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const activePillRef = useRef<HTMLDivElement | null>(null);
  const hoverPillRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const navLockRef = useRef<number>(0);

  useEffect(() => {
    return subscribeCart((s) => setCartCount(s.items.length));
  }, []);

  useEffect(() => {
    let sectionTops: { id: string; top: number }[] = [];
    let maxScroll = 1;

    const measure = () => {
      sectionTops = MENU_LINKS.map((link) => {
        const el = document.getElementById(link.id);
        return { id: link.id, top: el ? el.offsetTop : 0 };
      });
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    measure();
    let lastY = window.scrollY;
    let rafId = 0;

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY;
        const down = y > lastY;
        lastY = y;

        setCompact(y > 24);
        if (Date.now() > navLockRef.current && !dropdownOpen && !mobileOpen) {
          if (down && y > 320) setHidden(true);
          else if (!down) setHidden(false);
        }

        if (progressRef.current) {
          const p = Math.max(0, Math.min(1, y / maxScroll));
          progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }

        const marker = y + window.innerHeight * 0.45;
        let current = MENU_LINKS[0].id;
        for (const s of sectionTops) {
          if (s.top <= marker) current = s.id;
        }
        if (y >= maxScroll - 10) {
          current = MENU_LINKS[MENU_LINKS.length - 1].id;
        }
        setActiveId(current);
      });
    };

    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    const t = window.setTimeout(measure, 900);
    onScroll();

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [dropdownOpen, mobileOpen]);

  useEffect(() => {
    const el = linkRefs.current[activeId];
    const pill = activePillRef.current;
    const nav = navRef.current;
    if (!el || !pill || !nav) return;
    const navRect = nav.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    pill.style.width = `${elRect.width}px`;
    pill.style.transform = `translateX(${elRect.left - navRect.left}px)`;
  }, [activeId]);

  const handleLinkHover = (id: string) => {
    const el = linkRefs.current[id];
    const pill = hoverPillRef.current;
    const nav = navRef.current;
    if (!el || !pill || !nav) return;
    const navRect = nav.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    pill.style.opacity = '1';
    pill.style.width = `${elRect.width}px`;
    pill.style.transform = `translateX(${elRect.left - navRect.left}px)`;

    if (id === 'lineup') {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      setDropdownOpen(true);
    } else {
      scheduleDropdownClose();
    }
  };

  const scheduleDropdownClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setDropdownOpen(false), 160);
  };

  const handleNavClick = (id: string, e?: React.MouseEvent) => {
    e?.preventDefault();
    navLockRef.current = Date.now() + 1700;
    setHidden(false);
    setDropdownOpen(false);
    setMobileOpen(false);
    unlockScroll();
    scrollToTarget(`#${id}`);
  };

  const toggleMobile = () => {
    const next = !mobileOpen;
    setMobileOpen(next);
    if (next) lockScroll();
    else unlockScroll();
  };

  return (
    <>
      <header
        className={`hdr-wrap ${compact ? 'is-compact' : ''} ${hidden ? 'is-hidden' : ''}`}
      >
        <div
          className="hdr-shell"
          onMouseLeave={() => {
            if (hoverPillRef.current) hoverPillRef.current.style.opacity = '0';
            scheduleDropdownClose();
          }}
        >
          <a
            href="#home"
            className="hdr-brand"
            onClick={(e) => handleNavClick('home', e)}
            aria-label="Yamaha Revs Your Heart home"
          >
            <span className="hdr-brand__ktm">
              <YamahaTuningForks size={15} />
              <span>YAMAHA</span>
            </span>
            <span className="hdr-brand__name">Blue Square</span>
          </a>

          <nav ref={navRef} className="hdr-nav" aria-label="Main navigation">
            <div ref={hoverPillRef} className="hdr-pill hdr-pill--hover" aria-hidden="true" />
            <div ref={activePillRef} className="hdr-pill hdr-pill--active" aria-hidden="true" />
            {MENU_LINKS.map((link) => (
              <a
                key={link.id}
                ref={(node) => {
                  linkRefs.current[link.id] = node;
                }}
                href={`#${link.id}`}
                className={`hdr-link ${activeId === link.id ? 'is-active' : ''}`}
                onMouseEnter={() => handleLinkHover(link.id)}
                onClick={(e) => handleNavClick(link.id, e)}
              >
                {link.label}
                {link.hasDropdown && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                )}
              </a>
            ))}
          </nav>

          <div className="hdr-actions">
            <button
              type="button"
              className="hdr-icon"
              aria-label={`Open garage (${cartCount} items)`}
              onClick={openCart}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {cartCount > 0 && (
                <span key={cartCount} className="hdr-badge">
                  {cartCount}
                </span>
              )}
            </button>

            <span className="hdr-cta-wrap">
              <Button
                label="Test ride"
                variant="red"
                className="hdr-cta"
                onClick={() => openBooking({ type: 'test-ride' })}
              />
            </span>

            <button
              type="button"
              className="hdr-menu-btn"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={toggleMobile}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="hdr-progress" aria-hidden="true">
            <div ref={progressRef} className="hdr-progress__bar" />
          </div>

          {dropdownOpen && (
            <div
              className="hdr-dropdown"
              onMouseEnter={() => {
                if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
              }}
              onMouseLeave={scheduleDropdownClose}
            >
              {BIKES.map((bike) => (
                <button
                  key={bike.id}
                  type="button"
                  className="hdr-dd-card"
                  onClick={() => {
                    setDropdownOpen(false);
                    requestOpenBike(bike.id);
                  }}
                >
                  <img
                    src={bike.image}
                    alt={bike.name}
                    className="hdr-dd-card__img"
                    onError={(e) => {
                      e.currentTarget.src = bike.fallbackImage;
                    }}
                  />
                  <span className="hdr-dd-card__name">{bike.shortName}</span>
                  <span className="hdr-dd-card__price">{bike.priceFormatted}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {mobileOpen && (
        <div className="hdr-sheet" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="hdr-sheet__top">
            <div className="hdr-brand">
              <span className="hdr-brand__ktm">
                <YamahaTuningForks size={15} />
                <span>YAMAHA</span>
              </span>
              <span className="hdr-brand__name" style={{ color: 'var(--white)' }}>
                Blue Square
              </span>
            </div>
            <button
              type="button"
              className="hdr-menu-btn"
              style={{ display: 'grid', background: 'var(--blue)', color: 'var(--white)' }}
              aria-label="Close menu"
              onClick={toggleMobile}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav className="hdr-sheet__links">
            {MENU_LINKS.map((link, i) => (
              <button
                key={link.id}
                type="button"
                className="hdr-sheet__link"
                onClick={() => handleNavClick(link.id)}
              >
                <span>0{i + 1}</span>
                {link.label}
              </button>
            ))}
          </nav>

          <div>
            <Button
              label="Book a test ride"
              variant="red"
              halo
              onClick={() => {
                setMobileOpen(false);
                unlockScroll();
                openBooking({ type: 'test-ride' });
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
