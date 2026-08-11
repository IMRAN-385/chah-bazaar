import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../lib/format';
import type { Product } from '../types';
import { Stars } from './ui';

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const { push } = useToast();
  const soldOut = product.stock === 0 || product.status === 'OUT_OF_STOCK';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-chai-200/70 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-chai-200/50">
      <Link to={`/tea/${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-chai-100">
        <img
          src={product.image ?? '/images/hero.jpg'}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-chai-950/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-chai-100">
            Sold out
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-leaf-600">{product.category?.title}</span>
          <span className="text-stone-400">{product._count?.reviews ?? 0} notes</span>
        </div>
        <Link to={`/tea/${product.id}`}>
          <h3 className="font-display text-lg leading-snug text-chai-950 transition group-hover:text-chai-700">
            {product.name}
          </h3>
        </Link>
        {(product.averageRating ?? 0) > 0 ? (
          <div className="flex items-center gap-2">
            <Stars rating={product.averageRating ?? 0} size="text-sm" />
            <span className="text-xs text-stone-500">{product.averageRating}</span>
          </div>
        ) : (
          <span className="text-xs italic text-stone-400">No tasting notes yet</span>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-display text-xl font-semibold text-chai-900">{formatPrice(product.price)}</span>
          <button
            disabled={soldOut}
            onClick={() => {
              add(product);
              push(`${product.name} added to your basket`);
            }}
            className="rounded-full bg-leaf-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-leaf-700 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            Add to basket
          </button>
        </div>
      </div>
    </article>
  );
}
