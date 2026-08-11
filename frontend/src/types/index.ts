export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
export type ProductStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'DISCONTINUED';
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  contactNo?: string | null;
  profileImage?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  title: string;
  description?: string | null;
  image?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { products: number };
}

export interface Review {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  productId: string;
  user?: { id: string; name: string; profileImage?: string | null };
  product?: { id: string; name: string };
}

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  image?: string | null;
  status: ProductStatus;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
  category?: { id: string; title: string };
  reviews?: Review[];
  averageRating?: number;
  reviewCount?: number;
  _count?: { reviews: number };
}

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  productId: string;
  product?: { id: string; name: string; image?: string | null; price: number };
}

export interface Order {
  id: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  userId: string;
  user?: { id: string; name: string; email: string };
  items: OrderItem[];
}

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Meta;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ProductListParams {
  searchTerm?: string;
  categoryId?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
