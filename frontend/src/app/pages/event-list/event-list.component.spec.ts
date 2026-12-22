import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { EventListComponent } from './event-list.component';
import { TEST_EVENTS } from '../../testing/test-data';

describe('EventListComponent', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventListComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  async function render() {
    const fixture = TestBed.createComponent(EventListComponent);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('shows a loading message until the events arrive', async () => {
    const { el } = await render();
    expect(el.textContent).toContain('Loading events');
    httpTesting.expectOne('/api/events').flush(TEST_EVENTS);
  });

  it('shows one card for each event', async () => {
    const { fixture, el } = await render();
    httpTesting.expectOne('/api/events').flush(TEST_EVENTS);
    await fixture.whenStable();

    const cards = el.querySelectorAll('.event-card');
    expect(cards.length).toBe(TEST_EVENTS.length);
  });

  it('shows the artist, venue, date, price and image on each card, linking to its details page', async () => {
    const { fixture, el } = await render();
    httpTesting.expectOne('/api/events').flush(TEST_EVENTS);
    await fixture.whenStable();

    const first = el.querySelector('.event-card') as HTMLAnchorElement;
    expect(first.textContent).toContain('The Neon Foxes');
    expect(first.textContent).toContain('Starlight Arena');
    expect(first.textContent).toContain('Feb 14, 2027');
    expect(first.textContent).toContain('$59.99');
    expect(first.querySelector('img')?.getAttribute('src')).toBe(TEST_EVENTS[0].image_url);
    expect(first.getAttribute('href')).toBe('/events/1');
  });

  it('shows an error message when the request fails', async () => {
    const { fixture, el } = await render();
    httpTesting.expectOne('/api/events').flush('Server error', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(el.querySelector('[role="alert"]')?.textContent).toContain("couldn't be loaded");
    expect(el.querySelectorAll('.event-card').length).toBe(0);
  });
});
