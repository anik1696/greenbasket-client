import { ShoppingBasket } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] gap-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand)] text-white dark:text-[#052e16] shadow-md animate-pulse">
        <ShoppingBasket className="h-7 w-7" />
      </div>
      <div className="text-center">
        <p className="font-display text-lg font-bold text-[var(--text)]">GreenBasket</p>
        <p className="text-sm text-[var(--text-muted)]">Loading fresh groceries...</p>
      </div>
    </div>
  );
}
