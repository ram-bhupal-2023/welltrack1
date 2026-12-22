const express = require('express');
const cookieParser = require('cookie-parser');
require('./db'); // opens tickets.db, creates the schema and seeds it on first start

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

// API routes are added under /api in Phase 3.

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
