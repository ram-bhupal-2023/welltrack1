// Returns the value as a positive integer, or null if it isn't one.
// Accepts integer numbers (from JSON bodies) and digit-only strings (from URLs).
function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    const n = Number(value);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }
  return null;
}

module.exports = { parsePositiveInt };
