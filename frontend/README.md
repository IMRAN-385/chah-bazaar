# Chah Bazaar 🍵 — Frontend

**An uncommon project for SCIC/EJP-13:** a *Rare Tea Auction House* storefront — limited micro-lots of single-estate tea from the hills of Sylhet & Chattogram, sold lot-by-lot until the harvest runs out.

Fully integrated with the [`server/`](../server) backend (Express + TypeScript + Prisma + PostgreSQL).

![stack](https://img.shields.io/badge/React-18-61dafb) ![vite](https://img.shields.io/badge/Vite-5-purple) ![ts](https://img.shields.io/badge/TypeScript-5-blue) ![tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8)

---

## ✨ Features (end-to-end with the backend)

| Area | What works |
| --- | --- |
| 🔐 Auth | Register, login, JWT session restore (`GET /api/auth/me`), role-aware navbar |
| 🍃 Storefront | Hero, category browsing, product search/filter/sort/pagination (`GET /api/products`, `GET /api/categories`) |
| 🫖 Product page | Detail with live average rating, stock, quantity picker, tasting-note reviews (`GET /api/products/:id`, `POST /api/reviews`) |
| 🧺 Cart & checkout | Persistent basket → transactional order (`POST /api/orders`, stock decremented atomically) |
| 📦 Orders | My orders with live status; owners can cancel (`GET /api/orders`, `DELETE /api/orders/:id`) |
| 🏛️ Auction Desk (admin) | Full CRUD for tea lots & families, user role/status management, order status pipeline (`POST/PATCH/DELETE /api/products`, `/api/categories`, `/api/users`, `/api/orders/:id/status`) |
| 🎨 UX | Tailwind 4 chai/leaf theme, toasts, modals, 2-step delete confirms, empty states, loading spinners |

## 🚀 Getting started

```bash
cd frontend
npm install
npm run dev          # → http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:5000` (the Express backend), so the frontend uses same-origin relative URLs — no CORS configuration needed in development.

## 🔌 Real API vs Demo mode

`frontend/.env`:

```env
# true  → everything runs in-browser against a mirror of the backend (no DB needed)
# false → consumes the real Express + Prisma + PostgreSQL API
VITE_DEMO_MODE=false
```

- **Demo mode (`true`, default here):** the exact same API contract is served from an in-browser data store — perfect for previews and demos when the database isn't connected. All CRUD, auth, orders and stock rules behave like the real backend and persist in `localStorage`.
- **Real mode (`false`):** with the backend running + database migrated & seeded (`npm run prisma:migrate && npm run db:seed` in `server/`), flip the flag and the app consumes every real endpoint.

## 👤 Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| USER | `user@example.com` | `User@1234` |
| ADMIN | `admin@example.com` | `Admin@123` |
| SUPER_ADMIN | `superadmin@example.com` | `SuperAdmin@123` |

## 📁 Structure

```
frontend/
├── public/images/        # generated brand & product photography
├── src/
│   ├── App.tsx           # routes + layout
│   ├── main.tsx
│   ├── index.css         # Tailwind 4 theme (chai/leaf palette)
│   ├── components/       # Navbar, Footer, ProductCard, ProtectedRoute, ui kit
│   ├── context/          # AuthContext, CartContext, ToastContext
│   ├── lib/
│   │   ├── api.ts        # unified API client (real ⇄ demo switch)
│   │   ├── demoDb.ts     # in-browser backend mirror for demo mode
│   │   └── format.ts
│   ├── pages/            # Home, Shop, ProductDetail, Cart, Orders, Admin, Login, Register
│   └── types/            # shared DTO types matching the backend
└── vite.config.ts        # /api → localhost:5000 proxy
```

## 🏗️ Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server with HMR + API proxy |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | Strict TypeScript check |

## 🌍 Deployment

`npm run build` → deploy `dist/` to Vercel/Netlify/Cloudflare Pages. Set `VITE_DEMO_MODE=false` at build time and point `/api` to your live backend URL (rewrite/proxy rule on the host, or set `VITE_API_BASE_URL` and update `api.ts`).
