/** A concert event, as returned by the backend (matches the `events` table). */
export interface Event {
  id: number;
  artist_name: string;
  venue_name: string;
  /** ISO date, YYYY-MM-DD */
  event_date: string;
  price: number;
  image_url: string;
}
