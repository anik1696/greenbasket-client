'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Receipt } from 'lucide-react';
import { api } from '@/lib/api';
import { extractErrorMessage, formatBDT, formatDate } from '@/lib/utils';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { TableRowSkeleton } from '@/components/shared/Skeletons';
import type { TransactionRecord } from '@/types';

function AdminTransactionsInner() {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const query = statusFilter === 'all' ? '' : `?status=${encodeURIComponent(statusFilter)}`;
    api
      .get<{ transactions: TransactionRecord[] }>(`/api/admin/transactions${query}`)
      .then(({ data }) => setTransactions(data.transactions || []))
      .catch((err) => toast.error(extractErrorMessage(err, 'Could not load transactions.')))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">
            Manage Transactions
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Read-only ledger of all customer payments across the platform.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-48"
          aria-label="Filter transactions by payment status"
        >
          <option value="all">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Unpaid">Unpaid</option>
          <option value="Failed">Failed</option>
        </select>
      </div>

      {!loading && transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No payment transactions found"
          description="Transactions will appear here once customers start placing orders."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3.5">Transaction ID</th>
                <th className="px-4 py-3.5">Order Number</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Gateway</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
                : transactions.map((t) => (
                    <tr key={t._id} className="hover:bg-[var(--surface-muted)]/50">
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--text)]">
                        {t.transactionId}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[var(--text)]">{t.orderNumber}</td>
                      <td className="px-4 py-3.5 text-[var(--text-muted)]">{t.customerName}</td>
                      <td className="px-4 py-3.5 uppercase text-xs font-semibold text-[var(--text-muted)]">
                        {t.gateway}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[var(--text)] tabular-nums">
                        {formatBDT(t.amount)}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-muted)]">
                        {formatDate(t.paidAt || t.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={t.status} />
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminTransactionsPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminTransactionsInner />
    </ProtectedRoute>
  );
}
