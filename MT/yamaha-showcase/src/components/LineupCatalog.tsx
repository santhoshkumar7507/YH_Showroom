'use client';

import React, { useEffect, useState } from 'react';
import {
  BIKES,
  FILTER_CATEGORIES,
  type Bike,
  type FilterCategory,
} from '@/data/bikes';
import { addToCart, hasInCart, openCart, subscribeCart } from '@/lib/cart';
import { requestOpenBike } from '@/lib/openBike';
import { lockScroll, unlockScroll } from '@/lib/scroll';
import { Button, IconButton } from './Button';
import { Headline, Odometer } from './MovingText';
import './LineupCatalog.css';

export function LineupCatalog() {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('All');
  const [selectedVariantByBike, setSelectedVariantByBike] = useState<Record<string, number>>({});
  const [modalBike, setModalBike] = useState<Bike | null>(null);
  const [cartVersion, setCartVersion] = useState(0);

  useEffect(() => {
    return subscribeCart(() => setCartVersion((v) => v + 1));
  }, []);

  useEffect(() => {
    if (!modalBike) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalBike(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unlockScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [modalBike]);

  const filteredBikes =
    activeFilter === 'All'
      ? BIKES
      : BIKES.filter((b) => b.category === activeFilter);

  const getVariant = (bike: Bike) => {
    const idx = selectedVariantByBike[bike.id] ?? 0;
    return bike.variants[idx] || bike.variants[0];
  };

  void cartVersion;

  return (
    <section id="lineup" className="catalog-section" aria-label="Yamaha Motorcycle Lineup">
      <div className="catalog-glow" aria-hidden="true" />

      <div className="catalog-header">
        <div>
          <div className="catalog-kicker">YAMAHA // INDIA LINEUP</div>
          <Headline text="Explore the Machine" className="catalog-title" />
          <p className="catalog-sub">
            Filter by series, toggle official color variants live, and inspect full specifications.
          </p>
        </div>

        <div className="catalog-filters" role="tablist" aria-label="Filter bikes by category">
          {FILTER_CATEGORIES.map((cat) => {
            const isActive = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`catalog-filter-btn ${isActive ? 'is-active' : ''} ${
                  cat === 'MT-Series' ? 'is-cyan' : cat === 'R-Series' ? 'is-red' : ''
                }`}
                onClick={() => setActiveFilter(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="catalog-grid">
        {filteredBikes.map((bike) => {
          const activeIdx = selectedVariantByBike[bike.id] ?? 0;
          const variant = getVariant(bike);
          const inCart = hasInCart(bike.id, variant.finishId);

          return (
            <article
              key={bike.id}
              className={`bike-card bike-card--${bike.accent}`}
            >
              <div className="bike-card__top">
                <span className={`bike-badge bike-badge--${bike.accent}`}>
                  {bike.badgeText}
                </span>
                <span className="bike-cc">{bike.engineCC}</span>
              </div>

              <button
                type="button"
                className="bike-card__media"
                onClick={() => setModalBike(bike)}
                aria-label={`Inspect specifications for ${bike.name}`}
              >
                <div className="bike-card__halo" aria-hidden="true" />
                <img
                  src={variant.image}
                  alt={`${bike.name} in ${variant.name}`}
                  className="bike-card__img"
                  onError={(e) => {
                    e.currentTarget.src = bike.fallbackImage;
                  }}
                />
              </button>

              <div className="bike-card__body">
                <div className="bike-card__title-row">
                  <div>
                    <h3 className="bike-card__name">{bike.name}</h3>
                    <p className="bike-card__tagline">{bike.tagline}</p>
                  </div>
                  <div className="bike-card__price">
                    <span>Ex-showroom</span>
                    <strong>{bike.priceFormatted}</strong>
                  </div>
                </div>

                <div className="bike-card__metrics">
                  <div>
                    <span>Power</span>
                    <strong>{bike.power}</strong>
                  </div>
                  <div>
                    <span>Torque</span>
                    <strong>{bike.torque}</strong>
                  </div>
                  <div>
                    <span>Weight</span>
                    <strong>{bike.weight}</strong>
                  </div>
                </div>

                <div className="bike-card__variants">
                  <span className="bike-card__variant-label">
                    Color: <strong>{variant.name}</strong>
                  </span>
                  <div className="bike-card__swatches" role="radiogroup" aria-label={`${bike.name} color variants`}>
                    {bike.variants.map((v, idx) => (
                      <button
                        key={v.name}
                        type="button"
                        role="radio"
                        aria-checked={activeIdx === idx}
                        aria-label={v.name}
                        title={v.name}
                        className={`bike-swatch ${activeIdx === idx ? 'is-active' : ''}`}
                        style={{
                          background: v.swatchAccent
                            ? `linear-gradient(135deg, ${v.swatch} 52%, ${v.swatchAccent} 52%)`
                            : v.swatch,
                        }}
                        onClick={() =>
                          setSelectedVariantByBike((prev) => ({
                            ...prev,
                            [bike.id]: idx,
                          }))
                        }
                      />
                    ))}
                  </div>
                </div>

                <div className="bike-card__actions">
                  <button
                    type="button"
                    className="bike-btn-specs"
                    onClick={() => setModalBike(bike)}
                  >
                    Full Specs
                  </button>
                  <button
                    type="button"
                    className={`bike-btn-primary bike-btn-primary--${bike.accent}`}
                    onClick={() => {
                      if (inCart) {
                        openCart();
                      } else {
                        addToCart(bike.id, variant.finishId);
                      }
                    }}
                  >
                    {inCart ? 'In Garage →' : 'Add to Garage'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Spec Modal */}
      {modalBike && (
        <div
          className="spec-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${modalBike.name} specifications`}
          onClick={() => setModalBike(null)}
        >
          <div className="spec-modal" onClick={(e) => e.stopPropagation()}>
            <div className="spec-modal__head">
              <div>
                <span className={`bike-badge bike-badge--${modalBike.accent}`}>
                  {modalBike.category} · {modalBike.badgeText}
                </span>
                <h2 className="spec-modal__title">{modalBike.name}</h2>
                <p className="spec-modal__summary">{modalBike.summary}</p>
              </div>
              <IconButton
                variant="light"
                aria-label="Close specifications modal"
                onClick={() => setModalBike(null)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </IconButton>
            </div>

            <div className="spec-modal__grid">
              <div className="spec-modal__visual">
                <img
                  src={getVariant(modalBike).image}
                  alt={modalBike.name}
                  onError={(e) => {
                    e.currentTarget.src = modalBike.fallbackImage;
                  }}
                />
                <div className="spec-modal__price-box">
                  <div>
                    <span>Approx. Ex-Showroom India</span>
                    <div className="spec-modal__price">
                      <Odometer value={modalBike.priceFormatted} />
                    </div>
                  </div>
                  <div className="spec-modal__color-picker">
                    {modalBike.variants.map((v, idx) => {
                      const active = (selectedVariantByBike[modalBike.id] ?? 0) === idx;
                      return (
                        <button
                          key={v.name}
                          type="button"
                          aria-label={v.name}
                          title={v.name}
                          className={`bike-swatch ${active ? 'is-active' : ''}`}
                          style={{
                            background: v.swatchAccent
                              ? `linear-gradient(135deg, ${v.swatch} 52%, ${v.swatchAccent} 52%)`
                              : v.swatch,
                          }}
                          onClick={() =>
                            setSelectedVariantByBike((prev) => ({
                              ...prev,
                              [modalBike.id]: idx,
                            }))
                          }
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="spec-modal__details">
                <div className="spec-list">
                  {modalBike.specs.map((row) => (
                    <div key={row.label} className="spec-row">
                      <span>{row.label}</span>
                      <strong>{row.value}</strong>
                    </div>
                  ))}
                </div>

                <div className="spec-modal__actions">
                  <Button
                    label="Open in 3D Showroom"
                    variant="blue"
                    onClick={() => {
                      const id = modalBike.id;
                      const fId = getVariant(modalBike).finishId;
                      setModalBike(null);
                      window.setTimeout(() => requestOpenBike(id, fId), 100);
                    }}
                  />
                  <Button
                    label={
                      hasInCart(modalBike.id, getVariant(modalBike).finishId)
                        ? 'View Garage'
                        : 'Add to Garage'
                    }
                    variant={modalBike.accent === 'red' ? 'red' : 'outline'}
                    onClick={() => {
                      const fId = getVariant(modalBike).finishId;
                      if (hasInCart(modalBike.id, fId)) {
                        setModalBike(null);
                        openCart();
                      } else {
                        addToCart(modalBike.id, fId);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
