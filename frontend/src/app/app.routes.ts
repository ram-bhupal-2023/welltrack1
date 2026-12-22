import { Routes } from '@angular/router';
import { EventListComponent } from './pages/event-list/event-list.component';
import { EventDetailComponent } from './pages/event-detail/event-detail.component';

export const routes: Routes = [
  { path: '', component: EventListComponent, title: 'Concert Tickets' },
  { path: 'events/:id', component: EventDetailComponent, title: 'Event details · Concert Tickets' },
  { path: '**', redirectTo: '' },
];
