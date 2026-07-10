# CampusBite — Smart Canteen Management System (SKPFGC, Mysuru)

Full-stack pnpm monorepo: React + Vite frontend, Express + Drizzle ORM backend, PostgreSQL database.

## Prerequisites
- Node.js 20+
- pnpm (`npm install -g pnpm`)
- A PostgreSQL database (local or hosted, e.g. Neon, Supabase, Railway)

## 1. Install dependencies
```bash
pnpm install
```

## 2. Configure environment variables
Create a `.env` file in the project root (and/or in `artifacts/api-server`) with:
```
DATABASE_URL=postgres://user:password@host:port/dbname
```

## 3. Set up the database
Push the schema to your database:
```bash
pnpm --filter @workspace/db run push
```

Seed demo data (menu items + demo accounts):
```bash
pnpm --filter @workspace/db run seed
```

Demo accounts created by the seed script:
- Admin:   admin@campusbite.com / admin123
- Staff:   staff@campusbite.com / staff123
- Student: student@campusbite.com / student123

## 4. Run the app (development)
Start the API server:
```bash
pnpm --filter @workspace/api-server run dev
```

In a separate terminal, start the frontend:
```bash
pnpm --filter @workspace/campusbite run dev
```

The frontend will be available at the port Vite prints (typically http://localhost:5173 or the `PORT` env var if set), and will proxy API requests to the API server.

## 5. Key features
- **Students**: Browse menu, add to cart, place orders, pay via campus wallet, track order status, view digital token, leave feedback.
- **Staff**: View incoming orders, update status (waiting → preparing → ready → completed).
- **Admin**: Manage menu items, view order statistics, manage wallet top-ups.
- **Display screen**: Public token display board at `/display` showing "Ready for pickup" orders.

## Project structure
```
artifacts/
  campusbite/       # React + Vite frontend
  api-server/       # Express + Drizzle backend
  mockup-sandbox/   # Component preview sandbox (dev tool, optional)
lib/
  db/               # Drizzle schema + migrations
  api-spec/         # OpenAPI spec (source of truth for API contracts)
  api-client-react/ # Generated API client + React Query hooks (Orval)
```

## Regenerating the API client (if you change the OpenAPI spec)
```bash
pnpm --filter @workspace/api-spec run codegen
```

## Notes
- Authentication uses session cookies (express-session) with SHA-256 password hashing — no third-party auth provider required.
- If deploying, ensure `DATABASE_URL` and a `SESSION_SECRET` are set as environment variables in your hosting platform.
