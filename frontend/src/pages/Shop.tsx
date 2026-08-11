import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { EmptyState, PageLoader, Pagination, inputCls } from '../components/ui';
import { api } from '../lib/api';
import type { Category, Meta, Product } from '../types';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(params.get('q') ?? '');

  const category = params.get('category') ?? '';
  const q = params.get('q') ?? '';
  const sort = params.get('sort') ?? 'newest';
  const page = Number(params.get('page') ?? 1);

  useEffect(() => {
    api.categories.list({ limit: 50 }).then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const sortBy = sort === 'price-asc' ? 'price' : sort === 'price-desc' ? 'price' : sort === 'name' ? 'name' : 'createdAt';
    const sortOrder: 'asc' | 'desc' = sort === 'price-asc' || sort === 'name' ? 'asc' : 'desc';

    api.products
      .list({ searchTerm: q || undefined, categoryId: category || undefined, sortBy, sortOrder, page, limit: 9 })
      .then((res) => {
        setProducts(res.data);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  }, [category, q, sort, page]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    updateParam('q', searchInput.trim());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <h1 className="font-display text-4xl text-chai-950">The Auction Floor</h1>
        <p className="mt-2 text-sm text-stone-500">
          Every lot is traceable to a single garden and harvest. When a lot sells out, it's gone
          until next season.
        </p>
      </header>

      {/* ── controls ── */}
      <div className="mb-8 grid gap-3 rounded-2xl border border-chai-200/70 bg-white p-4 sm:grid-cols-[1fr_auto_auto]">
        <form onSubmit={onSearch} className="flex gap-2">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search lots — try “golden”, “masala”, “oolong”…"
            className={inputCls}
          />
          <button className="rounded-xl bg-chai-900 px-5 text-sm font-semibold text-white transition hover:bg-chai-800">
            Search
          </button>
        </form>

        <select value={category} onChange={(e) => updateParam('category', e.target.value)} className={`${inputCls} sm:w-52`}>
          <option value="">All families</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>

        <select value={sort} onChange={(e) => updateParam('sort', e.target.value)} className={`${inputCls} sm:w-48`}>
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low → high</option>
          <option value="price-desc">Price: high → low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      {/* ── grid ── */}
      {loading ? (
        <PageLoader />
      ) : products.length === 0 ? (
        <EmptyState
          emoji="🫖"
          title="No lots match your filters"
          subtitle="Try a different search term or browse another tea family."
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {meta && <Pagination page={meta.page} totalPage={meta.totalPage} onChange={(p) => updateParam('page', String(p))} />}
        </>
      )}
    </div>
  );
}
