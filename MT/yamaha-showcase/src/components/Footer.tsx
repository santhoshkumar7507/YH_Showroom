'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MENU_LINKS } from '@/data/bikes';
import { openBooking } from '@/lib/booking';
import { scrollToTarget } from '@/lib/scroll';
import { Button } from './Button';
import './Footer.css';

export function Footer() {
  const ref = useRef<HTMLElement | null>(null);
  const [arrived, setArrived] = useState(false);
  const [wheelie, setWheelie] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setArrived(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setArrived(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <footer id="contact" ref={ref} className="ftr-wrap on-blue">
      <div className="ftr-plate">
        <span className="ftr-bolt ftr-bolt--left" aria-hidden="true" />
        <span className="ftr-bolt ftr-bolt--right" aria-hidden="true" />

        <div className="ftr-top">
          <div className="ftr-headline-wrap">
            <h2 className="ftr-headline">
              Track DNA.
              <br />
              Street <span className="ftr-chrome">dominance</span>.
            </h2>
            <p className="ftr-sub">Visit SS Bikez Yamaha Showroom in Sathyamangalam and book a test ride.</p>
            <div
              className="ftr-cta-wrap"
              onMouseEnter={() => arrived && setWheelie(true)}
              onMouseLeave={() => setWheelie(false)}
              onFocus={() => arrived && setWheelie(true)}
              onBlur={() => setWheelie(false)}
            >
              <Button
                label="Book a test ride"
                variant="red"
                halo
                arrowDir="up-right"
                onClick={() => openBooking({ type: 'test-ride' })}
              />
            </div>
          </div>

          <div className="ftr-bike-stage" aria-hidden="true">
            <img
              src="/images/bike-yzf-r15-v4.png"
              alt=""
              className={`ftr-bike ${arrived ? 'is-arrived' : ''} ${wheelie ? 'is-wheelie' : ''}`}
            />
          </div>
        </div>

        <div className={`ftr-road ${wheelie ? 'is-running' : ''}`} aria-hidden="true">
          <div className="ftr-road__dashes">
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>

        <div className="ftr-grid">
          <div className="ftr-col">
            <h4>Explore</h4>
            <div className="ftr-links">
              {MENU_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(`#${link.id}`);
                  }}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="ftr-col">
            <h4>Showroom</h4>
            <p>
              SS Bikez — Authorized Yamaha Dealer
              <br />
              Erode–Gobi Main Road, Near Federal Bank
              <br />
              North Rangasamuthram, Sathyamangalam
              <br />
              Erode, Tamil Nadu – 638402
            </p>
            <a
              href="tel:+917094346999"
              className="ftr-email"
              style={{ display: 'inline-block', marginTop: '8px' }}
            >
              +91 70943 46999
            </a>
          </div>

          <div className="ftr-col">
            <h4>Opening hours</h4>
            <p>
              Mon – Sat &nbsp; 9:30am – 8:00pm
              <br />
              Sun &nbsp; 10:00am – 6:00pm
            </p>
          </div>

          <div className="ftr-col">
            <h4>Connect</h4>
            <a href="mailto:bluesquare@yamaha-showcase.in" className="ftr-email">
              bluesquare@yamaha-showcase.in
            </a>
            <div className="ftr-socials">
              <a
                href="https://www.instagram.com/yamahamotorindia/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Yamaha Motor India on Instagram"
                title="Instagram (@yamahamotorindia)"
                className="ftr-social"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/yamahamotorindia/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Yamaha Motor India on Facebook"
                title="Facebook (/yamahamotorindia)"
                className="ftr-social"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1z" />
                </svg>
              </a>
              <a
                href="https://twitter.com/India_Yamaha"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Yamaha Motor India on X"
                title="X (@India_Yamaha)"
                className="ftr-social"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.9 2H22l-6.8 7.8L23 22h-6.1l-4.8-6.4L6.4 22H3.3l7.3-8.4L3 2h6.3l4.3 5.8L18.9 2z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@YamahaMotorIndia"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Yamaha Motor India on YouTube"
                title="YouTube (@YamahaMotorIndia)"
                className="ftr-social"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21.8 8s-.2-1.4-.8-2c-.8-.8-1.6-.8-2-.9C16.2 4.9 12 4.9 12 4.9s-4.2 0-7 .2c-.4.1-1.2.1-2 .9-.6.6-.8 2-.8 2S2 9.6 2 11.2v1.5c0 1.6.2 3.2.2 3.2s.2 1.4.8 2c.8.8 1.8.8 2.2.9 1.6.1 6.8.2 6.8.2s4.2 0 7-.2c.4-.1 1.2-.1 2-.9.6-.6.8-2 .8-2s.2-1.6.2-3.2v-1.5c0-1.6-.2-3.2-.2-3.2zM9.9 14.6V9.2l5.4 2.7-5.4 2.7z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="ftr-bottom">
          <span>© 2026 YAMAHA Blue Square — Sathyamangalam. Revs Your Heart.</span>
          <button
            type="button"
            className="ftr-top-btn"
            onClick={() => scrollToTarget(0, 1.5)}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
