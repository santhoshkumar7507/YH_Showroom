'use client';

import type { BikeId, FinishId } from '@/data/bikes';

export interface CartItem {
  key: string;
  bikeId: BikeId;
  finishId: FinishId;
}

export interface CartState {
  items: CartItem[];
  open: boolean;
}

type Listener = (state: CartState) => void;

const state: CartState = {
  items: [],
  open: false,
};

const listeners = new Set<Listener>();

function emit() {
  const snapshot: CartState = { items: [...state.items], open: state.open };
  listeners.forEach((l) => l(snapshot));
}

export function getCartState(): CartState {
  return { items: [...state.items], open: state.open };
}

export function subscribeCart(listener: Listener): () => void {
  listeners.add(listener);
  listener(getCartState());
  return () => {
    listeners.delete(listener);
  };
}

export function makeCartKey(bikeId: BikeId, finishId: FinishId): string {
  return `${bikeId}::${finishId}`;
}

export function hasInCart(bikeId: BikeId, finishId: FinishId): boolean {
  const key = makeCartKey(bikeId, finishId);
  return state.items.some((item) => item.key === key);
}

export function addToCart(bikeId: BikeId, finishId: FinishId) {
  const key = makeCartKey(bikeId, finishId);
  if (!state.items.some((item) => item.key === key)) {
    state.items.push({ key, bikeId, finishId });
    emit();
  }
}

export function removeFromCart(key: string) {
  state.items = state.items.filter((item) => item.key !== key);
  emit();
}

export function openCart() {
  state.open = true;
  emit();
}

export function closeCart() {
  state.open = false;
  emit();
}

export function toggleCart() {
  state.open = !state.open;
  emit();
}
