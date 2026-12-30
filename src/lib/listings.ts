import backroom from '@/assets/backroom.svg';
import room from '@/assets/room.svg';
import cottage from '@/assets/cottage.svg';
import flatlet from '@/assets/flatlet.svg';
import { distancesFrom, type Discoverable } from './discovery';
export interface Review { name: string; initials: string; rating: number; date: string; text: string }
export interface Listing extends Discoverable {
  id: string; image: string; landlord: string; handle: string; verified: boolean; rating: number; reviews: number;
  likes: number; saves: number; price: number; deposit: number; available: string; tag: string; features: string[]; suits: string;
}
export const typeImages: Record<string, string> = { Backroom: backroom, Room: room, Cottage: cottage, Flatlet: flatlet };
export const listings: [Listing, ...Listing[]] = [
  { id: 'orlando-backroom', name: 'Backroom in Orlando East', landlord: 'Mama Dudu', handle: '@mamadudu_rooms', category: 'Backroom', location: 'Soweto', distances: distancesFrom('Soweto', 1.4), image: backroom, verified: true, rating: 4.8, reviews: 31, likes: 842, saves: 96, price: 1800, deposit: 1800, available: 'Available now', tag: 'Your own space, close to everything.', description: 'Neat backroom with its own entrance in a quiet yard. 5 min walk to the taxi rank. Prepaid electricity. 🏠', features: ['Own entrance', 'Prepaid electricity', 'Shared bathroom', 'Secure yard'], suits: 'Single working person or student' },
  { id: 'alex-room', name: 'Furnished room in Alexandra', landlord: 'Sizwe M.', handle: '@sizwe_rentals', category: 'Room', location: 'Alexandra', distances: distancesFrom('Alexandra', 2.1), image: room, verified: true, rating: 4.6, reviews: 18, likes: 613, saves: 58, price: 1500, deposit: 1000, available: 'From 1 Feb 2027', tag: 'Move in with just your suitcase.', description: 'Furnished room with bed, wardrobe and Wi-Fi. Close to Sandton for work. Water included. 🛏️', features: ['Furnished', 'Wi-Fi', 'Water included', 'Near Sandton'], suits: 'One person, no pets' },
  { id: 'tembisa-cottage', name: 'Garden cottage in Tembisa', landlord: 'Mrs Nkosi', handle: '@nkosi_cottage', category: 'Cottage', location: 'Tembisa', distances: distancesFrom('Tembisa', 3.2), image: cottage, verified: false, rating: 4.9, reviews: 12, likes: 1290, saves: 177, price: 3200, deposit: 3200, available: 'Available now', tag: 'A little home with a garden.', description: 'One-bedroom cottage with its own bathroom and kitchenette. Parking for one car. 🌿', features: ['Own bathroom', 'Kitchenette', 'Parking', 'Garden'], suits: 'Couple or small family' },
  { id: 'diepsloot-flatlet', name: 'Bachelor flatlet in Diepsloot', landlord: 'Thabiso K.', handle: '@thabiso_flats', category: 'Flatlet', location: 'Diepsloot', distances: distancesFrom('Diepsloot', 0.9), image: flatlet, verified: true, rating: 4.5, reviews: 24, likes: 705, saves: 64, price: 2400, deposit: 2400, available: 'From 15 Jan 2027', tag: 'Safe, simple and yours.', description: 'Bachelor flatlet in a gated block. Own toilet and shower. Electric fence and 24h gate. 🔐', features: ['Own toilet & shower', 'Gated', 'Prepaid electricity', 'Wash line'], suits: 'Single person or couple' },
];
export const reviews: Review[] = [
  { name: 'Mpho M.', initials: 'MM', rating: 5, date: '8 Oct 2026', text: 'Clean room and a respectful landlord. Exactly as described.' },
  { name: 'Ayanda K.', initials: 'AK', rating: 5, date: '4 Oct 2026', text: 'Safe yard and close to transport. I found it in one evening instead of walking around for weeks.' },
  { name: 'Kabelo T.', initials: 'KT', rating: 4, date: '28 Sep 2026', text: 'Fair rent and the electricity is easy to manage. Would rent again.' },
];
