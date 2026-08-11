import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { formatDate, formatPrice } from '../lib/format';
import type { Product } from '../types';
import { EmptyState, PageLoader, Stars, btnPrimary, inputCls } from '../components/ui';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { add } = useCart();
  const { push } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const soldOut = !product || product.stock === 0 || product.status === 'OUT_OF_STOCK';

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.products
      .get(id)
      .then(setProduct)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const addToCart = () => {
    if (!product) return;
    add(product, quantity);
    push(`${product.name} × ${quantity} added to your basket`);
  };

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmitting(true);
    try {
      await api.reviews.create({ productId: product.id, rating, comment: comment.trim() || undefined });
      const refreshed = await api.products.get(product.id);
      setProduct(refreshed);
      setComment('');
      setRating(5);
      push('Tasting note published. Shukriya!');
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not publish your note', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;
  if (notFound || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          emoji="🍂"
          title="This lot has left the floor"
          subtitle="It may have sold out or been archived by the auction keepers."
          action={<Link to="/shop" className={btnPrimary}>Back to the auction floor</Link>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <nav className="mb-6 text-sm text-stone-500">
        <Link to="/" className="hover:text-chai-700">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/shop" className="hover:text-chai-700">Tea Lots</Link>
        <span className="mx-2">/</span>
        <span className="text-chai-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* ── image ── */}
        <div className="overflow-hidden rounded-3xl border border-chai-200/70 bg-chai-100 shadow-sm">
          <img src={product.image ?? '/images/hero.jpg'} alt={product.name} className="aspect-[4/3] w-full object-cover" />
        </div>

        {/* ── info ── */}
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-leaf-600">{product.category?.title}</span>
          <h1 className="font-display mt-2 text-4xl leading-tight text-chai-950">{product.name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <Stars rating={product.averageRating ?? 0} />
            <span className="text-sm text-stone-500">
              {product.averageRating ? `${product.averageRating} · ` : ''}
              {product.reviewCount ?? 0} tasting note{(product.reviewCount ?? 0) === 1 ? '' : 's'}
            </span>
          </div>

          <p className="font-display mt-5 text-3xl font-semibold text-chai-900">{formatPrice(product.price)}</p>

          <p className={`mt-2 text-sm font-medium ${soldOut ? 'text-red-600' : 'text-leaf-600'}`}>
            {soldOut ? 'Sold out — back with the next harvest' : `🍃 ${product.stock} lot${product.stock === 1 ? '' : 's'} remaining this season`}
          </p>

          <p className="mt-5 leading-relaxed text-stone-600">{product.description}</p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border border-chai-300 bg-white">
              <button
                onClick={() => setQuantity((v) => Math.max(1, v - 1))}
                className="px-4 py-2.5 text-lg font-bold text-chai-700 transition hover:text-chai-950"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="min-w-8 text-center text-sm font-bold">{quantity}</span>
              <button
                onClick={() => setQuantity((v) => Math.min(Math.max(product.stock, 1), v + 1))}
                className="px-4 py-2.5 text-lg font-bold text-chai-700 transition hover:text-chai-950"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button onClick={addToCart} disabled={soldOut} className={`${btnPrimary} px-7`}>
              Add to basket
            </button>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-chai-200/70 pt-6 text-sm">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-chai-500">Lot status</dt>
              <dd className="mt-1 font-medium text-stone-700">{product.status.replace(/_/g, ' ')}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-chai-500">Listed since</dt>
              <dd className="mt-1 font-medium text-stone-700">{formatDate(product.createdAt)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* ── reviews ── */}
      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="font-display mb-6 text-2xl text-chai-950">Tasting notes</h2>
          {(product.reviews ?? []).length === 0 ? (
            <EmptyState emoji="🫖" title="No notes yet" subtitle="Be the first to steep this lot and share your impressions." />
          ) : (
            <ul className="space-y-4">
              {(product.reviews ?? []).map((review) => (
                <li key={review.id} className="rounded-2xl border border-chai-200/70 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-chai-100 font-display font-semibold text-chai-800">
                        {(review.user?.name ?? 'T')[0]}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-stone-800">{review.user?.name ?? 'Tea Lover'}</p>
                        <p className="text-xs text-stone-400">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <Stars rating={review.rating} size="text-sm" />
                  </div>
                  {review.comment && <p className="mt-3 text-sm leading-relaxed text-stone-600">{review.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ── review form ── */}
        <aside className="h-fit rounded-2xl border border-chai-200/70 bg-white p-6 shadow-sm">
          <h3 className="font-display text-xl text-chai-900">Leave a tasting note</h3>
          {!user ? (
            <p className="mt-3 text-sm leading-relaxed text-stone-500">
              <Link to="/login" state={{ from: `/tea/${product.id}` }} className="font-semibold text-leaf-600 hover:underline">
                Sign in
              </Link>{' '}
              to share how this lot brews for you.
            </p>
          ) : (
            <form onSubmit={submitReview} className="mt-4 space-y-4">
              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-chai-700">Your rating</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition ${star <= rating ? 'text-amber-500' : 'text-stone-300 hover:text-amber-300'}`}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder="Aroma, liquor, mouthfeel… what did the leaf tell you?"
                className={`${inputCls} resize-none`}
              />
              <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
                {submitting ? 'Publishing…' : 'Publish note'}
              </button>
            </form>
          )}
        </aside>
      </section>
    </div>
  );
}
