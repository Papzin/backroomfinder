import { useEffect, useSyncExternalStore } from 'react';
import { listings as fixtures, typeImages, type Listing } from './listings';

/**
 * Shared, device-local listing store: the feed and the admin dashboard read the same rooms.
 * Rooms are kept in memory and mirrored to localStorage so they survive navigation and reloads.
 * Nothing is sent to a server.
 */
const KEY = 'backroom-finder:listings';
type Listener = () => void;
let state: Listing[] = fixtures;
let hydrated = false;
const listeners = new Set<Listener>();

function emit() { listeners.forEach(l => l()); }
function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Storage full or blocked: keep in memory only. */ } }
function set(next: Listing[]) { state = next; persist(); emit(); }

/** Bundled asset URLs change between builds, so only uploaded photos (data URLs) are stored as-is. */
export function restoreImage(listing: Listing): Listing {
  if (listing.image.startsWith('data:')) return listing;
  const fixture = fixtures.find(f => f.id === listing.id);
  return { ...listing, image: fixture?.image ?? typeImages[listing.category] ?? fixtures[0].image };
}

function hydrate() {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) { state = (JSON.parse(saved) as Listing[]).map(restoreImage); emit(); }
  } catch { /* Corrupt storage: fall back to sample rooms. */ }
}

function subscribe(listener: Listener) { listeners.add(listener); return () => { listeners.delete(listener); }; }

export function useListings() {
  const listings = useSyncExternalStore(subscribe, () => state, () => fixtures);
  useEffect(hydrate, []);
  return listings;
}
export function addListing(listing: Listing) { set([listing, ...state]); }
export function updateListing(listing: Listing) { set(state.map(l => (l.id === listing.id ? listing : l))); }
export function removeListing(id: string) { set(state.filter(l => l.id !== id)); }
export function resetListings() { set(fixtures); }
