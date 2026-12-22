import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';
import { Cart } from '../../models/cart.model';
import { CartService } from '../../services/cart.service';
import { EventDetailComponent } from './event-detail.component';
import { TEST_CART, TEST_EVENTS } from '../../testing/test-data';

describe('EventDetailComponent', () => {
  let httpTesting: HttpTestingController;
  let harness: RouterTestingHarness;
  let cartService: CartService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'events/:id', component: EventDetailComponent }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    cartService = TestBed.inject(CartService);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => httpTesting.verify());

  /** Opens /events/:id and answers the event request. */
  async function openEvent(id: number, respond: (url: string) => void) {
    await harness.navigateByUrl(`/events/${id}`, EventDetailComponent);
    respond(`/api/events/${id}`);
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  const loadEvent1 = (url: string) => httpTesting.expectOne(url).flush(TEST_EVENTS[0]);
  const addButton = (el: HTMLElement) =>
    Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Add'))!;

  it("shows the event's details", async () => {
    const el = await openEvent(1, loadEvent1);
    expect(el.querySelector('h1')?.textContent).toContain('The Neon Foxes');
    expect(el.textContent).toContain('Starlight Arena');
    expect(el.textContent).toContain('$59.99');
    expect(el.textContent).toContain('Back to all events');
  });

  it('shows "Event not found" for an event that does not exist', async () => {
    const el = await openEvent(999, (url) =>
      httpTesting.expectOne(url).flush({ error: 'Event not found' }, { status: 404, statusText: 'Not Found' }),
    );
    expect(el.querySelector('h1')?.textContent).toContain('Event not found');
    expect(addButton(el)).toBeUndefined();
  });

  it('calls CartService.addToCart with the event ID when Add to Cart is clicked', async () => {
    const addToCart = vi.spyOn(cartService, 'addToCart').mockReturnValue(of(TEST_CART));
    const el = await openEvent(1, loadEvent1);

    addButton(el).click();
    await harness.fixture.whenStable();

    expect(addToCart).toHaveBeenCalledTimes(1);
    expect(addToCart).toHaveBeenCalledWith(1);
    expect(el.textContent).toContain('Added to cart!');
  });

  it('disables the button while the request is running', async () => {
    const pending = new Subject<Cart>();
    const addToCart = vi.spyOn(cartService, 'addToCart').mockReturnValue(pending);
    const el = await openEvent(1, loadEvent1);

    addButton(el).click();
    await harness.fixture.whenStable();
    expect(addButton(el).disabled).toBe(true);

    addButton(el).click(); // ignored while disabled
    expect(addToCart).toHaveBeenCalledTimes(1);

    pending.next(TEST_CART);
    pending.complete();
    await harness.fixture.whenStable();
    expect(addButton(el).disabled).toBe(false);
  });

  it('shows an error message when adding fails', async () => {
    vi.spyOn(cartService, 'addToCart').mockReturnValue(throwError(() => new Error('network')));
    const el = await openEvent(1, loadEvent1);

    addButton(el).click();
    await harness.fixture.whenStable();

    expect(el.querySelector('.message-error')?.textContent).toContain("couldn't be added");
    expect(el.textContent).not.toContain('Added to cart!');
  });
});
