'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Package } from 'lucide-react';
import { api } from '@/lib/api';
import { extractErrorMessage, formatBDT, formatDate } from '@/lib/utils';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { TableRowSkeleton } from '@/components/shared/Skeletons';
import type { OrderRecord } from '@/types';

const STATUS_OPTIONS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

function ManagerOrdersInner() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<{ orders: OrderRecord[] }>('/api/orders/store');
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not load store orders.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.patch<{ order: OrderRecord; message: string }>(
        `/api/orders/${orderId}/status`,
        { status }
      );
      toast.success(data.message);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update order status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">Manage Orders</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Confirm incoming orders from your assigned store and update delivery statuses.
        </p>
      </div>

      {!loading && orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders received yet"
          description="Customer orders for your store products will appear here automatically."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3.5">Order #</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Order Status</th>
                <th className="px-4 py-3.5 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
                : orders.map((order) => {
                    const locked = ['Delivered', 'Cancelled'].includes(order.orderStatus);
                    return (
                      <tr key={order._id} className="hover:bg-[var(--surface-muted)]/50">
                        <td className="px-4 py-3.5 font-mono text-xs font-bold text-[var(--text)]">
                          {order.orderNumber}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-[var(--text)]">{order.customerName}</p>
                          <p className="text-xs text-[var(--text-muted)]">
                            {order.deliveryInfo?.phone}
                          </p>
                        </td>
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
                          <select
                            value={order.orderStatus}
                            disabled={locked || updatingId === order._id}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className="input-field !w-44 !py-1.5 text-xs disabled:opacity-50"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ManagerOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={['store_manager']}>
      <ManagerOrdersInner />
    </ProtectedRoute>
  );
}
