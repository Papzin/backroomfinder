export const locations = ['Soweto', 'Alexandra', 'Tembisa', 'Diepsloot'];
export const radii = [5, 10, 20, 50];
export const budgets = [1500, 2500, 4000, Infinity];
export const roomTypes = ['Backroom', 'Room', 'Cottage', 'Flatlet'];
export interface Discoverable { name: string; category: string; description: string; location: string; distances: number[]; price?: number }

// Approximate coordinates (lat, lon) for demo areas — used to map a user's coordinates to the nearest area.
export const locationCoords: Record<string, [number, number]> = {
  Soweto: [-26.2485, 27.858],
  Alexandra: [-26.103, 28.097],
  Tembisa: [-25.9964, 28.2268],
  Diepsloot: [-25.933, 28.012],
};

// Approximate road distances (km) between demo areas, in the order of `locations`.
const areaDistances = [
  [0, 25, 40, 37],
  [25, 0, 16, 20],
  [40, 16, 0, 22],
  [37, 20, 22, 0],
];

/** Distances from a listing in `location` (offset `local` km inside its own area) to every demo area. */
export function distancesFrom(location: string, local = 0.8) {
  const row = areaDistances[locations.indexOf(location)] ?? areaDistances[0]!;
  return row.map(d => (d === 0 ? local : d));
}

export function matchesSearch(item: Discoverable, query: string) {
  return `${item.name} ${item.category} ${item.description} ${item.location}`.toLowerCase().includes(query.trim().toLowerCase());
}
export function distanceAt(item: Discoverable, location: string) { return item.distances[locations.indexOf(location)] ?? item.distances[0] ?? 0; }
export function withinBudget(item: Discoverable, budget: number) { return (item.price ?? 0) <= budget; }
export function nearby<T extends Discoverable>(items: T[], location: string, radius: number, budget = Infinity): T[] {
  return items.filter(p => distanceAt(p, location) <= radius && withinBudget(p, budget)).sort((a, b) => distanceAt(a, location) - distanceAt(b, location));
}
export function formatRand(n: number) { return `R${n.toLocaleString('en-ZA').replace(/\u00a0/g, ' ')}`; }
export function budgetLabel(budget: number) { return budget === Infinity ? 'Any price' : `Up to ${formatRand(budget)}`; }

// Choose the nearest predefined demo area from a set of coordinates using the Haversine formula.
export function nearestLocationFromCoords(lat: number, lon: number) {
  function toRad(deg: number) { return (deg * Math.PI) / 180; }
  function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371; // km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  let best = locations[0];
  let bestDist = Infinity;
  for (const loc of locations) {
    const coords = locationCoords[loc];
    if (!coords) continue;
    const d = haversine(lat, lon, coords[0], coords[1]);
    if (d < bestDist) { bestDist = d; best = loc; }
  }
  return best;
}
