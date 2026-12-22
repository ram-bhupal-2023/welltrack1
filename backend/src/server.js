const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

// API routes are added under /api in Phase 3.

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
