import { describe, expect, it, beforeEach, vi } from 'vitest';
// jsdom gives an opaque-origin page no localStorage, so use a small in-memory one.
const memory = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v), removeItem: (k: string) => void memory.delete(k), clear: () => memory.clear() });
import { addListing, updateListing, removeListing, resetListings, restoreImage } from './listing-store';
import { listings as fixtures, typeImages } from './listings';

const stored = () => JSON.parse(localStorage.getItem('backroom-finder:listings') ?? '[]') as { id: string; price: number }[];
describe('listing store', () => {
  beforeEach(() => { localStorage.clear(); resetListings(); });
  it('adds a room to the front and saves it on the device', () => {
    addListing({ ...fixtures[0], id: 'new-room' });
    expect(stored()[0]?.id).toBe('new-room');
    expect(stored()).toHaveLength(fixtures.length + 1);
  });
  it('updates and removes rooms', () => {
    updateListing({ ...fixtures[0], price: 999 });
    expect(stored().find(l => l.id === fixtures[0].id)?.price).toBe(999);
    removeListing(fixtures[0].id);
    expect(stored().some(l => l.id === fixtures[0].id)).toBe(false);
  });
  it('keeps uploaded photos but re-links bundled pictures', () => {
    expect(restoreImage({ ...fixtures[0], image: 'data:image/jpeg;base64,x' }).image).toBe('data:image/jpeg;base64,x');
    expect(restoreImage({ ...fixtures[0], id: 'x', category: 'Cottage', image: '/old-hash.svg' }).image).toBe(typeImages['Cottage']);
  });
});
