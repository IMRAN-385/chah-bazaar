# SCIC/EJP-13 — Frontend Integration Guide

This backend is built to be consumed by the frontend application end-to-end. Below is a complete, copy-paste-ready integration kit.

## 1. Environment

In the **frontend** project (e.g. Vite/React):

```env
# .env.local
VITE_API_BASE_URL=http://localhost:5000/api
```

In the **backend** `.env`, allow the frontend origin:

```env
CLIENT_URL=http://localhost:5173        # multiple origins: comma-separated
```

CORS is configured with `credentials: true`, and every protected endpoint expects:

```
Authorization: Bearer <token>
```

## 2. API client (fetch, framework-agnostic)

`src/lib/api.ts`

```ts
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

export function getToken(): string | null {
  return localStorage.getItem('ejp13_token');
}
export function setToken(token: string): void {
  localStorage.setItem('ejp13_token', token);
}
export function clearToken(): void {
  localStorage.removeItem('ejp13_token');
}

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: { page: number; limit: number; total: number; totalPage: number };
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<ApiResponse<T>> {
  const { auth = false, headers, ...rest } = options;

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(auth ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...headers,
    },
  });

  const json = await res.json().catch(() => null);

  if (!res.ok || !json?.success) {
    // Token expired → force re-login
    if (res.status === 401 && auth) clearToken();
    throw new ApiError(res.status, json?.message ?? 'Request failed');
  }
  return json as ApiResponse<T>;
}
```

## 3. Auth — end-to-end

```ts
// login + persist session
const res = await api<{ token: string; user: User }>('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password }),
});
setToken(res.data.token);
setCurrentUser(res.data.user);        // e.g. Redux/Context/state

// on app boot — restore session
try {
  const me = await api<User>('/auth/me', { auth: true });
  setCurrentUser(me.data);
} catch {
  clearToken();
}

// logout
clearToken();
```

## 4. CRUD examples (UI updates in real time)

```ts
// CREATE product (admin form submit)
const created = await api<Product>('/products', {
  method: 'POST', auth: true,
  body: JSON.stringify(form),
});
setProducts((prev) => [created.data, ...prev]);   // UI updates instantly

// READ products (storefront with search + pagination)
const { data, meta } = await api<Product[]>(
  `/products?searchTerm=${q}&page=${page}&limit=8&sortBy=createdAt&sortOrder=desc`,
);

// UPDATE category
const updated = await api<Category>(`/categories/${id}`, {
  method: 'PATCH', auth: true,
  body: JSON.stringify({ title: 'New title' }),
});
setCategories((prev) => prev.map((c) => (c.id === id ? updated.data : c)));

// DELETE (soft) product
await api(`/products/${id}`, { method: 'DELETE', auth: true });
setProducts((prev) => prev.filter((p) => p.id !== id));

// PLACE ORDER (checkout)
const order = await api<Order>('/orders', {
  method: 'POST', auth: true,
  body: JSON.stringify({ items: cart.map((i) => ({ productId: i.id, quantity: i.qty })) }),
});
clearCart();
navigate(`/orders/${order.data.id}`);

// REVIEW a product
await api('/reviews', {
  method: 'POST', auth: true,
  body: JSON.stringify({ productId, rating, comment }),
});
```

## 5. Suggested frontend routes ↔ backend mapping

| Frontend page      | Backend endpoints used                                              |
| ------------------ | ------------------------------------------------------------------- |
| `/login`, `/register` | `POST /auth/login`, `POST /auth/register`, `GET /auth/me`       |
| `/` (storefront)   | `GET /categories`, `GET /products`                                  |
| `/products/:id`    | `GET /products/:id`, `GET /reviews?productId=…`, `POST /reviews`    |
| `/cart`, `/checkout` | `POST /orders`                                                    |
| `/orders`, `/orders/:id` | `GET /orders`, `GET /orders/:id`, `DELETE /orders/:id`      |
| Admin dashboard    | all `POST/PATCH/DELETE` endpoints + `GET /users`                    |

## 6. Error handling pattern

```ts
try {
  await api('/orders', { method: 'POST', auth: true, body: JSON.stringify(payload) });
} catch (err) {
  if (err instanceof ApiError) {
    // err.status → 400 validation, 401 re-login, 403 no permission, 409 duplicate…
    showToast(err.message);
  }
}
```

Every response follows `{ success, message, data, meta? }`, so the UI layer can rely on one stable contract across all 6 modules.
