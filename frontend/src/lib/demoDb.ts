/**
 * Demo-mode data store.
 * Mirrors the Express + Prisma backend behaviour in-browser so the whole
 * frontend experience works even when the database isn't connected.
 * Swap VITE_DEMO_MODE=false to hit the real API.
 */
import type {
  Category,
  Meta,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductListParams,
  ProductStatus,
  Review,
  User,
  UserRole,
  UserStatus,
} from '../types';

export class ClientError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface DemoUser extends User {
  password: string;
}

interface DemoDbShape {
  users: DemoUser[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  orders: Order[];
}

const STORAGE_KEY = 'chah-bazaar-demo-db-v1';
const DAY = 86_400_000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY).toISOString();

const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const wait = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

// ─────────────────────────── fixtures ───────────────────────────

const seedDb = (): DemoDbShape => {
  const uSuper: DemoUser = {
    id: 'u-super', name: 'Super Admin', email: 'superadmin@example.com', password: 'SuperAdmin@123',
    role: 'SUPER_ADMIN', status: 'ACTIVE', contactNo: '+8801700000001', profileImage: null,
    createdAt: daysAgo(120), updatedAt: daysAgo(120),
  };
  const uAdmin: DemoUser = {
    id: 'u-admin', name: 'Auction House Keeper', email: 'admin@example.com', password: 'Admin@123',
    role: 'ADMIN', status: 'ACTIVE', contactNo: '+8801700000002', profileImage: null,
    createdAt: daysAgo(110), updatedAt: daysAgo(110),
  };
  const uDemo: DemoUser = {
    id: 'u-demo', name: 'Demo Taster', email: 'user@example.com', password: 'User@1234',
    role: 'USER', status: 'ACTIVE', contactNo: '+8801700000003', profileImage: null,
    createdAt: daysAgo(90), updatedAt: daysAgo(90),
  };

  const categories: Category[] = [
    { id: 'c-black', title: 'Black Tea', description: 'Bold, malty and fully oxidized hill classics', image: '/images/golden-tips.jpg', isActive: true, createdAt: daysAgo(100), updatedAt: daysAgo(100) },
    { id: 'c-green', title: 'Green Tea', description: 'Fresh, grassy and minimally oxidized leaves', image: '/images/cloud-green.jpg', isActive: true, createdAt: daysAgo(100), updatedAt: daysAgo(100) },
    { id: 'c-white', title: 'White Tea', description: 'Delicate silver buds, barely processed', image: '/images/silver-needle.jpg', isActive: true, createdAt: daysAgo(100), updatedAt: daysAgo(100) },
    { id: 'c-oolong', title: 'Oolong', description: 'Partially oxidized, complex and floral', image: '/images/amber-oolong.jpg', isActive: true, createdAt: daysAgo(100), updatedAt: daysAgo(100) },
    { id: 'c-herbal', title: 'Herbal Tisane', description: 'Caffeine-free botanical infusions', image: '/images/hibiscus-tisane.jpg', isActive: true, createdAt: daysAgo(100), updatedAt: daysAgo(100) },
    { id: 'c-masala', title: 'Masala & Blends', description: 'Spiced blends and signature house mixes', image: '/images/masala-chai.jpg', isActive: true, createdAt: daysAgo(100), updatedAt: daysAgo(100) },
  ];

  const product = (
    id: string, name: string, description: string, price: number, stock: number,
    image: string, categoryId: string, created: number, status?: ProductStatus,
  ): Product => ({
    id, name, description, price, stock, image, categoryId,
    status: status ?? (stock === 0 ? 'OUT_OF_STOCK' : 'AVAILABLE'),
    createdAt: daysAgo(created), updatedAt: daysAgo(created),
  });

  const products: Product[] = [
    product('p-golden', 'Sreemangol Golden Tips', 'Hand-plucked golden buds from the oldest gardens of Sreemangol. Notes of malt, honey and dried apricot with a long amber finish.', 42, 12, '/images/golden-tips.jpg', 'c-black', 6),
    product('p-monsoon', 'Monsoon First Flush', 'A robust monsoon-harvest black tea that brews deep and malty — the backbone of a proper doodh cha.', 24, 30, '/images/monsoon-black.jpg', 'c-black', 12),
    product('p-cloud', 'Cloud Valley Green', 'Tightly rolled gunpowder-style green tea grown above the cloud line. Vegetal, sweet and endlessly re-steepable.', 28, 22, '/images/cloud-green.jpg', 'c-green', 9),
    product('p-silver', 'Silver Needle Mist', 'Downy silver buds picked for three mornings a year. Pale golden liquor with melon and honeysuckle aromas.', 55, 8, '/images/silver-needle.jpg', 'c-white', 3),
    product('p-oolong', 'Hillside Amber Oolong', 'Charcoal-roasted oolong from terraced hillside plots. Stone fruit, orchid and a warm toasted finish.', 38, 15, '/images/amber-oolong.jpg', 'c-oolong', 15),
    product('p-hibiscus', 'Hibiscus Sunset Tisane', 'Ruby-red hibiscus petals with rosehips and wild mint. Caffeine-free, brilliant iced or hot.', 18, 40, '/images/hibiscus-tisane.jpg', 'c-herbal', 20),
    product('p-masala', "Dadi's Masala Chai Blend", 'Grandmother-recipe spice blend — green cardamom, cinnamon, clove and ginger — built for slow milk brewing.', 22, 35, '/images/masala-chai.jpg', 'c-masala', 18),
    product('p-wild', 'Karanguni Wild Forest', 'Wild-grown tea foraged from the Karanguni forest fringe. Rare, resinous and fiercely limited.', 48, 0, '/images/wild-forest.jpg', 'c-black', 30),
  ];

  const reviews: Review[] = [
    { id: 'r-1', rating: 5, comment: 'The golden tips brew into pure honeyed amber. Worth every taka.', createdAt: daysAgo(4), updatedAt: daysAgo(4), userId: 'u-demo', productId: 'p-golden' },
    { id: 'r-2', rating: 4, comment: 'Beautiful roasted orchid aroma — my third re-steep is still singing.', createdAt: daysAgo(7), updatedAt: daysAgo(7), userId: 'u-demo', productId: 'p-oolong' },
    { id: 'r-3', rating: 5, comment: "Tastes exactly like dadi's kitchen on a rainy afternoon.", createdAt: daysAgo(2), updatedAt: daysAgo(2), userId: 'u-admin', productId: 'p-masala' },
  ];

  const orders: Order[] = [
    {
      id: 'o-seed', totalAmount: 88, status: 'DELIVERED', createdAt: daysAgo(5), updatedAt: daysAgo(1),
      userId: 'u-demo',
      items: [
        { id: 'oi-1', quantity: 1, price: 42, productId: 'p-golden' },
        { id: 'oi-2', quantity: 2, price: 23, productId: 'p-monsoon' },
      ],
    },
  ];

  return { users: [uSuper, uAdmin, uDemo], categories, products, reviews, orders };
};

const loadDb = (): DemoDbShape => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DemoDbShape;
  } catch {
    /* corrupted storage → reseed */
  }
  return seedDb();
};

let db: DemoDbShape = loadDb();

const persist = (): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    /* storage full/unavailable — demo keeps working in memory */
  }
};

// ─────────────────────────── helpers ───────────────────────────

const sanitizeUser = (u: DemoUser): User => {
  const { password: _pw, ...safe } = u;
  return safe;
};

const userFromToken = (token: string): DemoUser => {
  const id = token.replace(/^demo:/, '');
  const user = db.users.find((u) => u.id === id);
  if (!user) throw new ClientError(401, 'Unauthorized! Access token is invalid or expired');
  return user;
};

const requireAdmin = (token: string): DemoUser => {
  const user = userFromToken(token);
  if (user.role === 'USER') throw new ClientError(403, 'Forbidden! Admins only');
  return user;
};

const paginate = <T>(list: T[], page = 1, limit = 10): { data: T[]; meta: Meta } => {
  const p = Math.max(1, Number(page) || 1);
  const l = Math.min(100, Math.max(1, Number(limit) || 10));
  const total = list.length;
  return {
    data: list.slice((p - 1) * l, (p - 1) * l + l),
    meta: { page: p, limit: l, total, totalPage: Math.max(1, Math.ceil(total / l)) },
  };
};

const sortList = <T>(list: T[], sortBy = 'createdAt', sortOrder: 'asc' | 'desc' = 'desc'): T[] =>
  [...list].sort((a, b) => {
    const av = (a as Record<string, unknown>)[sortBy];
    const bv = (b as Record<string, unknown>)[sortBy];
    const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
    return sortOrder === 'asc' ? cmp : -cmp;
  });

const categoryTitle = (categoryId: string) =>
  db.categories.find((c) => c.id === categoryId)?.title ?? 'Uncategorised';

const decorateProduct = (p: Product): Product => ({
  ...p,
  category: { id: p.categoryId, title: categoryTitle(p.categoryId) },
  _count: { reviews: db.reviews.filter((r) => r.productId === p.id).length },
});

// ─────────────────────────── mock API ───────────────────────────

export const mockApi = {
  // ── auth ──
  async register(payload: { name: string; email: string; password: string; contactNo?: string }) {
    await wait();
    const email = payload.email.toLowerCase();
    const existing = db.users.find((u) => u.email === email);
    if (existing) throw new ClientError(409, 'An account with this email already exists');
    const user: DemoUser = {
      id: uid(), name: payload.name, email, password: payload.password,
      role: 'USER', status: 'ACTIVE', contactNo: payload.contactNo ?? null, profileImage: null,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    db.users.push(user);
    persist();
    return { token: `demo:${user.id}`, user: sanitizeUser(user) };
  },

  async login(payload: { email: string; password: string }) {
    await wait();
    const user = db.users.find((u) => u.email === payload.email.toLowerCase());
    if (!user) throw new ClientError(404, 'No account found with this email');
    if (user.status === 'BLOCKED' || user.status === 'INACTIVE') {
      throw new ClientError(403, `Your account is ${user.status.toLowerCase()}. Please contact support`);
    }
    if (user.password !== payload.password) throw new ClientError(401, 'Invalid credentials');
    return { token: `demo:${user.id}`, user: sanitizeUser(user) };
  },

  async me(token: string) {
    await wait(120);
    return sanitizeUser(userFromToken(token));
  },

  // ── categories ──
  async listCategories(params: { searchTerm?: string; page?: number; limit?: number }) {
    await wait();
    let list = [...db.categories];
    if (params.searchTerm) {
      const q = params.searchTerm.toLowerCase();
      list = list.filter(
        (c) => c.title.toLowerCase().includes(q) || (c.description ?? '').toLowerCase().includes(q),
      );
    }
    const decorated = sortList(list).map((c) => ({
      ...c,
      _count: { products: db.products.filter((p) => p.categoryId === c.id).length },
    }));
    return paginate(decorated, params.page, params.limit);
  },

  async getCategory(id: string) {
    await wait(120);
    const category = db.categories.find((c) => c.id === id);
    if (!category) throw new ClientError(404, 'Category not found');
    return {
      ...category,
      products: db.products.filter((p) => p.categoryId === id).map(decorateProduct),
    };
  },

  async createCategory(token: string, payload: { title: string; description?: string; image?: string }) {
    await wait();
    requireAdmin(token);
    if (db.categories.some((c) => c.title.toLowerCase() === payload.title.toLowerCase())) {
      throw new ClientError(409, 'A category with this title already exists');
    }
    const category: Category = {
      id: uid(), title: payload.title, description: payload.description ?? null,
      image: payload.image ?? null, isActive: true,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    db.categories.push(category);
    persist();
    return category;
  },

  async updateCategory(token: string, id: string, payload: Partial<{ title: string; description: string; image: string; isActive: boolean }>) {
    await wait();
    requireAdmin(token);
    const category = db.categories.find((c) => c.id === id);
    if (!category) throw new ClientError(404, 'Category not found');
    Object.assign(category, payload, { updatedAt: new Date().toISOString() });
    persist();
    return category;
  },

  async deleteCategory(token: string, id: string) {
    await wait();
    requireAdmin(token);
    const category = db.categories.find((c) => c.id === id);
    if (!category) throw new ClientError(404, 'Category not found');
    const activeProducts = db.products.filter((p) => p.categoryId === id).length;
    if (activeProducts > 0) {
      throw new ClientError(400, `Cannot delete: ${activeProducts} lot(s) still belong to this category`);
    }
    db.categories = db.categories.filter((c) => c.id !== id);
    persist();
    return { id };
  },

  // ── products ──
  async listProducts(params: ProductListParams) {
    await wait();
    let list = [...db.products];
    if (params.searchTerm) {
      const q = params.searchTerm.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q),
      );
    }
    if (params.categoryId) list = list.filter((p) => p.categoryId === params.categoryId);
    if (params.status) list = list.filter((p) => p.status === params.status);
    if (params.minPrice !== undefined) list = list.filter((p) => p.price >= params.minPrice!);
    if (params.maxPrice !== undefined) list = list.filter((p) => p.price <= params.maxPrice!);

    const sorted = sortList(list, params.sortBy, params.sortOrder);
    const { data, meta } = paginate(sorted, params.page, params.limit ?? 9);
    return { data: data.map(decorateProduct), meta };
  },

  async getProduct(id: string) {
    await wait(150);
    const product = db.products.find((p) => p.id === id);
    if (!product) throw new ClientError(404, 'Product not found');
    const reviews = db.reviews
      .filter((r) => r.productId === id)
      .map((r) => ({ ...r, user: { id: '', name: db.users.find((u) => u.id === r.userId)?.name ?? 'Tea Lover', profileImage: null } }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    return {
      ...decorateProduct(product),
      reviews,
      averageRating: Number(average.toFixed(1)),
      reviewCount: reviews.length,
    };
  },

  async createProduct(token: string, payload: { name: string; description?: string; price: number; stock: number; image?: string; categoryId: string; status?: ProductStatus }) {
    await wait();
    requireAdmin(token);
    if (!db.categories.some((c) => c.id === payload.categoryId)) {
      throw new ClientError(404, 'Category not found. Assign the lot to a valid category');
    }
    const product: Product = {
      id: uid(), name: payload.name, description: payload.description ?? null,
      price: payload.price, stock: payload.stock, image: payload.image ?? null,
      status: payload.status ?? (payload.stock === 0 ? 'OUT_OF_STOCK' : 'AVAILABLE'),
      categoryId: payload.categoryId,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    db.products.push(product);
    persist();
    return decorateProduct(product);
  },

  async updateProduct(token: string, id: string, payload: Partial<{ name: string; description: string; price: number; stock: number; image: string; categoryId: string; status: ProductStatus }>) {
    await wait();
    requireAdmin(token);
    const product = db.products.find((p) => p.id === id);
    if (!product) throw new ClientError(404, 'Product not found');
    Object.assign(product, payload, { updatedAt: new Date().toISOString() });
    persist();
    return decorateProduct(product);
  },

  async deleteProduct(token: string, id: string) {
    await wait();
    requireAdmin(token);
    const product = db.products.find((p) => p.id === id);
    if (!product) throw new ClientError(404, 'Product not found');
    db.products = db.products.filter((p) => p.id !== id);
    db.reviews = db.reviews.filter((r) => r.productId !== id);
    persist();
    return { id };
  },

  // ── reviews ──
  async listReviews(params: { productId?: string; page?: number; limit?: number }) {
    await wait(120);
    let list = [...db.reviews];
    if (params.productId) list = list.filter((r) => r.productId === params.productId);
    const decorated = sortList(list).map((r) => ({
      ...r,
      user: { id: r.userId, name: db.users.find((u) => u.id === r.userId)?.name ?? 'Tea Lover', profileImage: null },
      product: { id: r.productId, name: db.products.find((p) => p.id === r.productId)?.name ?? 'Tea lot' },
    }));
    return paginate(decorated, params.page, params.limit);
  },

  async createReview(token: string, payload: { productId: string; rating: number; comment?: string }) {
    await wait();
    const user = userFromToken(token);
    if (!db.products.some((p) => p.id === payload.productId)) {
      throw new ClientError(404, 'Product not found. You can only review existing lots');
    }
    const existing = db.reviews.find((r) => r.userId === user.id && r.productId === payload.productId);
    if (existing) throw new ClientError(409, 'You have already reviewed this lot');
    const review: Review = {
      id: uid(), rating: payload.rating, comment: payload.comment ?? null,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      userId: user.id, productId: payload.productId,
    };
    db.reviews.push(review);
    persist();
    return {
      ...review,
      user: { id: user.id, name: user.name, profileImage: user.profileImage },
      product: { id: payload.productId, name: db.products.find((p) => p.id === payload.productId)?.name ?? '' },
    };
  },

  // ── orders ──
  async createOrder(token: string, payload: { items: { productId: string; quantity: number }[] }) {
    await wait(350);
    const user = userFromToken(token);
    const items: OrderItem[] = [];
    let total = 0;

    for (const item of payload.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (!product) throw new ClientError(404, 'One or more tea lots were not found');
      if (product.stock < item.quantity) {
        throw new ClientError(400, `Insufficient stock for "${product.name}". Available: ${product.stock}`);
      }
      items.push({
        id: uid(), quantity: item.quantity, price: product.price, productId: product.id,
        product: { id: product.id, name: product.name, image: product.image, price: product.price },
      });
      total += product.price * item.quantity;
    }

    for (const item of payload.items) {
      const product = db.products.find((p) => p.id === item.productId)!;
      product.stock -= item.quantity;
      if (product.stock === 0) product.status = 'OUT_OF_STOCK';
    }

    const order: Order = {
      id: uid(), totalAmount: Math.round(total * 100) / 100, status: 'PENDING',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      userId: user.id, items,
    };
    db.orders.unshift(order);
    persist();
    return { ...order, user: { id: user.id, name: user.name, email: user.email } };
  },

  async listOrders(token: string, params: { status?: string; page?: number; limit?: number }) {
    await wait();
    const user = userFromToken(token);
    let list = user.role === 'USER' ? db.orders.filter((o) => o.userId === user.id) : [...db.orders];
    if (params.status) list = list.filter((o) => o.status === params.status);
    const decorated = sortList(list).map((o) => ({
      ...o,
      user: { id: '', name: db.users.find((u) => u.id === o.userId)?.name ?? 'Unknown', email: db.users.find((u) => u.id === o.userId)?.email ?? '' },
      items: o.items.map((it) => ({
        ...it,
        product: { id: it.productId, name: db.products.find((p) => p.id === it.productId)?.name ?? 'Tea lot', image: db.products.find((p) => p.id === it.productId)?.image ?? null, price: it.price },
      })),
    }));
    return paginate(decorated, params.page, params.limit);
  },

  async updateOrderStatus(token: string, id: string, status: OrderStatus) {
    await wait();
    requireAdmin(token);
    const order = db.orders.find((o) => o.id === id);
    if (!order) throw new ClientError(404, 'Order not found');
    if (order.status === 'CANCELLED') throw new ClientError(400, 'A cancelled order cannot be updated');
    if (status === 'CANCELLED') {
      for (const item of order.items) {
        const product = db.products.find((p) => p.id === item.productId);
        if (product) {
          product.stock += item.quantity;
          if (product.status === 'OUT_OF_STOCK') product.status = 'AVAILABLE';
        }
      }
    }
    order.status = status;
    order.updatedAt = new Date().toISOString();
    persist();
    return order;
  },

  async deleteOrder(token: string, id: string) {
    await wait();
    const user = userFromToken(token);
    const order = db.orders.find((o) => o.id === id);
    if (!order) throw new ClientError(404, 'Order not found');
    const isAdmin = user.role !== 'USER';
    if (order.userId !== user.id && !isAdmin) throw new ClientError(403, 'You cannot delete this order');
    if (order.status === 'DELIVERED' && !isAdmin) throw new ClientError(400, 'Delivered orders cannot be deleted');
    if (['PENDING', 'PROCESSING'].includes(order.status)) {
      for (const item of order.items) {
        const product = db.products.find((p) => p.id === item.productId);
        if (product) {
          product.stock += item.quantity;
          if (product.status !== 'DISCONTINUED') product.status = 'AVAILABLE';
        }
      }
    }
    db.orders = db.orders.filter((o) => o.id !== id);
    persist();
    return { id };
  },

  // ── users ──
  async listUsers(token: string, params: { searchTerm?: string; role?: UserRole; status?: UserStatus; page?: number; limit?: number }) {
    await wait();
    requireAdmin(token);
    let list = [...db.users];
    if (params.searchTerm) {
      const q = params.searchTerm.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    if (params.role) list = list.filter((u) => u.role === params.role);
    if (params.status) list = list.filter((u) => u.status === params.status);
    const { data, meta } = paginate(sortList(list), params.page, params.limit);
    return { data: data.map(sanitizeUser), meta };
  },

  async updateUser(token: string, id: string, payload: Partial<{ name: string; role: UserRole; status: UserStatus; contactNo: string; profileImage: string; password: string }>) {
    await wait();
    const actor = userFromToken(token);
    const target = db.users.find((u) => u.id === id);
    if (!target) throw new ClientError(404, 'User not found');
    if ((payload.role || payload.status) && actor.role === 'USER') {
      throw new ClientError(403, 'Only ADMIN or SUPER_ADMIN can change role or status');
    }
    if (payload.role && actor.role !== 'SUPER_ADMIN') {
      throw new ClientError(403, 'Only SUPER_ADMIN can change user roles');
    }
    if (target.role === 'SUPER_ADMIN' && (payload.role || payload.status)) {
      throw new ClientError(403, 'The role/status of a SUPER_ADMIN cannot be changed');
    }
    const { password, ...rest } = payload;
    Object.assign(target, rest, {
      ...(password ? { password } : {}),
      updatedAt: new Date().toISOString(),
    });
    persist();
    return sanitizeUser(target);
  },

  async deleteUser(token: string, id: string) {
    await wait();
    requireAdmin(token);
    const target = db.users.find((u) => u.id === id);
    if (!target) throw new ClientError(404, 'User not found');
    if (target.role === 'SUPER_ADMIN') throw new ClientError(403, 'A SUPER_ADMIN account cannot be deleted');
    db.users = db.users.filter((u) => u.id !== id);
    persist();
    return { id };
  },
};
