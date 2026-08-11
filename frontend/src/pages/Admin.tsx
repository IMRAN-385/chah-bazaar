import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ConfirmButton,
  Field,
  Modal,
  PageLoader,
  StatusBadge,
  btnGhost,
  btnPrimary,
  inputCls,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import type { Category, Product, User, UserRole, UserStatus } from '../types';

type Tab = 'products' | 'categories' | 'users';

const tabCls = (active: boolean) =>
  `rounded-full px-5 py-2 text-sm font-semibold transition ${
    active ? 'bg-chai-900 text-white' : 'bg-white text-chai-800 hover:bg-chai-100'
  }`;

export default function Admin() {
  const [tab, setTab] = useState<Tab>('products');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <h1 className="font-display text-4xl text-chai-950">The Auction Desk</h1>
        <p className="mt-2 text-sm text-stone-500">
          Manage tea lots, families and tasters. Changes reach the storefront instantly.
        </p>
      </header>

      <div className="mb-8 flex flex-wrap gap-2 rounded-2xl border border-chai-200/70 bg-chai-50 p-2">
        <button className={tabCls(tab === 'products')} onClick={() => setTab('products')}>
          🍃 Tea lots
        </button>
        <button className={tabCls(tab === 'categories')} onClick={() => setTab('categories')}>
          🗂️ Families
        </button>
        <button className={tabCls(tab === 'users')} onClick={() => setTab('users')}>
          👥 Tasters
        </button>
      </div>

      {tab === 'products' && <ProductsTab />}
      {tab === 'categories' && <CategoriesTab />}
      {tab === 'users' && <UsersTab />}
    </div>
  );
}

/* ═══════════════════════ PRODUCTS ═══════════════════════ */

interface ProductForm {
  name: string;
  categoryId: string;
  price: string;
  stock: string;
  image: string;
  description: string;
}

const emptyProductForm: ProductForm = { name: '', categoryId: '', price: '', stock: '', image: '', description: '' };

function ProductsTab() {
  const { push } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyProductForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [productRes, categoryRes] = await Promise.all([
        api.products.list({ limit: 100 }),
        api.categories.list({ limit: 100 }),
      ]);
      setProducts(productRes.data);
      setCategories(categoryRes.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyProductForm, categoryId: categories[0]?.id ?? '' });
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name,
      categoryId: product.categoryId,
      price: String(product.price),
      stock: String(product.stock),
      image: product.image ?? '',
      description: product.description ?? '',
    });
    setModalOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        categoryId: form.categoryId,
        price: Number(form.price),
        stock: Number(form.stock),
        image: form.image.trim() || undefined,
        description: form.description.trim() || undefined,
      };
      if (editing) {
        await api.products.update(editing.id, payload);
        push('Tea lot updated');
      } else {
        await api.products.create(payload);
        push('Tea lot listed on the floor');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (product: Product) => {
    try {
      await api.products.remove(product.id);
      push(`"${product.name}" removed from the floor`);
      await load();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-stone-500">{products.length} lot(s) on the floor</p>
        <button onClick={openCreate} className={btnPrimary}>
          + List a new lot
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-chai-200/70 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-chai-200/70 bg-chai-50 text-xs uppercase tracking-wider text-chai-700">
            <tr>
              <th className="px-5 py-3.5">Lot</th>
              <th className="px-5 py-3.5">Family</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Stock</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-chai-100">
            {products.map((product) => (
              <tr key={product.id} className="transition hover:bg-chai-50/50">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <img src={product.image ?? '/images/hero.jpg'} alt="" className="h-10 w-12 rounded-lg object-cover" />
                    <span className="font-semibold text-stone-800">{product.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-stone-500">{product.category?.title}</td>
                <td className="px-5 py-3.5 font-semibold text-chai-900">{formatPrice(product.price)}</td>
                <td className="px-5 py-3.5">{product.stock}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge value={product.status} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(product)} className={btnGhost}>
                      Edit
                    </button>
                    <ConfirmButton label="Delete" onConfirm={() => remove(product)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit tea lot' : 'List a new tea lot'} onClose={() => setModalOpen(false)}>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Lot name">
              <input required minLength={2} className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Family">
                <select required className={inputCls} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Image URL (optional)">
                <input className={inputCls} placeholder="/images/hero.jpg" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (USD)">
                <input required type="number" min="0.01" step="0.01" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </Field>
              <Field label="Stock">
                <input required type="number" min="0" step="1" className={inputCls} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              </Field>
            </div>
            <Field label="Tasting description">
              <textarea rows={3} className={`${inputCls} resize-none`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" className={btnGhost} onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving ? 'Saving…' : editing ? 'Save changes' : 'List lot'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ═══════════════════════ CATEGORIES ═══════════════════════ */

function CategoriesTab() {
  const { push } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ title: '', description: '', image: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.categories.list({ limit: 100 });
      setCategories(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        image: form.image.trim() || undefined,
      };
      if (editing) {
        await api.categories.update(editing.id, payload);
        push('Family updated');
      } else {
        await api.categories.create(payload);
        push('Family created');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category: Category) => {
    try {
      await api.categories.remove(category.id);
      push(`"${category.title}" deleted`);
      await load();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-stone-500">{categories.length} tea families</p>
        <button
          onClick={() => {
            setEditing(null);
            setForm({ title: '', description: '', image: '' });
            setModalOpen(true);
          }}
          className={btnPrimary}
        >
          + New family
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <div key={category.id} className="rounded-2xl border border-chai-200/70 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <h3 className="font-display text-lg text-chai-950">{category.title}</h3>
              <span className="rounded-full bg-chai-100 px-2.5 py-1 text-xs font-bold text-chai-800">
                {category._count?.products ?? 0} lots
              </span>
            </div>
            <p className="mt-2 min-h-10 text-sm text-stone-500">{category.description || '—'}</p>
            <div className="mt-4 flex gap-2">
              <button
                className={btnGhost}
                onClick={() => {
                  setEditing(category);
                  setForm({ title: category.title, description: category.description ?? '', image: category.image ?? '' });
                  setModalOpen(true);
                }}
              >
                Edit
              </button>
              <ConfirmButton label="Delete" onConfirm={() => remove(category)} />
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit family' : 'New tea family'} onClose={() => setModalOpen(false)}>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Title">
              <input required minLength={2} className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Description">
              <textarea rows={2} className={`${inputCls} resize-none`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <Field label="Image URL (optional)">
              <input className={inputCls} placeholder="/images/hero.jpg" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            </Field>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" className={btnGhost} onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Create family'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ═══════════════════════ USERS ═══════════════════════ */

const USER_STATUSES: UserStatus[] = ['ACTIVE', 'INACTIVE', 'BLOCKED'];
const USER_ROLES: UserRole[] = ['USER', 'ADMIN', 'SUPER_ADMIN'];

function UsersTab() {
  const { user: me } = useAuth();
  const { push } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.users.list({ limit: 100 });
      setUsers(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const update = async (target: User, payload: Partial<{ role: UserRole; status: UserStatus }>) => {
    try {
      await api.users.update(target.id, payload);
      push(`${target.name} updated`);
      await load();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Update failed', 'error');
      await load();
    }
  };

  const remove = async (target: User) => {
    try {
      await api.users.remove(target.id);
      push(`${target.name} removed`);
      await load();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="overflow-x-auto rounded-2xl border border-chai-200/70 bg-white shadow-sm">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="border-b border-chai-200/70 bg-chai-50 text-xs uppercase tracking-wider text-chai-700">
          <tr>
            <th className="px-5 py-3.5">Taster</th>
            <th className="px-5 py-3.5">Role</th>
            <th className="px-5 py-3.5">Status</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-chai-100">
          {users.map((target) => {
            const isProtected = target.role === 'SUPER_ADMIN';
            const canManageRole = me?.role === 'SUPER_ADMIN' && !isProtected;
            const canManageStatus = !isProtected;
            return (
              <tr key={target.id} className="transition hover:bg-chai-50/50">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-stone-800">
                    {target.name} {target.id === me?.id && <span className="text-xs text-chai-500">(you)</span>}
                  </p>
                  <p className="text-xs text-stone-400">{target.email}</p>
                </td>
                <td className="px-5 py-3.5">
                  {canManageRole ? (
                    <select
                      value={target.role}
                      onChange={(e) => update(target, { role: e.target.value as UserRole })}
                      className="rounded-xl border border-chai-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-chai-500"
                    >
                      {USER_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <StatusBadge value={target.role} />
                  )}
                </td>
                <td className="px-5 py-3.5">
                  {canManageStatus ? (
                    <select
                      value={target.status}
                      onChange={(e) => update(target, { status: e.target.value as UserStatus })}
                      className="rounded-xl border border-chai-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-chai-500"
                    >
                      {USER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <StatusBadge value={target.status} />
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end">
                    {canManageStatus ? (
                      <ConfirmButton label="Delete" onConfirm={() => remove(target)} />
                    ) : (
                      <span className="text-xs italic text-stone-400">protected</span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
