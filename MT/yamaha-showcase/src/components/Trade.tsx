'use client';

import React, { useState } from 'react';
import { scrollToTarget } from '@/lib/scroll';
import { Button } from './Button';
import { Headline } from './MovingText';
import './Trade.css';

export function Trade() {
  const [hoverSide, setHoverSide] = useState<'none' | 'left' | 'right'>('none');

  return (
    <section
      id="trade"
      className={`trade-section ${hoverSide === 'left' ? 'hover-left' : hoverSide === 'right' ? 'hover-right' : ''}`}
      aria-label="Trade in or find your Yamaha"
      onMouseLeave={() => setHoverSide('none')}
    >
      <div
        className="trade-side trade-side--left"
        onMouseEnter={() => setHoverSide('left')}
      >
        <img src="/images/bike-mt-03.png" alt="Upgrade your motorcycle to Yamaha" className="trade-img" />
        <div className="trade-content">
          <Headline text="Upgrade your ride?" className="trade-title" />
          <p className="trade-desc">
            Get an instant Blue Square valuation and trade in towards your next Yamaha.
          </p>
          <div>
            <Button label="Get valuation" variant="blue" onClick={() => scrollToTarget('#contact')} />
          </div>
        </div>
      </div>

      <div
        className="trade-side trade-side--right"
        onMouseEnter={() => setHoverSide('right')}
      >
        <img src="/images/bike-yzf-r3.png" alt="Explore Yamaha supersport and street range" className="trade-img" />
        <div className="trade-content">
          <Headline text="Find your Yamaha" className="trade-title" />
          <p className="trade-desc">
            Compare R-Series, MT-Series, FZ Street, and Aerox 155 side by side.
          </p>
          <div>
            <Button label="Explore lineup" variant="red" onClick={() => scrollToTarget('#lineup')} />
          </div>
        </div>
      </div>
    </section>
  );
}
