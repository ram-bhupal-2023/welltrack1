# Concert Ticket Website: Implementation Tasks

These tasks implement [Requirements1.md](Requirements1.md). Do them in order, because each phase builds on the one before it. Every task lists its steps and how to tell that it's done.

**Stack:** Angular (TypeScript) · Node.js + Express · SQLite
**Repository layout:** a monorepo with `/backend` and `/frontend` folders

---

## Suggested Schedule (12 weeks)

| Weeks | Phase |
|-------|-------|
| 1     | Phase 1: Monorepo setup |
| 2–3   | Phase 2: Database |
| 4–5   | Phase 3: Backend API |
| 6–9   | Phase 4: Angular frontend |
| 10    | Phase 5: Testing |
| 11–12 | Phase 6: Beta release to 50 users |

---

## Phase 1: Monorepo Setup

### Task 1.1: Create the repository structure
- Create the root folder with a `README.md`, a `.gitignore` and a root `package.json`.
- Create two folders: `/backend` and `/frontend`.
- In `.gitignore`, list `node_modules/`, `dist/`, `*.db` and `.angular/`.
- Run `git init` and make a first commit.

**Done when:** the repository has this structure:

```
concert-tickets/
├── package.json        # Root scripts that run both apps
├── README.md
├── backend/
└── frontend/
```

### Task 1.2: Set up the backend project
- In `/backend`, run `npm init -y`.
- Install the dependencies: `npm install express cookie-parser`. SQLite comes built into Node.js 22.13 and later as `node:sqlite`, so it needs no package.
- Install `nodemon` as a dev dependency for automatic restarts.
- Add the scripts `"start": "node src/server.js"` and `"dev": "nodemon src/server.js"`.
- Create `src/server.js`, `src/db.js` and `src/routes/`.

**Done when:** `npm run dev` in `/backend` starts without errors.

### Task 1.3: Set up the frontend project
- Install the Angular CLI: `npm install -g @angular/cli`.
- In the root folder, run `ng new frontend --routing --style=css` and choose standalone components.
- Check that `ng serve` shows the default Angular page at `http://localhost:4200`.

**Done when:** the Angular starter page loads in the browser.

### Task 1.4: Add root scripts to run both apps
- In the root `package.json`, install `concurrently` as a dev dependency.
- Add a `"dev"` script that starts the backend (`npm run dev --prefix backend`) and the frontend (`npm start --prefix frontend`) together.
- Add an `"install:all"` script that installs dependencies in both folders.

**Done when:** `npm run dev` in the root folder starts both apps.

---

## Phase 2: Database (`/backend`)

### Task 2.1: Create the database connection and schema
- In `src/db.js`, open (or create) `tickets.db` with `DatabaseSync` from `node:sqlite`.
- Run `CREATE TABLE IF NOT EXISTS events (...)` with the columns from the Data Model: `id` (INTEGER PRIMARY KEY AUTOINCREMENT), `artist_name` (TEXT), `venue_name` (TEXT), `event_date` (TEXT), `price` (REAL) and `image_url` (TEXT).
- Mark every column except `id` as `NOT NULL`.

**Done when:** starting the backend creates `tickets.db` with an `events` table.

### Task 2.2: Seed fake data
- If the `events` table is empty, insert 6–8 events with made-up artist and venue names, for example "The Neon Foxes" at "Starlight Arena".
- Use dates in ISO format (`YYYY-MM-DD`) and prices between $30 and $100.
- Build each `image_url` from a placeholder image service, for example `https://picsum.photos/seed/event1/600/400`.
- Insert the rows with a prepared statement inside a transaction.

**Done when:** the table has sample rows after the first start, and restarting does not add duplicates.

### Task 2.3: Add query functions
- Export `getAllEvents()`, which returns every event ordered by `event_date`.
- Export `getEventById(id)`, which returns one event or `undefined`.
- Use prepared statements with parameters. Never build SQL by joining strings.

**Done when:** both functions return the correct data from a quick test script.

---

## Phase 3: Backend API (`/backend`)

### Task 3.1: Set up the Express server
- In `src/server.js`, create the app on port 3000 (or `process.env.PORT`).
- Add `express.json()` and `cookie-parser` as middleware.
- Put all API routes under `/api`.
- Add an error handler that returns JSON: `{ "error": "message" }`.

**Done when:** `GET http://localhost:3000/api/health` returns `{ "status": "ok" }`.

### Task 3.2: Event routes
- Create `src/routes/events.js` with an Express Router.
- `GET /api/events` returns all events.
- `GET /api/events/:id` returns one event. Return `400` if the ID is not a positive integer and `404` if the event doesn't exist.

**Done when:** `/api/events` returns the list, `/api/events/1` returns one event, `/api/events/999` returns 404 and `/api/events/abc` returns 400.

### Task 3.3: Cart cookie helpers
- Create `src/cart.js` with `readCart(req)` and `writeCart(res, cart)`.
- `readCart` parses the `cart` cookie as JSON and returns `[]` if the cookie is missing or broken.
- `writeCart` saves the cart in the `cart` cookie with `httpOnly: true`, `sameSite: 'lax'` and a `maxAge` of 7 days.
- Cart format: `[{ "eventId": 1, "quantity": 2 }]`.

**Done when:** the helpers handle a missing cookie, a valid cookie and a broken cookie.

### Task 3.4: Cart routes
- Create `src/routes/cart.js`.
- `GET /api/cart` returns `{ items, count, total }`. Each item holds the event details and the quantity. Leave out items whose event no longer exists.
- `POST /api/cart` takes `{ "eventId": <number> }`. Return `400` for an invalid ID and `404` if the event doesn't exist. If the event is already in the cart, add 1 to its quantity, otherwise add it with a quantity of 1. Save the cookie and return the updated cart.

**Done when:** posting the same event twice gives it a quantity of 2, and the cookie appears in the browser's developer tools.

---

## Phase 4: Angular Frontend (`/frontend`)

### Task 4.1: Connect Angular to the backend
- Create `frontend/proxy.conf.json` that sends `/api` requests to `http://localhost:3000`.
- Add `"proxyConfig": "proxy.conf.json"` to the `serve` options in `angular.json`.
- Add `provideHttpClient()` in `app.config.ts`.

The proxy makes the frontend and backend look like the same site to the browser, so the cart cookie works without any CORS setup.

**Done when:** a test `HttpClient` call to `/api/health` from the Angular app succeeds.

### Task 4.2: Create the TypeScript models
- Create `src/app/models/event.model.ts` with an `Event` interface that matches the Data Model (`id`, `artist_name`, `venue_name`, `event_date`, `price`, `image_url`).
- Create `src/app/models/cart.model.ts` with `CartItem` (`event` and `quantity`) and `Cart` (`items`, `count` and `total`).

**Done when:** the models compile and are used by the services in the next task.

### Task 4.3: Create the services
- Run `ng generate service services/event`. Add `getEvents(): Observable<Event[]>` and `getEvent(id: number): Observable<Event>`.
- Run `ng generate service services/cart`. Add `loadCart()` and `addToCart(eventId: number)`.
- In `CartService`, keep the cart count in a signal (or a `BehaviorSubject`) so the header updates when a ticket is added.

**Done when:** both services return data from the backend.

### Task 4.4: Set up routing
- In `app.routes.ts`, add the routes:
  - `''` → `EventListComponent`
  - `'events/:id'` → `EventDetailComponent`
  - `'**'` → redirect to `''`

**Done when:** entering each address in the browser loads the right component.

### Task 4.5: Header component
- Run `ng generate component components/header`.
- Show the site name (a `routerLink` to `/`) and a cart badge, for example "Cart (2)", that reads the count from `CartService`.
- Load the cart once when the app starts so the badge is correct after a reload.

**Done when:** the header appears on every page with the correct cart count.

### Task 4.6: Event list page
- Run `ng generate component pages/event-list`.
- Load the events from `EventService` and show a card for each one with its image, artist name, venue name, date and price.
- Format values with Angular pipes: `date` for the date and `currency` for the price.
- Link each card to its details page with `[routerLink]="['/events', event.id]"`.
- Show a loading message while the data loads and an error message if the request fails.

**Done when:** all events appear as cards, and clicking a card opens its details page.

### Task 4.7: Event details page
- Run `ng generate component pages/event-detail`.
- Read `id` from the route with `ActivatedRoute` and load the event from `EventService`.
- Show a large image, the artist, venue, date and price.
- If the event isn't found, show an "Event not found" message and a link back to the list.
- Add a "Back to all events" link.

**Done when:** `/events/2` shows the second event, and `/events/999` shows the not-found message.

### Task 4.8: Add to Cart button
- Add an **Add to Cart** button to the details page.
- When it is clicked, call `CartService.addToCart(event.id)`.
- Disable the button while the request is running so it can't be sent twice.
- When the request succeeds, show a short "Added to cart!" message. The header badge updates through `CartService`.
- When it fails, show an error message.

**Done when:** clicking the button raises the cart count, and the count is still correct after reloading the page.

### Task 4.9: Styling and responsive layout
- In `styles.css`, set the shared styles: font, colours and a centred content container.
- Lay out the event cards with CSS Grid, for example `repeat(auto-fill, minmax(260px, 1fr))`.
- On the details page, put the image and the details side by side on wide screens and stack them on narrow screens.
- Make images scale with `max-width: 100%`.

**Done when:** both pages look good at 375px (phone) and 1280px (desktop) wide.

---

## Phase 5: Testing

### Task 5.1: Backend API tests
- Install `jest` and `supertest` as dev dependencies in `/backend`.
- Export the Express app from `server.js` separately from `app.listen()` so the tests can use it.
- Use a separate test database, or an in-memory one (`:memory:`).
- Test the event routes (list, one event, 404, 400) and the cart routes (empty cart, add, add twice, invalid ID).

**Done when:** `npm test` in `/backend` passes.

### Task 5.2: Frontend unit tests
- Test `EventService` and `CartService` with `HttpTestingController`.
- Test that `EventListComponent` shows one card for each event.
- Test that clicking Add to Cart in `EventDetailComponent` calls `CartService.addToCart`.

**Done when:** `ng test` passes.

### Task 5.3: Manual test pass
Check each item in a browser:
- [ ] The list shows every event with its artist, venue, date, price and image.
- [ ] Clicking an event opens the correct details page.
- [ ] Add to Cart updates the badge and shows a confirmation.
- [ ] Adding the same event twice raises its quantity.
- [ ] The cart survives a page reload and a backend restart.
- [ ] An invalid event ID shows a friendly message.
- [ ] Deleting `tickets.db` and restarting seeds the data again.
- [ ] The pages work at phone and desktop widths.

---

## Phase 6: Beta Release (50 users)

### Task 6.1: Production build
- Build the frontend with `ng build`.
- Make Express serve the files from `frontend/dist/frontend/browser` and send `index.html` for any address that isn't under `/api`, so Angular routing works on reload.
- Add a root `"build"` script and a `"start"` script that runs the production server.

**Done when:** after `npm run build` and `npm start`, the whole app runs from `http://localhost:3000`.

### Task 6.2: Deploy for beta users
- Pick a host that keeps files between restarts, so the SQLite database isn't lost (for example a small virtual server, or a platform with a persistent disk).
- Set `NODE_ENV=production` and add `secure: true` to the cart cookie when the site uses HTTPS.
- Write down the deployment steps in the README.

**Done when:** the app is live at a public HTTPS address and the cart works there.

### Task 6.3: Write the README
- Describe the project, the required Node.js version, how to install and run it (`npm run install:all`, `npm run dev`), the API endpoints, how the cart cookie works and how to deploy.

**Done when:** a new developer can run the project by following only the README.

---

## Optional Stretch Tasks
- A cart page that lists the items and the total.
- Removing an item from the cart, or changing its quantity (`DELETE /api/cart/:eventId`).
- A simple feedback link or form for beta users.
