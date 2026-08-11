import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { PageLoader, btnPrimary } from '../components/ui';
import { api } from '../lib/api';
import type { Category, Product } from '../types';

const steps = [
  { n: '01', title: 'The drop is announced', text: 'Each harvest, our keepers grade a handful of micro-lots from partner gardens across the hills.' },
  { n: '02', title: 'Reserve your lot', text: 'Browse the auction floor, read the tasting notes and claim the lot before it sells through.' },
  { n: '03', title: 'Brew at peak freshness', text: 'Lots are packed within 48 hours and shipped with steeping instructions from the estate itself.' },
];

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const [cats, products] = await Promise.all([
          api.categories.list({ limit: 6 }),
          api.products.list({ limit: 6, sortBy: 'createdAt', sortOrder: 'desc' }),
        ]);
        setCategories(cats.data);
        setFeatured(products.data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative min-h-[540px] overflow-hidden">
        <img src="/images/hero.jpg" alt="Misty tea garden in the hills" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-chai-950/85 via-chai-950/55 to-transparent" />
        <div className="relative mx-auto flex min-h-[540px] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6">
          <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-chai-300/40 bg-chai-950/40 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-chai-200 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" />
            From the hills of Sylhet &amp; Chattogram
          </p>
          <h1 className="font-display max-w-2xl text-4xl leading-tight text-white sm:text-6xl">
            Rare tea, auctioned <span className="text-chai-300">lot by precious lot.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-chai-100/90 sm:text-lg">
            Chah Bazaar curates micro-lots of single-estate tea — golden tips, wild forest leaves
            and grandmother-grade masala blends — sold in small quantities while the harvest lasts.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className={btnPrimary}>
              Browse the auction floor →
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              How it works
            </a>
          </div>

          <div className="mt-14 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6 text-white">
            {[
              ['8+', 'rare lots live'],
              ['6', 'partner gardens'],
              ['48h', 'farm to parcel'],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-display text-2xl font-semibold text-chai-200">{value}</p>
                <p className="text-xs uppercase tracking-wider text-chai-100/70">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl text-chai-950">Shop by leaf</h2>
            <p className="mt-1 text-sm text-stone-500">Six families of tea, each with its own temperament.</p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-leaf-600 hover:text-leaf-700">
            View all lots →
          </Link>
        </div>

        {loading ? (
          <PageLoader />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/shop?category=${category.id}`}
                className="group relative flex h-36 items-end overflow-hidden rounded-2xl border border-chai-200/70 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <img
                  src={category.image ?? '/images/hero.jpg'}
                  alt={category.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-chai-950/85 via-chai-950/25 to-transparent" />
                <div className="relative p-4">
                  <h3 className="font-display text-lg text-white">{category.title}</h3>
                  <p className="text-xs text-chai-200/90">
                    {category._count?.products ?? 0} lot{(category._count?.products ?? 0) === 1 ? '' : 's'} on the floor
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ── Featured lots ── */}
      <section className="bg-chai-50/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="font-display text-3xl text-chai-950">Fresh on the floor</h2>
              <p className="mt-1 text-sm text-stone-500">The latest lots to arrive from the gardens.</p>
            </div>
            <Link to="/shop" className="text-sm font-semibold text-leaf-600 hover:text-leaf-700">
              Full catalogue →
            </Link>
          </div>

          {loading ? (
            <PageLoader />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="font-display mb-10 text-center text-3xl text-chai-950">How the auction works</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n} className="rounded-2xl border border-chai-200/70 bg-white p-7 shadow-sm">
              <span className="font-display text-4xl text-chai-300">{step.n}</span>
              <h3 className="font-display mt-3 text-xl text-chai-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-chai-950 px-8 py-14 text-center">
          <div className="pointer-events-none absolute -left-10 -top-10 h-48 w-48 rounded-full bg-leaf-600/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-8 h-52 w-52 rounded-full bg-chai-500/25 blur-3xl" />
          <h2 className="font-display text-3xl text-white">Join the tasting circle</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-chai-200">
            Create a free account to reserve lots, leave tasting notes and track your parcels from
            garden to doorstep.
          </p>
          <Link to="/register" className={`${btnPrimary} mt-7`}>
            Create my account
          </Link>
        </div>
      </section>
    </div>
  );
}
