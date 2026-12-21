'use client';

import type { BikeId, FinishId } from '@/data/bikes';

export interface OpenBikeDetail {
  bikeId: BikeId;
  finishId?: FinishId;
  instant?: boolean;
}

type OpenBikeHandler = (detail: OpenBikeDetail) => void;

const handlers = new Set<OpenBikeHandler>();

export function registerOpenBikeHandler(handler: OpenBikeHandler): () => void {
  handlers.add(handler);
  return () => {
    handlers.delete(handler);
  };
}

export function requestOpenBike(bikeId: BikeId, finishId?: FinishId, instant = true) {
  const detail: OpenBikeDetail = { bikeId, finishId, instant };
  handlers.forEach((h) => h(detail));
}

// Preloader readiness state
let preloaderDone = false;
const preloaderListeners = new Set<() => void>();

export function isPreloaderDone(): boolean {
  return preloaderDone;
}

export function markPreloaderDone() {
  if (preloaderDone) return;
  preloaderDone = true;
  preloaderListeners.forEach((fn) => fn());
  preloaderListeners.clear();
}

export function onPreloaderDone(fn: () => void): () => void {
  if (preloaderDone) {
    fn();
    return () => {};
  }
  preloaderListeners.add(fn);
  return () => {
    preloaderListeners.delete(fn);
  };
}
