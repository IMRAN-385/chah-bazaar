import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState, Spinner, btnPrimary } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';

export default function Cart() {
  const { items, subtotal, setQuantity, remove, clear } = useCart();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);

  const placeOrder = async () => {
    if (!user) {
      push('Sign in to place your order', 'info');
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    setPlacing(true);
    try {
      await api.orders.create({ items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })) });
      clear();
      push('Order placed — the keepers are packing your lots!');
      navigate('/orders');
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not place order', 'error');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          emoji="🧺"
          title="Your basket is empty"
          subtitle="The auction floor is full of rare lots waiting for a home."
          action={<Link to="/shop" className={btnPrimary}>Browse tea lots</Link>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-display mb-8 text-4xl text-chai-950">Your basket</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* ── items ── */}
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-4 rounded-2xl border border-chai-200/70 bg-white p-4 shadow-sm">
              <img
                src={item.image ?? '/images/hero.jpg'}
                alt={item.name}
                className="h-24 w-28 shrink-0 rounded-xl object-cover"
              />
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to={`/tea/${item.productId}`} className="font-display text-lg text-chai-950 hover:text-chai-700">
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-sm text-stone-500">{formatPrice(item.price)} per lot</p>
                  </div>
                  <button onClick={() => remove(item.productId)} className="text-sm font-semibold text-red-500 hover:text-red-700">
                    Remove
                  </button>
                </div>

                <div className="mt-auto flex items-center justify-between pt-2">
                  <div className="flex items-center rounded-full border border-chai-300">
                    <button onClick={() => setQuantity(item.productId, item.quantity - 1)} className="px-3.5 py-1.5 font-bold text-chai-700" aria-label="Decrease">
                      −
                    </button>
                    <span className="min-w-7 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() => setQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="px-3.5 py-1.5 font-bold text-chai-700 disabled:opacity-30"
                      aria-label="Increase"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-display text-lg font-semibold text-chai-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* ── summary ── */}
        <aside className="h-fit rounded-2xl border border-chai-200/70 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl text-chai-900">Order summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-stone-800">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Shipping (hill courier)</dt>
              <dd className="font-semibold text-leaf-600">Free</dd>
            </div>
            <div className="flex justify-between border-t border-chai-200/70 pt-3 text-base font-bold text-chai-950">
              <dt>Total</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
          </dl>
          <button onClick={placeOrder} disabled={placing} className={`${btnPrimary} mt-6 w-full`}>
            {placing ? <Spinner /> : user ? 'Place order' : 'Sign in & place order'}
          </button>
          <p className="mt-3 text-center text-xs text-stone-400">
            Stock is reserved the moment your order is placed.
          </p>
        </aside>
      </div>
    </div>
  );
}
