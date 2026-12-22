import { computed, inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Cart } from '../models/cart.model';

@Service()
export class CartService {
  private readonly http = inject(HttpClient);

  /** The latest cart from the backend, or null before it has loaded. */
  private readonly cartState = signal<Cart | null>(null);

  readonly cart = this.cartState.asReadonly();
  /** Number of tickets in the cart, for the header badge. */
  readonly count = computed(() => this.cartState()?.count ?? 0);

  /** Reads the cart from the backend (which reads the cart cookie). */
  loadCart(): Observable<Cart> {
    return this.http.get<Cart>('/api/cart').pipe(tap((cart) => this.cartState.set(cart)));
  }

  /** Adds one ticket for the event; the backend updates the cookie. */
  addToCart(eventId: number): Observable<Cart> {
    return this.http
      .post<Cart>('/api/cart', { eventId })
      .pipe(tap((cart) => this.cartState.set(cart)));
  }
}
