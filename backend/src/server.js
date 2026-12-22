const express = require('express');
const cookieParser = require('cookie-parser');
require('./db'); // opens tickets.db, creates the schema and seeds it on first start
const eventsRouter = require('./routes/events');
const cartRouter = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

// API routes
const api = express.Router();
api.get('/health', (req, res) => res.json({ status: 'ok' }));
api.use('/events', eventsRouter);
api.use('/cart', cartRouter);
api.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use('/api', api);

// Error handler: always answer with JSON.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
});

// Start listening only when run directly, so tests can import the app.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
