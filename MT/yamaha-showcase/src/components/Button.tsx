'use client';

import React, { useRef } from 'react';
import { RollingLabel } from './MovingText';
import './Button.css';

export type ButtonVariant = 'blue' | 'orange' | 'red' | 'cyan' | 'dark' | 'outline' | 'white';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  halo?: boolean;
  arrowDir?: 'right' | 'up-right';
  label: string;
}

export function Button({
  variant = 'blue',
  halo = false,
  arrowDir = 'right',
  label,
  className = '',
  onClick,
  onPointerMove,
  onPointerLeave,
  ...rest
}: ButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const wheelRef = useRef<HTMLSpanElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const btn = btnRef.current;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const mx = Math.max(-9, Math.min(9, dx * 0.22));
    const my = Math.max(-9, Math.min(9, dy * 0.22));
    btn.style.transform = `translate(${mx}px, ${my}px)`;
    if (wheelRef.current) {
      wheelRef.current.style.transform = `translate(${mx * 0.35}px, ${my * 0.35}px)`;
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    const btn = btnRef.current;
    if (btn) btn.style.transform = '';
    if (wheelRef.current) wheelRef.current.style.transform = '';
    onPointerLeave?.(e);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = btnRef.current;
    if (btn) {
      const r = btn.getBoundingClientRect();
      const rip = document.createElement('span');
      rip.className = 'ktm-btn__ripple';
      rip.style.width = `${Math.max(r.width, 80)}px`;
      rip.style.height = `${Math.max(r.width, 80)}px`;
      rip.style.left = `${e.clientX - r.left}px`;
      rip.style.top = `${e.clientY - r.top}px`;
      btn.appendChild(rip);
      window.setTimeout(() => rip.remove(), 620);
    }
    onClick?.(e);
  };

  const arrowPath =
    arrowDir === 'up-right'
      ? 'M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5'
      : 'M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12';
  const flatCls = arrowDir === 'right' ? 'ktm-btn__arrow--flat' : '';

  const mappedVariant = variant === 'orange' ? 'blue' : variant;

  const buttonEl = (
    <button
      ref={btnRef}
      type={rest.type || 'button'}
      className={`ktm-btn ktm-btn--${mappedVariant} ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={handleClick}
      {...rest}
    >
      <span className="ktm-btn__flood" aria-hidden="true" />
      <span className="ktm-btn__label">
        <RollingLabel text={label} />
      </span>
      <span ref={wheelRef} className="ktm-btn__wheel" aria-hidden="true">
        <svg className={`ktm-btn__arrow ktm-btn__arrow--curr ${flatCls}`} viewBox="0 0 16 16" fill="none">
          <path d={arrowPath} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg className={`ktm-btn__arrow ktm-btn__arrow--next ${flatCls}`} viewBox="0 0 16 16" fill="none">
          <path d={arrowPath} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );

  if (halo) {
    return <span className="ktm-btn-halo">{buttonEl}</span>;
  }
  return buttonEl;
}

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'light' | 'solid';
  children: React.ReactNode;
}

export function IconButton({
  variant = 'default',
  className = '',
  children,
  ...rest
}: IconButtonProps) {
  const variantCls =
    variant === 'light'
      ? 'ktm-icon-btn--light'
      : variant === 'solid'
        ? 'ktm-icon-btn--solid'
        : '';

  return (
    <button
      type={rest.type || 'button'}
      className={`ktm-icon-btn ${variantCls} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
