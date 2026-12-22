// SQLite connection, schema, seed data and queries.
// Uses the built-in node:sqlite module (Node.js 22.13 and later).
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

// DB_PATH can point somewhere else, for example ':memory:' in tests.
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'tickets.db');

const db = new DatabaseSync(DB_PATH);

// Task 2.1: schema
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    artist_name TEXT NOT NULL,
    venue_name  TEXT NOT NULL,
    event_date  TEXT NOT NULL,
    price       REAL NOT NULL,
    image_url   TEXT NOT NULL
  )
`);

// Task 2.2: seed data. Made-up artists and venues; placeholder images.
const SEED_EVENTS = [
  { artist: 'The Neon Foxes',       venue: 'Starlight Arena',        date: '2027-02-14', price: 59.99 },
  { artist: 'Echo Valley',          venue: 'The Velvet Hall',        date: '2027-03-05', price: 45.0 },
  { artist: 'Midnight Lanterns',    venue: 'Riverside Amphitheater', date: '2027-03-22', price: 75.5 },
  { artist: 'Crystal Static',       venue: 'Copperleaf Theater',     date: '2027-04-10', price: 39.99 },
  { artist: 'Solar Drift',          venue: 'Harbor Lights Pavilion', date: '2027-05-01', price: 89.0 },
  { artist: 'Ruby & The Wanderers', venue: 'Maple Grove Stadium',    date: '2027-05-18', price: 65.0 },
  { artist: 'Paper Satellites',     venue: 'The Glass Room',         date: '2027-06-07', price: 32.5 },
  { artist: 'Velvet Thunder',       venue: 'Northgate Music Hall',   date: '2027-06-26', price: 99.0 },
];

function seedEvents() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM events').get();
  if (count > 0) return;

  const insert = db.prepare(`
    INSERT INTO events (artist_name, venue_name, event_date, price, image_url)
    VALUES (?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    SEED_EVENTS.forEach((e, i) => {
      insert.run(e.artist, e.venue, e.date, e.price, `https://picsum.photos/seed/event${i + 1}/600/400`);
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

seedEvents();

// Task 2.3: queries (prepared statements with parameters only)
const selectAll = db.prepare('SELECT * FROM events ORDER BY event_date');
const selectById = db.prepare('SELECT * FROM events WHERE id = ?');

function getAllEvents() {
  return selectAll.all();
}

function getEventById(id) {
  return selectById.get(id);
}

module.exports = { db, getAllEvents, getEventById };
