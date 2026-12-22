# Concert Ticket Website: Implementation Tasks

These tasks implement [Requirements.md](Requirements.md). Do them in order, because each phase builds on the one before it. Every task lists the requirements it covers and how to tell that it's done.

---

## Phase 1: Project Setup

### Task 1.1: Initialize the project
- Create the `concert-tickets/` folder and run `npm init -y`.
- Install the dependencies: `npm install express better-sqlite3 cookie-parser`.
- In `package.json`, add a start script: `"start": "node server.js"`.
- Add a `.gitignore` that lists `node_modules/` and `tickets.db`.

**Done when:** `npm install` finishes without errors.
**Covers:** NFR-1

### Task 1.2: Create the folder structure
- Create the folders and empty files shown in Requirements section 7: `server.js`, `db.js`, `public/index.html`, `public/event.html`, `public/css/styles.css`, `public/js/main.js` and `public/js/event.js`.

**Done when:** the structure matches section 7.

### Task 1.3: Start a basic Express server
- In `server.js`, create an Express app that listens on port 3000 (or `process.env.PORT`).
- Serve static files from `public/` with `express.static`.
- Add `express.json()` and `cookie-parser` as middleware.
- Log the URL when the server starts.

**Done when:** `npm start` runs and `http://localhost:3000` serves `index.html`.
**Covers:** NFR-1

---

## Phase 2: Database

### Task 2.1: Create the database connection and schema
- In `db.js`, open (or create) `tickets.db` with `better-sqlite3`.
- Run `CREATE TABLE IF NOT EXISTS events (...)` with the columns from section 4.2.
- Export the database connection.

**Done when:** starting the server creates `tickets.db` with an `events` table.
**Covers:** Section 4.2

### Task 2.2: Seed the sample data
- In `db.js`, check whether the `events` table is empty (`SELECT COUNT(*)`).
- If it is empty, insert the six sample events from section 4.3.
- Build each `image_url` from a placeholder service, for example `https://picsum.photos/seed/<id>/600/400`.
- Use a prepared statement inside a transaction for the inserts.

**Done when:** the table holds six rows after the first start, and restarting the server does not add duplicates.
**Covers:** DR-1, DR-2, DR-3

### Task 2.3: Add query helper functions
- In `db.js`, export `getAllEvents()`, which returns every event ordered by `event_date`.
- Export `getEventById(id)`, which returns one event or `undefined`.
- Use prepared statements with parameters. Never build SQL by joining strings.

**Done when:** both functions return the correct data when called from a quick test script.

---

## Phase 3: Backend API

### Task 3.1: GET `/api/events`
- Return `getAllEvents()` as JSON.

**Done when:** `http://localhost:3000/api/events` returns all six events.
**Covers:** Section 5

### Task 3.2: GET `/api/events/:id`
- Check that `id` is a positive integer. If not, return `400`.
- Return the event as JSON, or `404` with an error message if it doesn't exist.

**Done when:** `/api/events/1` returns one event, `/api/events/999` returns 404 and `/api/events/abc` returns 400.
**Covers:** Section 5

### Task 3.3: Cart cookie helpers
- In `server.js` (or a new `cart.js`), write `readCart(req)`. It parses the `cart` cookie as JSON and returns `[]` if the cookie is missing or invalid.
- Write `writeCart(res, cart)`. It saves the cart as JSON in the `cart` cookie with `httpOnly: true`, `sameSite: 'lax'` and a `maxAge` of 7 days.
- Cart format: `[{ "eventId": 1, "quantity": 2 }]`.

**Done when:** the helpers handle a missing cookie, a valid cookie and a broken cookie.
**Covers:** FR-8, FR-9

### Task 3.4: GET `/api/cart`
- Read the cart from the cookie.
- For each item, look up the event and return the event details with the quantity, plus a total item count and a total price.
- Leave out items whose event no longer exists.

**Done when:** an empty cart returns `{ items: [], count: 0, total: 0 }`.
**Covers:** Section 5, FR-8

### Task 3.5: POST `/api/cart`
- Accept a JSON body: `{ "eventId": <number> }`.
- Return `400` if `eventId` is missing or invalid, and `404` if the event doesn't exist.
- If the event is already in the cart, add 1 to its quantity. Otherwise add it with a quantity of 1.
- Save the cookie and return the updated cart summary (same format as Task 3.4).

**Done when:** posting the same event twice gives it a quantity of 2, and the cookie is visible in the browser's developer tools.
**Covers:** FR-6, FR-8, FR-9

---

## Phase 4: Frontend Pages

### Task 4.1: Shared layout and styles
- In `styles.css`, define the base styles: font, colours, a header bar and a centred content container.
- Add a header to both HTML pages with the site name (linking to `/`) and a cart count badge, for example "Cart (0)".
- Write a small shared function, or repeat it in both JS files, that calls `GET /api/cart` and updates the badge.

**Done when:** both pages show the same header with the correct cart count.
**Covers:** FR-7, NFR-3

### Task 4.2: Ticket listing page
- In `index.html`, add an empty container for the event cards.
- In `main.js`, call `fetch('/api/events')` when the page loads.
- Build a card for each event with its image, artist name, venue name, formatted date and formatted price.
- Format dates with `toLocaleDateString` and prices with `Intl.NumberFormat`.
- Make each card a link to `event.html?id=<id>`.
- Show a message if the request fails.
- Use `textContent` (not `innerHTML`) for data values.

**Done when:** six cards appear, and clicking one opens its details page.
**Covers:** FR-1, FR-2, FR-3

### Task 4.3: Event details page
- In `event.js`, read `id` from the address with `URLSearchParams`.
- Call `fetch('/api/events/' + id)` and show a large image, the artist, venue, date and price.
- If the event isn't found, show an "Event not found" message and a link back to the listing.
- Add a "Back to all events" link.

**Done when:** `event.html?id=2` shows the second event, and `event.html?id=999` shows the not-found message.
**Covers:** FR-4

### Task 4.4: Add to Cart button
- Add an **Add to Cart** button to the details page.
- When it is clicked, send `POST /api/cart` with `{ eventId }`.
- Disable the button while the request is running so it can't be sent twice.
- When the request succeeds, update the header badge and show a short "Added to cart!" message.
- When it fails, show an error message.

**Done when:** clicking the button increases the cart count, and the count is still correct after reloading the page.
**Covers:** FR-5, FR-6, FR-7, FR-8

### Task 4.5: Responsive layout
- Lay out the listing cards with CSS Grid, for example `repeat(auto-fill, minmax(260px, 1fr))`.
- On the details page, put the image and the details side by side on wide screens and stack them on narrow screens, using a media query.
- Make images scale with `max-width: 100%`.

**Done when:** both pages look good at 375px (phone) and 1280px (desktop) wide.
**Covers:** NFR-3

---

## Phase 5: Testing and Wrap-up

### Task 5.1: Manual test pass
Check each item in a browser:
- [ ] The listing shows six events with the artist, venue, date, price and image.
- [ ] Clicking an event opens the correct details page.
- [ ] Add to Cart updates the badge and shows a confirmation.
- [ ] Adding the same event twice raises its quantity (check `/api/cart`).
- [ ] The cart survives a page reload and a server restart.
- [ ] An invalid or missing event ID shows a friendly message.
- [ ] Deleting `tickets.db` and restarting seeds the data again.
- [ ] The pages work at phone and desktop widths.
- [ ] No frameworks appear in `package.json` or the HTML.

**Covers:** All functional requirements, NFR-2

### Task 5.2: Write a README
- Add a `README.md` with the project description, the requirements (Node.js version), how to set it up and run it (`npm install`, `npm start`), the API endpoints and a short note on how the cart cookie works.

**Done when:** a new developer can run the project by following only the README.
**Covers:** NFR-1

---

## Optional Stretch Tasks
These are out of scope (Requirements section 9) but are good next steps:
- A cart page (`cart.html`) that lists the items and the total.
- Removing an item from the cart, or changing its quantity (`DELETE /api/cart/:eventId`).
- Automated API tests with `node:test` and `supertest`.
