This repository contains a Next.js frontend and a separate Express API backend.

## Getting Started

Install dependencies from the repository root:

```bash
npm run dev
# or
npm install
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Start the backend and frontend in separate terminals:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

The frontend is available at http://localhost:3000 and the API listens on http://localhost:4000. Next.js proxies `/api/*` requests to Express, so the browser uses same-origin API paths and session cookies.

Set `DATABASE_URL` and `SESSION_SECRET` in the root `.env` file. Set `ADMIN_EMAIL` to enable the configured administrator account. `BACKEND_URL` can override the Express URL for the frontend proxy, and `BACKEND_PORT` can change the Express listen port.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
## Build and run

```bash
npm run build
```

Run the backend in one terminal:

```bash
npm run start:backend
```

Run the frontend in another terminal:

```bash
npm run start
```

The Next.js UI lives in `frontend/`. Express routes, session handling, and Prisma database access live in `backend/`.
Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
