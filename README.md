# Concert Tickets

A prototype website for browsing concerts and adding tickets to a cart.

- **Frontend:** Angular (`/frontend`)
- **Backend:** Node.js + Express (`/backend`)
- **Database:** SQLite, using the built-in `node:sqlite` module

## Requirements

- Node.js 22.13 or later

## Getting started

```bash
npm run install:all   # install dependencies in the root, backend and frontend
npm run dev           # start the backend (port 3000) and frontend (port 4200) together
```

Then open http://localhost:4200.

## Project structure

```
├── package.json   # root scripts that run both apps
├── backend/       # Express API
└── frontend/      # Angular app
```

See [Documents/Requirements1.md](Documents/Requirements1.md) and [Documents/Tasks1.md](Documents/Tasks1.md) for the requirements and the task plan.
