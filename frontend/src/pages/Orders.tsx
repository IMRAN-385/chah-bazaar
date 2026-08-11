import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmButton, EmptyState, PageLoader, Pagination, StatusBadge, btnPrimary } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { formatDate, formatPrice, shortId } from '../lib/format';
import type { Meta, Order, OrderStatus } from '../types';

const ORDER_STATUSES: OrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function Orders() {
  const { isAdmin } = useAuth();
  const { push } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.orders.list({ page, limit: 8 });
      setOrders(res.data);
      setMeta(res.meta);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const changeStatus = async (order: Order, status: OrderStatus) => {
    try {
      await api.orders.updateStatus(order.id, status);
      push(`Order ${shortId(order.id)} → ${status.replace(/_/g, ' ')}`);
      await load();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not update status', 'error');
    }
  };

  const removeOrder = async (order: Order) => {
    try {
      await api.orders.remove(order.id);
      push(`Order ${shortId(order.id)} cancelled`);
      await load();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not cancel order', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl text-chai-950">{isAdmin ? 'All orders' : 'My orders'}</h1>
          <p className="mt-2 text-sm text-stone-500">
            {isAdmin ? 'Every order placed on the auction floor, across all tasters.' : 'Parcels you have reserved from the auction floor.'}
          </p>
        </div>
        <Link to="/shop" className="text-sm font-semibold text-leaf-600 hover:text-leaf-700">
          Continue shopping →
        </Link>
      </header>

      {loading ? (
        <PageLoader />
      ) : orders.length === 0 ? (
        <EmptyState
          emoji="📦"
          title="No orders yet"
          subtitle="Reserve your first lot and it will appear here with live status."
          action={<Link to="/shop" className={btnPrimary}>Browse tea lots</Link>}
        />
      ) : (
        <ul className="space-y-5">
          {orders.map((order) => {
            const cancellable = order.status !== 'DELIVERED' && order.status !== 'CANCELLED';
            return (
              <li key={order.id} className="rounded-2xl border border-chai-200/70 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-chai-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg font-semibold text-chai-950">{shortId(order.id)}</span>
                    <StatusBadge value={order.status} />
                  </div>
                  <div className="flex items-center gap-3 text-sm text-stone-500">
                    {isAdmin && order.user && <span className="hidden sm:inline">by {order.user.email}</span>}
                    <span>{formatDate(order.createdAt)}</span>
                    <span className="font-display text-lg font-semibold text-chai-900">{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>

                <ul className="mt-4 space-y-3">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-4">
                      <img
                        src={item.product?.image ?? '/images/hero.jpg'}
                        alt={item.product?.name ?? 'Tea lot'}
                        className="h-12 w-14 rounded-lg object-cover"
                      />
                      <div className="flex-1 text-sm">
                        <p className="font-semibold text-stone-800">{item.product?.name ?? 'Tea lot'}</p>
                        <p className="text-stone-400">
                          {item.quantity} × {formatPrice(item.price)}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-stone-700">{formatPrice(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>

                {/* admin controls */}
                {isAdmin && order.status !== 'CANCELLED' && (
                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-chai-100 pt-4">
                    <label className="text-xs font-bold uppercase tracking-wider text-chai-600" htmlFor={`status-${order.id}`}>
                      Move to
                    </label>
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
                      className="rounded-xl border border-chai-200 bg-white px-3 py-2 text-sm outline-none focus:border-chai-500"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                    <ConfirmButton label="Cancel order" onConfirm={() => removeOrder(order)} />
                  </div>
                )}

                {/* owner cancel */}
                {!isAdmin && cancellable && (
                  <div className="mt-5 border-t border-chai-100 pt-4">
                    <ConfirmButton label="Cancel this order" onConfirm={() => removeOrder(order)} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {meta && <Pagination page={meta.page} totalPage={meta.totalPage} onChange={setPage} />}
    </div>
  );
}
