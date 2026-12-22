# WellTrack - Symptom & Wellness Tracker
## Requirements Document

**Timeline:** 12 Weeks  
**Target:** 50 Beta Users  
**Stack:** Angular + Node.js/Express + SQLite

---

## Overview

Generate a prototype of a website for selling concert tickets.

I want a page that lists available concert tickets.

That ticket information should include the artist name, venue name, event date, and ticket price.

Make up fake artist and venue names to use as placeholders and use a placeholder image service instead of real images.

If an event is clicked, show a details page.

That details page should have an add to cart button, and when that's pressed, the page should store that ticket in a cart.

Use a simple SQLite database for local storage and cookies to store the current contents of the cart.

Use HTML, CSS, and JavaScript, frameworks like Angular.  Use Node.js/Express for the backend.

Create monorepo structure with /backend and /frontend directories.

---

## Tech Stack

- **Frontend:** Angular with TypeScript
- **Backend:** Node.js + Express
- **Database:** SQLite

---

## Data Model

### Events

```
Event
  - id (integer)
  - artist_name (text)
  - venue_name (text)
  - event_date (text)
  - price (real)
  - image_url (text)
```

---
