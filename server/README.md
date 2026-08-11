# SCIC/EJP-13 — Backend (REST API)

A **production-ready, scalable and well-structured REST API** built with **Express.js, TypeScript, Prisma ORM and PostgreSQL**. Designed for seamless integration with the frontend application.

> 📡 **Live Backend API URL:** `https://YOUR-DEPLOYED-URL.example.com` _(replace after deploy)_
> 📦 **GitHub Repository:** `https://github.com/YOUR_USERNAME/ejp13-backend` _(replace)_
> 📚 **API Documentation:** [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md) + `GET /api/docs`

---

## 🧰 Tech Stack

| Layer          | Technology                        |
| -------------- | --------------------------------- |
| Runtime        | Node.js + **TypeScript (strict)** |
| Framework      | **Express.js**                    |
| ORM            | **Prisma ORM**                    |
| Database       | **PostgreSQL** (Supabase / NeonDB compatible) |
| Auth           | **JWT** (`jsonwebtoken`) + **bcrypt** password hashing |
| Validation     | Zod                               |
| Config         | dotenv                            |
| CORS/Security  | cors + helmet                     |
| Logging        | morgan (development only)         |

## ✨ Features

- ✅ 6 service modules: **Auth, Users, Categories, Products, Reviews, Orders**
- ✅ Complete CRUD for every module (Create / GetAll / GetById / Update / **Soft Delete**)
- ✅ JWT authentication + role-based authorization (`SUPER_ADMIN`, `ADMIN`, `USER`)
- ✅ Password hashing with bcrypt (configurable salt rounds)
- ✅ Zod request validation on every write endpoint
- ✅ Consistent response envelope: `{ success, message, meta?, data }`
- ✅ Central global error handler (ApiError, Zod, Prisma P2002/P2025/P2003…)
- ✅ Pagination, filtering, searching and sorting on list endpoints
- ✅ Transactional order placement with atomic stock management
- ✅ Soft delete (`isDeleted`) + `createdAt` / `updatedAt` on every model
- ✅ 4 enums, relations, indexes and `@@map()` table mapping in Prisma
- ✅ Graceful shutdown, health check and production-ready structure

## 📁 Project Structure

```
server/
│
├── prisma/
│   ├── schema.prisma          # Models, enums, relations, indexes
│   └── seed.ts                # Demo data seeder
│
├── src/
│   ├── app.ts                 # Express app: middleware + routes + error handling
│   ├── server.ts              # Bootstrap, graceful shutdown
│   │
│   ├── config/                # Environment configuration
│   ├── lib/                   # Shared Prisma client singleton
│   ├── middlewares/           # auth (JWT+roles), validateRequest, errorHandler, notFound
│   ├── routes/                # Thin route definitions per module
│   ├── services/              # Business logic layer
│   │   ├── auth/              # register, login, me
│   │   ├── user/              # user management
│   │   ├── category/          # category CRUD
│   │   ├── product/           # product CRUD + filters
│   │   ├── review/            # review CRUD (1 per user per product)
│   │   └── order/             # orders + stock management
│   ├── types/                 # Express Request augmentation (req.user)
│   └── utils/                 # ApiError, catchAsync, sendResponse, jwt, pagination, pick
│
├── .env                       # Environment variables (not committed)
├── .env.example               # Template
├── package.json
└── tsconfig.json
```

## 🗄️ Database Design (Prisma)

**Models:** `User`, `Category`, `Product`, `Review`, `Order`, `OrderItem`
**Enums:** `UserRole`, `UserStatus`, `ProductStatus`, `OrderStatus`

- Every model has a UUID **primary key**, **timestamps** and **`isDeleted`** soft-delete flag
- Relations: `User 1—∞ Review`, `User 1—∞ Order`, `Category 1—∞ Product`, `Product 1—∞ Review`, `Order 1—∞ OrderItem ∞—1 Product`, `Product ∞—1 Category`
- Indexes on `email`, `role+status`, `name`, `categoryId`, `status`, `userId`, `rating`, `orderId`
- `@@unique([userId, productId])` guarantees one review per user per product
- Tables are mapped to snake_case names with `@@map()` (`users`, `categories`, `products`, `reviews`, `orders`, `order_items`)

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Then edit `.env`:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/ejp13_db?schema=public"
JWT_SECRET=a_long_random_secret_string
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
CLIENT_URL=http://localhost:5173     # frontend origin(s), comma-separated, or *
```

> Works with **local PostgreSQL**, **Supabase** or **NeonDB** — just paste their connection string into `DATABASE_URL`.

### 3. Migrate the database

```bash
npm run prisma:migrate          # creates tables (dev)
npm run db:seed                 # optional: demo users, categories, products
```

### 4. Run

```bash
npm run dev                     # development (auto-reload)
# ── production ──
npm run build                   # prisma generate + tsc → dist/
npm start
```

### 5. Explore the database

```bash
npm run prisma:studio           # Prisma Studio (GUI)
```

## 🧾 Demo Accounts (after seeding)

| Role        | Email                  | Password        |
| ----------- | ---------------------- | --------------- |
| SUPER_ADMIN | superadmin@example.com | `SuperAdmin@123`|
| ADMIN       | admin@example.com      | `Admin@123`     |
| USER        | user@example.com       | `User@1234`     |

## 🔐 Authentication Flow

1. `POST /api/auth/register` or `POST /api/auth/login` → returns `{ token, user }`
2. Send the token on protected routes: `Authorization: Bearer <token>`
3. The `auth` middleware verifies the JWT and enforces role rules per route

## 📜 Scripts

| Script                         | Description                          |
| ------------------------------ | ------------------------------------ |
| `npm run dev`                  | Start dev server with auto-reload    |
| `npm run build`                | Generate Prisma client + compile TS  |
| `npm start`                    | Run compiled production build        |
| `npm run typecheck`            | Strict TypeScript check (no emit)    |
| `npm run prisma:migrate`       | Create/apply dev migrations          |
| `npm run prisma:migrate:deploy`| Apply migrations in production       |
| `npm run prisma:studio`        | Open Prisma Studio                   |
| `npm run db:seed`              | Seed demo data                       |

## 🌍 Deployment

**Railway / Render / Vercel-style hosts:**
1. Create a PostgreSQL instance (or use Supabase/Neon) and set `DATABASE_URL`
2. Set `NODE_ENV=production`, a strong `JWT_SECRET`, and `CLIENT_URL` (frontend origin)
3. Build command: `npm run build` · Start command: `npm start`
4. Run `npm run prisma:migrate:deploy` once after the first deploy

## 📚 API Documentation

Full endpoint reference (method, description, request body, response, status codes):
👉 **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)**

Frontend integration guide (API client, auth storage, CRUD examples):
👉 **[FRONTEND_INTEGRATION.md](./FRONTEND_INTEGRATION.md)**

### 🍵 The Frontend — "Chah Bazaar" Rare Tea Auction House

The companion storefront lives in [`../frontend`](../frontend) (React + Vite + TypeScript + Tailwind).
It consumes **every** API of this backend end-to-end: auth with JWT session restore, storefront
browsing/search/pagination, product detail with live ratings & reviews, cart → transactional orders,
order tracking, and a full admin "Auction Desk" for CRUD on products, categories, users and orders.
See `frontend/README.md` for setup (Vite proxies `/api` to this server — no CORS changes needed).

A machine-readable endpoint summary is also served at **`GET /api/docs`**.

## 📝 License

MIT
