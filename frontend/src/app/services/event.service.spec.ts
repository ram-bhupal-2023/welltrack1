import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { EventService } from './event.service';
import { TEST_EVENTS } from '../testing/test-data';

describe('EventService', () => {
  let service: EventService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EventService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('getEvents() requests GET /api/events and returns the list', async () => {
    const result = firstValueFrom(service.getEvents());

    const req = httpTesting.expectOne('/api/events');
    expect(req.request.method).toBe('GET');
    req.flush(TEST_EVENTS);

    expect(await result).toEqual(TEST_EVENTS);
  });

  it('getEvent(id) requests GET /api/events/:id and returns the event', async () => {
    const result = firstValueFrom(service.getEvent(2));

    const req = httpTesting.expectOne('/api/events/2');
    expect(req.request.method).toBe('GET');
    req.flush(TEST_EVENTS[1]);

    expect(await result).toEqual(TEST_EVENTS[1]);
  });

  it('getEvent(id) passes a 404 error on to the caller', async () => {
    const result = firstValueFrom(service.getEvent(999));

    httpTesting.expectOne('/api/events/999').flush({ error: 'Event not found' }, { status: 404, statusText: 'Not Found' });

    await expect(result).rejects.toMatchObject({ status: 404 });
  });
});
