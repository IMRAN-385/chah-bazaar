# SCIC/EJP-13 — API Documentation

**Base URL:** `http://localhost:5000/api` _(or your live deploy URL)_

## Conventions

- **Auth:** protected endpoints require `Authorization: Bearer <token>`
- **Content type:** `application/json`
- **Roles:** `SUPER_ADMIN` > `ADMIN` > `USER`

### Success response (consistent for every endpoint)

```json
{
  "success": true,
  "message": "Product retrieved successfully",
  "data": { },
  "meta": { "page": 1, "limit": 10, "total": 42, "totalPage": 5 }
}
```
`meta` is present only on list endpoints.

### Error response

```json
{
  "success": false,
  "message": "Validation error",
  "errorMessages": [{ "path": "body.email", "message": "Invalid email address" }]
}
```

### Common query params (all list endpoints)

| Param       | Default     | Description                          |
| ----------- | ----------- | ------------------------------------ |
| `page`      | `1`         | Page number                          |
| `limit`     | `10`        | Items per page (max 100)             |
| `sortBy`    | `createdAt` | Field to sort by                     |
| `sortOrder` | `desc`      | `asc` or `desc`                      |

### Common status codes

| Code | Meaning                                   |
| ---- | ----------------------------------------- |
| 200  | OK                                        |
| 201  | Created                                   |
| 400  | Validation / business-rule error          |
| 401  | Missing or invalid token / credentials    |
| 403  | Forbidden (role or ownership)             |
| 404  | Resource not found                        |
| 409  | Conflict (duplicate unique value)         |
| 500  | Unexpected server error                   |
| 503  | Database unreachable                      |

---

## 1. Auth — `/api/auth`

### 1.1 Register
`POST /api/auth/register` · **Public**

Creates a new `USER` account. Password is hashed with bcrypt. Returns a JWT.

**Request body**
```json
{
  "name": "Ayesha Rahman",
  "email": "ayesha@example.com",
  "password": "secret123",
  "contactNo": "+8801712345678",
  "profileImage": "https://example.com/avatar.png"
}
```
`contactNo`, `profileImage` are optional.

**Response `201`**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOi...",
    "user": { "id": "uuid", "name": "Ayesha Rahman", "email": "ayesha@example.com", "role": "USER", "status": "ACTIVE" }
  }
}
```
**Errors:** `400` validation · `409` email already exists

### 1.2 Login
`POST /api/auth/login` · **Public**

**Request body**
```json
{ "email": "ayesha@example.com", "password": "secret123" }
```

**Response `200`** — `{ token, user }` (same shape as register)
**Errors:** `400` validation · `401` invalid credentials · `403` blocked/inactive account · `404` no account with this email

### 1.3 My Profile
`GET /api/auth/me` · **Private** (any role)

**Response `200`**
```json
{ "success": true, "message": "Profile retrieved successfully",
  "data": { "id": "uuid", "name": "...", "email": "...", "role": "USER", "status": "ACTIVE", "_count": { "reviews": 1, "orders": 2 } } }
```
**Errors:** `401`

---

## 2. Users — `/api/users`

### 2.1 Get All Users
`GET /api/users` · **ADMIN, SUPER_ADMIN**

Filters: `searchTerm` (name/email), `role`, `status` + pagination params.

**Response `200`**
```json
{ "success": true, "message": "Users retrieved successfully",
  "meta": { "page": 1, "limit": 10, "total": 3, "totalPage": 1 },
  "data": [{ "id": "uuid", "name": "Demo User", "email": "user@example.com", "role": "USER", "status": "ACTIVE" }] }
```

### 2.2 Get User by ID
`GET /api/users/:id` · **ADMIN, SUPER_ADMIN**

**Response `200`** — single user with `_count` of reviews/orders · **Errors:** `404`

### 2.3 Update User
`PATCH /api/users/:id` · **Private**

Rules: users may update their own basic fields; only `ADMIN`/`SUPER_ADMIN` may change `status`; only `SUPER_ADMIN` may change `role` (never of another SUPER Admin).

**Request body** (all optional, at least one required)
```json
{ "name": "New Name", "contactNo": "+8801711111111", "profileImage": "https://...", "password": "newSecret123", "status": "BLOCKED", "role": "ADMIN" }
```

**Response `200`** — updated user (password never returned) · **Errors:** `400` `401` `403` `404`

### 2.4 Delete User (soft)
`DELETE /api/users/:id` · **ADMIN, SUPER_ADMIN**

Sets `isDeleted = true` (record retained). Super admins cannot be deleted.

**Response `200`** — `{ "data": { "id": "..." } }` · **Errors:** `403` `404`

---

## 3. Categories — `/api/categories`

### 3.1 Create Category
`POST /api/categories` · **ADMIN, SUPER_ADMIN**

**Request body**
```json
{ "title": "Electronics", "description": "Phones, laptops...", "image": "https://...", "isActive": true }
```
Only `title` is required.

**Response `201`** — created category · **Errors:** `400` `409` duplicate title

### 3.2 Get All Categories
`GET /api/categories` · **Public**

Filters: `searchTerm` (title/description), `isActive` (`true|false`) + pagination.

**Response `200`** — categories with `_count.products`

### 3.3 Get Category by ID
`GET /api/categories/:id` · **Public**

**Response `200`** — category including its active products (id, name, price, stock, image, status) · **Errors:** `404`

### 3.4 Update Category
`PATCH /api/categories/:id` · **ADMIN, SUPER_ADMIN**

**Request body** — any of `title`, `description`, `image`, `isActive` (at least one)

**Response `200`** — updated category · **Errors:** `400` `404` `409`

### 3.5 Delete Category (soft)
`DELETE /api/categories/:id` · **ADMIN, SUPER_ADMIN**

Refused (`400`) while active products still reference the category.

**Response `200`** — `{ "data": { "id": "..." } }` · **Errors:** `400` `404`

---

## 4. Products — `/api/products`

### 4.1 Create Product
`POST /api/products` · **ADMIN, SUPER_ADMIN**

**Request body**
```json
{
  "name": "Wireless Headphones",
  "description": "Noise-cancelling over-ear headphones",
  "price": 129.99,
  "stock": 25,
  "image": "https://example.com/headphones.png",
  "categoryId": "uuid-of-category",
  "status": "AVAILABLE"
}
```
`name`, `price`, `stock`, `categoryId` required. If `stock = 0`, status defaults to `OUT_OF_STOCK`.

**Response `201`** — product with its category · **Errors:** `400` `404` bad category

### 4.2 Get All Products
`GET /api/products` · **Public**

Filters: `searchTerm` (name/description), `categoryId`, `status` (`AVAILABLE|OUT_OF_STOCK|DISCONTINUED`), `minPrice`, `maxPrice` + pagination. Sort example: `?sortBy=price&sortOrder=asc`.

**Response `200`**
```json
{ "success": true, "message": "Products retrieved successfully",
  "meta": { "page": 1, "limit": 10, "total": 6, "totalPage": 1 },
  "data": [{ "id": "uuid", "name": "...", "price": 129.99, "stock": 25, "status": "AVAILABLE",
             "category": { "id": "uuid", "title": "Electronics" }, "_count": { "reviews": 1 } }] }
```

### 4.3 Get Product by ID
`GET /api/products/:id` · **Public**

**Response `200`** — product + category + non-deleted reviews (with reviewer) + `averageRating` + `reviewCount` · **Errors:** `404`

### 4.4 Update Product
`PATCH /api/products/:id` · **ADMIN, SUPER_ADMIN**

**Request body** — any product field (at least one). Changing `stock` to `0` auto-switches status to `OUT_OF_STOCK`.

**Response `200`** · **Errors:** `400` `404`

### 4.5 Delete Product (soft)
`DELETE /api/products/:id` · **ADMIN, SUPER_ADMIN**

**Response `200`** — `{ "data": { "id": "..." } }` · **Errors:** `404`

---

## 5. Reviews — `/api/reviews`

### 5.1 Create Review
`POST /api/reviews` · **Private** (any role)

One review per user per product. A previously deleted review is revived on re-submit.

**Request body**
```json
{ "productId": "uuid-of-product", "rating": 5, "comment": "Excellent quality!" }
```
`productId` + `rating` (integer 1–5) required; `comment` optional.

**Response `201`** — review with user + product summary
**Errors:** `400` `404` product missing · `409` already reviewed

### 5.2 Get All Reviews
`GET /api/reviews` · **Public**

Filters: `productId`, `rating` (1–5) + pagination.

**Response `200`** — reviews with `user { id, name, profileImage }` and `product { id, name }`

### 5.3 Get Review by ID
`GET /api/reviews/:id` · **Public** · **Errors:** `404`

### 5.4 Update Review
`PATCH /api/reviews/:id` · **Private** — author only

**Request body** — `rating` and/or `comment` (at least one)

**Response `200`** · **Errors:** `400` `401` `403` not your review · `404`

### 5.5 Delete Review (soft)
`DELETE /api/reviews/:id` · **Private** — author or ADMIN/SUPER_ADMIN

**Response `200`** — `{ "data": { "id": "..." } }` · **Errors:** `403` `404`

---

## 6. Orders — `/api/orders`

### 6.1 Place Order
`POST /api/orders` · **Private** (any role)

Executed in a **transaction**: validates products & stock, computes total server-side, creates order + items, decrements stock atomically.

**Request body**
```json
{
  "items": [
    { "productId": "uuid-1", "quantity": 2 },
    { "productId": "uuid-2", "quantity": 1 }
  ]
}
```

**Response `201`**
```json
{ "success": true, "message": "Order placed successfully",
  "data": { "id": "uuid", "totalAmount": 389.98, "status": "PENDING",
            "items": [{ "productId": "uuid-1", "quantity": 2, "price": 129.99, "product": { "id": "uuid-1", "name": "..." } }],
            "user": { "id": "uuid", "name": "...", "email": "..." } } }
```
**Errors:** `400` duplicate product / insufficient stock · `404` product missing

### 6.2 Get All Orders
`GET /api/orders` · **Private**

- `USER` → only their own orders
- `ADMIN`/`SUPER_ADMIN` → all orders; optional filter `userId`, plus `status` (`PENDING|PROCESSING|SHIPPED|DELIVERED|CANCELLED`) + pagination

**Response `200`** — orders with items + product summaries + user

### 6.3 Get Order by ID
`GET /api/orders/:id` · **Private** — owner or admin · **Errors:** `403` `404`

### 6.4 Update Order Status
`PATCH /api/orders/:id/status` · **ADMIN, SUPER_ADMIN**

**Request body**
```json
{ "status": "SHIPPED" }
```
Setting `CANCELLED` restores product stock automatically. Cancelled orders cannot be transitioned again.

**Response `200`** — updated order · **Errors:** `400` `404`

### 6.5 Delete Order (soft)
`DELETE /api/orders/:id` · **Private** — owner or admin

Owners cannot delete `DELIVERED` orders. Non-shipped orders are restocked; the order is marked `CANCELLED` + `isDeleted`.

**Response `200`** · **Errors:** `400` `403` `404`

---

## 7. System Endpoints

| Method | Path        | Description                                  |
| ------ | ----------- | -------------------------------------------- |
| GET    | `/`         | API info (stack, modules)                    |
| GET    | `/health`   | Health check (status, uptime, environment)   |
| GET    | `/api/docs` | Machine-readable endpoint summary            |
