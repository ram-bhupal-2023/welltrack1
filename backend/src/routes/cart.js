const express = require('express');
const { getEventById } = require('../db');
const { readCart, writeCart } = require('../cart');
const { parsePositiveInt } = require('../validation');

const router = express.Router();

// Turns the cookie cart into { items, count, total } with full event details.
// Items whose event no longer exists are left out.
function buildCartResponse(cart) {
  const items = [];
  for (const { eventId, quantity } of cart) {
    const event = getEventById(eventId);
    if (event) items.push({ event, quantity });
  }
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = Math.round(items.reduce((sum, item) => sum + item.event.price * item.quantity, 0) * 100) / 100;
  return { items, count, total };
}

// GET /api/cart
router.get('/', (req, res) => {
  res.json(buildCartResponse(readCart(req)));
});

// POST /api/cart  body: { "eventId": <number> }
router.post('/', (req, res) => {
  const eventId = parsePositiveInt(req.body?.eventId);
  if (eventId === null) {
    return res.status(400).json({ error: 'eventId must be a positive integer' });
  }
  if (!getEventById(eventId)) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const cart = readCart(req);
  const existing = cart.find((item) => item.eventId === eventId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ eventId, quantity: 1 });
  }

  writeCart(res, cart);
  res.json(buildCartResponse(cart));
});

module.exports = router;
