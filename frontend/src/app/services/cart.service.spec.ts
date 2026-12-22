import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { CartService } from './cart.service';
import { TEST_CART, TEST_EVENTS } from '../testing/test-data';

describe('CartService', () => {
  let service: CartService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CartService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('starts with an empty cart and a count of 0', () => {
    expect(service.cart()).toBeNull();
    expect(service.count()).toBe(0);
  });

  it('loadCart() requests GET /api/cart and stores the cart', async () => {
    const result = firstValueFrom(service.loadCart());

    const req = httpTesting.expectOne('/api/cart');
    expect(req.request.method).toBe('GET');
    req.flush(TEST_CART);

    expect(await result).toEqual(TEST_CART);
    expect(service.cart()).toEqual(TEST_CART);
    expect(service.count()).toBe(2);
  });

  it('addToCart(id) posts the event ID and updates the count', async () => {
    const updated = { items: [{ event: TEST_EVENTS[0], quantity: 3 }], count: 3, total: 179.97 };
    const result = firstValueFrom(service.addToCart(1));

    const req = httpTesting.expectOne('/api/cart');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ eventId: 1 });
    req.flush(updated);

    expect(await result).toEqual(updated);
    expect(service.count()).toBe(3);
  });

  it('keeps the previous count when addToCart fails', async () => {
    const load = firstValueFrom(service.loadCart());
    httpTesting.expectOne('/api/cart').flush(TEST_CART);
    await load;

    const result = firstValueFrom(service.addToCart(999));
    httpTesting.expectOne('/api/cart').flush({ error: 'Event not found' }, { status: 404, statusText: 'Not Found' });

    await expect(result).rejects.toMatchObject({ status: 404 });
    expect(service.count()).toBe(2);
  });
});
