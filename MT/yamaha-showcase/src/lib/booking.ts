'use client';

import type { BikeId, FinishId } from '@/data/bikes';

export interface BookingOpenDetail {
  bikeId?: BikeId;
  finishId?: FinishId;
  type?: 'test-ride' | 'visit' | 'quote';
}

type BookingListener = (detail: BookingOpenDetail | null) => void;

const listeners = new Set<BookingListener>();
let currentDetail: BookingOpenDetail | null = null;

export function subscribeBooking(listener: BookingListener): () => void {
  listeners.add(listener);
  listener(currentDetail);
  return () => {
    listeners.delete(listener);
  };
}

export function openBooking(detail: BookingOpenDetail = {}) {
  currentDetail = detail;
  listeners.forEach((l) => l(currentDetail));
}

export function closeBooking() {
  currentDetail = null;
  listeners.forEach((l) => l(null));
}
