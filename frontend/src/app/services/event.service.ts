import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Event } from '../models/event.model';

@Service()
export class EventService {
  private readonly http = inject(HttpClient);

  getEvents(): Observable<Event[]> {
    return this.http.get<Event[]>('/api/events');
  }

  getEvent(id: number): Observable<Event> {
    return this.http.get<Event>(`/api/events/${id}`);
  }
}
