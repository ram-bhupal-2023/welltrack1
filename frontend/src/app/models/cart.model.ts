import { Event } from './event.model';

export interface CartItem {
  event: Event;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  /** Total number of tickets (sum of quantities) */
  count: number;
  /** Total price of all tickets */
  total: number;
}
