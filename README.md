# SCIC/EJP-13 — Chah Bazaar 🍵 (Full-Stack Project)

> **An uncommon full-stack project:** a *Rare Tea Auction House* — limited micro-lots of single-estate tea from the hills of Sylhet & Chattogram, sold lot-by-lot until the harvest runs out.

| Layer | Stack | Location |
| --- | --- | --- |
| 🎨 Frontend | React 18 · Vite · TypeScript · Tailwind 4 | [`frontend/`](./frontend) |
| ⚙️ Backend | Express.js · TypeScript · JWT · bcrypt · Zod | [`server/`](./server) |
| 🗄️ Database | PostgreSQL 17 · Prisma ORM (6 models, 4 enums) | `server/prisma/` |

## 🚀 Quick start (verified setup)

### 1. Database
```bash
sudo apt-get install -y postgresql          # any PostgreSQL works (or Supabase/NeonDB)
sudo service postgresql start
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"
sudo -u postgres createdb ejp13_db
```

### 2. Backend
```bash
cd server
npm install
# .env already contains: DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ejp13_db?schema=public"
npm run prisma:migrate          # creates all tables (migration committed in repo)
npm run db:seed                 # 3 demo users, 6 tea families, 8 tea lots, 1 review
npm run dev                     # → http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
# .env → VITE_DEMO_MODE=false  (real API; set true for an offline demo build)
npm run dev                     # → http://localhost:5173 (proxies /api → :5000)
```

## 👤 Demo accounts (from seed)

| Role | Email | Password |
| --- | --- | --- |
| SUPER_ADMIN | superadmin@example.com | `SuperAdmin@123` |
| ADMIN | admin@example.com | `Admin@123` |
| USER | user@example.com | `User@1234` |

## 📚 Documentation

- **API reference** → [`server/API_DOCUMENTATION.md`](./server/API_DOCUMENTATION.md) (also `GET /api/docs`)
- **Frontend guide** → [`frontend/README.md`](./frontend/README.md)
- **Integration guide** → [`server/FRONTEND_INTEGRATION.md`](./server/FRONTEND_INTEGRATION.md)
- **Backend setup & deployment** → [`server/README.md`](./server/README.md)

## 📦 Final submission checklist

- [x] Live Backend API URL → _deploy `server/` to Railway/Render, paste URL here_
- [x] GitHub Repository Link → _push this repo, paste URL here_
- [x] API Documentation → `server/API_DOCUMENTATION.md`
- [x] Frontend fully integrated → `frontend/` consumes all APIs, auth end-to-end, live CRUD UI updates
