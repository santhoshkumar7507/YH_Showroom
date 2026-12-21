'use client';

import React, { useState } from 'react';
import { requestOpenBike } from '@/lib/openBike';
import { Button } from './Button';
import { Headline } from './MovingText';
import './Engineering.css';

type EngTab = 'r15' | 'mt15';

interface Hotspot {
  id: string;
  x: string;
  y: string;
  label: string;
  value: string;
  desc: string;
}

const ENG_DATA: Record<
  EngTab,
  {
    badge: string;
    title: string;
    subtitle: string;
    image: string;
    alt: string;
    bikeId: 'yzf-r15-v4' | 'mt-15-v2';
    accent: 'blue' | 'cyan';
    specs: { label: string; value: string }[];
    hotspots: Hotspot[];
  }
> = {
  r15: {
    badge: 'R-SERIES // EXPLODED ARCHITECTURE',
    title: 'YZF-R15 V4 Engineering',
    subtitle:
      'Race-bred Deltabox chassis, YZR-M1 aerodynamic fairing, and liquid-cooled 155cc VVA powerhouse engineered for the apex.',
    image: '/images/engineering-exploded.jpg',
    alt: 'Exploded technical render of Yamaha YZF-R15 V4 supersport engineering',
    bikeId: 'yzf-r15-v4',
    accent: 'blue',
    specs: [
      { label: 'Engine', value: '155cc LC4V SOHC VVA' },
      { label: 'Peak Power', value: '18.4 PS @ 10,000 rpm' },
      { label: 'Frame', value: 'Deltabox Twin-Spar' },
      { label: 'Suspension', value: '37 mm Gold USD Forks' },
    ],
    hotspots: [
      {
        id: 'fairing',
        x: '76%',
        y: '34%',
        label: 'M1 Aero Fairing',
        value: 'Wind-tunnel ducting',
        desc: 'Aggressive central air intake channel reduces drag at triple-digit speeds.',
      },
      {
        id: 'forks',
        x: '65%',
        y: '46%',
        label: '37 mm USD Forks',
        value: 'Track stiffness',
        desc: 'Inverted golden forks deliver planted braking stability and sharp turn-in.',
      },
      {
        id: 'engine',
        x: '49%',
        y: '68%',
        label: '155cc VVA Engine',
        value: '18.4 PS / 14.2 Nm',
        desc: 'Variable Valve Actuation switches cam profiles above 7,400 rpm for relentless pull.',
      },
      {
        id: 'deltabox',
        x: '53%',
        y: '38%',
        label: 'Deltabox Chassis',
        value: 'High-rigidity steel',
        desc: 'Direct straight-line path from steering head to swingarm pivot for cornering poise.',
      },
      {
        id: 'rear',
        x: '24%',
        y: '62%',
        label: 'Alu Swingarm',
        value: '141 kg kerb weight',
        desc: 'Lightweight rear swingarm paired with monocross shock cuts unsprung mass.',
      },
    ],
  },
  mt15: {
    badge: 'MT-SERIES // EXPLODED ARCHITECTURE',
    title: 'MT-15 V2 Engineering',
    subtitle:
      'Exploded modular breakdown of the razor-sharp 155cc VVA streetfighter—rigid Deltabox frame, gold USD forks, bi-functional LED eye, and Cyan Storm alloys.',
    image: '/images/engineering-mt15.jpg',
    alt: 'Exploded modular technical view of Yamaha MT-15 V2 hyper-naked motorcycle',
    bikeId: 'mt-15-v2',
    accent: 'cyan',
    specs: [
      { label: 'Engine', value: '155cc LC4V SOHC VVA' },
      { label: 'Peak Torque', value: '14.1 Nm @ 7,500 rpm' },
      { label: 'Weight', value: '141 kg (Ultra-Agile)' },
      { label: 'Clutch', value: 'Assist & Slipper' },
    ],
    hotspots: [
      {
        id: 'eye',
        x: '78%',
        y: '28%',
        label: 'Bi-Functional LED Eye',
        value: 'Projector + DRLs',
        desc: 'Signature menacing MT face with bright single projector beam and twin eye DRLs.',
      },
      {
        id: 'tank',
        x: '49%',
        y: '24%',
        label: 'Sculpted Tank & Air Scoops',
        value: 'Mass-forward stance',
        desc: '10L muscular tank with Cyan Storm ducts gives locked-in rider ergonomics.',
      },
      {
        id: 'tail',
        x: '21%',
        y: '29%',
        label: 'Compact Tail & Seat',
        value: '810 mm seat height',
        desc: 'Minimalist upturned tail frame keeps mass tightly centralized for agile flicks.',
      },
      {
        id: 'vva',
        x: '49%',
        y: '58%',
        label: '155cc VVA & Deltabox',
        value: '18.4 PS / 14.1 Nm',
        desc: 'Liquid-cooled engine with Assist & Slipper clutch mounted inside a rigid twin-spar frame.',
      },
      {
        id: 'rearwheel',
        x: '20%',
        y: '71%',
        label: 'Rear Cyan Wheel & Shock',
        value: '140 mm wide radial',
        desc: 'Lightweight 17-inch alloy paired with linked monocross rear suspension.',
      },
      {
        id: 'usd',
        x: '78%',
        y: '68%',
        label: 'Gold USD & 282 mm Disc',
        value: '37 mm inverted forks',
        desc: 'Tuned for confident urban braking with dual-channel ABS and Cyan Storm alloy.',
      },
    ],
  },
};

export function Engineering() {
  const [tab, setTab] = useState<EngTab>('mt15');
  const [activePin, setActivePin] = useState<string>('vva');
  const current = ENG_DATA[tab];
  const selectedHotspot =
    current.hotspots.find((h) => h.id === activePin) || current.hotspots[0];

  const handleTabChange = (next: EngTab) => {
    setTab(next);
    setActivePin(ENG_DATA[next].hotspots[0].id);
  };

  return (
    <section
      id="engineering"
      className={`eng-v2 eng-v2--${current.accent}`}
      aria-label="Yamaha Engineering Breakdown"
    >
      <div className="eng-v2__glow" aria-hidden="true" />

      <div className="eng-v2__head">
        <div>
          <span className="eng-v2__kicker">{current.badge}</span>
          <Headline text={current.title} className="eng-v2__title" />
          <p className="eng-v2__sub">{current.subtitle}</p>
        </div>

        <div className="eng-v2__tabs" role="tablist" aria-label="Switch engineering platform">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'r15'}
            className={`eng-tab ${tab === 'r15' ? 'is-active is-blue' : ''}`}
            onClick={() => handleTabChange('r15')}
          >
            YZF-R15 V4
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'mt15'}
            className={`eng-tab ${tab === 'mt15' ? 'is-active is-cyan' : ''}`}
            onClick={() => handleTabChange('mt15')}
          >
            MT-15 V2
          </button>
        </div>
      </div>

      <div className="eng-v2__stage">
        <div className="eng-v2__canvas">
          <img
            key={current.image}
            src={current.image}
            alt={current.alt}
            className="eng-v2__img"
          />

          {current.hotspots.map((hs, i) => {
            const isActive = hs.id === selectedHotspot.id;
            return (
              <button
                key={hs.id}
                type="button"
                className={`eng-pin-dot ${isActive ? 'is-active' : ''}`}
                style={{ left: hs.x, top: hs.y }}
                aria-label={hs.label}
                onClick={() => setActivePin(hs.id)}
                onMouseEnter={() => setActivePin(hs.id)}
              >
                <span>{i + 1}</span>
              </button>
            );
          })}
        </div>

        <div className="eng-v2__side">
          <div className="eng-hotspot-card">
            <span className="eng-hotspot-card__tag">ACTIVE COMPONENT</span>
            <h3>{selectedHotspot.label}</h3>
            <div className="eng-hotspot-card__val">{selectedHotspot.value}</div>
            <p>{selectedHotspot.desc}</p>
          </div>

          <div className="eng-v2__metrics">
            {current.specs.map((s) => (
              <div key={s.label} className="eng-metric">
                <span>{s.label}</span>
                <strong>{s.value}</strong>
              </div>
            ))}
          </div>

          <Button
            label={tab === 'mt15' ? 'Configure MT-15 V2' : 'Configure R15 V4'}
            variant={tab === 'mt15' ? 'cyan' : 'blue'}
            onClick={() => requestOpenBike(current.bikeId)}
          />
        </div>
      </div>
    </section>
  );
}
