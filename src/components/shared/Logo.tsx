import Link from 'next/link';
import { ShoppingBasket } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      className={cn('inline-flex items-center gap-2.5 select-none group', className)}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] text-white dark:text-[#052e16] shadow-sm transition-transform group-hover:scale-105">
        <ShoppingBasket className="h-5 w-5" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="font-display text-lg font-extrabold tracking-tight text-[var(--text)]">
          Green<span className="text-[var(--brand)]">Basket</span>
        </span>
      )}
    </Link>
  );
}
