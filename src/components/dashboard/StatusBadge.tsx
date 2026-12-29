export function StatusBadge({ status }: { status: string }) {
  const s = (status || '').toLowerCase();
  let cls = 'bg-[var(--surface-muted)] text-[var(--text-muted)]';

  if (['paid', 'delivered', 'completed', 'active', 'in stock'].includes(s)) {
    cls = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
  } else if (['pending', 'unpaid', 'low stock'].includes(s)) {
    cls = 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
  } else if (['confirmed', 'processing', 'ready for delivery', 'out for delivery'].includes(s)) {
    cls = 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300';
  } else if (['cancelled', 'failed', 'inactive', 'out of stock', 'refunded'].includes(s)) {
    cls = 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300';
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
