# Concert Ticket Website: Prototype Requirements

## 1. Overview

Build a prototype website for selling concert tickets. Users can browse available concerts, view the details of an event, and add tickets to a shopping cart.

## 2. Technology Stack

| Layer    | Technology                                                 |
|----------|------------------------------------------------------------|
| Frontend | Plain HTML, CSS and JavaScript (no React, Angular or other frameworks) |
| Backend  | Node.js with Express                                       |
| Database | SQLite, for local data storage                             |
| Cart     | Browser cookies hold the current contents of the cart      |
| Images   | A placeholder image service (for example `https://picsum.photos` or `https://placehold.co`) |

## 3. Functional Requirements

### 3.1 Ticket Listing Page

- **FR-1:** Show a page that lists all available concert tickets.
- **FR-2:** Each ticket in the list shows:
  - Artist name
  - Venue name
  - Event date
  - Ticket price
  - A placeholder image
- **FR-3:** Each event in the list can be clicked and opens that event's details page.

### 3.2 Event Details Page

- **FR-4:** The details page shows the full information for the selected event: artist name, venue name, event date, ticket price and a placeholder image.
- **FR-5:** The details page has an **Add to Cart** button.
- **FR-6:** Pressing **Add to Cart** stores the ticket in the cart.
- **FR-7:** The user gets visible confirmation that the ticket was added, such as a message or an updated cart count.

### 3.3 Cart

- **FR-8:** The cart contents are stored in a cookie, so the cart survives page reloads and navigation.
- **FR-9:** The cart holds a reference to each ticket added (for example the event ID and quantity).

## 4. Data Requirements

### 4.1 Placeholder Data

- **DR-1:** Use made-up artist names and venue names. Do not use real artists or venues.
- **DR-2:** Use a placeholder image service for every image. Do not use real images.
- **DR-3:** Seed the database with sample events when the application first starts.

### 4.2 Suggested Database Schema (SQLite)

**Table: `events`**

| Column       | Type    | Notes                     |
|--------------|---------|---------------------------|
| `id`         | INTEGER | Primary key, autoincrement |
| `artist_name`| TEXT    | Fake artist name           |
| `venue_name` | TEXT    | Fake venue name            |
| `event_date` | TEXT    | ISO 8601 date (YYYY-MM-DD) |
| `price`      | REAL    | Ticket price               |
| `image_url`  | TEXT    | Placeholder image URL      |

### 4.3 Sample Placeholder Data

| Artist             | Venue                    | Date       | Price  |
|--------------------|--------------------------|------------|--------|
| The Neon Foxes     | Starlight Arena          | 2027-02-14 | $59.99 |
| Echo Valley        | The Velvet Hall          | 2027-03-05 | $45.00 |
| Midnight Lanterns  | Riverside Amphitheater   | 2027-03-22 | $75.50 |
| Crystal Static     | Copperleaf Theater       | 2027-04-10 | $39.99 |
| Solar Drift        | Harbor Lights Pavilion   | 2027-05-01 | $89.00 |
| Ruby & The Wanderers | Maple Grove Stadium    | 2027-05-18 | $65.00 |

## 5. Suggested API Endpoints (Express)

| Method | Endpoint          | Description                                   |
|--------|-------------------|-----------------------------------------------|
| GET    | `/api/events`     | Return all available events                   |
| GET    | `/api/events/:id` | Return the details of one event               |
| GET    | `/api/cart`       | Return the cart contents read from the cookie |
| POST   | `/api/cart`       | Add a ticket to the cart and update the cookie |

## 6. Suggested Pages

| Page            | Path                     | Purpose                    |
|-----------------|--------------------------|----------------------------|
| Ticket listing  | `/` or `/index.html`     | List all available events  |
| Event details   | `/event.html?id=<id>`    | Show one event and the Add to Cart button |

## 7. Suggested Project Structure

```
concert-tickets/
├── package.json
├── server.js          # Express server and API routes
├── db.js              # SQLite setup and seed data
├── tickets.db         # SQLite database file (created at startup)
└── public/
    ├── index.html     # Ticket listing page
    ├── event.html     # Event details page
    ├── css/
    │   └── styles.css
    └── js/
        ├── main.js    # Listing page logic
        └── event.js   # Details page and Add to Cart logic
```

## 8. Non-Functional Requirements

- **NFR-1:** The application runs locally with `npm install` followed by `npm start`.
- **NFR-2:** No frontend frameworks or libraries (React, Angular, Vue and so on).
- **NFR-3:** The layout is simple, clean and usable on desktop and mobile screens.
- **NFR-4:** This is a prototype: no payment processing, user accounts or checkout is required.

## 9. Out of Scope

- Payment and checkout
- User registration and login
- Ticket inventory limits and seat selection
- Removing items from the cart (optional, not required)
