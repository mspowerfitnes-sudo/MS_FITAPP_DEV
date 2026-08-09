# MS Fitness Gym — React, Node.js & MongoDB

This project contains a Vite/React customer site and admin dashboard, plus a Node.js/Express API backed by MongoDB.

## Run locally

1. Start MongoDB with Docker:

   ```bash
   docker compose up -d mongo
   ```

   Or set `MONGODB_URI` in `server/.env` to a MongoDB Atlas connection string. If no URI is set, the API automatically starts a temporary local MongoDB instance for testing; its data resets when the API stops.

2. Copy `server/.env.example` to `server/.env` and set a strong `JWT_SECRET`.
3. Install packages with `pnpm install`.
4. In separate terminals, start the API and React app:

   ```bash
   pnpm --filter server dev
   pnpm --filter client dev
   ```

   Open `http://127.0.0.1:5173/`. The admin dashboard is at `/admin`.

## Core functionality

- Customer registration for Monthly, 3 Months, 6 Months, and Yearly plans, with a date-of-joining field.
- Duplicate WhatsApp-number protection at database level.
- JWT-protected admin dashboard with search, membership history, manual member creation, and renewals.
- Daily scheduled check for memberships expiring in seven days.
- WhatsApp Cloud API adapter. Without credentials it safely logs a preview; set the WhatsApp variables in `server/.env` to send actual template messages.

## Initial admin account

The API creates the account from `ADMIN_EMAIL` and `ADMIN_PASSWORD` when it starts for the first time. The development defaults are:

- `admin@msfitness.local`
- `MSFitness@2026`

Change these before hosting.
