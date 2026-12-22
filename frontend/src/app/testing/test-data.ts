import { Cart } from '../models/cart.model';
import { Event } from '../models/event.model';

/** Sample data shared by the unit tests. */
export const TEST_EVENTS: Event[] = [
  {
    id: 1,
    artist_name: 'The Neon Foxes',
    venue_name: 'Starlight Arena',
    event_date: '2027-02-14',
    price: 59.99,
    image_url: 'https://picsum.photos/seed/event1/600/400',
  },
  {
    id: 2,
    artist_name: 'Echo Valley',
    venue_name: 'The Velvet Hall',
    event_date: '2027-03-05',
    price: 45,
    image_url: 'https://picsum.photos/seed/event2/600/400',
  },
  {
    id: 3,
    artist_name: 'Midnight Lanterns',
    venue_name: 'Riverside Amphitheater',
    event_date: '2027-03-22',
    price: 75.5,
    image_url: 'https://picsum.photos/seed/event3/600/400',
  },
];

export const TEST_CART: Cart = {
  items: [{ event: TEST_EVENTS[0], quantity: 2 }],
  count: 2,
  total: 119.98,
};
