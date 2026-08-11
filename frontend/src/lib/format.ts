export const formatPrice = (value: number): string => `$${value.toFixed(2)}`;

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const shortId = (id: string): string => `#${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
