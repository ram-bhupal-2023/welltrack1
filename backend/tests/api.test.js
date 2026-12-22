// API tests for the event and cart routes.
// Each test file gets a fresh in-memory database, seeded on load.
process.env.DB_PATH = ':memory:';

const request = require('supertest');
const app = require('../src/server');

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('Event routes', () => {
  it('lists all events ordered by date', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(8);
    const dates = res.body.map((e) => e.event_date);
    expect(dates).toEqual([...dates].sort());
    expect(res.body[0]).toEqual(
      expect.objectContaining({
        id: expect.any(Number),
        artist_name: expect.any(String),
        venue_name: expect.any(String),
        event_date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        price: expect.any(Number),
        image_url: expect.stringMatching(/^https:\/\//),
      }),
    );
  });

  it('returns one event by ID', async () => {
    const res = await request(app).get('/api/events/1');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 1, artist_name: 'The Neon Foxes', venue_name: 'Starlight Arena' });
  });

  it('returns 404 for an event that does not exist', async () => {
    const res = await request(app).get('/api/events/999');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it.each(['abc', '0', '-1', '1.5'])('returns 400 for the invalid ID %p', async (id) => {
    const res = await request(app).get(`/api/events/${id}`);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: expect.any(String) });
  });
});

describe('Cart routes', () => {
  it('returns an empty cart when there is no cookie', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [], count: 0, total: 0 });
  });

  it('adds an event to the cart and sets the cart cookie', async () => {
    const res = await request(app).post('/api/cart').send({ eventId: 1 });
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0]).toMatchObject({ quantity: 1, event: { id: 1 } });

    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toMatch(/^cart=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie).toMatch(/Max-Age=604800/);
  });

  it('raises the quantity when the same event is added twice', async () => {
    const agent = request.agent(app); // keeps the cookie between requests
    await agent.post('/api/cart').send({ eventId: 1 }).expect(200);
    const res = await agent.post('/api/cart').send({ eventId: 1 });

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].quantity).toBe(2);
    expect(res.body.count).toBe(2);
  });

  it('reads the cart back from the cookie with the correct count and total', async () => {
    const agent = request.agent(app);
    await agent.post('/api/cart').send({ eventId: 1 }).expect(200); // $59.99
    await agent.post('/api/cart').send({ eventId: 1 }).expect(200); // $59.99
    await agent.post('/api/cart').send({ eventId: 2 }).expect(200); // $45.00

    const res = await agent.get('/api/cart');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(3);
    expect(res.body.total).toBe(164.98);
  });

  it('ignores a broken cart cookie', async () => {
    const res = await request(app).get('/api/cart').set('Cookie', 'cart=not-json');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [], count: 0, total: 0 });
  });

  it('leaves out cart items whose event no longer exists', async () => {
    const cart = encodeURIComponent(JSON.stringify([{ eventId: 999, quantity: 1 }, { eventId: 3, quantity: 1 }]));
    const res = await request(app).get('/api/cart').set('Cookie', `cart=${cart}`);
    expect(res.body.items.map((i) => i.event.id)).toEqual([3]);
  });

  it.each([
    ['a string', { eventId: 'abc' }],
    ['zero', { eventId: 0 }],
    ['a decimal', { eventId: 1.5 }],
    ['missing', {}],
  ])('returns 400 when eventId is %s', async (_label, body) => {
    const res = await request(app).post('/api/cart').send(body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it('returns 404 when the event does not exist', async () => {
    const res = await request(app).post('/api/cart').send({ eventId: 999 });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });
});
