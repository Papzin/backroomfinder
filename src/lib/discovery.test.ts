import { describe, expect, it } from 'vitest';
import { nearby, matchesSearch, radii, distanceAt, withinBudget, distancesFrom, formatRand } from './discovery';
type Item = { name: string; category: string; description: string; location: string; distances: number[]; price: number };
const data: [Item, ...Item[]] = [
  { name: 'Orlando backroom', category: 'Backroom', description: 'Own entrance near taxi rank', location: 'Soweto', distances: [1.4, 25, 40, 37], price: 1800 },
  { name: 'Alex room', category: 'Room', description: 'Furnished with wifi', location: 'Alexandra', distances: [25, 2.1, 16, 20], price: 1500 },
];
describe('Backroom Finder discovery rules', () => {
  it('offers exactly 5, 10, 20 and 50 km radii', () => expect(radii).toEqual([5, 10, 20, 50]));
  it('includes only listings within the chosen radius', () => expect(nearby(data, 'Soweto', 5).map(p => p.name)).toEqual(['Orlando backroom']));
  it('updates deterministic distances for the chosen area', () => { expect(distanceAt(data[0], 'Tembisa')).toBe(40); expect(nearby(data, 'Alexandra', 5).map(p => p.name)).toEqual(['Alex room']); });
  it('has an empty result if no listing is close', () => expect(nearby(data, 'Diepsloot', 5)).toEqual([]));
  it('filters by monthly budget', () => { expect(withinBudget(data[0], 1500)).toBe(false); expect(nearby(data, 'Soweto', 50, 1500).map(p => p.name)).toEqual(['Alex room']); });
  it('derives distances for a new listing from its area', () => expect(distancesFrom('Tembisa', 2)).toEqual([40, 16, 2, 22]));
  it('formats rand amounts', () => expect(formatRand(3200)).toBe('R3 200'));
  it.each(['orlando', 'backroom', 'taxi rank', 'soweto'])('searches name, type, description and area: %s', q => expect(matchesSearch(data[0], q)).toBe(true));
  it('does not match unrelated searches', () => expect(matchesSearch(data[0], 'cottage')).toBe(false));
});
