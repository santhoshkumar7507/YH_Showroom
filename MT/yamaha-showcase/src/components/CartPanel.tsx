'use client';

import React, { useEffect, useState } from 'react';
import { formatINR, getBikeById, getFinishById } from '@/data/bikes';
import { closeCart, removeFromCart, subscribeCart, type CartState } from '@/lib/cart';
import { openBooking } from '@/lib/booking';
import { requestOpenBike } from '@/lib/openBike';
import { lockScroll, scrollToTarget, unlockScroll } from '@/lib/scroll';
import { Button, IconButton } from './Button';
import { Odometer } from './MovingText';
import './CartPanel.css';

export function CartPanel() {
  const [cart, setCart] = useState<CartState>({ items: [], open: false });

  useEffect(() => {
    return subscribeCart((next) => {
      setCart(next);
      if (next.open) lockScroll();
      else unlockScroll();
    });
  }, []);

  useEffect(() => {
    if (!cart.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cart.open]);

  const total = cart.items.reduce((sum, item) => sum + getBikeById(item.bikeId).price, 0);

  return (
    <>
      <div
        className={`cart-backdrop ${cart.open ? 'is-open' : ''}`}
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside
        className={`cart-drawer ${cart.open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Your Yamaha garage"
        aria-hidden={!cart.open}
      >
        <div className="cart-head">
          <h2>Your Garage</h2>
          <IconButton variant="light" aria-label="Close cart" onClick={closeCart}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </IconButton>
        </div>

        <div className="cart-body">
          {cart.items.length === 0 ? (
            <div className="cart-empty">
              <p>Your garage is empty. Pick a Yamaha, choose a color variant, and add it.</p>
              <Button
                label="Explore lineup"
                variant="blue"
                onClick={() => {
                  closeCart();
                  scrollToTarget('#lineup');
                }}
              />
            </div>
          ) : (
            cart.items.map((item) => {
              const bike = getBikeById(item.bikeId);
              const finish = getFinishById(item.finishId);
              return (
                <div key={item.key} className="cart-item">
                  <img
                    src={bike.image}
                    alt={bike.name}
                    className="cart-item__img"
                    onError={(e) => {
                      e.currentTarget.src = bike.fallbackImage;
                    }}
                  />
                  <div className="cart-item__info">
                    <div className="cart-item__name">{bike.name}</div>
                    <div className="cart-item__finish">
                      <span
                        className="cart-item__dot"
                        style={{ backgroundColor: finish.swatch }}
                      />
                      {finish.name}
                    </div>
                    <div className="cart-item__price">{bike.priceFormatted}</div>
                    <div className="cart-item__actions">
                      <button
                        type="button"
                        className="cart-item__btn"
                        onClick={() => {
                          closeCart();
                          requestOpenBike(item.bikeId, item.finishId);
                        }}
                      >
                        Edit in 3D
                      </button>
                      <button
                        type="button"
                        className="cart-item__btn"
                        onClick={() => removeFromCart(item.key)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="cart-foot">
            <div className="cart-total">
              <span>Estimated Ex-Showroom</span>
              <span className="cart-total__val">
                <Odometer value={formatINR(total)} />
              </span>
            </div>
            <Button
              label="Book Blue Square visit"
              variant="red"
              onClick={() => {
                const first = cart.items[0];
                closeCart();
                window.setTimeout(
                  () => openBooking({ bikeId: first?.bikeId, finishId: first?.finishId, type: 'visit' }),
                  100
                );
              }}
            />
          </div>
        )}
      </aside>
    </>
  );
}
