import { useEffect, useState, type ReactNode } from 'react';

/* ── shared class strings ─────────────────────────────────────────── */

export const inputCls =
  'w-full rounded-xl border border-chai-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition focus:border-chai-500 focus:ring-2 focus:ring-chai-200 placeholder:text-stone-400';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-full bg-leaf-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-700 disabled:cursor-not-allowed disabled:opacity-50';

export const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-full border border-chai-300 bg-white px-5 py-2.5 text-sm font-semibold text-chai-800 transition hover:bg-chai-50 disabled:cursor-not-allowed disabled:opacity-50';

export const btnDanger =
  'inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700';

/* ── spinner / empty states ───────────────────────────────────────── */

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-chai-300 border-t-chai-700 ${className}`}
      aria-label="Loading"
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function EmptyState({
  emoji,
  title,
  subtitle,
  action,
}: {
  emoji: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-chai-300 bg-chai-50/60 px-6 py-14 text-center">
      <span className="text-4xl">{emoji}</span>
      <h3 className="font-display text-xl text-chai-900">{title}</h3>
      {subtitle && <p className="max-w-sm text-sm text-stone-500">{subtitle}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/* ── badges & stars ───────────────────────────────────────────────── */

const badgeTone: Record<string, string> = {
  // order
  PENDING: 'bg-amber-100 text-amber-800',
  PROCESSING: 'bg-sky-100 text-sky-800',
  SHIPPED: 'bg-violet-100 text-violet-800',
  DELIVERED: 'bg-leaf-100 text-leaf-700',
  CANCELLED: 'bg-red-100 text-red-700',
  // user
  ACTIVE: 'bg-leaf-100 text-leaf-700',
  INACTIVE: 'bg-stone-200 text-stone-600',
  BLOCKED: 'bg-red-100 text-red-700',
  // product
  AVAILABLE: 'bg-leaf-100 text-leaf-700',
  OUT_OF_STOCK: 'bg-red-100 text-red-700',
  DISCONTINUED: 'bg-stone-200 text-stone-600',
  // roles
  SUPER_ADMIN: 'bg-chai-900 text-chai-50',
  ADMIN: 'bg-chai-200 text-chai-900',
  USER: 'bg-stone-100 text-stone-600',
};

export function StatusBadge({ value }: { value: string }) {
  const label = value.replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
        badgeTone[value] ?? 'bg-stone-100 text-stone-600'
      }`}
    >
      {label}
    </span>
  );
}

export function Stars({ rating, size = 'text-base' }: { rating: number; size?: string }) {
  const rounded = Math.round(rating);
  return (
    <span className={`${size} leading-none tracking-tight`} aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < rounded ? 'text-amber-500' : 'text-stone-300'}>
          ★
        </span>
      ))}
    </span>
  );
}

/* ── pagination ───────────────────────────────────────────────────── */

export function Pagination({
  page,
  totalPage,
  onChange,
}: {
  page: number;
  totalPage: number;
  onChange: (page: number) => void;
}) {
  if (totalPage <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <button className={btnGhost} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ← Prev
      </button>
      <span className="text-sm font-medium text-stone-600">
        Page {page} of {totalPage}
      </span>
      <button className={btnGhost} disabled={page >= totalPage} onClick={() => onChange(page + 1)}>
        Next →
      </button>
    </div>
  );
}

/* ── two-step confirm button (iframe-safe, no window.confirm) ─────── */

export function ConfirmButton({
  label,
  confirmLabel = 'Confirm?',
  onConfirm,
  className = btnDanger,
}: {
  label: string;
  confirmLabel?: string;
  onConfirm: () => void;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      className={className}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

/* ── modal ────────────────────────────────────────────────────────── */

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-chai-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-toast-in max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl text-chai-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-full px-2.5 py-1 text-lg text-stone-400 transition hover:bg-chai-50 hover:text-chai-800"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── form field wrapper ───────────────────────────────────────────── */

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-chai-700">{label}</span>
      {children}
    </label>
  );
}
