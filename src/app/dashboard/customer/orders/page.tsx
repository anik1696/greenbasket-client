'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Package } from 'lucide-react';
import { api } from '@/lib/api';
import { extractErrorMessage, formatBDT, formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { TableRowSkeleton } from '@/components/shared/Skeletons';
import type { OrderRecord } from '@/types';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<OrderRecord | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<{ orders: OrderRecord[] }>('/api/orders/my');
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not load your orders.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await api.patch<{ order: OrderRecord; message: string }>(
        `/api/orders/${cancelTarget._id}/cancel`
      );
      toast.success(data.message);
      setOrders((prev) => prev.map((o) => (o._id === cancelTarget._id ? data.order : o)));
      setCancelTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not cancel this order.'));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">My Orders</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Track active deliveries and review your complete order history.
        </p>
      </div>

      {!loading && orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders have been placed"
          description="Fill your basket with fresh groceries and complete checkout to track orders here."
          actionLabel="Browse Shop"
          actionHref="/shop"
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3.5">Order #</th>
                <th className="px-4 py-3.5">Store</th>
                <th className="px-4 py-3.5">Order Date</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Order Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
                : orders.map((order) => {
                    const canCancel = ['Pending', 'Confirmed'].includes(order.orderStatus);
                    return (
                      <tr key={order._id} className="hover:bg-[var(--surface-muted)]/50">
                        <td className="px-4 py-3.5 font-mono text-xs font-bold text-[var(--text)]">
                          {order.orderNumber}
                        </td>
                        <td className="px-4 py-3.5 text-[var(--text-muted)]">{order.storeName}</td>
                        <td className="px-4 py-3.5 text-[var(--text-muted)]">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 font-bold tabular-nums">
                          {formatBDT(order.totalAmount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={order.paymentStatus} />
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={order.orderStatus} />
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {canCancel ? (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(order)}
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 cursor-pointer"
                            >
                              Cancel
                            </button>
                          ) : (
                            <span className="text-xs text-[var(--text-muted)]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Order"
        description={`Cancel order ${cancelTarget?.orderNumber}? Stock will be returned to the store.`}
        confirmLabel="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
