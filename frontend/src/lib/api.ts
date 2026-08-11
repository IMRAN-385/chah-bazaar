/**
 * Unified API client for Chah Bazaar.
 *
 * - Real mode (VITE_DEMO_MODE=false): fetches the Express backend through
 *   the same-origin `/api` proxy (Vite dev server) — no CORS pain.
 * - Demo mode (VITE_DEMO_MODE=true): serves the identical contract from an
 *   in-browser data store so the whole experience works without a database.
 */
import type {
  ApiResponse,
  AuthResponse,
  Category,
  Meta,
  Order,
  OrderStatus,
  Product,
  ProductListParams,
  ProductStatus,
  Review,
  User,
  UserRole,
  UserStatus,
} from '../types';
import { ClientError, mockApi } from './demoDb';

export { ClientError };

const DEMO = (import.meta.env.VITE_DEMO_MODE ?? 'true') !== 'false';
const TOKEN_KEY = 'chah-bazaar-token';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

const buildQuery = (params: object): string => {
  const entries = Object.entries(params as Record<string, unknown>).filter(
    ([, value]) => value !== undefined && value !== null && value !== '',
  );
  if (entries.length === 0) return '';
  return `?${entries.map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`).join('&')}`;
};

/** Real HTTP call with the shared response envelope. */
async function http<T>(path: string, init: RequestInit = {}, auth = false): Promise<T> {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  let json: ApiResponse<T> | null = null;
  try {
    json = (await res.json()) as ApiResponse<T>;
  } catch {
    /* non-JSON failure */
  }

  if (!res.ok || !json || json.success === false) {
    if (res.status === 401 && auth) clearToken();
    throw new ClientError(res.status, json?.message ?? `Request failed (${res.status})`);
  }
  return json.data;
}

type ListResult<T> = { data: T[]; meta: Meta };

export const api = {
  auth: {
    async register(payload: { name: string; email: string; password: string; contactNo?: string }): Promise<AuthResponse> {
      if (DEMO) return mockApi.register(payload);
      return http<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    },
    async login(payload: { email: string; password: string }): Promise<AuthResponse> {
      if (DEMO) return mockApi.login(payload);
      return http<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
    },
    async me(): Promise<User> {
      if (DEMO) return mockApi.me(getToken() ?? '');
      return http<User>('/auth/me', {}, true);
    },
  },

  categories: {
    async list(params: { searchTerm?: string; page?: number; limit?: number } = {}): Promise<ListResult<Category>> {
      if (DEMO) return mockApi.listCategories(params);
      const json = await http<Category[]>(`/categories${buildQuery(params)}`, {}, false);
      return { data: json, meta: { page: 1, limit: 50, total: json.length, totalPage: 1 } };
    },
    async create(payload: { title: string; description?: string; image?: string }): Promise<Category> {
      if (DEMO) return mockApi.createCategory(getToken() ?? '', payload);
      return http<Category>('/categories', { method: 'POST', body: JSON.stringify(payload) }, true);
    },
    async update(id: string, payload: Partial<{ title: string; description: string; image: string; isActive: boolean }>): Promise<Category> {
      if (DEMO) return mockApi.updateCategory(getToken() ?? '', id, payload);
      return http<Category>(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, true);
    },
    async remove(id: string): Promise<{ id: string }> {
      if (DEMO) return mockApi.deleteCategory(getToken() ?? '', id);
      return http<{ id: string }>(`/categories/${id}`, { method: 'DELETE' }, true);
    },
  },

  products: {
    async list(params: ProductListParams = {}): Promise<ListResult<Product>> {
      if (DEMO) return mockApi.listProducts(params);
      const json = await http<Product[]>(`/products${buildQuery(params)}`);
      return { data: json, meta: { page: params.page ?? 1, limit: params.limit ?? 9, total: json.length, totalPage: 1 } };
    },
    async get(id: string): Promise<Product> {
      if (DEMO) return mockApi.getProduct(id);
      return http<Product>(`/products/${id}`);
    },
    async create(payload: { name: string; description?: string; price: number; stock: number; image?: string; categoryId: string; status?: ProductStatus }): Promise<Product> {
      if (DEMO) return mockApi.createProduct(getToken() ?? '', payload);
      return http<Product>('/products', { method: 'POST', body: JSON.stringify(payload) }, true);
    },
    async update(id: string, payload: Partial<{ name: string; description: string; price: number; stock: number; image: string; categoryId: string; status: ProductStatus }>): Promise<Product> {
      if (DEMO) return mockApi.updateProduct(getToken() ?? '', id, payload);
      return http<Product>(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, true);
    },
    async remove(id: string): Promise<{ id: string }> {
      if (DEMO) return mockApi.deleteProduct(getToken() ?? '', id);
      return http<{ id: string }>(`/products/${id}`, { method: 'DELETE' }, true);
    },
  },

  reviews: {
    async list(params: { productId?: string; page?: number; limit?: number } = {}): Promise<ListResult<Review>> {
      if (DEMO) return mockApi.listReviews(params);
      const json = await http<Review[]>(`/reviews${buildQuery(params)}`);
      return { data: json, meta: { page: params.page ?? 1, limit: params.limit ?? 10, total: json.length, totalPage: 1 } };
    },
    async create(payload: { productId: string; rating: number; comment?: string }): Promise<Review> {
      if (DEMO) return mockApi.createReview(getToken() ?? '', payload);
      return http<Review>('/reviews', { method: 'POST', body: JSON.stringify(payload) }, true);
    },
  },

  orders: {
    async create(payload: { items: { productId: string; quantity: number }[] }): Promise<Order> {
      if (DEMO) return mockApi.createOrder(getToken() ?? '', payload);
      return http<Order>('/orders', { method: 'POST', body: JSON.stringify(payload) }, true);
    },
    async list(params: { status?: string; page?: number; limit?: number } = {}): Promise<ListResult<Order>> {
      if (DEMO) return mockApi.listOrders(getToken() ?? '', params);
      const json = await http<Order[]>(`/orders${buildQuery(params)}`, {}, true);
      return { data: json, meta: { page: params.page ?? 1, limit: params.limit ?? 10, total: json.length, totalPage: 1 } };
    },
    async updateStatus(id: string, status: OrderStatus): Promise<Order> {
      if (DEMO) return mockApi.updateOrderStatus(getToken() ?? '', id, status);
      return http<Order>(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, true);
    },
    async remove(id: string): Promise<{ id: string }> {
      if (DEMO) return mockApi.deleteOrder(getToken() ?? '', id);
      return http<{ id: string }>(`/orders/${id}`, { method: 'DELETE' }, true);
    },
  },

  users: {
    async list(params: { searchTerm?: string; role?: UserRole; status?: UserStatus; page?: number; limit?: number } = {}): Promise<ListResult<User>> {
      if (DEMO) return mockApi.listUsers(getToken() ?? '', params);
      const json = await http<User[]>(`/users${buildQuery(params)}`, {}, true);
      return { data: json, meta: { page: params.page ?? 1, limit: params.limit ?? 10, total: json.length, totalPage: 1 } };
    },
    async update(id: string, payload: Partial<{ name: string; role: UserRole; status: UserStatus; contactNo: string; profileImage: string; password: string }>): Promise<User> {
      if (DEMO) return mockApi.updateUser(getToken() ?? '', id, payload);
      return http<User>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, true);
    },
    async remove(id: string): Promise<{ id: string }> {
      if (DEMO) return mockApi.deleteUser(getToken() ?? '', id);
      return http<{ id: string }>(`/users/${id}`, { method: 'DELETE' }, true);
    },
  },
};

export const isDemoMode = (): boolean => DEMO;
