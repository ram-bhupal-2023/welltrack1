const express = require('express');
const { getAllEvents, getEventById } = require('../db');
const { parsePositiveInt } = require('../validation');

const router = express.Router();

// GET /api/events
router.get('/', (req, res) => {
  res.json(getAllEvents());
});

// GET /api/events/:id
router.get('/:id', (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Event ID must be a positive integer' });
  }
  const event = getEventById(id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  res.json(event);
});

module.exports = router;
