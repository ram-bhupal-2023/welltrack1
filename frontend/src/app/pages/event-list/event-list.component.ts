import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Event } from '../../models/event.model';
import { EventService } from '../../services/event.service';

@Component({
  imports: [RouterLink, DatePipe, CurrencyPipe],
  selector: 'app-event-list',
  styleUrl: './event-list.component.css',
  templateUrl: './event-list.component.html',
})
export class EventListComponent {
  protected readonly events = signal<Event[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);

  constructor() {
    inject(EventService)
      .getEvents()
      .subscribe({
        next: (events) => {
          this.events.set(events);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }
}
