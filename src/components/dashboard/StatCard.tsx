import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  tone?: 'brand' | 'amber' | 'blue' | 'red';
  hint?: string;
}

const toneMap = {
  brand: 'bg-[var(--accent-soft)] text-[var(--brand)]',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  blue: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
};

export function StatCard({ title, value, icon: Icon, tone = 'brand', hint }: StatCardProps) {
  return (
    <div className="card-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            {title}
          </p>
          <p className="mt-2 font-display text-2xl font-extrabold text-[var(--text)] tabular-nums">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-[var(--text-muted)]">{hint}</p>}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', toneMap[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
