// Cart cookie helpers.
// Cart format: [{ "eventId": 1, "quantity": 2 }]
const { parsePositiveInt } = require('./validation');

const COOKIE_NAME = 'cart';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// Reads the cart from the cookie. Returns [] if the cookie is missing or broken,
// and drops any entry that doesn't have a valid eventId and quantity.
function readCart(req) {
  const raw = req.cookies && req.cookies[COOKIE_NAME];
  if (!raw) return [];

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      eventId: parsePositiveInt(item.eventId),
      quantity: parsePositiveInt(item.quantity),
    }))
    .filter((item) => item.eventId !== null && item.quantity !== null);
}

// Saves the cart in the cookie for 7 days.
function writeCart(res, cart) {
  res.cookie(COOKIE_NAME, JSON.stringify(cart), {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: SEVEN_DAYS_MS,
  });
}

module.exports = { readCart, writeCart };
