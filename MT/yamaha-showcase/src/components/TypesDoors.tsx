'use client';

import React, { useRef, useState } from 'react';
import { DOOR_TYPES, getBikeById } from '@/data/bikes';
import { requestOpenBike } from '@/lib/openBike';
import { Button } from './Button';
import './TypesDoors.css';

export function TypesDoors() {
  const [openIdx, setOpenIdx] = useState(0); // Default: R-Series
  const [modelByDoor, setModelByDoor] = useState<Record<string, number>>({});
  const hoverTimerRef = useRef<number | null>(null);

  const handleEnter = (idx: number) => {
    if (window.matchMedia('(hover: none)').matches) return;
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => setOpenIdx(idx), 90);
  };

  const handleLeave = () => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
  };

  return (
    <section id="types" className="types-section" aria-label="Yamaha motorcycle series">
      <div className="types-row" onMouseLeave={handleLeave}>
        {DOOR_TYPES.map((door, idx) => {
          const isOpen = openIdx === idx;
          const activeModelIdx = modelByDoor[door.id] || 0;
          const activeBikeId = door.bikeIds[activeModelIdx] || door.bikeIds[0];
          const activeBike = getBikeById(activeBikeId);

          return (
            <div
              key={door.id}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              className={`types-door ${isOpen ? 'is-open' : ''}`}
              style={{ '--stretch': door.stretch } as React.CSSProperties}
              onMouseEnter={() => handleEnter(idx)}
              onClick={() => setOpenIdx(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setOpenIdx(idx);
                }
              }}
            >
              <div className="types-door__inner">
                <div className="types-door__name">{door.name}</div>

                <div className="types-door__body">
                  <div className="types-door__preview" aria-hidden="true">
                    <img
                      src={activeBike.image}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = activeBike.fallbackImage;
                      }}
                    />
                  </div>

                  <div className="types-door__info">
                    <p className="types-door__desc">{door.description}</p>

                    <div className="types-models">
                      {door.bikeIds.map((bId, mIdx) => {
                        const mBike = getBikeById(bId);
                        const isModelActive = mIdx === activeModelIdx;
                        return (
                          <button
                            key={bId}
                            type="button"
                            className={`types-model-btn ${isModelActive ? 'is-active' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setModelByDoor((prev) => ({ ...prev, [door.id]: mIdx }));
                            }}
                          >
                            <span className="types-model-btn__name">{mBike.name}</span>
                            <span className="types-model-btn__price">{mBike.priceFormatted}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <Button
                        label="Configure in 3D"
                        variant="dark"
                        onClick={(e) => {
                          e.stopPropagation();
                          requestOpenBike(activeBike.id);
                        }}
                      />
                    </div>
                  </div>

                  <div className="types-door__bike">
                    <img
                      src={activeBike.image}
                      alt={activeBike.name}
                      onError={(e) => {
                        e.currentTarget.src = activeBike.fallbackImage;
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
