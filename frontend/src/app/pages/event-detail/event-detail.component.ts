import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { Event } from '../../models/event.model';
import { CartService } from '../../services/cart.service';
import { EventService } from '../../services/event.service';

type LoadState = 'loading' | 'loaded' | 'not-found' | 'error';

@Component({
  imports: [RouterLink, DatePipe, CurrencyPipe],
  selector: 'app-event-detail',
  styleUrl: './event-detail.component.css',
  templateUrl: './event-detail.component.html',
})
export class EventDetailComponent {
  private readonly eventService = inject(EventService);
  private readonly cartService = inject(CartService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly event = signal<Event | null>(null);
  protected readonly state = signal<LoadState>('loading');

  // Add to Cart (Task 4.8)
  protected readonly adding = signal(false);
  protected readonly added = signal(false);
  protected readonly addError = signal(false);
  private addedTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Reload when the :id in the address changes. Errors are caught per request,
    // so one failed load doesn't stop later :id changes from loading.
    inject(ActivatedRoute)
      .paramMap.pipe(
        switchMap((params) => {
          this.state.set('loading');
          this.event.set(null);
          this.resetAddMessages();
          return this.eventService.getEvent(Number(params.get('id'))).pipe(
            map((event): Event | LoadState => event),
            // 400 (bad ID) and 404 (no such event) both mean "not found" to the user.
            catchError((err: HttpErrorResponse) =>
              of<LoadState>(err.status === 400 || err.status === 404 ? 'not-found' : 'error'),
            ),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        if (typeof result === 'string') {
          this.state.set(result);
        } else {
          this.event.set(result);
          this.state.set('loaded');
        }
      });

    this.destroyRef.onDestroy(() => clearTimeout(this.addedTimer));
  }

  protected addToCart(): void {
    const event = this.event();
    if (!event || this.adding()) return;

    this.adding.set(true);
    this.resetAddMessages();

    this.cartService
      .addToCart(event.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.adding.set(false);
          this.added.set(true);
          this.addedTimer = setTimeout(() => this.added.set(false), 3000);
        },
        error: () => {
          this.adding.set(false);
          this.addError.set(true);
        },
      });
  }

  private resetAddMessages(): void {
    clearTimeout(this.addedTimer);
    this.added.set(false);
    this.addError.set(false);
  }
}
